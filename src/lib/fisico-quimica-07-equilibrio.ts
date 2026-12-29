// Modelo puro do módulo 7 de Físico-Química: G ao longo da reação, Q e K, compressão, van 't Hoff, óxidos com carvão e níveis de energia.
import dados from '../data/fisico-quimica-07-equilibrio.json';
export { dados };
export const R = 8.3145e-3; // kJ/(K mol)
const xlnx = (x: number) => (x <= 0 ? 0 : x * Math.log(x));

/** A ⇌ B, 1 mol, 1 bar: G em relação a A puro (kJ), com ou sem a entropia de mistura. */
export const G = (xi: number, dG0: number, mistura = true, T = 298) => xi * dG0 + (mistura ? R * T * (xlnx(xi) + xlnx(1 - xi)) : 0);
/** Inclinação ΔrG = ΔrG° + RT ln Q, com Q = ξ/(1 − ξ). */
export const inclinacao = (xi: number, dG0: number, mistura = true, T = 298) => dG0 + (mistura ? R * T * Math.log(xi / (1 - xi)) : 0);
export const K = (dG0: number, T = 298) => Math.exp(-dG0 / (R * T));
export const fundo = (dG0: number, T = 298) => { const k = K(dG0, T); return k / (1 + k); };

export interface P3 { n: number; h: number; a: number }
export const Qnh3 = (p: P3) => p.a ** 2 / (p.n * p.h ** 3);
/** Pressões de equilíbrio a T e V constantes, por bisseção no avanço (bar). */
export function reagir(p: P3, k = dados.amonia.K500): P3 {
  let lo = -p.a / 2 + 1e-9, hi = Math.min(p.n, p.h / 3) - 1e-9;
  const em = (x: number): P3 => ({ n: p.n - x, h: p.h - 3 * x, a: p.a + 2 * x });
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Qnh3(em(m)) < k) lo = m; else hi = m; }
  return em((lo + hi) / 2);
}
/** Fração de N₂O₄ dissociada; c = pressão que o N₂O₄ teria nesse volume se nada se partisse (bar). */
export const alfa = (c: number, k = dados.n2o4.K298) => (-k + Math.sqrt(k * k + 16 * c * k)) / (8 * c);
/** A mesma fração a partir da pressão total (Atkins, eq. 7.22). */
export const alfaP = (p: number, k = dados.n2o4.K298) => 1 / Math.sqrt(1 + (4 * p) / k);
export const vantHoff = (k1: number, T1: number, T2: number, dH: number) => k1 * Math.exp((-dH / R) * (1 / T2 - 1 / T1));

/** MO + C → M + CO, por mol de CO: ΔH, ΔS e temperatura em que ΔG = 0. */
export function reducao(id: string) {
  const o = dados.oxidos.itens.find((x) => x.id === id)!, dH = dados.co.dH - o.dH / o.o, dG298 = dados.co.dG - o.dG / o.o, dS = (dH - dG298) / 298.15;
  return { ...o, dH, dS, T0: dH / dS, dH0: o.dH / o.o, dG0: o.dG / o.o }; // dH0, dG0: formação do óxido por mol de O
}
/** ΔG de formação por mol de O, em função de T, com ΔH e ΔS de 298 K. */
export const formacao = (dH: number, dG: number, T: number) => dH - (T * (dH - dG)) / 298.15;

/** Fração em B: escadas de degraus iguais; A de passo 1, B começa em E0 com passo sB (unidades de energia; kT na mesma). */
export function fracaoB(kT: number, E0: number, sB: number) { const q = (s: number) => 1 / (1 - Math.exp(-s / kT)); const b = Math.exp(-E0 / kT) * q(sB), a = q(1); return b / (a + b); }
