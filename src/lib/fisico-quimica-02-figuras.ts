// Contas das figuras do módulo Primeira lei e termoquímica (o modelo está em fisico-quimica-02-primeira-lei.ts).
import { CP_COEF, HF, R, coeficienteJouleThomsonVdw, capacidadeCalorifica, diferencaEntalpiaEnergiaInterna, gasJT, temperaturaInversaoVdw, variacaoEntalpiaPolinomial } from './fisico-quimica-02-primeira-lei';

/** Tirar `N` pesos iguais, um a um, de um êmbolo a T constante. Devolve os patamares: pressão externa e volumes de cada passo. */
export function tirarPesos(N: number, tirados: number, n = 1, T = 300, Vi = 0.01, Vf = 0.04) {
  const pi = (n * R * T) / Vi, pf = (n * R * T) / Vf, passos: { p: number; V0: number; V1: number }[] = [];
  let V = Vi, w = 0;
  for (let k = 1; k <= tirados; k++) { const p = pi - ((pi - pf) * k) / N, V1 = (n * R * T) / p; passos.push({ p, V0: V, V1 }); w -= p * (V1 - V); V = V1; }
  return { passos, V, w_J: w, p: passos.at(-1)?.p ?? pi };
}

/** Combustões a 298,15 K com H₂O(l): mols de gás antes e depois (por mol de combustível), ΔH e ΔU em kJ. */
export const QUEIMAS = [
  { id: 'grafite', nome: 'grafite', eq: 'C + O₂ → CO₂', antes: 1, depois: 1, dH: HF.CO2_g.fH },
  { id: 'benzeno', nome: 'benzeno', eq: 'C₆H₆(l) + 7,5 O₂ → 6 CO₂ + 3 H₂O(l)', antes: 7.5, depois: 6, dH: HF.C6H6_l.cH! },
  { id: 'propano', nome: 'propano', eq: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(l)', antes: 6, depois: 3, dH: HF.C3H8_g.cH! },
].map((q) => ({ ...q, dU: diferencaEntalpiaEnergiaInterna(q.dH * 1000, q.depois - q.antes, 298.15) / 1000 }));

/** Entalpia dos reagentes (C + O₂) e do produto (CO₂) à temperatura T, em kJ, contada dos elementos a 298,15 K. */
export function niveisCO2(T: number) {
  const s = (e: string) => variacaoEntalpiaPolinomial(CP_COEF[e], 298.15, T) / 1000;
  const r = s('C_grafite') + s('O2'), p = HF.CO2_g.fH + s('CO2');
  return { r, p, dH: p - r };
}

/** ΔT (K) de um gás de van der Waals ao perder 10 bar na barreira porosa. */
export const GASES_JT = [{ id: 'N2', nome: 'N₂', cp: 'N2' }, { id: 'H2', nome: 'H₂', cp: 'H2' }, { id: 'He', nome: 'He', cp: 'Ar' }];
export function filtro(i: number, T: number) {
  const g = GASES_JT[i]!, v = gasJT(g.id);
  return { dT: coeficienteJouleThomsonVdw(T, capacidadeCalorifica(CP_COEF[g.cp], T), v.a, v.b) * -10e5, Tinv: temperaturaInversaoVdw(v.a, v.b) };
}
