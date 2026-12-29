// Modelo puro do módulo 17 de Orgânica: padrões isotópicos, hidrogênios que faltam e transmitância simulada.
import dados from '../data/organica-17-uv-iv-e-massas.json';
export { dados };
export type Hal = 'H' | 'Cl' | 'Br';
/** Alturas relativas de M, M+2 e M+4 (maior = 100) para dois substituintes. */
export function padrao(a: Hal, b: Hal) {
  const p = dados.isotopos[a], q = dados.isotopos[b], v = [p[0] * q[0], p[0] * q[1] + p[1] * q[0], p[1] * q[1]], m = Math.max(...v);
  return v.map((x) => (100 * x) / m);
}
/** Pares de H que faltam em CcHh, com halogênios x e nitrogênios n. */
export const faltam = (c: number, h: number, x = 0, n = 0) => (2 * c + 2 + n - h - x) / 2;
/** H de cada carbono num esqueleto de seis; b[5] fecha o anel. */
export const hidrogenios = (b: number[]) => b.map((x, i) => 4 - x - b[(i + 5) % 6]);
export const cabe = (b: number[]) => hidrogenios(b).every((h) => h >= 0) && (b[5] === 0 || b.every((x, i) => x <= 2 && !(x === 2 && b[(i + 5) % 6] === 2)));
export type Banda = { id: string; l: string; v: number; larg: number; alt: number; faixa: number[] };
export const transmitancia = (v: number, bs: Banda[]) => Math.max(4, 96 - bs.reduce((s, b) => s + b.alt * Math.exp(-(((v - b.v) / b.larg) ** 2)), 0));
/** Massas inteiras: C 12, H 1, O 16. */
export const massa = (c: number, h: number, o = 0) => 12 * c + h + 16 * o;
