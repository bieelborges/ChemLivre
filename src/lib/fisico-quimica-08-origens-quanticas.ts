// Modelo puro do módulo 8 de Físico-Química: Planck, efeito fotoelétrico, de Broglie, Born e Heisenberg.
import dados from '../data/fisico-quimica-08-origens-quanticas.json';
export { dados };
const { h_Js: h, c_m_s: c, k_J_K: k, e_C: e, me_kg: me, mn_kg: mn } = dados.constantes;
/** Densidade de energia por comprimento de onda (J/m⁴). `f` encolhe o pacote: f = 0 é a física clássica (Rayleigh–Jeans). */
export function planck(nm: number, T: number, f = 1) {
  const l = nm * 1e-9;
  if (f < 1e-4) return (8 * Math.PI * k * T) / l ** 4;
  return ((8 * Math.PI * f * h * c) / l ** 5) / Math.expm1((f * h * c) / (l * k * T));
}
/** Posição do máximo (nm): λT = hc/(4,965 k). */
export const lambdaMax = (T: number) => ((h * c) / (4.965114 * k * T)) * 1e9;
/** Cor aproximada de um corpo negro na tela: Planck em 610, 550 e 465 nm, pelo maior dos três; o brilho cai abaixo de 1000 K. */
export function corDoForno(T: number) {
  const v = [610, 550, 465].map((l) => planck(l, T)), m = Math.max(...v), b = Math.min(1, Math.max(0, (T - 600) / 700));
  return `rgb(${v.map((x) => Math.round(255 * b * (x / m) ** 0.6)).join(' ')})`;
}
export const energiaFoton = (nm: number) => (h * c) / (nm * 1e-9) / e;
/** Energia cinética máxima (eV); negativa = nenhum elétron sai. */
export const cinetica = (nm: number, phi: number) => energiaFoton(nm) - phi;
export const limiar = (phi: number) => (h * c) / (phi * e) * 1e9;
/** Comprimento de onda (pm) de um elétron acelerado por V volts, sem correção relativística. */
export const lambdaEletron = (V: number) => (h / Math.sqrt(2 * me * e * V)) * 1e12;
export const lambdaNeutron = (T: number) => (h / Math.sqrt(2 * mn * k * T)) * 1e12;
export const lambdaBola = (m: number, kmh: number) => h / (m * (kmh / 3.6));
/** Raio do anel (mm) para planos hkl do ouro, com a tela a D mm: Bragg, desvio 2θ. */
export function anel(lpm: number, hkl: [number, number, number], D = 300) {
  const d = dados.ouro.a_pm / Math.hypot(...hkl), s = lpm / (2 * d);
  return s >= 1 ? NaN : D * Math.tan(2 * Math.asin(s));
}
export const AN_OURO: [number, number, number][] = [[1, 1, 1], [2, 0, 0], [2, 2, 0], [3, 1, 1]];
/** Δv mínimo (km/s) de um elétron com Δx em pm: Δp Δx = ħ/2. */
export const deltaV = (pm: number, m = me) => h / (4 * Math.PI * m * pm * 1e-12) / 1000;
/** Onda de exemplo da cena de Born: dois lobos, um positivo e um negativo menor (não normalizada). */
export const psi = (x: number) => Math.exp(-(((x - 0.32) / 0.1) ** 2)) - 0.75 * Math.exp(-(((x - 0.7) / 0.08) ** 2));
const N = 2000, AREA = Array.from({ length: N }, (_, i) => psi((i + 0.5) / N) ** 2).reduce((s, v) => s + v, 0) / N;
/** Probabilidade de achar a partícula entre a e b (0 a 1). */
export function prob(a: number, b: number) { let s = 0; const n = 400, d = (b - a) / n; for (let i = 0; i < n; i++) s += psi(a + (i + 0.5) * d) ** 2 * d; return s / AREA; }
/** Sorteio pela regra de Born com um gerador de sementes, para a figura e o teste darem o mesmo. */
export function sortear(n: number, semente = 1) {
  let s = semente; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), o: number[] = [];
  while (o.length < n) { const x = r(); if (r() < psi(x) ** 2) o.push(x); }
  return o;
}
