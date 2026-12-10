"""extrair-texto.py — passada rápida: gera referencias-texto/ a partir de referencias/.

Só LÊ as origens. Não faz OCR. Incremental: pula o que já está no índice com mesmo tamanho.
Uso: python3 -I ferramentas/extrair-texto.py
"""
import csv, os, re, subprocess, zipfile, datetime, sys
import xml.etree.ElementTree as ET

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = os.path.join(RAIZ, 'referencias')
DEST = os.path.join(RAIZ, 'referencias-texto')
INDICE = os.path.join(DEST, 'indice.csv')
COLS = ['origem','caminho_saida','tipo','paginas','metodo','caracteres','status','observacao','tamanho_origem_mb','data','autor','bloco','tipo_inventario']
# Privacidade: decide pelo NOME/PASTA, sem ler o conteúdo.
PRIVADO = re.compile(r'(notas? d[eo]s? (teste|aluno)|chamada|boletim|cpf|\brg\b|holerite|extrato|exame|laudo|declara[cç][aã]o)', re.I)

def txt_xml(dados):
    # junta todos os textos de um XML (w:t, a:t, t)
    raiz = ET.fromstring(dados)
    return ' '.join((e.text or '') for e in raiz.iter() if e.tag.split('}')[-1] == 't' and e.text)

def paragrafos(dados):
    raiz = ET.fromstring(dados); out = []
    for p in raiz.iter():
        if p.tag.split('}')[-1] == 'p':
            out.append(''.join((e.text or '') for e in p.iter() if e.tag.split('}')[-1] == 't'))
    return '\n'.join(out)

def num(n): return int(re.search(r'(\d+)', n).group(1))

def extrair(caminho, saida):
    ext = caminho.rsplit('.', 1)[-1].lower()
    if ext == 'pdf':
        r = subprocess.run(['osascript','-l','JavaScript',os.path.join(RAIZ,'ferramentas','extrair-pdf-texto.js'),caminho,saida],capture_output=True,text=True,timeout=600)
        p, c = r.stdout.split()[:2] if r.stdout.strip() and 'ERRO' not in r.stdout else (0, 0)
        p, c = int(p), int(c)
        if not p: return 'erro', 0, 0, 'camada-de-texto', 'não abriu'
        if c < 200 * 1 or c / p < 100:
            return 'precisa_ocr', p, c, 'camada-de-texto', f'{c/p:.0f} car/página'
        return 'ok', p, c, 'camada-de-texto', ''
    out = ''; n = 1
    if ext in ('docx','pptx','xlsx'):
        z = zipfile.ZipFile(caminho); nomes = z.namelist()
        if ext == 'docx':
            out = '=== p. 1 (DOCX) ===\n' + paragrafos(z.read('word/document.xml'))
        elif ext == 'pptx':
            sl = sorted([x for x in nomes if re.match(r'ppt/slides/slide\d+\.xml$', x)], key=num)
            for x in sl:
                out += f'=== slide {num(x)} ===\n' + paragrafos(z.read(x)) + '\n'
                nt = x.replace('slides/slide', 'notesSlides/notesSlide')
                if nt in nomes: out += '[notas]\n' + paragrafos(z.read(nt)) + '\n'
            n = len(sl)
        else:
            ss = []
            if 'xl/sharedStrings.xml' in nomes:
                ss = [txt_xml(ET.tostring(si)) for si in ET.fromstring(z.read('xl/sharedStrings.xml')) ]
            for x in sorted([x for x in nomes if re.match(r'xl/worksheets/sheet\d+\.xml$', x)], key=num):
                out += f'=== planilha {os.path.basename(x)} ===\n'
                for lin in ET.fromstring(z.read(x)).iter():
                    if lin.tag.endswith('}row'):
                        cel = []
                        for c in lin:
                            v = [e for e in c if e.tag.endswith('}v')]
                            if v and v[0].text: cel.append(ss[int(v[0].text)] if c.get('t') == 's' and int(v[0].text) < len(ss) else v[0].text)
                        out += '\t'.join(cel) + '\n'
        metodo = 'xml'
    else:
        return 'nao_suportado', 0, 0, '', f'formato .{ext}'
    open(saida, 'w', encoding='utf-8').write(out)
    return ('ok' if len(out) > 50 else 'precisa_ocr'), n, len(out), metodo, ''

def main():
    os.makedirs(DEST, exist_ok=True)
    inv = {}
    try:
        for l in csv.DictReader(open(os.path.join(ORIG, 'inventario.csv'), encoding='utf-8')): inv[l['arquivo']] = l
    except Exception: pass
    antigos = {}
    if os.path.exists(INDICE):
        for l in csv.DictReader(open(INDICE, encoding='utf-8')): antigos[l['origem']] = l
    linhas = dict(antigos)
    for d, _, fs in os.walk(ORIG):
        if '_duplicados' in d: continue
        for f in sorted(fs):
            if f.startswith('.') or f.endswith('.csv'): continue
            cam = os.path.join(d, f); rel = os.path.relpath(cam, ORIG)
            mb = round(os.path.getsize(cam) / 1e6, 2)
            if rel in antigos and antigos[rel]['tamanho_origem_mb'] == str(mb): continue
            nome = rel.replace(os.sep, '__'); nome = nome.rsplit('.', 1)[0] + '.txt'
            saida = os.path.join(DEST, nome)
            i = inv.get(f, {})
            if PRIVADO.search(rel):
                st, p, c, m, o = 'ignorado', 0, 0, '', 'ignorado: possível dado pessoal'
            else:
                try: st, p, c, m, o = extrair(cam, saida)
                except Exception as e: st, p, c, m, o = 'erro', 0, 0, '', str(e)[:80]
            linhas[rel] = dict(origem=rel, caminho_saida=nome if st == 'ok' or st == 'precisa_ocr' and os.path.exists(saida) else '', tipo=f.rsplit('.',1)[-1].lower(), paginas=p, metodo=m, caracteres=c, status=st, observacao=o, tamanho_origem_mb=mb, data=datetime.date.today().isoformat(), autor=i.get('autor',''), bloco=i.get('bloco',''), tipo_inventario=i.get('tipo',''))
            with open(INDICE, 'w', newline='', encoding='utf-8') as g:  # grava a cada arquivo
                w = csv.DictWriter(g, COLS); w.writeheader(); w.writerows(linhas.values())
            print(st, rel, p, c, flush=True)
main()
