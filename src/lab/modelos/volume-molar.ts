// volume-molar.ts — hidrogênio recolhido sobre água: quanto se forma, que volume ocupa com o desnível, e o R que sai da medida.
import d from '../../data/lab/volume-molar-gas.json';

const L = d.literatura, S = d.simulacao;
export const R = L.R.valor, M_MG = L.Mg.M, A = S.area_cm2, KPA_CM = L.coluna.kPa_por_cm;
const PV = L.vapor_agua_kPa as Record<string, number>;
/** pressão de vapor da água (kPa) de 18 a 40 °C, interpolada na tabela */
export function vapor(T: number): number {
  const t = Math.max(18, Math.min(40, T)), a = Math.floor(t), b = Math.min(40, a + 1);
  return PV[a] + (PV[b] - PV[a]) * (t - a);
}
export const molMg = (g: number) => g / M_MG;
/** volume (mL) do gás úmido à pressão total P (kPa) */
export const volumeUmido = (n: number, T: number, P: number) => (n * R * (T + 273.15) * 1000) / (P - vapor(T));
/**
 * Gás no tubo com o topo a `topo` cm do nível de fora: a coluna h = topo − V/A puxa a pressão para baixo.
 * (P − ρgh − Pv)·V = nRT vira uma equação do 2º grau em V.
 */
export function noTubo(n: number, T: number, P: number, topo: number): { V: number; h: number; Pgas: number } {
  if (n <= 0) return { V: 0, h: topo, Pgas: P - KPA_CM * topo };
  const a = KPA_CM / A, b = P - vapor(T) - KPA_CM * topo, c = -n * R * (T + 273.15) * 1000;
  const V = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a), h = topo - V / A;
  return { V, h, Pgas: P - KPA_CM * h };
}
/** R (J/mol K) a partir do volume lido, em mL, e da pressão atribuída ao H₂ */
export const rMedido = (P_H2: number, V: number, n: number, T: number) => (P_H2 * V) / 1000 / (n * (T + 273.15));
/** volume molar (L/mol) do H₂ seco levado à pressão da sala */
export const volumeMolar = (P_H2: number, V: number, n: number, P: number) => (V * P_H2) / P / n / 1000;
export const volumeMolarIdeal = (T: number, P: number) => (R * (T + 273.15)) / P;
