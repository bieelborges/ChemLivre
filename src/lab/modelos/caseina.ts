// ============================================================
// caseina.ts — leite que recebe ácido: pH, carga da caseína, fração sólida e massa na balança.
// Funções puras; números em src/data/lab/caseina-do-leite.json. A curva de sólido contra pH é DIDÁTICA (máximo em 4,6).
// Volumes em mL, massas em g, quantidades em mmol.
// ============================================================
import d from '../../data/lab/caseina-do-leite.json';

const S = d.simulacao, L = d.literatura;
export const PI = L.pI.valor, PH0 = L.leite.pH;
export const C_ACETICO = (L.acidos.acetico_pct * 10) / L.acidos.M_acetico;
/** caseína em 100 mL de leite desnatado */
export const CASEINA_G = (S.V_leite_mL * L.leite.proteina_pct * L.leite.fracao_caseina) / 100;

/** tamponamento do leite, mmol de H+ por litro e por unidade de pH */
const beta = (pH: number) => S.beta_base + S.beta_pico * Math.exp(-(((pH - L.tamponamento.pH_do_maximo) / S.beta_largura) ** 2));
const PASSO = 0.01;
const TAB = (() => {
  const t = [0];
  for (let pH = PH0; pH > 1.5; pH -= PASSO) t.push(t[t.length - 1] + beta(pH - PASSO / 2) * PASSO);
  return t;
})();
/** mmol de H+ que o leite prende até chegar a esse pH */
const preso = (pH: number) => (TAB[Math.min(TAB.length - 1, Math.round((PH0 - pH) / PASSO))] * S.V_leite_mL) / 1000;

export interface Adicoes { acetico: number; hcl: number; naoh: number }
/** pH depois das adições: H+ cedido = H+ preso pelo leite + H+ livre */
export function phDoLeite(a: Adicoes): number {
  const V = S.V_leite_mL + a.acetico + a.hcl + a.naoh;
  const sobra = (pH: number) => {
    const h = 10 ** -pH, ka = 10 ** -L.acidos.pKa;
    return (a.acetico * C_ACETICO * ka) / (ka + h) + a.hcl * L.acidos.HCl_mol_L - a.naoh * L.acidos.NaOH_mol_L - h * V - preso(pH);
  };
  let lo = 1.6, hi = PH0;
  if (sobra(hi) <= 0) return PH0;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (sobra(m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
/** fração da caseína que está em flocos (forma didática, máximo no pI) */
export function fracaoSolida(pH: number): number {
  const x = (pH - PI) / (pH >= PI ? S.solido.acima : S.solido.abaixo);
  return S.solido.maximo * Math.exp(-(x ** 4));
}
export interface Coleta { pH: number; integral: boolean; quente: boolean; gelo: boolean; lavada: boolean }
/** de que é feito o sólido seco */
export function composicao(c: Coleta) {
  return {
    caseina: CASEINA_G * fracaoSolida(c.pH) * (1 - S.perda_manual) * (c.gelo ? 1 : 1 - S.perda_sem_gelo),
    gordura: c.integral ? S.gordura_g : 0,
    soro: (c.quente ? S.soro_desnaturado_g : 0) + (c.lavada ? 0 : S.soro_sem_lavar_g),
  };
}
