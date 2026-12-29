// Modelo puro do módulo 15 de Físico-Química: Butler–Volmer, Tafel, potencial misto e mapa E–pH do ferro.
import dados from '../data/fisico-quimica-15-eletroquimica-e-corrosao.json';
export { dados };
export const F = 96485.33, R = 8.314462, T = 298.15, f = F / (R * T), LN = 0.05916;
/** Correntes parciais e líquida (mesma unidade de j0); eta em volts; alfa catódico. */
export function butlerVolmer(j0: number, alfa: number, eta: number) { const a = j0 * Math.exp((1 - alfa) * f * eta), c = j0 * Math.exp(-alfa * f * eta); return { a, c, j: a - c }; }
/** Ajuste de ln|j| × eta (V) para a parte catódica. */
export function tafel(eta: number[], j: number[]) {
  const y = j.map(Math.log), n = eta.length, mx = eta.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
  const m = eta.reduce((s, x, i) => s + (x - mx) * (y[i] - my), 0) / eta.reduce((s, x) => s + (x - mx) ** 2, 0);
  return { alfa: -m / f, j0: Math.exp(my - m * mx) };
}
export const pontosTafel = dados.tafel.eta_mV.map((e, i) => ({ eta: e / 1000, j: dados.tafel.I_mA[i] / dados.tafel.area_cm2 }));
// ---- ferro em ácido (α = ½, um elétron na etapa lenta, como na equação 25.66 do livro)
export const EFE = dados.corrosao.E_Fe + (LN / 2) * Math.log10(1e-6), EH = (pH: number) => -LN * pH;
export const jFe = (E: number) => dados.corrosao.j0_ferro_ilustrativo * Math.exp((f * (E - EFE)) / 2);
export const jH = (E: number, pH: number) => dados.corrosao.j0_H2_no_ferro * Math.exp((-f * (E - EH(pH))) / 2);
export const Ecorr = (pH: number) => (EFE + EH(pH)) / 2 + Math.log(dados.corrosao.j0_H2_no_ferro / dados.corrosao.j0_ferro_ilustrativo) / f;
export const jcorr = (pH: number) => jFe(Ecorr(pH));
// ---- mapa E–pH
const G = dados.mapa.dGf_kJ, la = Math.log10(dados.mapa.atividade_ions), RTl = (R * T * Math.LN10) / 1000;
/** Energia de Gibbs por ferro de cada forma, a partir de Fe(s), H₂O, H⁺ e elétrons ao potencial E. */
const formas = {
  Fe: () => 0,
  'Fe²⁺': (E: number) => G['Fe2+'] + RTl * la - (2 * F * E) / 1000,
  'Fe³⁺': (E: number) => G['Fe3+'] + RTl * la - (3 * F * E) / 1000,
  'Fe₃O₄': (E: number, pH: number) => (G.Fe3O4 - 4 * G.H2O - 8 * RTl * pH - (8 * F * E) / 1000) / 3,
  'Fe₂O₃': (E: number, pH: number) => (G.Fe2O3 - 3 * G.H2O - 6 * RTl * pH - (6 * F * E) / 1000) / 2,
} as const;
export type Forma = keyof typeof formas;
export function estavel(E: number, pH: number): Forma { let m: Forma = 'Fe', g = Infinity; for (const k of Object.keys(formas) as Forma[]) { const v = (formas[k] as (E: number, pH: number) => number)(E, pH); if (v < g) { g = v; m = k; } } return m; }
export const destino = (x: Forma) => (x === 'Fe' ? 'imune' : x === 'Fe²⁺' || x === 'Fe³⁺' ? 'corrói' : 'coberto');
