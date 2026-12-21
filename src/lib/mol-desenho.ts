// mol-desenho.ts — desenha um molfile 2D (V2000) no estilo do Chem Livre (docs/regras/ESTILO_ILUSTRACAO.md, registro C).
// Feito por engenharia reversa do desenho do ReShiki (estilo ACS: ligação de espessura única, rótulo só em heteroátomo,
// ligação cortada junto ao rótulo, dupla interna no anel, cunha cheia e tracejada), com a identidade do site:
// cores por elemento em tokens (nunca hex), rótulos em Chem Livre Sans, metade da ligação na cor do heteroátomo,
// halo da cor da superfície atrás dos rótulos e subscritos/cargas em Geist Mono. Funciona nos dois temas.
export interface No { el: string; x: number; y: number; carga: number }
export interface Lig { a: number; b: number; ordem: number; estereo: number }

const L = 30; // comprimento de ligação em unidades do viewBox
const ESPESSURA = 2.2;
const COR: Record<string, string> = {
  C: 'var(--texto)', H: 'var(--texto-secundario)', O: 'var(--coordenacao)', N: 'var(--destaque)',
  F: 'var(--acidos)', Cl: 'var(--acidos)', Br: 'var(--elementos)', I: 'var(--redox)',
  S: 'var(--solidos)', P: 'var(--elementos)', B: 'var(--elementos)',
};
const VALENCIA: Record<string, number> = { C: 4, N: 3, O: 2, S: 2, P: 3, F: 1, Cl: 1, Br: 1, I: 1, B: 3, H: 1 };
const cor = (el: string) => COR[el] ?? 'var(--redox)';
const num = (n: number) => +n.toFixed(2);

export function lerMol(mol: string): { nos: No[]; ligs: Lig[] } {
  const ln = mol.split(/\r?\n/);
  const nA = parseInt(ln[3].slice(0, 3), 10), nL = parseInt(ln[3].slice(3, 6), 10);
  const nos: No[] = [];
  for (let i = 0; i < nA; i++) {
    const l = ln[4 + i];
    nos.push({ x: parseFloat(l.slice(0, 10)), y: -parseFloat(l.slice(10, 20)), el: l.slice(31, 34).trim(), carga: 0 });
  }
  const ligs: Lig[] = [];
  for (let i = 0; i < nL; i++) {
    const l = ln[4 + nA + i];
    ligs.push({ a: parseInt(l.slice(0, 3), 10) - 1, b: parseInt(l.slice(3, 6), 10) - 1, ordem: parseInt(l.slice(6, 9), 10), estereo: parseInt(l.slice(9, 12), 10) || 0 });
  }
  for (const l of ln.slice(4 + nA + nL)) {
    if (!l.startsWith('M  CHG')) continue;
    const p = l.trim().split(/\s+/).slice(3);
    for (let k = 0; k + 1 < p.length; k += 2) nos[parseInt(p[k], 10) - 1].carga = parseInt(p[k + 1], 10);
  }
  return { nos, ligs };
}

