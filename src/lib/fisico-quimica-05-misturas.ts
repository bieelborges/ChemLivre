// Modelo do módulo 5 de Físico-Química: Raoult, Henry, solução regular, coligativas e osmose.
// Números e páginas em src/data/fisico-quimica-05-misturas.json (Atkins e de Paula, 8ª ed.).
import dados from '../data/fisico-quimica-05-misturas.json';
import { R } from './fisico-quimica-01-gases-reais';
export { dados, R };
const G = 9.80665;

/** Pressão parcial pela lei de Raoult, na unidade de pPuro. */
export const raoult = (x: number, pPuro: number) => x * pPuro;
/** Fração de A no vapor de um par ideal. */
export const vaporA = (xA: number, pA: number, pB: number) => (xA * pA) / (xA * pA + (1 - xA) * pB);
/** Molalidade do gás dissolvido (mol/kg): b = p/K. */
export const henry = (p_kPa: number, K_kPa_kg_mol: number) => p_kPa / K_kPa_kg_mol;

const xlnx = (x: number) => (x <= 0 ? 0 : x * Math.log(x));
/** ΔG de mistura dividido por nRT, numa solução regular (p. 149–150). */
export const gMistura = (x: number, beta: number) => xlnx(x) + xlnx(1 - x) + beta * x * (1 - x);
/** ΔS de mistura ideal por mol, em J/(K mol). */
export const sMistura = (x: number) => -R * (xlnx(x) + xlnx(1 - x));

/** Composições das duas fases (os mínimos de G), ou null se o líquido fica inteiro (β ≤ 2). */
export function composicoesDasFases(beta: number): [number, number] | null {
  if (beta <= 2) return null;
  const f = (x: number) => Math.log(x / (1 - x)) + beta * (1 - 2 * x);
  // entre 0 e o ponto espinodal a derivada de G troca de sinal uma vez só
  let a = 1e-12, b = (1 - Math.sqrt(1 - 2 / beta)) / 2;
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; }
  return [a, 1 - a];
}

/** K = R T² M/ΔH, em K kg/mol: vale para K_f e K_b. */
export const constanteColigativa = (T_K: number, dH_kJ: number, M_g_mol: number) => (R * T_K ** 2 * (M_g_mol / 1000)) / (dH_kJ * 1000);
export const kf = () => constanteColigativa(dados.agua.Tf_K, dados.agua.dHfus_kJ, dados.agua.M_g_mol);
export const kb = () => constanteColigativa(dados.agua.Tb_K, dados.agua.dHvap_kJ, dados.agua.M_g_mol);

/** Π = [B]RT em kPa, com a concentração em mol/L. */
export const pressaoOsmotica = (c_mol_L: number, T_K: number) => c_mol_L * R * T_K;

/** Reta por mínimos quadrados. */
export function reta(pontos: { x: number; y: number }[]) {
  const n = pontos.length, mx = pontos.reduce((s, p) => s + p.x, 0) / n, my = pontos.reduce((s, p) => s + p.y, 0) / n;
  const inclinacao = pontos.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / pontos.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  return { inclinacao, intercepto: my - inclinacao * mx };
}
/** Massa molar (kg/mol) pelo intercepto de h/c em c = 0, com h/c em cm g⁻¹ dm³. */
export function massaMolarOsmometria(intercepto: number, T_K: number, rho_g_cm3: number) {
  return (R * T_K) / (rho_g_cm3 * 1000 * G * intercepto * 0.01);
}
export const PVC = dados.pvc_ciclohexanona.pontos.map((p) => ({ x: p.c, y: p.h_sobre_c }));
/** Distância quadrática média dos pontos do PVC a uma reta. */
export const desvioPVC = (intercepto: number, inclinacao: number) => Math.sqrt(PVC.reduce((s, p) => s + (p.y - intercepto - inclinacao * p.x) ** 2, 0) / PVC.length);
