// ============================================================
// calorimetria.ts — copo de isopor: balanço de energia, perda de calor de Newton e extrapolação até a mistura.
// Funções puras; números em src/data/lab/calorimetria-neutralizacao.json. Temperaturas em °C, tempo em s, energia em J.
// ============================================================
import d from '../../data/lab/calorimetria-neutralizacao.json';
import { normal } from './instrumento';

const S = d.simulacao, L = d.literatura;

/** ΔH° de H⁺ + OH⁻ → H₂O, em kJ/mol, pelas entalpias de formação (ΔfH° do H⁺ aquoso = 0) */
export const DH_NEUTRO = L.dHf_agua.valor_kJ_mol - L.dHf_hidroxido.valor_kJ_mol;
/** calor específico da água, J/(g·K) */
export const C_AGUA = L.cp_agua.valor_J_mol_K / S.massa_molar_agua_g_mol;
/** capacidade calorífica de cada porção de 50 mL (densidade 1,00 g/mL), J/K */
export const MC = S.volume_mL * S.densidade_g_mL * C_AGUA;

export type Acido = 'hcl' | 'hno3' | 'hac';
/** calor por mol de base neutralizada, em kJ/mol: o ácido fraco ainda precisa se ionizar */
export const dhDoAcido = (a: Acido) => DH_NEUTRO + (a === 'hac' ? L.dH_ionizacao_acetico.valor_kJ_mol : 0);
export const MOL_BASE = (S.naoh_mol_L * S.volume_mL) / 1000;
export const MOL_ACIDO = (S.acido_mol_L * S.volume_mL) / 1000;

/** capacidade do copo SIMULADO (J/K), sorteada numa faixa didática */
export const sortearCopo = (aleatorio: () => number) => S.copo_min_J_K + aleatorio() * (S.copo_max_J_K - S.copo_min_J_K);

/** T da mistura sem perda para a sala: o copo começa à temperatura da 1ª porção; `calor` é o que a reação libera (J) */
export const tMistura = (T1: number, T2: number, Ccopo: number, calor = 0) => ((MC + Ccopo) * T1 + MC * T2 + calor) / (2 * MC + Ccopo);

/** calor cedido pela água quente − calor ganho pela fria, dividido pelo ΔT do copo */
export const constanteDoCopo = (Tfria: number, Tquente: number, Tm: number) => (MC * (Tquente - Tm)) / (Tm - Tfria) - MC;

/** ΔH em kJ/mol a partir do ΔT lido; sem o copo, use Ccopo = 0 */
export const entalpia = (dT: number, Ccopo: number, mol = MOL_BASE) => -((2 * MC + Ccopo) * dT) / mol / 1000;

export interface PontoT { t: number; T: number }
export interface Mistura { Ti: number; Tm: number; tampa: boolean; Tsala: number }

/** Newton: a diferença para a sala cai com e^(−kt). Aqui t conta desde a mistura. */
export const resfriar = (Tm: number, Tsala: number, k_min: number, t: number) => Tsala + (Tm - Tsala) * Math.exp((-k_min * t) / 60);

/** leitura do termômetro: linha de base, salto (com o atraso da sonda) e resfriamento, com ruído */
export function registro(m: Mistura, aleatorio: () => number): PontoT[] {
  const k = m.tampa ? S.perda_com_tampa_min : S.perda_sem_tampa_min;
  const pts: PontoT[] = [];
  for (let t = 0; t <= S.fim_s; t += S.passo_s) {
    const dt = t - S.mistura_s;
    const T = dt < 0 ? m.Ti : resfriar(m.Tm, m.Tsala, k, dt) - (m.Tm - m.Ti) * Math.exp(-dt / S.atraso_sonda_s);
    pts.push({ t, T: T + S.ruido_C * normal(aleatorio) });
  }
  return pts;
}

export interface Reta { a: number; b: number }
/** reta por mínimos quadrados, T = a + b·t */
export function ajustarReta(p: PontoT[]): Reta {
  const n = p.length, mt = p.reduce((s, q) => s + q.t, 0) / n, mT = p.reduce((s, q) => s + q.T, 0) / n;
  const b = p.reduce((s, q) => s + (q.t - mt) * (q.T - mT), 0) / p.reduce((s, q) => s + (q.t - mt) ** 2, 0);
  return { a: mT - b * mt, b };
}
/** reta de resfriamento: só depois que a sonda já acompanhou o salto */
export const retaDepois = (p: PontoT[]) => ajustarReta(p.filter((q) => q.t >= S.mistura_s + S.inicio_reta_s));
/** média da linha de base, antes da mistura */
export function base(p: PontoT[]): number {
  const q = p.filter((x) => x.t < S.mistura_s);
  return q.reduce((s, x) => s + x.T, 0) / q.length;
}
export const naReta = (r: Reta, t: number) => r.a + r.b * t;

/** T de uma porção que está voltando à temperatura da sala, depois de `min` minutos de espera */
export const tEspera = (T0: number, Tsala: number, min: number) => Tsala + (T0 - Tsala) * Math.exp(-min / S.espera_tau_min);
