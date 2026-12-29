// ============================================================
// recristalizacao.ts — acetanilida em água: quanto dissolve, quanto volta em cristal, para onde foi cada grama
// e a faixa de fusão conforme a impureza. Funções puras; números em src/data/lab/recristalizacao-acetanilida.json.
// Massas em g, volumes em mL, temperaturas em °C.
// ============================================================
import d from '../../data/lab/recristalizacao-acetanilida.json';

const { T_C, g_100mL } = d.literatura.solubilidade;
export const PF = d.literatura.acetanilida.PF_C;
export const [S20, S100] = g_100mL;
const inv = (T: number) => 1 / (T + 273.15);
const B = Math.log(S100 / S20) / (inv(T_C[0]) - inv(T_C[1]));
/** g em 100 mL: passa pelos dois pontos medidos; entre eles é uma interpolação (ln S reto contra 1/T) */
export const solubilidade = (T: number) => S20 * Math.exp(B * (inv(T_C[0]) - inv(T)));
export const cabe = (V: number, T: number) => (solubilidade(T) * V) / 100;
/** menor volume de água fervente que dissolve m gramas */
export const volumeMinimo = (m: number) => (100 * m) / S100;
/** fração que volta como cristal, na melhor hipótese */
export const recuperacaoMaxima = (m: number, V: number) => { const q = Math.min(m, cabe(V, 100)); return Math.max(0, q - cabe(V, 20)) / m; };
/** passa pelo papel a T; o que não cabe na água cristaliza ali mesmo */
export const filtrarQuente = (m: number, V: number, T: number) => { const passa = Math.min(m, cabe(V, T)); return { passa, papel: m - passa }; };

export interface Faixa { ini: number; fim: number }
/** faixa de fusão para uma porcentagem de impureza; umidade alarga para baixo */
export function faixaFusao(pct: number, umido = false): Faixa {
  const p = d.simulacao.pf, fim = PF - p.queda_por_pct * pct;
  return { ini: fim - p.largura_base - p.largura_por_pct * pct - (umido ? p.umido : 0), fim: umido ? fim - 2 : fim };
}
