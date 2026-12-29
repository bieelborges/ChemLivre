// Modelo puro do módulo 11 de Orgânica: escada de reatividade, saída do intermediário, marca de ¹⁸O e náilon.
import dados from '../data/organica-11-acidos-carboxilicos-e-derivados.json';
export { dados };
export type No = 'cloreto' | 'anidrido' | 'tioester' | 'ester' | 'amida' | 'acido';
const ORDEM: No[] = ['cloreto', 'anidrido', 'tioester', 'ester', 'amida'];
/** Como ir de um derivado a outro: direto (descendo), por água, pelo elevador, ou não vai. */
export function passagem(de: No, para: No): 'desce' | 'agua' | 'elevador' | 'nao' { if (de === para) return 'nao'; if (para === 'acido') return 'agua'; if (de === 'acido') return para === 'cloreto' ? 'elevador' : 'nao'; return ORDEM.indexOf(para) > ORDEM.indexOf(de) ? 'desce' : 'nao'; }
/** Quem sai do intermediário tetraédrico (null: ninguém; volta ou vira álcool). */
export const CASOS = [
  { id: 'cloreto', antes: 'cloreto de acetila + NH₃', grupos: ['Cl', 'NH₂', 'CH₃'], sai: 'Cl', depois: 'acetamida' },
  { id: 'ester', antes: 'acetato de metila + NH₃', grupos: ['OCH₃', 'NH₂', 'CH₃'], sai: 'OCH₃', depois: 'acetamida' },
  { id: 'aldeido', antes: 'acetaldeído + CH₃MgBr', grupos: ['H', 'CH₃', 'CH₃ novo'], sai: null, depois: 'álcool' },
] as const;
export const pKaCloro = (c: number) => (c ? dados.cloro.com[String(c) as '2' | '3' | '4'] : dados.cloro.sem);
export const vezes = (pKa: number, ref: number) => 10 ** (ref - pKa);
export type U = 'A' | 'D'; // diácido, diamina
/** Junta dois pedaços pelas pontas que combinam (uma de cada tipo); null se não houver. */
export function junta(f: U[], g: U[]): U[] | null { const r = (x: U[]) => [...x].reverse(); for (const [a, b] of [[f, g], [f, r(g)], [r(f), g], [r(f), r(g)]]) if (a[a.length - 1] !== b[0]) return [...a, ...b]; return null; }
