// Modelo puro do módulo 9 de Físico-Química: partícula na caixa (1D e 2D), princípio da correspondência e tunelamento.
import dados from '../data/fisico-quimica-09-caixa-e-tunelamento.json';
export { dados };
const { h_Js: h, c_m_s: c, e_C: e } = dados.constantes, hb = h / (2 * Math.PI);
export const massa = (id: string) => dados.particulas.itens.find((p) => p.id === id)!.m_kg;
/** Energia (eV) do nível n numa caixa de L nm. */
export const nivel = (n: number, L: number, m = massa('e')) => (n * n * h * h) / (8 * m * (L * 1e-9) ** 2) / e;
/** Comprimento de onda (nm) do fóton que leva o elétron de n a n + 1. */
export const fotonSalto = (n: number, L: number) => ((h * c) / ((nivel(n + 1, L) - nivel(n, L)) * e)) * 1e9;
/** ψ² normalizada em x (0 a 1), em unidades de 1/L. */
export const dens = (n: number, x: number) => 2 * Math.sin(n * Math.PI * x) ** 2;
/** Probabilidade de achar a partícula entre 0 e x (fração de L). */
export const ate = (n: number, x: number) => x - Math.sin(2 * Math.PI * n * x) / (2 * Math.PI * n);
/** Energia numa placa a × b, em unidades de h²/8m (lados na mesma unidade). */
export const placa = (nx: number, ny: number, a: number, b: number) => (nx / a) ** 2 + (ny / b) ** 2;
/** κ em 1/nm para uma barreira V − E em eV. */
export const kappa = (dV: number, m = massa('e')) => (Math.sqrt(2 * m * dV * e) / hb) * 1e-9;
/** Probabilidade de atravessar (E < V), equação completa: E, V em eV; L em nm. */
export function transmissao(E: number, V: number, L: number, m = massa('e')) { const k = kappa(V - E, m) * L, r = E / V; if (k > 300) return 0; return 1 / (1 + (Math.exp(k) - Math.exp(-k)) ** 2 / (16 * r * (1 - r))); }
/** log₁₀ de T, sem estourar para partículas pesadas. */
export function logT(E: number, V: number, L: number, m = massa('e')) { const k = kappa(V - E, m) * L, r = E / V; return k < 20 ? Math.log10(transmissao(E, V, L, m)) : Math.log10(16 * r * (1 - r)) - (2 * k) / Math.LN10; }
