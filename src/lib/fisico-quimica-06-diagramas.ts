// Modelo puro do módulo 6 de Físico-Química: curvas T–x medidas, alavanca, pratos, camadas, liga e triângulo.
import dados from '../data/fisico-quimica-06-diagramas.json';
import { CURVA, DOMO, xy, type Comp, type Ramo } from '../lab/modelos/diagrama-ternario';
export { dados, DOMO, xy, type Comp };

/** Interpola a coluna `c` de uma tabela em função da coluna `por` (monótona no trecho dado). */
export function interp(p: number[][], por: number, c: number, v: number): number {
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i][por], b = p[i + 1][por];
    if ((v - a) * (v - b) <= 0 && a !== b) return p[i][c] + ((p[i + 1][c] - p[i][c]) * (v - a)) / (b - a);
  }
  return Math.abs(v - p[0][por]) < Math.abs(v - p[p.length - 1][por]) ? p[0][c] : p[p.length - 1][c];
}
// ---------- 1 e 3. Destilação ----------
export const vaporDe = (p: number[][], x: number) => interp(p, 1, 2, x);
export const ebulicao = (p: number[][], x: number) => interp(p, 1, 0, x);
/** Composições do líquido em cada prato, começando no balão. */
export const pratos = (p: number[][], z: number, n: number) => { const r = [z]; for (let i = 0; i < n; i++) r.push(vaporDe(p, r[i])); return r; };
export const azeotropo = (() => { // cruzamento x = y entre dois pontos medidos
  const p = dados.butanol_clorobenzeno.pontos;
  for (let i = 1; i < p.length - 2; i++) { const d = p[i][2] - p[i][1], e = p[i + 1][2] - p[i + 1][1]; if (d * e < 0) return p[i][1] + ((p[i + 1][1] - p[i][1]) * d) / (d - e); }
  return NaN;
})();

// ---------- 2. Alavanca ----------
/** Fração da fase cuja composição é `a`, com o total em `z`. */
export const alavanca = (a: number, b: number, z: number) => (b - z) / (b - a);
export function liquidoVapor(p: number[][], z: number, T: number) {
  const Tb = ebulicao(p, z), x = interp(p, 0, 1, T), y = interp(p, 0, 2, T), To = interp(p, 2, 0, z);
  if (T <= Tb) return { x: z, y: vaporDe(p, z), liq: 1, fases: 1 };
  if (T >= To) return { x: interp(p, 2, 1, z), y: z, liq: 0, fases: 1 };
  return { x, y, liq: alavanca(x, y, z), fases: 2 };
}

// ---------- 4. Duas camadas ----------
const D = dados.dma_heptano.pontos;
export function camadas(z: number, T: number) {
  const t = Math.min(T, 310), a = interp(D, 0, 1, t), b = interp(D, 0, 2, t);
  return T >= 310 || z <= a || z >= b ? { fases: 1, a: z, b: z, cima: 1 } : { fases: 2, a, b, cima: alavanca(a, b, z) };
}

// ---------- 5. Liga ----------
const S = dados.solda, E = S.eutetico;
export const liquidus = (w: number) => (w <= E.w_Sn ? S.fusao_Pb + ((E.T - S.fusao_Pb) * w) / E.w_Sn : E.T + ((S.fusao_Sn - E.T) * (w - E.w_Sn)) / (100 - E.w_Sn));
/** Líquido restante (fração da massa) e composição dele à temperatura T. */
export function liga(w: number, T: number) {
  if (T >= liquidus(w)) return { liq: 1, wl: w, solido: '' };
  if (T < E.T) return { liq: 0, wl: E.w_Sn, solido: 'ambos' };
  const wl = w < E.w_Sn ? (E.w_Sn * (S.fusao_Pb - T)) / (S.fusao_Pb - E.T) : 100 - ((100 - E.w_Sn) * (S.fusao_Sn - T)) / (S.fusao_Sn - E.T);
  return w < E.w_Sn ? { liq: w / wl, wl, solido: 'chumbo' } : { liq: (100 - w) / (100 - wl), wl, solido: 'estanho' };
}
/** Líquido que chega aos 183 °C: quanto maior, mais longa a parada. */
export const noEutetico = (w: number) => (w <= E.w_Sn ? w / E.w_Sn : (100 - w) / (100 - E.w_Sn));
/** Curva de resfriamento esquemática: [tempo, T], com inclinação menor enquanto cristaliza e parada no eutético. */
export function resfriar(w: number, T0 = 350): { t: number; T: number }[] {
  const L = Math.max(liquidus(w), E.T), t1 = (T0 - L) / 22, t2 = t1 + (L - E.T) / 11, t3 = t2 + 4.5 * noEutetico(w);
  // metal puro: parada na própria fusão, sem eutético
  if (w === 0 || w === 100) return [{ t: 0, T: T0 }, { t: t1, T: L }, { t: t1 + 4.5, T: L }, { t: t1 + 4.5 + (L - 120) / 22, T: 120 }];
  return [{ t: 0, T: T0 }, { t: t1, T: L }, { t: t2, T: E.T }, { t: t3, T: E.T }, { t: t3 + (E.T - 120) / 22, T: 120 }];
}
export const naCurvaT = (c: { t: number; T: number }[], t: number) => { for (let i = 0; i < c.length - 1; i++) if (t <= c[i + 1].t) return c[i].T + ((c[i + 1].T - c[i].T) * (t - c[i].t)) / (c[i + 1].t - c[i].t || 1); return c[c.length - 1].T; };

// ---------- 6. Triângulo ----------
/** Ponto da curva de turvação com fração de ácido `a`. */
function comAcido(ramo: Ramo, a: number): Comp {
  const c = CURVA[ramo]; let i = 0; while (i < c.length - 2 && c[i + 1][0] < a) i++;
  const t = (a - c[i][0]) / (c[i + 1][0] - c[i][0]); return [0, 1, 2].map((k) => c[i][k] + (c[i + 1][k] - c[i][k]) * t) as Comp;
}
const RAZAO = 0.9, A_MAX = 0.19;
export const amarracao = (a: number): [Comp, Comp] => [comAcido('aq', a), comAcido('org', a * RAZAO)];
/** Fases da mistura m: duas camadas quando uma linha de amarração passa por ela entre as duas pontas. */
export function ternario(m: Comp): { fases: number; aq?: Comp; org?: Comp; massaAq?: number } {
  const [px, py] = xy(m); let lo = 0, hi = A_MAX;
  const acima = (a: number) => { const [p, q] = amarracao(a).map(xy); return py - (p[1] + ((q[1] - p[1]) * (px - p[0])) / (q[0] - p[0])); };
  if (acima(hi) > 0) return { fases: 1 };
  for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (acima(c) > 0) lo = c; else hi = c; }
  const [aq, org] = amarracao(lo), p = xy(aq), q = xy(org);
  if (px <= p[0] || px >= q[0]) return { fases: 1 };
  return { fases: 2, aq, org, massaAq: alavanca(p[0], q[0], px) };
}
export const misturar = (g: Comp): Comp => { const t = g[0] + g[1] + g[2]; return [g[0] / t, g[1] / t, g[2] / t]; };
