import { describe, expect, it } from 'vitest';
import { embaralhar, ordenarOpcoes } from './embaralhar';

type Q = { tipo: string; alternativas?: { correta: boolean }[] };
const questoes = Object.entries(import.meta.glob<Q>('../content/questoes/*.json', { eager: true, import: 'default' }));

describe('ordem das alternativas', () => {
  it('é sempre a mesma para a mesma questão e não perde nem repete itens', () => {
    const l = ['a', 'b', 'c', 'd'];
    expect(embaralhar(l, 'q1')).toEqual(embaralhar(l, 'q1'));
    expect([...embaralhar(l, 'q1')].sort()).toEqual(l);
    expect(l).toEqual(['a', 'b', 'c', 'd']);
  });
  it('números ficam em ordem crescente', () => {
    expect(ordenarOpcoes(['10', '−1', '2,5'], 'x')).toEqual(['−1', '2,5', '10']);
  });
  it('no acervo, a certa não se concentra em uma posição', () => {
    const m = questoes.filter(([, q]) => q.tipo === 'multipla');
    const vezes: Record<number, number> = {};
    for (const [arq, q] of m) {
      const i = embaralhar(q.alternativas!, arq.replace(/^.*\/|\.json$/g, '')).findIndex((a) => a.correta);
      vezes[i] = (vezes[i] ?? 0) + 1;
    }
    expect(m.length).toBeGreaterThan(100);
    expect(Math.max(...Object.values(vezes)) / m.length).toBeLessThan(0.4);
  });
});
