// ============================================================
// cineticaArrhenius.ts — relógio iodeto–persulfato: k(T, μ), tempo até o azul, ordens, Arrhenius e Eyring.
// Funções puras; números em src/data/lab/cinetica-arrhenius.json. T em °C na entrada, tempos em s, volumes em mL.
// ============================================================
import d from '../../data/lab/cinetica-arrhenius.json';

const S = d.simulacao, L = d.literatura;
export const { R, kB, h } = L.constantes;
export const EA = L.Ea.valor_kJ_mol;
export const K = (T: number) => T + 273.15;

export interface Mistura {
  /** mL de KI (o resto dos 10 mL é KCl ou água) e de K₂S₂O₈ (o resto é K₂SO₄ ou água) */
  vI: number; vS: number;
  enche: 'sal' | 'agua';
}
export const PADRAO: Mistura = { vI: S.V_padrao_mL, vS: S.V_padrao_mL, enche: 'sal' };
/** concentrações na mistura de 25 mL */
export const concentracoes = (m: Mistura) => ({
  I: (S.C_KI * m.vI) / S.V_total_mL,
  S2O8: (S.C_K2S2O8 * m.vS) / S.V_total_mL,
  tio: (S.C_tio * S.V_tio_mL) / S.V_total_mL,
});
/** força iônica: sal 1:1 conta c; sal 2:1 (K₂S₂O₈, K₂SO₄, Na₂S₂O₃) conta 3c */
export function forcaIonica(m: Mistura): number {
  const c = concentracoes(m), sal = m.enche === 'sal';
  const cheio1 = (S.C_KI * S.V_parte_mL) / S.V_total_mL, cheio2 = (S.C_K2S2O8 * S.V_parte_mL) / S.V_total_mL;
  return (sal ? cheio1 : c.I) + 3 * (sal ? cheio2 : c.S2O8) + 3 * c.tio;
}
const MU_REF = forcaIonica(PADRAO);
/** k a 25 °C: k₀ da literatura com o efeito salino entre z = −2 e z = −1 */
export const k25 = (mu: number) => L.k0.valor_L_mol_s * 10 ** (L.efeito_salino.coeficiente * 2 * (Math.sqrt(mu) / (1 + Math.sqrt(mu))));
export const constante = (T: number, mu = MU_REF) => k25(mu) * Math.exp(((-EA * 1000) / R) * (1 / K(T) - 1 / 298.15));
export const LN_A = Math.log(k25(MU_REF)) + (EA * 1000) / (R * 298.15);
export const DH = EA - (R * 298.15) / 1000;
/** Δ‡S° em J K⁻¹ mol⁻¹, pela equação de Eyring a 25 °C */
export const DS = R * Math.log((k25(MU_REF) * h) / (kB * 298.15)) + (DH * 1000) / 298.15;

/** tempo até o tiossulfato acabar: o iodeto é reposto, então só o persulfato diminui */
export function tempoAteAzul(m: Mistura, T: number): number {
  const c = concentracoes(m);
  return -Math.log(1 - c.tio / 2 / c.S2O8) / (constante(T, forcaIonica(m)) * c.I);
}
export const velocidade = (m: Mistura, dt: number) => concentracoes(m).tio / 2 / dt;
/** k de uma corrida, com ordem 1 para os dois */
export const kDaCorrida = (m: Mistura, dt: number) => { const c = concentracoes(m); return velocidade(m, dt) / (c.I * c.S2O8); };

export interface Ponto { x: number; y: number }
export interface Ajuste { a: number; b: number; r2: number }
export function regressao(p: Ponto[]): Ajuste {
  const n = p.length, mx = p.reduce((s, q) => s + q.x, 0) / n, my = p.reduce((s, q) => s + q.y, 0) / n;
  const sxx = p.reduce((s, q) => s + (q.x - mx) ** 2, 0), sxy = p.reduce((s, q) => s + (q.x - mx) * (q.y - my), 0), syy = p.reduce((s, q) => s + (q.y - my) ** 2, 0);
  const b = sxy / sxx;
  return { a: my - b * mx, b, r2: syy ? sxy ** 2 / (sxx * syy) : 1 };
}
/** x = 1000/T, para números fáceis de ler */
export const pontoArrhenius = (T: number, k: number): Ponto => ({ x: 1000 / K(T), y: Math.log(k) });
export const pontoEyring = (T: number, k: number): Ponto => ({ x: 1000 / K(T), y: Math.log(k / K(T)) });
/** kJ/mol, a partir da inclinação em x = 1000/T */
export const energia = (b: number) => -R * b;
export const entropia = (a: number) => R * (a - Math.log(kB / h));
/** ordem aparente entre duas corridas em que só uma concentração mudou */
export const ordem = (c1: number, v1: number, c2: number, v2: number) => Math.log(v2 / v1) / Math.log(c2 / c1);
