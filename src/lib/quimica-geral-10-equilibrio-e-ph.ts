// Modelo puro do módulo 10 de Química Geral: trocas entre tanques, síntese da amônia e pH.
import dados from '../data/quimica-geral-10-equilibrio-e-ph.json';
export { dados };
const R = 8.314e-3;
export interface Tanques { E: number; D: number; tE: number; tD: number } // água e corante de cada lado
/** Uma troca simultânea: cada lado manda uma fração fixa do que tem (corante vai junto). */
export function troca(t: Tanques): Tanques { const { ida: a, volta: b } = dados.copos; return { E: t.E * (1 - a) + t.D * b, D: t.D * (1 - b) + t.E * a, tE: t.tE * (1 - a) + t.tD * b, tD: t.tD * (1 - b) + t.tE * a }; }
/** K da síntese da amônia: interpola a tabela em ln K × 1/T; acima de 500 K, van't Hoff. */
export function kAmonia(T: number) { const t = dados.amonia.K, u = t[t.length - 1]; if (T >= u.T) return u.K * Math.exp((-dados.amonia.dH_kJ / R) * (1 / T - 1 / u.T)); const i = T < t[1].T ? 0 : 1, a = t[i], b = t[i + 1], f = (1 / a.T - 1 / T) / (1 / a.T - 1 / b.T); return Math.exp(Math.log(a.K) + f * (Math.log(b.K) - Math.log(a.K))); }
/** Fração em mol de NH₃ no equilíbrio, com N₂ e H₂ em 1:3, a P (bar): y/(1 − y)² = P·√(27K/256). */
export function fracaoNH3(T: number, P: number) { const q = P * Math.sqrt((27 * kAmonia(T)) / 256); return q > 1e6 ? 1 : (2 * q + 1 - Math.sqrt(4 * q + 1)) / (2 * q); }
/** Rapidez de 0 a 1 com o catalisador: forma ilustrativa, sem dado. */
export const rapidez = (T: number) => 1 / (1 + Math.exp((650 - T) / 28));
/** pH de HCl a c mol/L, contando os íons da própria água. */
export const pHforte = (c: number) => -Math.log10((c + Math.sqrt(c * c + 4 * dados.agua.Kw)) / 2);
/** Fração ionizada de um ácido fraco a c mol/L. */
export const ionizado = (c: number, K = dados.acetico.Ka) => (-K + Math.sqrt(K * K + 4 * K * c)) / (2 * c);
/** Onde cada espécie entra em K: produto em cima, reagente embaixo, sólido e solvente fora. */
export const REACOES = [
  { eq: 'N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)', esp: [{ f: 'N₂', n: 1, vai: 'baixo' }, { f: 'H₂', n: 3, vai: 'baixo' }, { f: 'NH₃', n: 2, vai: 'cima' }] },
  { eq: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)', esp: [{ f: 'CaCO₃', n: 1, vai: 'fora' }, { f: 'CaO', n: 1, vai: 'fora' }, { f: 'CO₂', n: 1, vai: 'cima' }] },
  { eq: 'HF(aq) + H₂O(l) ⇌ H₃O⁺(aq) + F⁻(aq)', esp: [{ f: 'HF', n: 1, vai: 'baixo' }, { f: 'H₂O', n: 1, vai: 'fora' }, { f: 'H₃O⁺', n: 1, vai: 'cima' }, { f: 'F⁻', n: 1, vai: 'cima' }] },
] as const;
