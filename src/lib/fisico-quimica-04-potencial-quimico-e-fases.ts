// ============================================================
// fisico-quimica-04-potencial-quimico-e-fases.ts — modelo puro do módulo 4 de Físico-Química.
// μ = G_m, Δμ = V_m Δp, Clapeyron, Clausius–Clapeyron, Poynting, diagrama p–T e fase em (T, p).
// Unidades SI (J, K, m³, Pa). Dados: src/data/fisico-quimica-04-potencial-quimico-e-fases.json (Atkins & de Paula, 8ª ed.).
// ============================================================
import dados from '../data/fisico-quimica-04-potencial-quimico-e-fases.json';
import { R as R1 } from './fisico-quimica-01-gases-reais';

export const R = R1;
export const ATM = dados.constantes.atm_Pa;
export const SUBSTANCIAS = dados.substancias;
export type ChaveSubstancia = 'agua' | 'co2';

/** Δμ = V_m Δp = (M/ρ) Δp, em J/mol (substância incompressível; Eq. 4.2). */
export function variacaoMuPressao(M_kg_mol: number, rho_kg_m3: number, dp_Pa: number): number {
  if (!(M_kg_mol > 0 && rho_kg_m3 > 0)) throw new RangeError('M e ρ precisam ser positivos');
  return (M_kg_mol / rho_kg_m3) * dp_Pa;
}

/** dp/dT = ΔH/(T ΔV), em Pa/K (Eq. 4.7). */
export function inclinacaoClapeyron(dH_trs_J_mol: number, T_K: number, dV_m3_mol: number): number {
  if (!(T_K > 0) || dV_m3_mol === 0) throw new RangeError('T > 0 e ΔV ≠ 0');
  return dH_trs_J_mol / (T_K * dV_m3_mol);
}

/** Fronteira sólido–líquido (Eq. 4.8): p ≈ p* + (ΔfusH/ΔfusV) ln(T/T*). */
export function fronteiraSolidoLiquido(pStar_Pa: number, TStar_K: number, dH_fus: number, dV_fus: number, T_K: number): number {
  if (!(T_K > 0 && TStar_K > 0) || dV_fus === 0) throw new RangeError('T > 0 e ΔV ≠ 0');
  return pStar_Pa + (dH_fus / dV_fus) * Math.log(T_K / TStar_K);
}

/** Clausius–Clapeyron (Eq. 4.12): p = p* exp[−(ΔH/R)(1/T − 1/T*)]. */
export function clausiusClapeyronPressao(pStar_Pa: number, TStar_K: number, dH_J_mol: number, T_K: number): number {
  if (!(T_K > 0 && TStar_K > 0)) throw new RangeError('T > 0');
  return pStar_Pa * Math.exp(-(dH_J_mol / R) * (1 / T_K - 1 / TStar_K));
}

/** Efeito Poynting (Eq. 4.3): p = p* exp(V_m(l) Δp_ext / RT). */
export function efeitoPoynting(pVap_Pa: number, Vm_liq_m3_mol: number, dpExt_Pa: number, T_K: number): number {
  return pVap_Pa * Math.exp((Vm_liq_m3_mol * dpExt_Pa) / (R * T_K));
}

interface Triplo { T: number; p: number }
export function pontoTriplo(c: ChaveSubstancia): Triplo {
  const s = SUBSTANCIAS[c] as any;
  return { T: s.T_triplo_K, p: s.p_triplo_Pa ?? s.p_triplo_atm * ATM };
}
export function pontoCritico(c: ChaveSubstancia): Triplo {
  const s = SUBSTANCIAS[c] as any;
  return { T: s.Tc_K, p: s.pc_atm * ATM };
}

/** Vaporização: ln p linear em 1/T, passando exatamente pelo ponto triplo e pelo crítico. */
export function pressaoVaporizacao(c: ChaveSubstancia, T: number): number {
  const a = pontoTriplo(c), b = pontoCritico(c);
  const B = Math.log(b.p / a.p) / (1 / a.T - 1 / b.T);
  return a.p * Math.exp(-B * (1 / T - 1 / a.T));
}
/** Sublimação: Clausius–Clapeyron a partir do ponto triplo (água: ΔsubH aprox.; CO₂: ajuste a 194,7 K e 1 atm). */
export function pressaoSublimacao(c: ChaveSubstancia, T: number): number {
  const a = pontoTriplo(c), s = SUBSTANCIAS[c] as any;
  const dH = s.dH_sub_J_mol ?? s.dH_sub_J_mol_ajustado;
  return clausiusClapeyronPressao(a.p, a.T, dH, T);
}
/** Inclinação ESQUEMÁTICA dT/dp da fusão (K/Pa): sinal certo, módulo só para classificar fases (água: real ≈ −7,5e−8). */
const K_FUSAO: Record<ChaveSubstancia, number> = { agua: -7.5e-8, co2: 2e-7 };
export function temperaturaFusao(c: ChaveSubstancia, p: number, ampliacao = 1): number {
  return pontoTriplo(c).T + K_FUSAO[c] * ampliacao * (p - pontoTriplo(c).p);
}

export type Fase = 'solido' | 'liquido' | 'gas' | 'supercritico';
export function faseEm(c: ChaveSubstancia, T: number, p: number): Fase {
  const t = pontoTriplo(c), k = pontoCritico(c);
  if (T >= k.T && p >= k.p) return 'supercritico';
  if (T < t.T && p < t.p) return p >= pressaoSublimacao(c, T) ? 'solido' : 'gas';
  if (T <= k.T && p < pressaoVaporizacao(c, T)) return 'gas';
  if (T > k.T) return 'gas';
  return T < temperaturaFusao(c, p) ? 'solido' : 'liquido';
}

export interface PontoTp { T: number; p: number }
export function gerarDiagramaPT(c: ChaveSubstancia, n = 60) {
  const t = pontoTriplo(c), k = pontoCritico(c);
  const vaporizacao: PontoTp[] = [], sublimacao: PontoTp[] = [];
  for (let i = 0; i <= n; i++) {
    const T = t.T + ((k.T - t.T) * i) / n;
    vaporizacao.push({ T, p: pressaoVaporizacao(c, T) });
    const Ts = t.T * (0.75 + 0.25 * (i / n));
    sublimacao.push({ T: Ts, p: pressaoSublimacao(c, Ts) });
  }
  return { triplo: t, critico: k, vaporizacao, sublimacao };
}

/** Passos de uma isóbara ou isoterma: fases na ordem em que aparecem (sem repetir). */
export function sequenciaDeFases(c: ChaveSubstancia, caminho: PontoTp[]): Fase[] {
  const seq: Fase[] = [];
  for (const q of caminho) { const f = faseEm(c, q.T, q.p); if (seq[seq.length - 1] !== f) seq.push(f); }
  return seq;
}
