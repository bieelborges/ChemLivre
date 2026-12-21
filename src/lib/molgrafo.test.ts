import { describe, expect, it } from 'vitest';
import { comparar, lerMolfile } from './molgrafo';

// molfiles mínimos escritos à mão (V2000): campos de largura fixa (x, y, z em 10 caracteres; elemento nas colunas 32–34).
const atomo = (el: string) => `    0.0000    0.0000    0.0000 ${el.padEnd(3)} 0  0  0  0  0  0  0  0  0  0  0  0`;
const lig = (a: number, b: number, o = 1) => `${String(a).padStart(3)}${String(b).padStart(3)}${String(o).padStart(3)}  0`;
const mol = (els: string[], ligs: [number, number, number?][]) =>
  ['', '  teste', '', `${String(els.length).padStart(3)}${String(ligs.length).padStart(3)}  0  0  0  0  0  0  0  0999 V2000`, ...els.map(atomo), ...ligs.map(([a, b, o]) => lig(a, b, o ?? 1)), 'M  END'].join('\n');

const etanol = mol(['C', 'C', 'O'], [[1, 2], [2, 3]]);
const etanolOutraOrdem = mol(['O', 'C', 'C'], [[1, 2], [2, 3]]);
const butano = mol(['C', 'C', 'C', 'C'], [[1, 2], [2, 3], [3, 4]]);
const isobutano = mol(['C', 'C', 'C', 'C'], [[1, 2], [1, 3], [1, 4]]);
const metilbutano = mol(['C', 'C', 'C', 'C', 'C'], [[1, 2], [2, 3], [3, 4], [2, 5]]);
const pentano = mol(['C', 'C', 'C', 'C', 'C'], [[1, 2], [2, 3], [3, 4], [4, 5]]);
const benzenoA = mol(Array(6).fill('C'), [[1, 2, 2], [2, 3], [3, 4, 2], [4, 5], [5, 6, 2], [6, 1]]);
const benzenoB = mol(Array(6).fill('C'), [[1, 2], [2, 3, 2], [3, 4], [4, 5, 2], [5, 6], [6, 1, 2]]);
const ciclohexano = mol(Array(6).fill('C'), [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]]);

const comCarga = (m: string, i: number, c: number) => m.replace('M  END', `M  CHG  1 ${String(i).padStart(3)} ${String(c).padStart(3)}\nM  END`);

describe('molgrafo: comparar a estrutura desenhada com a esperada', () => {
  it('carga formal diferente não é a mesma estrutura', () => {
    expect(comparar(comCarga(etanol, 3, -1), etanol)).toBe('errado');
    expect(comparar(comCarga(etanol, 3, -1), comCarga(etanolOutraOrdem, 1, -1))).toBe('certo');
  });
  it('lê átomos e ligações, ignorando hidrogênios explícitos', () => {
    const g = lerMolfile(mol(['C', 'O', 'H'], [[1, 2], [1, 3]]));
    expect(g.el).toEqual(['C', 'O']);
    expect(g.adj[0].size).toBe(1);
  });
  it('a mesma molécula com outra ordem dos átomos é igual', () => expect(comparar(etanol, etanolOutraOrdem)).toBe('certo'));
  it('butano e isobutano (mesma fórmula) são diferentes', () => expect(comparar(butano, isobutano)).toBe('errado'));
  it('2-metilbutano não é pentano', () => expect(comparar(metilbutano, pentano)).toBe('errado'));
  it('elemento diferente é errado', () => expect(comparar(mol(['C', 'C', 'N'], [[1, 2], [2, 3]]), etanol)).toBe('errado'));
  it('as duas formas de Kekulé do benzeno são a mesma molécula', () => expect(comparar(benzenoA, benzenoB)).toBe('certo'));
  it('ciclohexano desenhado onde se pedia benzeno: esqueleto certo, ligações erradas', () => expect(comparar(ciclohexano, benzenoA)).toBe('ligacoes'));
});
