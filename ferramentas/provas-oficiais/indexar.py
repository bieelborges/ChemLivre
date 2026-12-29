#!/usr/bin/env python3
"""Lê os PDFs de referencias/provas-oficiais/ (fora do Git) e gera indice.json:
uma linha por questão objetiva, com página, gabarito definitivo e situação.
Não guarda enunciado. Uso: python3 ferramentas/provas-oficiais/indexar.py
Precisa do pdftotext (poppler)."""
import json, re, subprocess, html, sys
from pathlib import Path

AQUI = Path(__file__).parent
PDFS = AQUI.parent.parent / 'referencias' / 'provas-oficiais'
provas = json.loads((AQUI / 'provas.json').read_text())

def texto(rel):
    return subprocess.run(['pdftotext', '-layout', str(PDFS / rel), '-'], capture_output=True, text=True, check=True).stdout

def chave(p):
    """Devolve {número: letra | 'ANULADA'} conforme o formato da banca."""
    f = p['formato']; t = '' if f == 'manual' else texto(p['gabarito']); r = {}
    if f == 'cebraspe':
        ls = [l.split() for l in t.splitlines()]
        for a, b in zip(ls, [l for l in ls[1:]] + [[]]):
            if a and a[0] in ('Item', 'Questão') and b and b[0] == 'Gabarito':
                for n, g in zip(a[1:], b[1:]):
                    if n != '0': r[int(n)] = 'ANULADA' if g == 'X' else g
    elif f == 'enade':
        for m in re.finditer(r'^[^\n\d]*?(?:QUEST[ÃA]O\s+)?(\d{1,2})\s*-?\s+([A-E]|ANULADA|Anulada)\b', t, re.M):
            r.setdefault(int(m[1]), m[2].upper())
    elif f == 'cesgranrio-linha':
        corpo = t.split(p['marca'], 1)[1]; corpo = re.split(r'PROVA \d+', corpo)[0]
        for m in re.finditer(r'(\d{2}) -\s+([A-E]\b|Anulada)', corpo): r[int(m[1])] = m[2].upper()
    elif f == 'manual':
        r = {int(k): v for k, v in p['chave'].items()}
    return {n: g for n, g in r.items() if n >= p.get('primeiraEspecifica', 1)}

def paginas(p, numeros):
    """Página do PDF em que cada questão começa."""
    x = subprocess.run(['pdftotext', '-bbox-layout', str(PDFS / p['pdf']), '-'], capture_output=True, text=True, check=True).stdout
    cand = []
    for pg, bloco in enumerate(x.split('<page ')[1:], 1):
        if pg < p.get('primeiraPagina', 1): continue
        larg = float(re.search(r'width="([\d.]+)"', bloco)[1])
        for ln in re.findall(r'<line [^>]*>(.*?)</line>', bloco, re.S):
            ws = [(float(a), float(b), html.unescape(c)) for a, b, c in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)"[^>]*>(.*?)</word>', ln)]
            if not ws: continue
            a, y, c = ws[0]
            forte = 0
            if re.fullmatch(r'quest[ãa]o', c, re.I) and len(ws) > 1: c = ws[1][2]; forte = 1
            m = re.fullmatch(r'0?(\d{1,3})[.:]?', c)
            if m and int(m[1]) in numeros: cand.append((pg, int(a > larg * .48), y, int(m[1]), forte))
    fortes = [c for c in cand if c[4]]
    if len({c[3] for c in fortes}) < .4 * len(numeros): return {c[3]: c[0] for c in crescente(cand)}
    # Com títulos "QUESTÃO n", eles são as âncoras; número solto só vale entre duas âncoras vizinhas.
    anc = {c[3]: c for c in crescente(fortes)}
    r = {n: c[0] for n, c in anc.items()}
    for n in sorted(numeros - set(anc)):
        antes = max((c for m, c in anc.items() if m < n), default=None)
        depois = min((c for m, c in anc.items() if m > n), default=None)
        if not antes or not depois: continue
        if antes[0] == depois[0]: r[n] = antes[0]; continue
        meio = [c for c in cand if c[3] == n and antes[:3] < c[:3] < depois[:3]]
        if len(meio) == 1: r[n] = meio[0][0]
    return r

def crescente(cand):
    """Maior subsequência com página/posição e número crescentes."""
    cand = sorted(cand); melhor = []
    for i, c in enumerate(cand):
        b = max((melhor[j] for j in range(i) if cand[j][3] < c[3]), key=len, default=[])
        melhor.append(b + [c])
    return max(melhor, key=len, default=[])

saida, resumo = [], []
for p in provas:
    if p.get('uso') != 'liberada': continue
    k = chave(p); pg = paginas(p, set(k)); pg.update({int(n): v for n, v in p.get('paginasManuais', {}).items()}); mot = {int(n): v for n, v in p.get('alteracoes', {}).items()}
    for n in sorted(k):
        q = {'prova': p['id'], 'numero': n, 'pagina': pg.get(n), 'gabarito': None if k[n] == 'ANULADA' else k[n],
             'situacao': 'anulada' if k[n] == 'ANULADA' else 'alterada' if n in mot else 'valida'}
        if n in mot: q.update(mot[n])
        ig = p.get('iguaisA')
        if ig and str(n) in ig['numeros']: q['igualA'] = f"{ig['prova']}#{ig['numeros'][str(n)]}"
        saida.append(q)
    falta = [n for n in mot if n not in k or (mot[n].get('gabaritoPreliminar') and k[n] == mot[n]['gabaritoPreliminar'])]
    resumo.append((p['id'], len(k), min(k), max(k), len(set(range(min(k), max(k) + 1)) - set(k)), sum(v == 'ANULADA' for v in k.values()), [n for n in k if n not in pg], falta))
(AQUI / 'indice.json').write_text('[\n' + ',\n'.join(json.dumps(q, ensure_ascii=False) for q in saida) + '\n]\n')
for r in resumo: print(*r, sep=' | ')
print('total', len(saida), 'sem repetidas', sum('igualA' not in q for q in saida), 'anuladas', sum(q['situacao'] == 'anulada' for q in saida), 'sem página', sum(q['pagina'] is None for q in saida))