export function desenharMol(mol: string): { svg: string; largura: number; altura: number } {
  const { nos, ligs } = lerMol(mol);
  const viz = nos.map(() => [] as { j: number; lig: Lig }[]);
  ligs.forEach((g) => { viz[g.a].push({ j: g.b, lig: g }); viz[g.b].push({ j: g.a, lig: g }); });
  const soma = viz.map((v) => v.reduce((s, { lig }) => s + lig.ordem, 0));
  const nH = nos.map((n, i) => (n.el === 'C' ? 0 : Math.max(0, (VALENCIA[n.el] ?? 0) - soma[i] + (n.el === 'N' || n.el === 'P' ? n.carga : n.el === 'O' || n.el === 'S' ? n.carga : 0) * (n.el === 'B' ? -1 : 1))));
  const rotulado = nos.map((n, i) => n.el !== 'C' || viz[i].length === 0 || n.carga !== 0);
  const esc = L / 1.5;
  const P = nos.map((n) => ({ x: n.x * esc, y: n.y * esc }));

  // anéis (para decidir o lado da ligação dupla): arestas que estão em algum ciclo
  const emCiclo = (g: Lig) => {
    const vis = new Set<number>([g.a]); const fila = [g.a];
    while (fila.length) { const u = fila.shift()!; for (const { j, lig } of viz[u]) { if (lig === g || vis.has(j)) continue; vis.add(j); fila.push(j); } }
    return vis.has(g.b);
  };

  const corpo: string[] = [];
  const topo: string[] = [];
  const dir = (i: number, j: number) => { const dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy) || 1; return { ux: dx / d, uy: dy / d, d }; };
  const folga = (i: number) => (rotulado[i] ? (nos[i].el.length > 1 ? 11 : 8.5) : 0);
  const traco = (x1: number, y1: number, x2: number, y2: number, ea: string, eb: string, extra = '') => {
    if (ea === eb) return corpo.push(`<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke="${cor(ea)}"${extra}/>`);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    corpo.push(`<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(mx)}" y2="${num(my)}" stroke="${cor(ea)}"${extra}/>`);
    corpo.push(`<line x1="${num(mx)}" y1="${num(my)}" x2="${num(x2)}" y2="${num(y2)}" stroke="${cor(eb)}"${extra}/>`);
  };

  for (const g of ligs) {
    const { ux, uy } = dir(g.a, g.b);
    const fa = folga(g.a), fb = folga(g.b);
    const ax = P[g.a].x + ux * fa, ay = P[g.a].y + uy * fa, bx = P[g.b].x - ux * fb, by = P[g.b].y - uy * fb;
    const ea = nos[g.a].el, eb = nos[g.b].el;
    const nx = -uy, ny = ux;
    if (g.ordem === 1 && g.estereo === 1) { // cunha cheia: estreita em a, larga em b
      const w = 4.2;
      corpo.push(`<polygon points="${num(ax)},${num(ay)} ${num(bx + nx * w)},${num(by + ny * w)} ${num(bx - nx * w)},${num(by - ny * w)}" fill="${cor(ea)}" stroke="none"/>`);
    } else if (g.ordem === 1 && g.estereo === 6) { // tracejada
      const n = 7;
      for (let k = 1; k <= n; k++) {
        const t = k / (n + 1), w = 0.6 + 3.8 * t, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t;
        traco(cx - nx * w, cy - ny * w, cx + nx * w, cy + ny * w, ea, ea, ' stroke-width="1.6"');
      }
    } else if (g.ordem === 2 || g.ordem === 3) {
      const ciclo = emCiclo(g);
      const lado = (cx: number, cy: number) => viz.flatMap((v, i) => (i === g.a || i === g.b ? v.filter((o) => o.lig !== g) : [])).reduce((s, o) => s + Math.sign((P[o.j].x - cx) * nx + (P[o.j].y - cy) * ny), 0);
      const s = lado(P[g.a].x, P[g.a].y);
      const d = 4.2;
      if (g.ordem === 3) { traco(ax, ay, bx, by, ea, eb); for (const k of [-1, 1]) traco(ax + nx * d * 1.1 * k, ay + ny * d * 1.1 * k, bx + nx * d * 1.1 * k, by + ny * d * 1.1 * k, ea, eb); }
      else if (s === 0 && !ciclo) { for (const k of [-1, 1]) traco(ax + nx * d * 0.6 * k, ay + ny * d * 0.6 * k, bx + nx * d * 0.6 * k, by + ny * d * 0.6 * k, ea, eb); }
      else { // linha principal + linha interna encurtada, do lado dos vizinhos
        const k = s >= 0 ? 1 : -1, enc = 0.14 * Math.hypot(bx - ax, by - ay);
        traco(ax, ay, bx, by, ea, eb);
        traco(ax + nx * d * 1.5 * k + ux * enc, ay + ny * d * 1.5 * k + uy * enc, bx + nx * d * 1.5 * k - ux * enc, by + ny * d * 1.5 * k - uy * enc, ea, eb);
      }
    } else traco(ax, ay, bx, by, ea, eb);
  }

  // rótulos: heteroátomo + H (à esquerda quando a ligação sai pela direita) e carga em Geist Mono
  const sub = (n: number) => (n > 1 ? `<tspan font-size="10" dy="3.5">${n}</tspan><tspan dy="-3.5"></tspan>` : '');
  nos.forEach((n, i) => {
    if (!rotulado[i]) return;
    const { x, y } = P[i];
    const sai = viz[i].reduce((s, o) => s + (P[o.j].x - x), 0);
    const aEsq = nH[i] > 0 && sai > 6;
    const h = nH[i] > 0 ? `H${sub(nH[i])}` : '';
    const carga = n.carga ? `<tspan font-family="var(--fonte-mono)" font-size="10" dy="-6" dx="1">${n.carga > 0 ? (n.carga > 1 ? n.carga : '') + '+' : (n.carga < -1 ? -n.carga : '') + '−'}</tspan>` : '';
    const ancora = aEsq ? 'end' : 'start';
    const texto = aEsq ? `${h}${n.el}${carga}` : `${n.el}${h}${carga}`;
    const dx = aEsq ? 5.5 : -5.5;
    topo.push(`<text x="${num(x + dx * (n.el.length > 1 ? 1.4 : 1))}" y="${num(y + 5.5)}" text-anchor="${ancora}" fill="${cor(n.el)}" stroke="var(--superficie, #fff)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" font-family="var(--fonte-texto)" font-size="16" font-weight="600">${texto}</text>`);
  });

  const xs = P.map((p) => p.x), ys = P.map((p) => p.y);
  const m = 16;
  const x0 = Math.min(...xs) - m - 6, y0 = Math.min(...ys) - m, w = Math.max(...xs) - Math.min(...xs) + 2 * m + 12, h = Math.max(...ys) - Math.min(...ys) + 2 * m;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${num(x0)} ${num(y0)} ${num(w)} ${num(h)}"><g fill="none" stroke-width="${ESPESSURA}" stroke-linecap="round">${corpo.join('')}</g>${topo.join('')}</svg>`;
  return { svg, largura: w, altura: h };
}
