import { describe, expect, it } from 'vitest';
import { absorbancia, ajustarReta, desenvolvida, fracaoAzul, ligado, naCubeta, noFrasco } from './bradford';

describe('modelo de Bradford', () => {
  it('reproduz as contas do protocolo', () => {
    expect(naCubeta(0.5, 10)).toBeCloseTo(5, 10);
    expect(naCubeta(0.5, 50)).toBeCloseTo(25, 10);
    expect(noFrasco(15, 1)).toBeCloseTo(0.3, 10); // × 20
    expect(noFrasco(15, 4)).toBeCloseTo(1.2, 10);
  });
  it('fica perto de 0,2 a 0,8 entre 5 e 25 µg/mL, quase em reta', () => {
    expect(absorbancia(5)).toBeGreaterThan(0.16);
    expect(absorbancia(5)).toBeLessThan(0.24);
    expect(absorbancia(25)).toBeCloseTo(0.8, 10);
    expect(ajustarReta([0, 5, 10, 15, 20, 25].map((c) => ({ c, a: absorbancia(c) }))).r2).toBeGreaterThan(0.998);
  });
  it('acima da faixa a curva deita e nunca passa do corante que existe', () => {
    expect(absorbancia(60) / 60).toBeLessThan(0.85 * (absorbancia(25) / 25));
    expect(fracaoAzul(1e5)).toBeLessThanOrEqual(1);
    expect(ligado(0)).toBe(0);
  });
  it('a cor precisa de tempo', () => {
    expect(desenvolvida(2)).toBeLessThan(0.6);
    expect(desenvolvida(10)).toBeGreaterThan(0.98);
  });
});
