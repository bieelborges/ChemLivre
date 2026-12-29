// Modelo puro do módulo 13 de Físico-Química: reações em sequência, ordens, relaxação, Lindemann, ramificação e rendimento quântico.
/** A → I → P, primeira ordem nos dois passos, [A]₀ = 1. */
export function perfil(ka: number, kb: number, t: number) {
  const a = Math.exp(-ka * t), i = Math.abs(ka - kb) < 1e-6 ? ka * t * a : (ka / (kb - ka)) * (a - Math.exp(-kb * t));
  return { a, i, p: 1 - a - i };
}
export const tMax = (ka: number, kb: number) => (Math.abs(ka - kb) < 1e-6 ? 1 / ka : Math.log(ka / kb) / (ka - kb));
/** Concentração (inicial 1) numa reação de ordem 0, 1 ou 2, com k tal que reste `r` em t = 1. */
export function conc(ordem: 0 | 1 | 2, t: number, r = 0.15): number { return ordem === 0 ? 1 - (1 - r) * t : ordem === 1 ? r ** t : 1 / (1 + (1 / r - 1) * t); }
/** Régua do eixo: q = 1 dá [A], q = 0 dá ln[A], q = −1 dá −1/[A] (a menos de constantes). */
export const regua = (a: number, q: number) => (Math.abs(q) < 1e-9 ? Math.log(a) : (a ** q - 1) / q);
/** Maior desvio da reta entre as pontas, em fração da altura. */
export function curvatura(ordem: 0 | 1 | 2, q: number): number { const y = Array.from({ length: 11 }, (_, i) => regua(conc(ordem, i / 10), q)), h = y[0] - y[10]; return Math.max(...y.map((v, i) => Math.abs((y[0] - v) / h - i / 10))); }
/** Desvio do equilíbrio depois de um salto. */
export const relaxa = (x0: number, ka: number, kb: number, t: number) => x0 * Math.exp(-(ka + kb) * t);
/** Lindemann–Hinshelwood: velocidade, fração que quebra e ordem aparente. */
export function lindemann(A: number, ka = 1, kd = 1, kb = 10) { const f = kb / (kb + kd * A); return { v: ka * A * A * f, quebra: f, ordem: 1 + f }; }
/** Saldo de radicais: ramificação menos perdas na parede (1/p) e no terceiro corpo (p). p em unidades relativas. */
export const saldo = (p: number) => 1.1 - 3 / p - p / 30;
export const explode = (p: number) => saldo(p) > 0;
/** Rendimentos quânticos: cada processo sobre a soma de todos. */
export function rendimentos(k: number[]) { const s = k.reduce((a, b) => a + b, 0); return k.map((x) => (s ? x / s : 0)); }
