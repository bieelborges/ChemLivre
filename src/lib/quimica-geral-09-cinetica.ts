// Modelo puro do módulo 9 de Química Geral: colisões, temperatura, lei de velocidade, meia-vida, superfície e catálise.
import dados from '../data/quimica-geral-09-cinetica.json';
export { dados };
const R = dados.R.valor_J_K_mol;
/** Desfecho de uma batida: energia em múltiplos da mínima, desvio em graus em relação ao lado certo. */
export function batida(energia: number, desvio: number) { const lado = Math.abs(desvio) <= dados.colisao.cone_graus; return energia < 1 ? (lado ? 'fraca' : 'nada') : lado ? 'reage' : 'lado'; }
/** Velocidade inicial da reação do bromato, em mol/(L·s). */
export const vBromato = (a: number, b: number, h: number) => dados.bromato.k_L3_mol3_s * a * b * h * h;
/** Quantas vezes a constante cresce de T1 para T2 (°C). */
export const arrhenius = (Ea: number, T1: number, T2: number) => Math.exp(((Ea * 1000) / R) * (1 / (T1 + 273.15) - 1 / (T2 + 273.15)));
/** Quantas vezes k cresce de 25 °C até T, pelos valores medidos (interpolação em escala logarítmica). */
export function vezesK(T: number) { const { T_C: x, k } = dados.bromoetano; const i = Math.min(x.length - 2, Math.max(0, x.findIndex((v) => v >= T) - 1)), f = (T - x[i]) / (x[i + 1] - x[i]); return (k[i] * (k[i + 1] / k[i]) ** f) / k[0]; }
/** Quantas vezes a frequência de colisões cresce: raiz da temperatura absoluta. */
export const colisoes = (T1: number, T2: number) => Math.sqrt((T2 + 273.15) / (T1 + 273.15));
export const resta = (t: number, meia: number) => 0.5 ** (t / meia);
/** Área relativa de um cubo cortado em n × n × n. */
export const area = (n: number) => n;
/** Ganho de velocidade só pela barreira menor, a T em °C. */
export const ganho = (Ea1: number, Ea2: number, T: number) => Math.exp(((Ea1 - Ea2) * 1000) / (R * (T + 273.15)));
