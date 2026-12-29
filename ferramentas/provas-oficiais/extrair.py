#!/usr/bin/env python3
"""Rascunho das questões a partir da camada de texto do PDF (fica em referencias/, fora do Git).
Recupera índices (_{ }) e expoentes (^{ }) pelo tamanho e pela altura da letra, separa as colunas e
guarda a margem de cada linha (esquerda|direita|texto). O rascunho NUNCA vai direto ao site: cada questão é conferida com a imagem.
Uso: python3 ferramentas/provas-oficiais/extrair.py [id-da-prova ...]"""
import html, json, re, subprocess, sys
from collections import Counter
from pathlib import Path

AQUI = Path(__file__).parent
PDFS = AQUI.parent.parent / 'referencias' / 'provas-oficiais'

def paginas(pdf):
    x = subprocess.run(['pdftohtml', '-xml', '-i', '-stdout', '-nodrm', str(PDFS / pdf)], capture_output=True, text=True, errors='replace').stdout
    fontes = {}
    for bloco in x.split('<page ')[1:]:
        larg = int(re.search(r'width="(\d+)"', bloco)[1])
        for i, s in re.findall(r'<fontspec id="(\d+)" size="(-?\d+)"', bloco): fontes[i] = int(s)
        ts = []
        for t, l, w, h, f, c in re.findall(r'<text top="(-?\d+)" left="(-?\d+)" width="(-?\d+)" height="(-?\d+)" font="(\d+)">(.*?)</text>', bloco, re.S):
            c = html.unescape(re.sub(r'<[^>]+>', '', c))
            if c.strip(): ts.append(dict(t=int(t), l=int(l), w=int(w), h=int(h), s=fontes.get(f, 10), c=c))
        yield larg, ts

def linhas(ts):
    """Junta os pedaços em linhas pela base da letra normal; os pequenos deslocados viram índice ou expoente."""
    if not ts: return []
    corpo = Counter()
    for x in ts: corpo[x['s']] += len(x['c'])
    corpo = corpo.most_common(1)[0][0]
    grandes = sorted((x for x in ts if x['s'] >= corpo * .82), key=lambda x: x['t'] + x['h'])
    ls = []
    for x in grandes:
        b = x['t'] + x['h']
        if ls and abs(ls[-1]['b'] - b) <= corpo * .35: ls[-1]['x'].append((x['l'], x, ''))
        else: ls.append(dict(b=b, x=[(x['l'], x, '')]))
    for x in (x for x in ts if x['s'] < corpo * .82):
        meio = x['t'] + x['h'] / 2
        c = min(ls, key=lambda L: abs(L['b'] - corpo * .55 - meio), default=None)
        if c is None or abs(c['b'] - corpo * .55 - meio) > corpo * 1.1: ls.append(dict(b=x['t'] + x['h'], x=[(x['l'], x, '')])); continue
        c['x'].append((x['l'], x, '_' if meio > c['b'] - corpo * .55 else '^'))
    r = []
    for L in sorted(ls, key=lambda L: L['b']):
        s, fim = '', None
        for l, x, m in sorted(L['x'], key=lambda z: z[0]):
            c = x['c']
            if fim is not None and l - fim > corpo * .22 and not s.endswith(' ') and not c.startswith(' '): s += ' '
            s += f'{m}{{{c.strip()}}}' if m and c.strip() else c
            fim = l + x['w']
        r.append(f"{min(z[0] for z in L['x'])}|{fim}|" + re.sub(r'\s+', ' ', s).strip())
    return r

def main():
    provas = json.loads((AQUI / 'provas.json').read_text()); pedidas = sys.argv[1:]
    (PDFS / 'rascunhos').mkdir(exist_ok=True)
    for p in provas:
        if p.get('uso') != 'liberada' or (pedidas and p['id'] not in pedidas): continue
        saida = []
        for n, (larg, ts) in enumerate(paginas(p['pdf']), 1):
            meio = larg / 2
            cruza = [x for x in ts if x['l'] < meio - 12 and x['l'] + x['w'] > meio + 12]
            dupla = len(cruza) < .12 * max(1, len(ts))
            saida.append(f'\n===== página {n} =====')
            if dupla:
                for nome, sel in (('esq', [x for x in ts if x['l'] < meio - 4]), ('dir', [x for x in ts if x['l'] >= meio - 4])):
                    if sel: saida += [f'--- {nome}'] + linhas(sel)
            else: saida += linhas(ts)
        (PDFS / 'rascunhos' / f"{p['id']}.txt").write_text('\n'.join(saida))
        print(p['id'], n, 'páginas', sum(map(len, saida)), 'caracteres')

if __name__ == '__main__': main()
