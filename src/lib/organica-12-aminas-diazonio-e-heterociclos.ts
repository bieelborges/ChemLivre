// Modelo puro do módulo 12 de Orgânica: protonação de aminas, inversão do nitrogênio, rota do 3,5-dibromotolueno e nitrogênios básicos.
import dados from '../data/organica-12-aminas-diazonio-e-heterociclos.json';
export { dados };
/** Fração protonada de uma base cujo ácido conjugado tem este pKa. */
export const protonada = (pH: number, pKa: number) => 1 / (1 + 10 ** (pH - pKa));
/** Energia (kJ/mol) da inversão: u = −1 e +1 são as duas pirâmides, 0 é o plano. */
export const energia = (u: number) => dados.inversao_kJ.valor * (1 - u * u) ** 2;
export type Est = { topo: 'NH2' | 'N2' | 'H'; br: 'nao' | 'orto' | 'errado' };
export type Reag = 'Br₂' | 'HNO₂' | 'H₃PO₂';
/** Um passo da síntese a partir da p-toluidina. Devolve o novo estado, ou null se nada útil acontece. */
export function passo(e: Est, r: Reag): Est | null {
  if (r === 'HNO₂') return e.topo === 'NH2' ? { ...e, topo: 'N2' } : null;
  if (r === 'H₃PO₂') return e.topo === 'N2' ? { ...e, topo: 'H' } : null;
  if (e.br !== 'nao') return null;
  return e.topo === 'NH2' ? { ...e, br: 'orto' } : e.topo === 'H' ? { ...e, br: 'errado' } : null;
}
export const pronto = (e: Est) => e.topo === 'H' && e.br === 'orto';
/** Heterociclos: vértices, ligações (d = dupla) e nitrogênios. par: 'fora' (básico) ou 'anel' (não básico). */
const h = 38, w = 33;
const hex = (x: number): [number, number][] => [[x + w, -19], [x + w, 19], [x, h], [x - w, 19], [x - w, -19], [x, -h]];
type Mol = { nome: string; v: [number, number][]; l: [number, number, boolean][]; n: { i: number; par: 'fora' | 'anel' }[]; onde: string };
const penta: [number, number][] = [[69, -31], [91, 0], [69, 31]].map(([x, y]) => [x - 45, y] as [number, number]);
const seis = (dx: number) => hex(0).map(([x, y]) => [x + dx, y] as [number, number]);
export const MOLS: Mol[] = [
  { nome: 'imidazol', onde: 'na histidina', v: [[0, 40], [38, 12], [24, -32], [-24, -32], [-38, 12]], l: [[0, 1, false], [1, 2, true], [2, 3, false], [3, 4, true], [4, 0, false]], n: [{ i: 0, par: 'anel' }, { i: 2, par: 'fora' }] },
  { nome: 'quinolina', onde: 'na quinina', v: [...seis(-33), [33, h], [66, 19], [66, -19], [33, -h]], l: [[0, 1, true], [1, 2, false], [2, 3, true], [3, 4, false], [4, 5, true], [5, 0, false], [1, 6, false], [6, 7, true], [7, 8, false], [8, 9, true], [9, 0, false]], n: [{ i: 6, par: 'fora' }] },
  { nome: 'indol', onde: 'no triptofano', v: [...seis(-45), ...penta], l: [[0, 1, true], [1, 2, false], [2, 3, true], [3, 4, false], [4, 5, true], [5, 0, false], [0, 6, false], [6, 7, true], [7, 8, false], [8, 1, false]], n: [{ i: 8, par: 'anel' }] },
  { nome: 'purina', onde: 'na adenina do DNA', v: [...seis(-45), ...penta], l: [[0, 1, true], [1, 2, false], [2, 3, true], [3, 4, false], [4, 5, true], [5, 0, false], [0, 6, false], [6, 7, true], [7, 8, false], [8, 1, false]], n: [{ i: 2, par: 'fora' }, { i: 4, par: 'fora' }, { i: 6, par: 'fora' }, { i: 8, par: 'anel' }] },
];
export const basicos = (m: Mol) => m.n.filter((x) => x.par === 'fora').length;
