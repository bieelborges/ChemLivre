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

# Enade 2014: a fonte Calibri foi gravada com o número do desenho no lugar da letra. A troca é sempre a mesma.
CIFRA = {'\x03': ' ', **dict(zip('\x04\x11\x12\x18\x1c&\',/:<>DEKWYZ^dhstyz\x7f', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')),
    **dict(zip('ĂďĐĚĞĨŐŚŝũŬůŵŶŽƉƋƌƐƚƵǀǁǆǇǌ', 'abcdefghijklmnopqrstuvwxyz')), **dict(zip('ϬϭϮϯϰϱϲϳϴϵ', '0123456789')),
    **dict(zip('ĄăąĆĠġşſƀƁƷĕ\x1e\x04', 'áàâãéêíóôõúçÉA')), 'Ɵ': 'ti', 'Į': 'fi', 'Ň': 'fl', '͕': ',', '͘': '.', '͗': ':', '͖': ';', 'Ϳ': ')', ';': '(', '\u037e': '(', 'Ʃ': 'tt', 'Ō': 'ft', 'ī': 'ff', 'ĸ': 'ffi', '1': 'Í', '\x05': 'À', '\x06': 'Á', '\x08': 'Ã', '\x17': 'Ç', '\x10': '−', 'ʹ': '–', 'Ͷ': '–', 'Σ': '°', 'ϸ': '²', 'Ϸ': '¹', 'ͻ': '•', '͚': '‘', 'Ψ': '$', 'Ύ': '*', 'ͮ': '|', 'Θ': '&', 'ʌ': 'ρ', 'ȴ': 'Δ', 'ɷ': 'δ', 'İ': 'fí', 'ơ': 'tí', 'ф': '<', 'х': '>', '΀': '[', '΁': ']', '͍': '?', '͛': '’', 'н': '+', 'ĺ': '→', 'Ͳ': '-', 'с': '=', 'ͬ': '/', 'й': '%', 'ї': '→', '͞': '“', '͟': '”'}

def cifradas(pdf, x):
    """Palavras de um PDF cifrado: posição pelo pdftotext (que guarda os espaços e as maiúsculas), fonte pelo pdftohtml."""
    fam = dict(re.findall(r'<fontspec id="(\d+)" size="-?\d+" family="([^"]*)"', x)); faltam = Counter()
    b = subprocess.run(['pdftotext', '-bbox', str(PDFS / pdf), '-'], capture_output=True, text=True, errors='replace').stdout
    for n, (ph, pt) in enumerate(zip(x.split('<page ')[1:], b.split('<page ')[1:]), 1):
        larg = int(re.search(r'width="(\d+)"', ph)[1]); k = larg / float(re.search(r'width="([\d.]+)"', pt)[1])
        cx = [(int(t), int(l), int(l) + int(w), int(t) + int(h), 'Calibri-' in fam.get(f, '') and 'Identity' in fam.get(f, '')) for t, l, w, h, f in re.findall(r'<text top="(-?\d+)" left="(-?\d+)" width="(-?\d+)" height="(-?\d+)" font="(\d+)">', ph)]
        ts = []
        for l, t, r, bx, c in re.findall(r'<word xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">(.*?)</word>', pt, re.S):
            l, t, r, bx = (float(v) * k for v in (l, t, r, bx)); c = html.unescape(c); m = (t + bx) / 2
            dentro = [a[4] for a in cx if a[0] - 3 <= m <= a[3] + 3 and a[1] - 3 <= (l + min(r, l + 6)) / 2 <= a[2] + 3]
            if re.search('[\x03-\x08\x0b-\x1f\u0100-\u024f\u0340-\u03ff\u0400-\u04ff]', c) or (dentro and all(dentro)):
                for z in c:
                    if z not in CIFRA and z not in '\n': faltam[z] += 1
                c = ''.join(CIFRA.get(z, z) for z in c)
            if c.strip(): ts.append(dict(t=round(t), l=round(l), w=round(r - l), h=round(bx - t), s=round(bx - t), c=c))
        yield larg, ts
    print('sem tradução:', faltam.most_common(40))

def paginas(pdf):
    x = subprocess.run(['pdftohtml', '-xml', '-i', '-stdout', '-nodrm', str(PDFS / pdf)], capture_output=True, text=True, errors='replace').stdout
    if len(re.findall('[ĂĞƐƌ]', x)) > 2000: yield from cifradas(pdf, x); return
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
