"""catalogar-referencias.py — classifica o acervo em texto (referencias-texto/) numa hierarquia de referência.

Não move nem altera nada: só LÊ os nomes, tamanhos e o começo de cada arquivo e escreve
referencias-texto/catalogo.csv (privado, fora do Git) e referencias-texto/CATALOGO.md (resumo, também privado).

A hierarquia tem três eixos (explicados em docs/REFERENCIAS.md):
  nivel  — de onde vem a autoridade da informação (N1 dados e normas … N5 fora do escopo)
  area   — área da Química (inorgânica, físico-química, …)
  uso    — o que o site pode fazer com a fonte (citar com página, só conferir, só escopo, não usar)

Uso: python3 -I ferramentas/catalogar-referencias.py
"""
import csv, os, re, hashlib, collections

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEST = os.path.join(RAIZ, 'referencias-texto')

# ---------- regras (a ordem importa: a primeira que casar vence) ----------
# Nível 1: compilações de dados, normas e recomendações oficiais (a fonte do NÚMERO)
N1 = r'iupac|crc handbook|crc organic|nist|character tables|clementi|bondi|mantina|radios?_covalentes|shannon'
# Nível 3: livros-texto e obras de referência (a fonte do TEXTO, com página)
N3 = (r'miessler|housecroft|cotton|atkins|brady|russel|moore|fisico -quimica i|analise instrumental|skoog|woollins|'
      r'978-\d|livro|shriver|huheey|levine|castellan|vogel|harris|mcmurry|solomons')
# Nível 4a: literatura de ensino PUBLICADA (citável, mas didática): J. Chem. Educ., Química Nova na Escola, revistas de ensino
N4A = r'j\. ?chem\. ?educ|chem\. educ|educa[cç][aã]o|ensino|pedag|qnesc|-pb\b|texto do artigo|article text|anais'
# Nível 4b: material de curso NÃO publicado (aulas, listas, provas, roteiros, relatórios, TCC): só escopo e sequência
N4B = r'aula|lista|prova|avalia|exerc|gabarito|roteiro|relat|tcc|plano|apostila|slides?|experimento|pr[aá]tica|anexo|modelo'
# Nível 5: fora do escopo do site
N5 = r'disciplinas outras|c[aá]lculo|python|libras|ingl[eê]s|desenho|morangueiro|pragas|est[aá]gio|curr[ií]culo|epistemolog|bachelar|decolonial|multicultural'

AREAS = [
    ('inorgânica', r'inorg|coordena|lantan|actin|bloco f|simetria|grupo de ponto|tanabe|campo cristal|tcc\b|born|boro|familia 1a|redox|ligante|isomer|cristal|organomet|miessler|housecroft|cotton|tlv|tom\b|orbitais moleculares|[aá]cido base|vsepr|rpecv'),
    ('físico-química', r'f[ií]sico|atkins|moore|termodin|cin[eé]tica|qu[aâ]ntic|born.oppenheimer'),
    ('orgânica', r'org[aâ]nica|f[aá]rmaco'),
    ('analítica', r'anal[ií]tica|instrumental|volumetria|eletroanal|skoog|espectrofot'),
    ('bioquímica', r'bioqu[ií]mica|biochem'),
    ('química geral', r'qu[ií]mica geral|brady|russel|princ[ií]pios da qu[ií]mica'),
    ('ensino', r'licenciatura|ensino|educa|pedag|did[aá]tic|curr[ií]culo|hist[oó]ria e filosofia'),
]

USO = {
    'N1': 'conferir dado (cite edição/página ou URL)',
    'N2': 'citar e linkar (artigo); reescrever com palavras próprias',
    'N3': 'citar com página impressa; base do texto do site',
    'N4a': 'citar como leitura de apoio didático; não usar como fonte de dado',
    'N4b': 'só escopo e sequência; nunca citar nem publicar',
    'N5': 'fora do escopo do site',
}

# Decisões manuais (casos que o nome não resolve), conferidas abrindo o começo do arquivo em 11/12/2026.
# chave = trecho do nome (minúsculas); valor = (nível, área, observação)
MANUAL = {
    'crc handbook': ('N1', 'dados gerais', 'CRC 84ª ed.: fonte principal de constantes'),
    'blue book': ('N1', 'orgânica', 'IUPAC, nomenclatura orgânica'),
    'nomenclatura inorg': ('N1', 'inorgânica', 'IUPAC Brief Guide (Pure Appl. Chem. 2015)'),
    'nomenclatura org': ('N1', 'orgânica', 'IUPAC'),
    'nomenclatura pol': ('N1', 'outras', 'IUPAC, polímeros'),
    'clementi': ('N1', 'inorgânica', 'Z efetiva (Clementi–Raimondi)'),
    'bondi': ('N1', 'inorgânica', 'raios de van der Waals'),
    'mantina': ('N1', 'inorgânica', 'raios de van der Waals'),
    'character tables': ('N1', 'inorgânica', 'tabelas de caracteres'),
    'woollins': ('N2', 'inorgânica', 'Indian J. Chem. 2010: síntese do Al(acac)3'),
    'barnum': ('N2', 'inorgânica', 'J. Inorg. Nucl. Chem. 1961: espectros de acac'),
    '2004-applications': ('N4a', 'inorgânica', 'J. Chem. Educ.: IV/Raman por simetria'),
    '2007-group-theory': ('N4a', 'inorgânica', 'J. Chem. Educ.: termos espectroscópicos por grupos'),
    'johnson-2012': ('N4a', 'inorgânica', 'J. Chem. Educ.: GOL'),
    'j. chem. educ': ('N4a', 'inorgânica', 'J. Chem. Educ.'),
    'cmrodrigues': ('N4a', 'inorgânica', 'Chemkeys: luminescência (texto didático aberto)'),
    'biochemistry of': ('N3', 'bioquímica', 'livro Springer (Sc e Y)'),
    '978-1-4615-4313-8': ('N3', 'bioquímica', 'livro Springer (Sc e Y)'),
    '978-3-540-79210-9': ('N5', 'outras', 'capítulo de handbook ambiental (estágio)'),
    'capitulo4': ('N4b', 'química geral', 'capítulo de apostila: ligações químicas'),
    'augusto': ('N3', 'inorgânica', 'livro didático de Inorgânica II (EAD)'),
    'analise instrumental': ('N3', 'analítica', 'Skoog: Princípios de Análise Instrumental'),
    'miessler': ('N3', 'inorgânica', 'livro-texto principal do site (página impressa = PDF − 15)'),
    'housecroft': ('N3', 'inorgânica', 'Housecroft & Sharpe, 2ª ed. (2005), em inglês'),
    'cotton': ('N3', 'inorgânica', 'Cotton & Wilkinson, Advanced Inorganic Chemistry (OCR)'),
    'julianaschlee': ('N4a', 'ensino', 'artigo de ensino'),
    '37674-104978': ('N4a', 'ensino', 'artigo de história e filosofia da química'),
    'quimica-cidada': ('N4a', 'ensino', 'livro didático do ensino médio'),
}

