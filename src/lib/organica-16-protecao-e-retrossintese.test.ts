import { describe, expect, it } from 'vitest';
import { abrir, arvore, casa, rendimento } from './organica-16-protecao-e-retrossintese';
describe('chaves (McMurry, p. 628, 719, 1035)', () => {
  const T = [true, true, true, true];
  it('fluoreto abre só o silício', () => expect(abrir(T, 'F')).toEqual([false, true, true, true]));
  it('base abre só o éster', () => expect(abrir(T, 'OH')).toEqual([true, true, true, false]));
  it('ácido abre três e poupa o éster', () => expect(abrir(T, 'H')).toEqual([false, false, false, true]));
});
describe('sinais alternados', () => {
  it('1,3 casa em qualquer corte', () => { expect(casa(1, 1, 3)).toBe(true); expect(casa(2, 1, 3)).toBe(true); });
  it('1,4 nunca casa', () => { for (const i of [1, 2, 3]) expect(casa(i, 1, 4)).toBe(false); });
  it('1,5 casa', () => { for (const i of [1, 2, 3, 4]) expect(casa(i, 1, 5)).toBe(true); });
});
describe('fila × ramos, oito peças', () => {
  it('ao meio: 3 etapas em sequência, 51%', () => { const a = arvore(8, [3, 1, 5, 0, 2, 4, 6]); expect(a.prof).toBe(3); expect(rendimento(3)).toBeCloseTo(0.512, 3); });
  it('uma peça por vez: 7 etapas, 21%', () => { expect(arvore(8, [6, 5, 4, 3, 2, 1, 0]).prof).toBe(7); expect(rendimento(7)).toBeCloseTo(0.21, 2); });
});
