// Modelo puro do módulo 10 de Físico-Química: oscilador harmônico, Morse, rotor rígido e ramos P e R.
import dados from '../data/fisico-quimica-10-oscilador-e-rotor.json';
export { dados };
const K = dados.constantes, H = dados.hcl;
/** Função de onda do oscilador em y = x/α (sem normalizar em x, com ∫ψ²dy = 1). */
export function psi(v: number, y: number) { let a = 1, b = 2 * y; if (v === 0) b = a; for (let n = 1; n < v; n++) [a, b] = [b, 2 * y * b - 2 * n * a]; let f = 1; for (let n = 2; n <= v; n++) f *= n; return ((v === 0 ? 1 : b) * Math.exp((-y * y) / 2)) / Math.sqrt(2 ** v * f * Math.sqrt(Math.PI)); }
export const limite = (v: number) => Math.sqrt(2 * v + 1);
/** Probabilidade de estar além do limite clássico (os dois lados). */
export function fora(v: number) { const L = limite(v); let s = 0; const n = 2000, h = (2 * L) / n; for (let i = 0; i <= n; i++) s += psi(v, -L + i * h) ** 2 * (i === 0 || i === n ? 0.5 : 1); return 1 - s * h; }
/** Energia de dissociação do fundo do poço (cm⁻¹), para o HCl. */
export const De = H.D0_kJ * 1000 / K.hc_NA_J_cm_mol + H.nu_cm / 2;
/** Nível v (cm⁻¹) com a fração q de anarmonicidade (0 = parábola, 1 = Morse do HCl). */
export const nivelMorse = (v: number, q: number) => H.nu_cm * (v + 0.5) - (q * H.nu_cm ** 2 * (v + 0.5) ** 2) / (4 * De);
/** Potencial (cm⁻¹) em função do deslocamento x (pm). */
export function potencial(x: number, q: number) { const D = De / Math.max(q, 1e-6), c = (H.k_N_m * 1e-24) / (K.h_Js * K.c_cm_s) / 2; if (q < 1e-4) return c * x * x; const a = Math.sqrt(c / D); return D * (1 - Math.exp(-a * x)) ** 2; }
/** Constante rotacional (cm⁻¹) para uma ligação de R pm. */
export const rotacional = (R: number, m1 = H.m1_u, m2 = H.m2_u) => K.h_Js / (8 * Math.PI ** 2 * K.c_cm_s * ((m1 * m2) / (m1 + m2)) * K.u_kg * (R * 1e-12) ** 2);
export const rotor = (J: number, B = H.B_cm) => B * J * (J + 1);
/** Fração de moléculas em cada J a T (K). */
export function lotacao(T: number, B = H.B_cm, n = 26) { const p = Array.from({ length: n }, (_, J) => (2 * J + 1) * Math.exp(-rotor(J, B) / (K.k_cm_K * T))), s = p.reduce((a, b) => a + b, 0); return p.map((x) => x / s); }
/** Deslocamento (cm⁻¹) da linha J → J' em relação ao centro da banda; null se proibida. */
export const linha = (J: number, J2: number, B = H.B_cm) => (Math.abs(J2 - J) === 1 ? rotor(J2, B) - rotor(J, B) : null);
export const paraKJ = (cm: number) => (cm * K.hc_NA_J_cm_mol) / 1000;
