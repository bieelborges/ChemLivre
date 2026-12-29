// Modelo puro do módulo 10 de Bioquímica: contas da β-oxidação, ordem dos passos, ureia e reservas no jejum.
import dados from '../data/bioquimica-10-lipideos-nitrogenio-e-integracao.json';
export { dados };
export const PASSOS = ['FAD', 'H₂O', 'NAD⁺', 'CoA–SH'] as const;
/** Cadeia par saturada de n carbonos: cortes, acetil-CoA e ATP a partir do acil-CoA. */
export const cortes = (n: number) => n / 2 - 1;
export const acetis = (n: number) => n / 2;
export const atp = (n: number) => cortes(n) * dados.palmitato.atp_por_volta + acetis(n) * dados.palmitato.atp_por_acetil;
/** Gasto diário (milhares de kcal) compatível com três meses de reservas de gordura; modelo: 90% gordura e 10% proteína depois do glicogênio. */
export const GORDURA = 0.9;
export const GASTO = dados.reservas.gordura_Mcal / (GORDURA * dados.reservas.meses * 30);
export function reservas(dia: number) { const r = dados.reservas, d0 = r.glicogenio_Mcal / GASTO, t = Math.max(0, dia - d0); return { glicogenio: Math.max(0, r.glicogenio_Mcal - GASTO * dia), gordura: Math.max(0, r.gordura_Mcal - GORDURA * GASTO * t), proteina: Math.max(0, r.proteina_Mcal - (1 - GORDURA) * GASTO * t), semGlicogenio: d0 }; }
export type Hormonio = 'insulina' | 'glucagon';
/** Efeito na glicose do sangue (modelo por degraus: −1 baixa, 0 normal, 1 alta, −2 grave). */
export const efeito = (nivel: number, h: Hormonio) => Math.max(-2, Math.min(2, nivel + (h === 'insulina' ? -1 : 1)));
