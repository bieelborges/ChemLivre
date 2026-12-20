// ============================================================
// fisico-quimica-03-segunda-e-terceira-leis.ts — modelo puro do módulo 3 de Físico-Química.
// Ciclo de Carnot, entropia de Boltzmann, ΔS de gás perfeito, Trouton, ΔG = ΔH − TΔS, Gibbs–Helmholtz, G(p).
// Unidades SI (J, K, m³, Pa). Dados: src/data/fisico-quimica-03-segunda-e-terceira-leis.json (Atkins & de Paula, 8ª ed.).
// ============================================================
import dados from '../data/fisico-quimica-03-segunda-e-terceira-leis.json';
import { R as R1 } from './fisico-quimica-01-gases-reais';

export const R = R1;
export const KB = 1.380649e-23; // J K⁻¹ (SI 2019, exato)

export const LIQUIDOS = dados.entropias_vaporizacao.liquidos as Record<string, { nome: string; dH: number; tb: number; dS: number; associado: boolean }>;
export const REACOES = dados.reacoes;
export const ETAPAS_N2 = dados.entropia_N2_298K.etapas;

export interface SaidaCarnot {
  eficiencia: number; qh_J: number; qc_J: number; wLiquido_J: number; dS_ciclo: number;
  pontosPV: { V: number; p: number; etapa: number }[];
  pontosTS: { S: number; T: number }[];
}
/** Ciclo de Carnot de gás perfeito. qh > 0 (entra), qc < 0 (sai); wLiquido_J = trabalho feito PELO sistema (> 0). */
export function cicloCarnot(Th: number, Tc: number, n: number, V1: number, V2: number, gamma = 5 / 3): SaidaCarnot {
  if (!(Th > Tc && Tc > 0)) throw new RangeError('Exige Th > Tc > 0');
  if (!(V2 > V1 && V1 > 0 && n > 0 && gamma > 1)) throw new RangeError('Exige V2 > V1 > 0, n > 0 e γ > 1');
  const k = 1 / (gamma - 1);
  const razao = Math.pow(Th / Tc, k);
  const V3 = V2 * razao, V4 = V1 * razao;
  const qh = n * R * Th * Math.log(V2 / V1);
  const qc = -n * R * Tc * Math.log(V3 / V4);
  const N = 40;
  const pv: SaidaCarnot['pontosPV'] = [];
  const iso = (T: number, Va: number, Vb: number, e: number) => {
    for (let i = 0; i <= N; i++) { const V = Va * Math.pow(Vb / Va, i / N); pv.push({ V, p: (n * R * T) / V, etapa: e }); }
  };
  const adi = (Va: number, Vb: number, Ta: number, e: number) => {
    for (let i = 0; i <= N; i++) {
      const V = Va * Math.pow(Vb / Va, i / N);
      const T = Ta * Math.pow(Va / V, gamma - 1);
      pv.push({ V, p: (n * R * T) / V, etapa: e });
    }
  };
  iso(Th, V1, V2, 1); adi(V2, V3, Th, 2); iso(Tc, V3, V4, 3); adi(V4, V1, Tc, 4);
  const S1 = 0, S2 = qh / Th;
  const dS = qh / Th + qc / Tc;
  return {
    eficiencia: 1 - Tc / Th, qh_J: qh, qc_J: qc, wLiquido_J: qh + qc, dS_ciclo: dS,
    pontosPV: pv,
    pontosTS: [{ S: S1, T: Th }, { S: S2, T: Th }, { S: S2, T: Tc }, { S: S1, T: Tc }, { S: S1, T: Th }],
  };
}

/** ln(N!) por soma (seguro para N até alguns milhares). */
export function lnFatorial(N: number): number { let s = 0; for (let i = 2; i <= N; i++) s += Math.log(i); return s; }

/** N partículas em dois compartimentos, nA à esquerda: W = N!/(nA!(N−nA)!), S = kB ln W. */
export function entropiaBoltzmann(N: number, nA: number): { W: number; lnW: number; S_JK: number; S_normalizado: number } {
  if (!Number.isInteger(N) || N < 1 || N > 200 || !Number.isInteger(nA) || nA < 0 || nA > N) throw new RangeError('Exige 1 ≤ N ≤ 200 e 0 ≤ nA ≤ N inteiros');
  const lnW = lnFatorial(N) - lnFatorial(nA) - lnFatorial(N - nA);
  const lnWmax = Math.max(...Array.from({ length: N + 1 }, (_, k) => lnFatorial(N) - lnFatorial(k) - lnFatorial(N - k)));
  return { W: Math.exp(lnW), lnW, S_JK: KB * lnW, S_normalizado: lnWmax > 0 ? lnW / lnWmax : 0 };
}

/** ΔS = nR ln(Vf/Vi) + n CV,m ln(Tf/Ti), gás perfeito (CVm em J K⁻¹ mol⁻¹). */
export function variacaoEntropiaGasPerfeito(n: number, CVm: number, Ti: number, Tf: number, Vi: number, Vf: number) {
  if (!(Ti > 0 && Tf > 0 && Vi > 0 && Vf > 0)) throw new RangeError('T e V precisam ser positivos');
  const dS_vol = n * R * Math.log(Vf / Vi);
  const dS_temp = n * CVm * Math.log(Tf / Ti);
  return { dS_vol, dS_temp, dS_total: dS_vol + dS_temp };
}

/** ΔvapH ≈ Tb · 85 J K⁻¹ mol⁻¹ (regra de Trouton), Tb em K → J/mol. */
export const entalpiaVaporizacaoTrouton = (Tb: number) => Tb * dados.trouton_constante_J_K_mol;

/** ΔG = ΔH − TΔS (T, p constantes). T de inversão = ΔH/ΔS só se ΔH e ΔS têm o mesmo sinal. */
export function energiaGibbsReacao(dH_J: number, dS_JK: number, T: number): { dG_J: number; espontanea: boolean; temperaturaInversao_K?: number } {
  const dG = dH_J - T * dS_JK;
  const saida: { dG_J: number; espontanea: boolean; temperaturaInversao_K?: number } = { dG_J: dG, espontanea: dG < 0 };
  if (dS_JK !== 0 && dH_J / dS_JK > 0) saida.temperaturaInversao_K = dH_J / dS_JK;
  return saida;
}

/** Δ_rA = Δ_rU − TΔ_rS, com Δ_rU = Δ_rH − Δν_gás·RT (gases perfeitos). */
export function energiaHelmholtzReacao(dH_J: number, dS_JK: number, deltaNuGas: number, T: number) {
  const dU = dH_J - deltaNuGas * R * T;
  return { dU_J: dU, dA_J: dU - T * dS_JK };
}

/** Gibbs–Helmholtz com ΔH constante: ΔG(T2)/T2 = ΔG(T1)/T1 + ΔH(1/T2 − 1/T1). Devolve ΔG(T2) em J. */
export function gibbsHelmholtz(dG_T1: number, dH_T1: number, T1: number, T2: number): number {
  return T2 * (dG_T1 / T1 + dH_T1 * (1 / T2 - 1 / T1));
}

/** Gás perfeito, isotérmico: G_m(pf) − G_m(pi) = RT ln(pf/pi), em J/mol. */
export const dGmGasPerfeito = (T: number, pi: number, pf: number) => R * T * Math.log(pf / pi);
/** Fase condensada, Vm constante (m³/mol), pressões em Pa: ΔG_m ≈ Vm·Δp, em J/mol. */
export const dGmCondensada = (Vm: number, pi: number, pf: number) => Vm * (pf - pi);
