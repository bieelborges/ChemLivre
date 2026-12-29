// Modelo puro do módulo 8 de Química Geral: calorimetria, combustíveis, Hess, formação e ligações.
import dados from '../data/quimica-geral-08-termoquimica.json';
export { dados };
const c = dados.agua.c;
/** ΔT (°C) de `g` gramas de água quando `mol` de sal se dissolve: q da água = −ΔH da dissolução. */
export const dissolver = (dH: number, mol: number, g = 200) => (-dH * mol * 1000) / (g * c);
/** Temperatura final de um metal a `tm` em água a `ta` (massas em g), sem perda para fora. */
export const mistura = (cm: number, mm: number, tm: number, ma: number, ta: number) => (cm * mm * tm + c * ma * ta) / (cm * mm + c * ma);
/** Calor de combustão por grama (kJ/g, positivo). */
export const porGrama = (dH: number, M: number) => -dH / M;
/** Aquecimento (°C) de `kg` de água por `q` kJ. */
export const aquece = (q: number, kg = 1) => q / (kg * c);
const f = dados.formacao, l = dados.ligacoes;
/** CH₄ + 2 O₂ → CO₂ + 2 H₂O, por entalpias de formação. */
export const combustaoMetano = () => f.CO2 + 2 * f.H2O - f.CH4;
/** H₂ + Cl₂ → 2 HCl, por entalpias de ligação. */
export const hclPorLigacoes = () => l.H2 + l.Cl2 - 2 * l.HCl;
/** Calor molar de combustão medido numa bomba (kJ/mol, positivo). */
export const bomba = (g: number, M: number, kg: number, C: number, dT: number) => ((kg * c + C) * dT) / (g / M);
