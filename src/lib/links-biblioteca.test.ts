import { describe, expect, it } from 'vitest';
import { OBRAS_CITADAS, obrasDaLinha, obrasDoModulo } from '../../ferramentas/links-biblioteca.mjs';
import { itensTrilhas, itensUfsc } from './biblioteca-estante';

const chaves = (l: string) => obrasDaLinha(l).map((o: { chave: string }) => o.chave);
const modulos = Object.entries(import.meta.glob<string>('../content/*/*.mdx', { query: '?raw', import: 'default', eager: true }));

describe('links das referências para a Biblioteca', () => {
  it('toda obra tem ficha no acervo', () => {
    const acervo = new Set([...itensTrilhas(), ...itensUfsc()].map((i) => i.chave));
    expect(OBRAS_CITADAS.filter((o: { chave: string }) => !acervo.has(o.chave))).toEqual([]);
  });
  it('reconhece o livro, e não o artigo do mesmo autor', () => {
    expect(chaves('D. A. Skoog et al., *Fundamentos de Química Analítica*, 8ª ed.')).toEqual(['qmc-157']);
    expect(chaves('P. Atkins e L. Jones, *Princípios de Química*')).toEqual(['t-atkins-jones']);
    expect(chaves('McMurry, 7ª ed., e Solomons, *Química Orgânica*')).toEqual(['qmc-318', 'qmc-317']);
    expect(chaves('F. A. Cotton, *Inorg. Chem.*, 1964, 3, 702 (via Miessler, p. 516)')).toEqual([]);
  });
  it('todo módulo cita ao menos uma obra do acervo', () => {
    expect(modulos.length).toBeGreaterThan(50);
    expect(modulos.filter(([, texto]) => obrasDoModulo(texto).length === 0).map(([caminho]) => caminho)).toEqual([]);
  });
});
