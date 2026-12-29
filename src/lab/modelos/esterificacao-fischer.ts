// ============================================================
// esterificacao-fischer.ts — equilíbrio, avanço no refluxo e destilação do acetato de isoamila.
// K de concentrações (o volume se cancela na razão): n(éster)·n(água) = K·n(ácido)·n(álcool).
// ============================================================
import d from '../../data/lab/acetato-de-isoamila.json';
const P = d.literatura.propriedades, R = d.literatura.receita, S = d.simulacao;
export const K = d.literatura.K.valor;
export const N_ALCOOL = R.alcool_g / P.alcool.M; // mol
export const molAcido = (mL: number) => (mL * P.acido.d) / P.acido.M;
export const TEORICA_g = N_ALCOOL * P.ester.M;

/** fração do álcool convertida no equilíbrio, com `r` mol de ácido por mol de álcool */
export function conversao(r: number, k = K): number {
  const a = k - 1, b = -k * (1 + r), c = k * r;
  return Math.abs(a) < 1e-9 ? -c / b : (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}
export const conversaoComAcido = (mL: number) => conversao(molAcido(mL) / N_ALCOOL);
export const avanco = (acido_mL: number, min: number) => conversaoComAcido(acido_mL) * (1 - Math.exp(-min / S.tau_min));

/** o que vai para a destilação, em mL de cada um */
export function bruto(x: number, retido: number) {
  const ester = (N_ALCOOL * x * retido * P.ester.M) / P.ester.d, alcool = (N_ALCOOL * (1 - x) * retido * P.alcool.M) / P.alcool.d;
  const cabeca = alcool / (1 - S.cabeca_ester) + S.cabeca_extra_mL; // a primeira fração arrasta éster junto
  return { ester, alcool, total: ester + alcool, cabeca };
}
export type Bruto = ReturnType<typeof bruto>;
/** temperatura do vapor depois de `v` mL destilados */
export const temperatura = (b: Bruto, v: number) =>
  v < b.cabeca ? S.T_ini + (S.T_troca - S.T_ini) * (v / b.cabeca) ** 1.2 : S.T_troca + (P.ester.PE - S.T_troca) * (1 - Math.exp(-(v - b.cabeca) / 1.2));
/** mL de álcool que já destilou depois de `v` mL */
export const alcoolAte = (b: Bruto, v: number) => b.alcool * Math.min(1, v / b.cabeca);
/** massa (g) e fração de álcool do que foi colhido entre v0 e v1 */
export function colhido(b: Bruto, v0: number, v1: number) {
  const al = alcoolAte(b, v1) - alcoolAte(b, v0), es = Math.max(0, v1 - v0 - al), m = al * P.alcool.d + es * P.ester.d;
  return { massa: m, alcool: m ? (al * P.alcool.d) / m : 0 };
}
