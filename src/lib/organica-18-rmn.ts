// Modelo puro do módulo 18 de Orgânica: multiplicidade, árvore de acoplamento, DEPT e troca de cadeira.
import dados from '../data/organica-18-rmn.json';
export { dados };
/** Intensidades de um multipleto por n vizinhos equivalentes. */
export function pascal(n: number) { let v = [1]; for (let i = 0; i < n; i++) v = [...v, 0].map((x, k) => x + (v[k - 1] ?? 0)); return v; }
/** Linhas (posição em Hz, intensidade) depois de desdobrar por cada J; linhas coincidentes se somam. */
export function linhas(Js: number[]) {
  let v: [number, number][] = [[0, 1]];
  for (const J of Js) { const m = new Map<number, number>(); for (const [p, a] of v) for (const s of [-1, 1]) { const q = Math.round((p + (s * J) / 2) * 100) / 100; m.set(q, (m.get(q) ?? 0) + a); } v = [...m].sort((a, b) => a[0] - b[0]); }
  return v;
}
export type Tipo = 'C' | 'CH' | 'CH2' | 'CH3';
/** Sinal em cada experimento: [comum, DEPT-90, DEPT-135]. */
export const dept = (t: Tipo) => [1, t === 'CH' ? 1 : 0, t === 'C' ? 0 : t === 'CH2' ? -1 : 1];
/** Trocas de cadeira por segundo (Arrhenius). */
export const trocas = (T: number) => dados.cadeira.A * Math.exp((-dados.cadeira.Ea_kJ * 1000) / (8.314 * T));
/** Forma de linha para troca entre dois lugares iguais separados por dnu (Hz); x em Hz a partir do centro. */
export function forma(x: number, k: number, dnu = dados.cadeira.dnu, R = 25) {
  const w = 2 * Math.PI, a = w * (x - dnu / 2), b = w * (x + dnu / 2), r = R + k; // (r+ia)(r+ib) − k²
  const re = r * r - a * b - k * k, im = r * (a + b), nr = 2 * r + 2 * k, ni = a + b;
  return (nr * re + ni * im) / (re * re + im * im) / 2;
}
