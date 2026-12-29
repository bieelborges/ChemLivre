// Modelo puro do módulo 19 de Orgânica: soma de fragmentos, insaturações, correlações e montagem da estrutura final.
import dados from '../data/organica-19-elucidacao-integrada.json';
export { dados };
export const massa = (C: number, H: number, O = 0) => 12 * C + H + 16 * O;
export const insaturacoes = (C: number, H: number) => (2 * C + 2 - H) / 2;
export const somaPecas = (ids: string[]) => dados.balanca.pecas.filter((p) => ids.includes(p.id)).reduce((a, p) => a + p.m, 0);
/** Os dois hidrogênios se acoplam? */
export const acoplam = (a: string, b: string) => dados.mapa.acopla.some((p) => p.includes(a) && p.includes(b) && a !== b);
/** Esqueleto do caso final: braços de cada lugar. 0 e 1 presos ao 2; 2–3–4–5 em fila. */
export const BRACOS = [1, 1, 3, 2, 2, 1];
export type Montagem = (string | null)[];
export const cabe = (id: string, lugar: number) => dados.caso.pecas.find((p) => p.id === id)!.v === BRACOS[lugar];
/** Julga a montagem completa: 'certo', 'pares' (CH3 iguais separados), 'ponta' (C=O junto ao CH3 da ponta) ou 'falta'. */
export function julga(m: Montagem) {
  if (m.some((x) => !x)) return 'falta';
  if (m[4] === 'e') return 'ponta';
  return m[5] === 'a' ? 'certo' : 'pares';
}
