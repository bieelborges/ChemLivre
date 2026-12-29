// Modelo puro do módulo 12 de Físico-Química: H₂⁺ por combinação de orbitais, forças de um elétron, HF variacional e Hückel.
import dados from '../data/fisico-quimica-12-estrutura-eletronica-molecular.json';
export { dados };
const H = dados.h2mais;
/** Integrais de H₂⁺ com R em raios de Bohr (Atkins, p. 371). */
export const sobreposicao = (R: number) => (1 + R + (R * R) / 3) * Math.exp(-R);
/** Energia em eV, em relação aos átomos separados; pm. */
export function energiaH2(pm: number, sinal: 1 | -1 = 1): number {
  const R = pm / H.a0_pm, j = (1 - (1 + R) * Math.exp(-2 * R)) / R, k = (1 + R) * Math.exp(-R);
  return H.hartree_eV * (1 / R - (j + sinal * k) / (1 + sinal * sobreposicao(R)));
}
/** Densidade ψ² relativa num ponto (pm), com os prótons em (0,0) e (R,0). */
export function densidade(x: number, y: number, Rpm: number): number {
  const a = Math.exp(-Math.hypot(x, y) / H.a0_pm), b = Math.exp(-Math.hypot(x - Rpm, y) / H.a0_pm);
  return (a + b) ** 2 / (2 * (1 + sobreposicao(Rpm / H.a0_pm)));
}
/** Força que um elétron em (x,y) faz para juntar os prótons em (0,0) e (1,0); a repulsão entre eles vale 2 nesta escala. */
export function junta(x: number, y: number): number {
  const c = (r: number) => Math.max(r, 0.15) ** 3;
  return x / c(Math.hypot(x, y)) + (1 - x) / c(Math.hypot(1 - x, y));
}
/** Energia (eV) do par em HF quando a fração p da nuvem está no F, sem sobreposição. */
export const energiaHF = (p: number) => { const h = dados.hf; return h.H_eV * (1 - p) + h.F_eV * p + 2 * h.beta_eV * Math.sqrt(p * (1 - p)); };
export const fundoHF = () => { const h = dados.hf, m = (h.H_eV + h.F_eV) / 2, d = (h.H_eV - h.F_eV) / 2; return m - Math.hypot(d, h.beta_eV); };
/** Autovalores de uma matriz simétrica (Jacobi), em ordem decrescente. */
export function autovalores(m: number[][]): number[] {
  const a = m.map((l) => [...l]), n = a.length;
  for (let v = 0; v < 40; v++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
    if (Math.abs(a[p][q]) < 1e-12) continue;
    const t = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(t), s = Math.sin(t);
    for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
    for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
  }
  return a.map((l, i) => l[i]).sort((x, y) => y - x);
}
/** Níveis de Hückel de uma cadeia de n carbonos, com as pontas ligadas com força `fecho` (0 a 1). E = α + xβ. */
export function niveis(n: number, fecho = 0): number[] {
  const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (Math.abs(i - j) === 1 ? 1 : 0)));
  m[0][n - 1] += fecho; m[n - 1][0] += fecho;
  return autovalores(m);
}
/** Ganho (kJ/mol) sobre n/2 duplas isoladas. */
export const ganho = (n: number, fecho = 0) => (2 * niveis(n, fecho).slice(0, n / 2).reduce((s, x) => s + x, 0) - n) * dados.huckel.beta_kJ;
/** Os quatro orbitais π do butadieno. */
export const BUTADIENO = [
  { s: '++++', x: 1.62, c: [0.372, 0.602, 0.602, 0.372] },
  { s: '++--', x: 0.62, c: [0.602, 0.372, 0.372, 0.602] },
  { s: '+--+', x: -0.62, c: [0.602, 0.372, 0.372, 0.602] },
  { s: '+-+-', x: -1.62, c: [0.372, 0.602, 0.602, 0.372] },
];
/** Índice do orbital com esses sinais (o sinal global não importa), ou −1. */
export function qual(s: number[]): number { const t = s.map((v) => (v * s[0] > 0 ? '+' : '-')).join(''); return BUTADIENO.findIndex((b) => b.s === t); }
