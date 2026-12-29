// Modelo puro do módulo 5 de Bioquímica: fusão das caudas, membrana no frio e energia de transporte.
import dados from '../data/bioquimica-05-lipideos.json';
export { dados };
const { R, F } = dados.constantes, C = dados.celula;

export const cauda = (dobras: number) => dados.dezoito_carbonos.itens[Math.max(0, Math.min(3, dobras))];
export const derretido = (dobras: number, T: number) => T > cauda(dobras).fusao_C;

/** Caudas dobradas (de `n`) que a E. coli usa na temperatura T, pela razão insaturados/saturados medida. */
export function dobradasEcoli(T: number, n = 12) {
  const p = dados.ecoli.pontos, r = p.find((q) => q[0] === T)![1];
  return Math.round((n * r) / (1 + r));
}

/** ΔG (kJ/mol) para levar um soluto de c1 a c2, com carga z e diferença de potencial V (volts, destino − origem). */
export const dGt = (c1: number, c2: number, z = 0, V = 0, T = C.T_K) => (R * T * Math.log(c2 / c1) + z * F * V) / 1000;
/** Entrada de um Na⁺ na célula (negativo: desce a ladeira). */
export const naEntra = dGt(C.Na_fora_mM, C.Na_dentro_mM, 1, C.V_mV / 1000);
/** Custo de uma volta da bomba: 3 Na⁺ para fora, 2 K⁺ para dentro. */
export const voltaDaBomba = 3 * -naEntra + 2 * dGt(C.K_fora_mM, C.K_dentro_mM, 1, C.V_mV / 1000);
/** Maior razão glicose dentro/fora que n Na⁺ conseguem sustentar. */
export const razaoGlicose = (n: number) => Math.exp((-n * naEntra * 1000) / (R * C.T_K));

/** Concentrações depois de v voltas da figura (cada uma anda 1/4 do caminho): ritmo do site. */
export function concentracoes(v: number) {
  const f = 1 - 0.75 ** v, m = (a: number, b: number) => a + (b - a) * f;
  return { NaD: m(78, C.Na_dentro_mM), NaF: m(78, C.Na_fora_mM), KD: m(72, C.K_dentro_mM), KF: m(72, C.K_fora_mM), V: C.V_mV * f };
}
