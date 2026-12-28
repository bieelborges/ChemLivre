// ============================================================
// bradford.ts — química pura da dosagem de proteínas por Bradford (595 nm).
// c em µg/mL na cubeta de 1000 µL; volumes em µL; frascos em mg/mL (= µg/µL).
// O corante é limitado: a ligação segue a ação das massas, quase reta até 25 µg/mL e deitando depois.
// ============================================================
import d from '../../data/lab/dosagem-de-proteinas.json';
import { normal } from './instrumento';

const SIM = d.simulacao;
export interface Reta { a: number; b: number; r2: number }

/** proteína coberta de corante (µg/mL): raiz da equação da ação das massas, com capacidade e afinidade do corante */
export function ligado(c: number): number {
  const q = c + SIM.capacidade_ug_mL + SIM.afinidade_ug_mL;
  return (q - Math.sqrt(q * q - 4 * c * SIM.capacidade_ug_mL)) / 2;
}
const K = SIM.a_em_25 / ligado(25);
/** fração do corante presa à proteína (0 a 1) */
export const fracaoAzul = (c: number) => ligado(c) / SIM.capacidade_ug_mL;
/** parte da cor que já apareceu depois de `min` minutos */
export const desenvolvida = (min: number) => 1 - Math.exp(-Math.max(0, min) / SIM.tau_min);
/** absorbância acima do branco de reagente */
export const absorbancia = (c: number, min = Infinity) => K * ligado(c) * desenvolvida(min);

/** µg/mL na cubeta com `uL` de uma solução a `mg_mL` */
export const naCubeta = (mg_mL: number, uL: number) => (1000 * mg_mL * uL) / SIM.volume_total_uL;
/** mg/mL no frasco, a partir da cubeta: desfaz os 50 µL em 1000 µL e a diluição prévia */
export const noFrasco = (c: number, fator: number) => (c * (SIM.volume_total_uL / SIM.volume_amostra_uL) * fator) / 1000;

/** leitura do aparelho, com o ruído de transmitância */
export function lida(a: number, aleatorio: () => number): number {
  return -Math.log10(Math.min(1.02, Math.max(1e-3, 10 ** -a + SIM.sT * normal(aleatorio))));
}
/** reta por mínimos quadrados */
export function ajustarReta(p: { c: number; a: number }[]): Reta {
  const n = p.length;
  const mc = p.reduce((s, q) => s + q.c, 0) / n, ma = p.reduce((s, q) => s + q.a, 0) / n;
  const scc = p.reduce((s, q) => s + (q.c - mc) ** 2, 0), sca = p.reduce((s, q) => s + (q.c - mc) * (q.a - ma), 0), saa = p.reduce((s, q) => s + (q.a - ma) ** 2, 0);
  const b = scc ? sca / scc : 0;
  return { a: ma - b * mc, b, r2: scc && saa ? (sca * sca) / (scc * saa) : 0 };
}
/** cor do líquido: castanho do corante solto → azul do corante preso */
export function corBradford(c: number, min = Infinity): string {
  const k = Math.min(1, 1.5 * fracaoAzul(c) * desenvolvida(min));
  const m = (p: number, q: number) => Math.round(p + (q - p) * k).toString(16).padStart(2, '0');
  return `#${m(150, 28)}${m(92, 70)}${m(62, 176)}`;
}
