// ============================================================
// diagrama-ternario.ts — composições, curva binodal (volumes de turvação de Madeira, 2019) e regra da alavanca.
// Composição = [ácido, água, acetato], em fração mássica.
// ============================================================
import d from '../../data/lab/diagrama-ternario.json';
const L = d.literatura, R = L.densidades;
export type Comp = [number, number, number];
export type Ramo = 'aq' | 'org';

export function compor(acido_mL: number, agua_mL: number, ester_mL: number): Comp {
  const m = [acido_mL * R.acido, agua_mL * R.agua, ester_mL * R.ester], t = m[0] + m[1] + m[2];
  return [m[0] / t, m[1] / t, m[2] / t];
}
/** 25 mL do líquido do ramo, `acido` mL de ácido e `V` mL do outro líquido */
export const naTitulacao = (ramo: Ramo, acido: number, V: number): Comp => (ramo === 'aq' ? compor(acido, 25, V) : compor(acido, V, 25));
export const CURVA: Record<Ramo, Comp[]> = {
  aq: L.binodal.aq.map(([a, V]) => naTitulacao('aq', a, V)),
  org: L.binodal.org.map(([a, V]) => naTitulacao('org', a, V)),
};
/** domo inteiro, da base rica em água à base rica em acetato */
export const DOMO: Comp[] = [...CURVA.aq, ...[...CURVA.org].reverse()];

/** ponto da curva, com `u` de 0 (base) a 1 (alto do ramo) */
export function naCurva(ramo: Ramo, u: number): Comp {
  const c = CURVA[ramo], x = Math.max(0, Math.min(1, u)) * (c.length - 1), i = Math.min(c.length - 2, Math.floor(x)), t = x - i;
  return [0, 1, 2].map((k) => c[i][k] + (c[i + 1][k] - c[i][k]) * t) as Comp;
}
/** posição no triângulo de lado 1: água em (0,0), acetato em (1,0), ácido no alto */
export const xy = ([a, , e]: Comp): [number, number] => [e + a / 2, (a * Math.sqrt(3)) / 2];

/** fração de ácido numa fase, pela titulação da alíquota */
export const fracaoAcido = (NaOH_mL: number, massa_g: number, volume_mL: number) =>
  ((NaOH_mL / 1000) * L.mistura.NaOH_mol_L * L.M_acido.valor) / ((L.mistura.aliquota_mL * massa_g) / volume_mL);
/** fração da massa na fase aquosa, pelos braços da linha */
export function alavanca(aq: Comp, org: Comp, m: Comp): number {
  const [p, q, r] = [aq, org, m].map(xy), dx = p[0] - q[0], dy = p[1] - q[1];
  return ((r[0] - q[0]) * dx + (r[1] - q[1]) * dy) / (dx * dx + dy * dy);
}
/** distância do ponto da mistura à linha, em unidades do lado do triângulo */
export function desvio(aq: Comp, org: Comp, m: Comp): number {
  const [p, q, r] = [aq, org, m].map(xy), dx = p[0] - q[0], dy = p[1] - q[1];
  return Math.abs(dy * (r[0] - q[0]) - dx * (r[1] - q[1])) / Math.hypot(dx, dy);
}
export const MISTURA = compor(L.mistura.acido_mL, L.mistura.agua_mL, L.mistura.ester_mL);
