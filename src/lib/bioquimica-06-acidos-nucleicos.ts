// Modelo puro do módulo 6 de Bioquímica: pares de bases, fusão do DNA, PCR e leitura do gel.
import dados from '../data/bioquimica-06-acidos-nucleicos.json';
export { dados };
export type Base = 'A' | 'T' | 'G' | 'C';
export const PAR: Record<Base, Base> = { A: 'T', T: 'A', G: 'C', C: 'G' };
export const purina = (b: Base) => b === 'A' || b === 'G';
/** Borda de pareamento, de cima para baixo: D = doa H, A = aceita, '-' = nada. */
export const BORDA: Record<Base, string> = { A: 'DA-', T: 'ADA', G: 'ADD', C: 'DAA' };
/** Ligações de hidrogênio formadas e choques (dois doadores ou dois aceitadores frente a frente). */
export function encontro(a: Base, b: Base) {
  let pontes = 0, choques = 0;
  for (let i = 0; i < 3; i++) { const p = BORDA[a][i], q = BORDA[b][i]; if (p === '-' || q === '-') continue; if (p === q) choques++; else pontes++; }
  return { pontes, choques, largo: purina(a) && purina(b), estreito: !purina(a) && !purina(b), certo: PAR[a] === b };
}
export const complementar = (s: string) => [...s].map((b) => PAR[b as Base]).join('');
/** Marmur e Doty (1962); com pouco sal (fosfato 0,01 M), 20 °C a menos. */
export const Tm = (gc: number, poucoSal = false) => dados.fusao.a + dados.fusao.b * gc - (poucoSal ? dados.fusao.queda_com_pouco_sal_C : 0);
/** Fração aberta; largura da transição ilustrativa. */
export const aberta = (T: number, tm: number, l = 1.1) => 1 / (1 + Math.exp(-(T - tm) / l));
export const porcentos = (A: number) => ({ A, T: A, G: 50 - A, C: 50 - A });
export const copias = (n: number) => 2 ** n;
/** Comprimentos dos fragmentos que terminam em cada didesoxi. */
export const faixas = (s: string, b: Base) => [...s].flatMap((x, i) => (x === b ? [i + 1] : []));