def manual(nome):
    n = nome.lower()
    for k, v in MANUAL.items():
        if k in n: return v
    return None

def nivel(nome, pasta):
    n = (pasta + ' ' + nome).lower()
    if re.search(N5, n): return 'N5'  # "Disciplinas outras", pedagogia geral, estágio etc.
    if re.search(N1, n): return 'N1'
    if pasta == 'livros' or re.search(N3, n): return 'N3'
    if pasta == 'artigos':
        return 'N4a' if re.search(N4A, n) else 'N2'
    if pasta in ('aulas', 'listas-e-provas', 'relatorios-e-tcc', 'ufsc-graduacao'): return 'N4b'
    if re.search(N4A, n): return 'N4a'
    if re.search(N4B, n): return 'N4b'
    return 'N4b'  # padrão conservador: material sem autoria clara não se cita

def area(nome, pasta):
    n = (pasta + ' ' + nome).lower()
    for a, rx in AREAS:
        if re.search(rx, n): return a
    return 'outras'

def assinatura(caminho):
    # tamanho + hash do começo: acha duplicatas ("(2)", "(1)") sem ler o arquivo inteiro
    with open(caminho, 'rb') as f: ini = f.read(20000)
    return os.path.getsize(caminho), hashlib.md5(ini).hexdigest()

def main():
    linhas, vistos = [], {}
    for pasta in sorted(os.listdir(DEST)):
        d = os.path.join(DEST, pasta)
        if not os.path.isdir(d): continue
        for nome in sorted(os.listdir(d)):
            if not nome.endswith('.txt'): continue
            c = os.path.join(d, nome); tam, h = assinatura(c)
            dup = vistos.get((tam, h), '')
            if not dup: vistos[(tam, h)] = f'{pasta}/{nome}'
            m = manual(nome)
            nv, ar, obs = m if m else (nivel(nome, pasta), area(nome, pasta), '')
            # livro com quase nenhum texto: o PDF é imagem e precisa de OCR (ferramentas/ocr-pdf.js)
            if nv == 'N3' and tam < 30_000: obs = (obs + '; ' if obs else '') + 'texto quase vazio: precisa de OCR'
            linhas.append(dict(arquivo=f'{pasta}/{nome}', nivel=nv, area=ar, uso=USO[nv],
                               kb=round(tam / 1024), duplicata_de=dup, observacao=obs, pasta=pasta))
    with open(os.path.join(DEST, 'catalogo.csv'), 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(linhas[0].keys())); w.writeheader(); w.writerows(linhas)
    # resumo
    cont = collections.Counter((l['nivel'], l['area']) for l in linhas if not l['duplicata_de'])
    niveis = ['N1', 'N2', 'N3', 'N4a', 'N4b', 'N5']
    areas = sorted({l['area'] for l in linhas})
    out = ['# Catálogo do acervo em texto (gerado; privado)', '',
           f'{len(linhas)} arquivos; {sum(1 for l in linhas if l["duplicata_de"])} duplicatas (mesmo conteúdo). '
           'Hierarquia explicada em docs/REFERENCIAS.md. Regerar: `python3 -I ferramentas/catalogar-referencias.py`.', '',
           '| nível \\ área | ' + ' | '.join(areas) + ' | total |', '|' + '---|' * (len(areas) + 2)]
    for nv in niveis:
        tot = sum(cont[(nv, a)] for a in areas)
        out.append(f'| {nv} | ' + ' | '.join(str(cont[(nv, a)] or '') for a in areas) + f' | {tot} |')
    for nv in ['N1', 'N2', 'N3']:
        out += ['', f'## {nv}: {USO[nv]}', '']
        out += [f'- {l["arquivo"]} ({l["area"]}, {l["kb"]} KB){" — " + l["observacao"] if l["observacao"] else ""}' for l in linhas if l['nivel'] == nv and not l['duplicata_de']]
    open(os.path.join(DEST, 'CATALOGO.md'), 'w').write('\n'.join(out) + '\n')
    print('\n'.join(out[:14]))

if __name__ == '__main__':
    main()
