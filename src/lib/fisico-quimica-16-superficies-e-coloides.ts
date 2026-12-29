// Modelo puro do módulo 16 de Físico-Química: energia entre partículas (DLVO), Kelvin, Laplace, monocamada e ângulo de contato.
import dados from '../data/fisico-quimica-16-superficies-e-coloides.json';
export { dados };
const R = 8.314, F = 96485, E0 = 8.854e-12, T = 298.15;
/** Espessura da dupla camada em nm (Atkins 19.46); I em mol/L, tratada como mol/kg. */
export const espessura = (I: number) => 1e9 * Math.sqrt((dados.agua.eps_r * E0 * R * T) / (2 * dados.agua.densidade_kg_m3 * F * F * I));
/** Energia em kT a uma distância s (nm) entre superfícies. */
export const energia = (s: number, I: number) => dados.dlvo.A_kT * Math.exp(-s / espessura(I)) - dados.dlvo.B_kT_nm / Math.max(0.05, s);
/** Topo da barreira: onde fica e quanto mede. */
export function barreira(I: number) {
  let s = 0.2, v = -Infinity;
  for (let q = 0.2; q <= 12; q += 0.02) { const e = energia(q, I); if (e > v) { v = e; s = q; } }
  return { s, v: Math.max(0, v) };
}
/** Até onde um empurrão limitado consegue aproximar as partículas; 0 se passa por cima. */
export function parede(I: number) {
  const b = barreira(I); if (b.v <= dados.dlvo.empurrao_kT) return 0;
  let s = 12; while (s > b.s && energia(s, I) < dados.dlvo.empurrao_kT) s -= 0.02;
  return s;
}
/** Força iônica de um sal MClz por mol de sal: ½(z² + z). */
export const fatorIonico = (z: number) => (z * z + z) / 2;
export const gotasParaCoagular = (z: number) => { let n = 1; while (parede(n * dados.dlvo.gota_M * fatorIonico(z)) > 0 && n < 99) n++; return n; };
/** Kelvin: pressão de vapor de uma gota de raio r (nm), relativa à da superfície plana. */
const Vm = dados.agua.massa_molar_kg / dados.agua.densidade_kg_m3;
const k = (2 * dados.agua.gama_mN_m * 1e-3 * Vm) / (R * T) * 1e9;
export const kelvin = (r: number) => Math.exp(k / r);
export const raioCritico = (S = dados.nuvem.S) => k / Math.log(S);
/** Laplace para cavidade: 2γ/r, em Pa, com r em mm. */
export const laplace = (rmm: number) => (2 * dados.agua.gama_mN_m * 1e-3) / (rmm * 1e-3);
export function interpola(p: number[][], a: number) {
  for (let i = 1; i < p.length; i++) if (a >= p[i][0]) return p[i][1] + ((a - p[i][0]) / (p[i - 1][0] - p[i][0])) * (p[i - 1][1] - p[i][1]);
  return p[p.length - 1][1];
}
/** Ângulo de contato em rad para n gotas de sabão: cos θ = w/γ − 1. */
export const gamaSabao = (n: number) => dados.sabao.gama[Math.min(n, dados.sabao.gama.length - 1)];
export const angulo = (n: number) => Math.acos(dados.sabao.adesao / gamaSabao(n) - 1);
