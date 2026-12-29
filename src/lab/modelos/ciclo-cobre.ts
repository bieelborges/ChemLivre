// ============================================================
// ciclo-cobre.ts — contas do ciclo do cobre (mmol) e a física simples de verter um líquido sobre um sólido assentado.
// As contas vêm das quantidades do roteiro; a vazão e a perda ao verter são DIDÁTICAS.
// ============================================================
import d from '../../data/lab/ciclo-do-cobre.json';
const Q = d.literatura.quantidades, M = d.literatura.massas, S = d.simulacao;

export type Especie = 'metal' | 'nitrato' | 'hidroxido' | 'oxido' | 'sulfato' | 'cobre';
export const mmolCu = (g: number) => (g / M.Cu) * 1000;
export const gCu = (mmol: number) => (mmol * M.Cu) / 1000;

export interface Balanco { cu: number; hno3: number; sobraH: number; oh: number; sobraOH: number; h2so4: number; sobraAcido: number; zn: number; sobraZn: number; CuOH2_g: number; CuO_g: number }
/** quem sobra em cada etapa, em mmol, para `g` gramas de cobre */
export function balanco(g: number): Balanco {
  const cu = mmolCu(g), hno3 = Q.HNO3_mL * d.literatura.HNO3.mol_L, oh = Q.NaOH_mL * Q.NaOH_mol_L, h2so4 = Q.H2SO4_mL * Q.H2SO4_mol_L, zn = (Q.Zn_g / M.Zn) * 1000;
  const sobraH = hno3 - 4 * cu;
  return { cu, hno3, sobraH, oh, sobraOH: oh - sobraH - 2 * cu, h2so4, sobraAcido: h2so4 - cu, zn, sobraZn: zn - cu, CuOH2_g: (cu * M.CuOH2) / 1000, CuO_g: (cu * M.CuO) / 1000 };
}

/** vazão (mL/s) para uma inclinação de 0 a 1 */
export const vazao = (tilt: number) => S.vazao_mL_s * Math.max(0, tilt - S.tilt_min) / (1 - S.tilt_min);
/** fração do sólido que sai por segundo: sólido ainda suspenso, inclinação demais ou líquido no fim */
export function perdaPorSegundo(tilt: number, susp: number, V: number): number {
  const q = vazao(tilt);
  if (!q) return 0;
  if (V <= S.V_fundo_mL) return 0.08 * tilt;
  const troca = q / Math.max(V, 60);
  return troca * (0.8 * susp + 0.45 * Math.max(0, (tilt - S.tilt_risco) / (1 - S.tilt_risco)));
}

export interface Aparencia { liq: string; op: number; solido: string; quanto: number }
const mistura = (a: string, b: string, k: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16), t = Math.max(0, Math.min(1, k));
  return `#${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
};
export const CORES = { clara: '#e6f0f6', verde: '#0f8a5a', azul: '#0a63c4', pastel: '#3f9fe0', preto: '#15171b', cobre: '#a5482a' };
/** o que se vê no béquer; `x` é o avanço da reação em curso, de 0 a 1 */
export function aparencia(e: Especie, x: number, diluido: boolean): Aparencia {
  switch (e) {
    case 'metal': return { liq: CORES.clara, op: 0.35, solido: CORES.cobre, quanto: 0 };
    case 'nitrato': return { liq: diluido ? CORES.azul : mistura(CORES.clara, CORES.verde, x * 1.4), op: diluido ? 0.86 : 0.5 + 0.4 * x, solido: CORES.cobre, quanto: 0 };
    case 'hidroxido': return { liq: mistura(CORES.azul, CORES.clara, x), op: 0.86 - 0.4 * x, solido: CORES.pastel, quanto: x };
    case 'oxido': return { liq: CORES.clara, op: 0.35, solido: mistura(CORES.pastel, CORES.preto, x), quanto: 1 - 0.25 * x };
    case 'sulfato': return { liq: mistura(CORES.clara, CORES.azul, x), op: 0.35 + 0.55 * x, solido: CORES.preto, quanto: 0.75 * (1 - x) };
    case 'cobre': return { liq: mistura(CORES.azul, CORES.clara, x), op: 0.9 - 0.55 * x, solido: CORES.cobre, quanto: 0.6 * x };
  }
}
/** massa na balança: cobre que ficou, zinco preso e água */
export const massaFinal = (mmol: number, zn: number, molhado: boolean) => (gCu(mmol) + zn * S.zn_preso) * (molhado ? 1 + S.agua_molhado : 1);
