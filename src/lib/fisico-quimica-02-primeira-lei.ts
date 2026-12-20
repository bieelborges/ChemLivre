// ============================================================
// fisico-quimica-02-primeira-lei.ts — modelo puro do módulo 2 de Físico-Química.
// Trabalho de expansão, calor, ΔU e ΔH de um gás perfeito; Cp(T) polinomial; Hess; Kirchhoff; Joule–Thomson (vdW).
// Convenção IUPAC: ΔU = q + w; w < 0 quando o sistema se expande. Unidades SI (J, K, m³, Pa).
// Dados: src/data/fisico-quimica-02-primeira-lei.json (Atkins & de Paula, 8ª ed.).
// ============================================================
import dados from '../data/fisico-quimica-02-primeira-lei.json';
import { GASES, R as R1 } from './fisico-quimica-01-gases-reais';

export const R = R1; // 8,31447 J K⁻¹ mol⁻¹ (mesmo do módulo 1)

export type Modo = 'livre' | 'isobarica' | 'multidegraus' | 'isotermica_rev' | 'adiabatica_rev';
export interface EntradaTrabalho { modo: Modo; n: number; Ti: number; Vi: number; Vf: number; degraus?: number; gamma?: number }
export interface SaidaTrabalho {
  w_J: number; q_J: number; dU_J: number; dH_J: number; Tf_K: number;
  curvaPV: { V: number; p: number }[];   // trajetória da pressão EXTERNA (degraus) ou do gás (reversíveis)
}

/** Gás perfeito, Vf > Vi. Os modos isotérmicos mantêm T; o adiabático usa γ = Cp,m/CV,m (padrão 5/3). */
export function trabalhoExpansao(e: EntradaTrabalho): SaidaTrabalho {
  const { modo, n, Ti, Vi, Vf } = e;
  if (!(Vf > Vi) || !(Vi > 0) || !(n > 0) || !(Ti > 0)) throw new RangeError('Exige n, T e Vi positivos e Vf > Vi');
  const nRT = n * R * Ti;
  const iso = (w: number, curva: { V: number; p: number }[]): SaidaTrabalho =>
    ({ w_J: w, q_J: -w, dU_J: 0, dH_J: 0, Tf_K: Ti, curvaPV: curva });
  if (modo === 'livre') return iso(0, [{ V: Vi, p: 0 }, { V: Vf, p: 0 }]);
  if (modo === 'isobarica') {
    const pf = nRT / Vf;
    return iso(-pf * (Vf - Vi), [{ V: Vi, p: pf }, { V: Vf, p: pf }]);
  }
  if (modo === 'multidegraus') {
    const N = Math.max(1, Math.round(e.degraus ?? 4));
    const dV = (Vf - Vi) / N;
    let w = 0; const curva: { V: number; p: number }[] = [];
    for (let k = 1; k <= N; k++) {
      const p = nRT / (Vi + k * dV);        // pressão externa do degrau k = pressão de equilíbrio no fim dele
      w -= p * dV;
      curva.push({ V: Vi + (k - 1) * dV, p }, { V: Vi + k * dV, p });
    }
    return iso(w, curva);
  }
  const pontos = 60;
  if (modo === 'isotermica_rev') {
    const curva = Array.from({ length: pontos + 1 }, (_, i) => { const V = Vi + ((Vf - Vi) * i) / pontos; return { V, p: nRT / V }; });
    return iso(-nRT * Math.log(Vf / Vi), curva);
  }
  const gamma = e.gamma ?? 5 / 3;
  if (!(gamma > 1)) throw new RangeError('γ precisa ser > 1');
  const CVm = R / (gamma - 1);
  const Tf = Ti * Math.pow(Vi / Vf, gamma - 1);
  const dU = n * CVm * (Tf - Ti);
  const p0 = nRT / Vi;
  const curva = Array.from({ length: pontos + 1 }, (_, i) => { const V = Vi + ((Vf - Vi) * i) / pontos; return { V, p: p0 * Math.pow(Vi / V, gamma) }; });
  return { w_J: dU, q_J: 0, dU_J: dU, dH_J: gamma * dU, Tf_K: Tf, curvaPV: curva };
}

export interface CoefCp { a: number; b: number; c: number }
export const CP_COEF = dados.capacidades_calorificas_polinomiais.especies as Record<string, CoefCp & { nome: string }>;
export const HF = dados.entalpias_kJ_mol.especies as Record<string, { nome: string; fH: number; cH?: number }>;

export const capacidadeCalorifica = (c: CoefCp, T: number) => c.a + c.b * T + c.c / (T * T);

/** ∫(a + bT + c/T²)dT de T1 a T2, em J/mol: a(T2−T1) + b/2(T2²−T1²) − c(1/T2 − 1/T1). */
export function variacaoEntalpiaPolinomial(c: CoefCp, T1: number, T2: number): number {
  return c.a * (T2 - T1) + (c.b / 2) * (T2 * T2 - T1 * T1) - c.c * (1 / T2 - 1 / T1);
}

/** Δr H°(T2) = Δr H°(T1) + ∫ΔrCp dT. Entrada e saída em J/mol; deltaCp = Σν·coef (produtos − reagentes). */
export function leiDeKirchhoff(dHr_T1: number, deltaCp: { da: number; db: number; dc: number }, T1: number, T2: number): number {
  return dHr_T1 + variacaoEntalpiaPolinomial({ a: deltaCp.da, b: deltaCp.db, c: deltaCp.dc }, T1, T2);
}

/** Σ ν·coef das espécies da reação (ν > 0 produtos, ν < 0 reagentes). */
export function deltaCpDaReacao(termos: { especie: string; nu: number }[]): { da: number; db: number; dc: number } {
  return termos.reduce((s, t) => {
    const k = CP_COEF[t.especie];
    return { da: s.da + t.nu * k.a, db: s.db + t.nu * k.b, dc: s.dc + t.nu * k.c };
  }, { da: 0, db: 0, dc: 0 });
}

/** ΔU = ΔH − Δν_gás·R·T (gases perfeitos; sólidos e líquidos desprezados). */
export const diferencaEntalpiaEnergiaInterna = (dH_J: number, deltaNuGas: number, T: number) => dH_J - deltaNuGas * R * T;

/** Lei de Hess: soma ν·ΔH das etapas (cada etapa com fator multiplicador, negativo = invertida). */
export const somaHess = (etapas: { dH: number; fator: number }[]) => etapas.reduce((s, e) => s + e.dH * e.fator, 0);

/** μ_JT ≈ (2a/RT − b)/Cp,m em K/Pa (a em Pa m⁶ mol⁻², b em m³ mol⁻¹). Positivo = resfria na expansão. */
export const coeficienteJouleThomsonVdw = (T: number, Cpm: number, a: number, b: number) => ((2 * a) / (R * T) - b) / Cpm;
/** Temperatura de inversão (baixa pressão) 2a/(R·b). */
export const temperaturaInversaoVdw = (a: number, b: number) => (2 * a) / (R * b);

export const gasJT = (id: string) => GASES.find((g) => g.id === id) ?? GASES[0];
