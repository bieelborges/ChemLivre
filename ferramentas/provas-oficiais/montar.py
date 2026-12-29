#!/usr/bin/env python3
"""Separa o rascunho em questões (referencias/provas-oficiais/rascunhos/<id>.json) e lista o que precisa de atenção.
Uso: python3 ferramentas/provas-oficiais/montar.py [id-da-prova ...]"""
import json, re, sys
from pathlib import Path

AQUI = Path(__file__).parent
RASC = AQUI.parent.parent / 'referencias' / 'provas-oficiais' / 'rascunhos'
LIXO = re.compile(r'^(CEBRASPE\b.*|CESPE \|.*|\|\|\d+SDSPE.*|ELETRONUCLEAR|TRANSPETRO|Espaço livre|\d{6}_\d\dN\d+|.*\*R\d+\*.*|\d{1,3}|\d{14}|ENADE ?- ?20\d\d|(ÁREA|Área) (LIVRE|livre)|QU[IÍ]MICA|\d+ QU[IÍ]MICA.*|QU[IÍ]MICA \d+|20\d\d|EXAME NACIONAL DE DESEMPENHO.*|-- .* --|CONHECIMENTOS ESPECÍFICOS|BLOCO \d|RASCUNHO|Continua|TÉCNICO EM QUÍMICA|ENGENHEIR[OA]\(?A?\)? QUÍMIC.*|IFRS – Concurso.*|Página \d+.*|.*Caderno de Provas.*)$')
GRUPO = re.compile(r'(julgue|pr[óo]xim[oa]s? (ite|que)|itens? (a seguir|seguinte|subsequente|que se segue)|quest(ões|ão) (de|a seguir)|responda|considere)', re.I)

def cab(n, txt, estilo):
    if estilo == 'titulo': m = re.match(rf'quest[ãa]o\s+0?{n}\b[ .:–-]*(.*)$', txt, re.I)
    elif estilo == 'item': m = re.match(rf'{n} (.+)$', txt)
    elif estilo == 'ponto': m = re.match(rf'(?:quest[ãa]o )?0?{n} ?[.)–-] ?(.*)$', txt, re.I)
    else: m = re.fullmatch(rf'0?{n}()', txt)
    return m

