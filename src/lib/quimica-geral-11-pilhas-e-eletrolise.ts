// Modelo puro do módulo 11 de Química Geral: potencial de pilha, sentido da corrente, série de células e lei de Faraday.
import dados from '../data/quimica-geral-11-pilhas-e-eletrolise.json';
export { dados };
const { F } = dados.faraday;
/** Potencial-padrão da pilha montada com dois metais: cátodo menos ânodo; o de menor potencial é o ânodo. */
export function pilha(a: number, b: number) { return { V: Math.abs(a - b), anodo: a < b ? 0 : 1 }; }
/** Corrente (em escala própria) com uma fonte V contra uma pilha E: positiva = descarrega, negativa = recarrega. */
export const corrente = (E: number, V: number) => E - V;
export const emSerie = (sentidos: number[], v = dados.chumbo.celula_V) => sentidos.reduce((s, x) => s + x * v, 0);
/** Massa depositada (g): m = I·t·M/(n·F). */
export const massa = (carga_C: number, M: number, n: number) => (carga_C * M) / (n * F);
export const tempo = (m: number, M: number, n: number, I: number) => (m * n * F) / (M * I);
/** Quem já é reduzido num cátodo levado ao potencial E (V), da água em pH 7 e íons 1 mol/L. */
export const FILA = [...dados.metais.lista.filter((m) => ['Ag', 'Cu', 'Pb', 'Zn'].includes(m.e)).map((m) => ({ id: m.e, E: m.E })), { id: 'H₂', E: dados.agua.reducao_pH7 }].sort((a, b) => b.E - a.E);
export const reduzidos = (E: number) => FILA.filter((x) => E <= x.E).map((x) => x.id);
