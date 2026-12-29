// Modelo puro do módulo 14 de Físico-Química: arpão, difusão, superfície de energia, Eyring, Langmuir e disputa por lugares.
import dados from '../data/fisico-quimica-14-dinamica-eyring-e-catalise.json';
export { dados };
export const R = 8.314462, KB = 1.380649e-23, H = 6.62607e-34;
const COULOMB = 138935; // e²·N_A/(4πε₀), em kJ·pm/mol
/** Energia para o elétron saltar do metal ao halogênio à distância r (kJ/mol). */
export const custo = (I: number, Eea: number, r: number) => I - Eea - COULOMB / r;
export const rSalto = (I: number, Eea: number) => COULOMB / (I - Eea);
export const esterico = (I: number, Eea: number, d: number) => (rSalto(I, Eea) / d) ** 2;
/** Constante de encontro por difusão, dm³ mol⁻¹ s⁻¹ (viscosidade em mPa·s). */
export const kDif = (T: number, visc: number) => ((8 * R * T) / (3 * visc * 1e-3)) * 1000;
/** Velocidade em solução: encontrar, separar-se ou reagir. Saída do par e fator 10¹³ são ilustrativos. */
export const kSol = (Ea: number, visc: number, T = 298) => { const kd = kDif(T, visc), sai = kd, ka = 1e13 * Math.exp((-Ea * 1000) / (R * T)); return { k: (ka * kd) / (ka + sai), chance: ka / (ka + sai) }; };
/** Superfície de energia de H + H₂ em linha (modelo LEPS, só para a forma), kJ/mol acima dos reagentes; distâncias em Å. */
export function superficie(ab: number, bc: number): number {
  const D = 458, b = 1.9426, S = 0.13;
  const q = [ab, bc, ab + bc].map((r) => { const e = Math.exp(-b * (r - 0.7413)), s = D * (e * e - 2 * e), t = (D / 2) * (e * e + 2 * e); return [((1 + S) * s + (1 - S) * t) / 2, ((1 + S) * s - (1 - S) * t) / 2]; });
  const [x, y, z] = q.map((v) => v[1]);
  return (q[0][0] + q[1][0] + q[2][0] - Math.sqrt(((x - y) ** 2 + (y - z) ** 2 + (x - z) ** 2) / 2)) / (1 + S) + D;
}
export const SELA = 42.7;
export const lnkT = (dH: number, dS: number, T: number) => Math.log(KB / H) + dS / R - (dH * 1000) / (R * T);
/** ΔH‡ e ΔS‡ a partir dos parâmetros de Arrhenius (estado-padrão 1 mol/L na de segunda ordem). */
export function ativacao(A: number, Ea: number, ordem: number, T: number) { return { dH: Ea - (ordem * R * T) / 1000, dS: R * (Math.log((A * H) / (KB * T)) - ordem) }; }
export const theta = (K: number, p: number) => (K * p) / (1 + K * p);
/** Ajuste de p/V × p (reta de Langmuir). */
export function ajuste(p: number[], V: number[]) {
  const n = p.length, y = p.map((v, i) => v / V[i]), mx = p.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
  const m = p.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / p.reduce((a, v) => a + (v - mx) ** 2, 0), c = my - m * mx;
  return { Vmax: 1 / m, K: m / c };
}
/** Dois gases no mesmo piso, em pressões reduzidas a = K·p: frações ocupadas e velocidade relativa ao máximo possível. */
export const disputa = (a: number, b: number) => { const d = 1 + a + b; return { A: a / d, B: b / d, livre: 1 / d, v: (a * b) / (d * d) }; };