def juntar(ls):
    """Linhas -> parágrafos. ls: [(esq, dir, texto)]"""
    if not ls: return ''
    maxd = sorted(l[1] for l in ls)[len(ls) // 2]; out = ''; ant = None
    for e, d, t in ls:
        novo = ant is None or re.match(r'^(•|\( ?\))', t) or (re.search(r'[.:;?!)]$', ant[2]) and re.match(r'^([-–] |[IVX]{1,4}\b|\d{1,2}[.)-] |[a-e]\) )', t)) or (ant[1] < maxd - 60) or (re.search(r'[.:;?!)]$', ant[2]) and e > ant[0] + 8)
        if ant is None: out = t
        elif novo: out += '\n' + t
        elif re.search(r'[a-zà-ú]-$', out) and re.match(r'[a-zà-ú]', t): out = out[:-1] + t
        else: out += ' ' + t
        ant = (e, d, t)
    return re.sub(r'\^\{([−–-])\}\^\{', r'^{−', out)

def alternativas(ls):
    """Separa A..E (ou (A), a)) no fim do bloco."""
    pos = {}; alvo = 'ABCDE'; i = 0
    pad = lambda c: re.compile(rf'^(\({c}\)|{c}\)|{c}(?=\s|$)|{c.lower()}\))\s*(.*)$')
    # procura a última sequência A..E em ordem
    ini = [k for k, l in enumerate(ls) if pad('A').match(l[2])]
    for k0 in reversed(ini):
        pos = {'A': k0}; k = k0
        for c in 'BCDE':
            k = next((j for j in range(k + 1, len(ls)) if pad(c).match(ls[j][2])), None)
            if k is None: break
            pos[c] = k
        if len(pos) >= 4: break
    if len(pos) < 4:
        for k, l in enumerate(ls):  # todas na mesma linha
            m = re.match(r'^\(A\)\s*(.*?)\s*\(B\)\s*(.*?)\s*\(C\)\s*(.*?)\s*\(D\)\s*(.*?)\s*\(E\)\s*(.*)$', l[2])
            if m: return ls[:k], [dict(letra=c, texto=m[i + 1]) for i, c in enumerate(alvo)], ls[k + 1:]
        return ls, [], []
    ks = list(pos.items()); alt = []; resto = []
    for i, (c, k) in enumerate(ks):
        fim = ks[i + 1][1] if i + 1 < len(ks) else len(ls)
        b = list(ls[k:fim]); b[0] = (b[0][0], b[0][1], pad(c).match(b[0][2])[2])
        if i + 1 == len(ks):
            esq = next((x[0] for x in b[1:]), 0)
            for j in range(1, len(b)):
                if b[j][0] < esq - 10 or b[j][2].startswith('||'): resto = b[j:]; b = b[:j]; break
        alt.append(dict(letra=c, texto=juntar([x for x in b if x[2]])))
    return ls[:ks[0][1]], alt, resto

def main():
    provas = {p['id']: p for p in json.loads((AQUI / 'provas.json').read_text())}
    idx = {}
    for q in json.loads((AQUI / 'indice.json').read_text()): idx.setdefault(q['prova'], []).append(q)
    for pid, qs in idx.items():
        if sys.argv[1:] and pid not in sys.argv[1:]: continue
        ls = []; pg = col = 0
        for l in (RASC / f'{pid}.txt').read_text().splitlines():
            m = re.match(r'===== página (\d+)', l)
            if m: pg = int(m[1]); col = 0; continue
            if l.startswith('--- '): col = int(l == '--- dir'); continue
            p = l.split('|', 2)
            if len(p) == 3 and p[2].strip(): ls.append((int(p[0]), int(p[1]), p[2].strip(), pg, col))
        margens = {}
        for x in ls:
            if not LIXO.match(x[2]): margens[x[3:]] = min(margens.get(x[3:], 9999), x[0])
        # coordenadas relativas à coluna, para comparar linhas de colunas diferentes
        ls = [(x[0] - margens.get(x[3:], 0), x[1] - margens.get(x[3:], 0), *x[2:]) for x in ls]
        nums = [q['numero'] for q in qs]; melhor = (-1, None, None)
        for est in ('titulo', 'item', 'ponto', 'so'):
            achados = {}; k = 0
            for q in qs:
                j = next((i for i in range(k, len(ls)) if ls[i][3] >= (q['pagina'] or 1) and ls[i][3] <= (q['pagina'] or 999) and cab(q['numero'], ls[i][2], est)), None)
                if j is not None: achados[q['numero']] = j; k = j + 1
            if len(achados) > melhor[0]: melhor = (len(achados), est, achados)
        _, est, ach = melhor
        saida = []; textos = {}; ng = 0; grupo = None
        ordem = sorted(ach.items(), key=lambda z: z[1])
        ce = all(q['gabarito'] in ('C', 'E', None) for q in qs)
        pend = []
        if ce and ordem:
            k0 = ordem[0][1]; pend = [l for l in ls[:k0] if l[3:] == ls[k0][3:] and not LIXO.match(l[2])]
        for i, (n, k) in enumerate(ordem):
            q = next(x for x in qs if x['numero'] == n)
            if ce and pend: ng += 1; grupo = f'g{ng}'; textos[grupo] = juntar([x[:3] for x in pend]); pend = []
            fim = ordem[i + 1][1] if i + 1 < len(ordem) else len(ls)
            m = cab(n, ls[k][2], est); margem = ls[k][0]
            b = [(ls[k][0] + (27 if ce else 0), ls[k][1], m[1])] if m[1] else []
            c = [x for x in ls[k + 1:fim] if not LIXO.match(x[2])]
            if ce:
                corpo = []
                for j, x in enumerate(c):
                    recuo = j + 1 < len(c) and c[j + 1][3:] == x[3:] and x[0] > 36 and c[j + 1][0] <= 12
                    if x[0] <= 12 or recuo: pend = c[j:]; break
                    corpo.append(x)
                b += [x[:3] for x in corpo]; enun, alt, resto = b, [], []
            else:
                b += [x[:3] for x in c]; enun, alt, resto = alternativas(b)
            r = dict(numero=n, pagina=ls[k][3])
            if grupo: r['grupo'] = grupo
            r['enunciado'] = juntar(enun)
            if alt: r['alternativas'] = alt
            if resto: r['resto'] = juntar(resto)
            tudo = r['enunciado'] + ' '.join(a['texto'] for a in alt)
            av = []
            if not ce and len(alt) != 5: av.append(f'{len(alt)} alternativas')
            if any(not a['texto'] for a in alt): av.append('alternativa vazia')
            if re.search(r'[\u0080-\u00a0\u0600-\u0fff\ue000-\uf8ff\ufffdÿ]', tudo): av.append('caractere quebrado')
            if re.search(r'figura|gráfico|esquema|imagem|ilustra|estrutura[s]? (a|abaixo|seg|apres)|representad[ao]s? (a|abaixo)|mostrad', tudo, re.I): av.append('figura?')
            if re.search(r'https?:|www\.|Dispon[ií]vel em|\(adaptad|Internet:|In: |[A-Z]{3,}, [A-Z]\.', tudo): av.append('terceiros?')
            if len(re.findall(r'\n[^\n]{1,14}(?=\n)', tudo)) > 4: av.append('linhas soltas')
            if q.get('igualA'): r['igualA'] = q['igualA']
            if av: r['avisos'] = av
            saida.append(r)
        json.dump(dict(prova=pid, textos=textos, questoes=saida), open(RASC / f'{pid}.json', 'w'), ensure_ascii=False, indent=1)
        falta = [n for n in nums if n not in ach]; from collections import Counter
        print(pid, est, f'{len(ach)}/{len(nums)}', 'grupos', ng, 'faltam', falta, dict(Counter(a for x in saida for a in x.get('avisos', []))))

if __name__ == '__main__': main()
