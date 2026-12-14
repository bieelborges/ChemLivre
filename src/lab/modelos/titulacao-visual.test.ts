import { describe, expect, it } from 'vitest';
import { corDoErlenmeyer, decairPulso, fluxoTorneira, intensidadeRosa, misturarCor, somarPulso } from './titulacao-visual';

describe('titulação (visual)', () => {
  it('a torneira fechada não pinga; pinga e depois vira jato', () => {
    expect(fluxoTorneira(0.05).mLPorSeg).toBe(0);
    const lento = fluxoTorneira(0.2), rapido = fluxoTorneira(0.7), jato = fluxoTorneira(1);
    expect(lento.gotasPorSeg).toBeLessThan(rapido.gotasPorSeg);
    expect(jato.jato).toBe(true);
    expect(jato.mLPorSeg).toBeGreaterThan(rapido.mLPorSeg);
  });
  it('o rosa da 1ª gota demora (tau grande) e depois some rápido', () => {
    const p = somarPulso(0, 0.05);
    expect(decairPulso(p, 1, 6)).toBeGreaterThan(decairPulso(p, 1, 0.5));
    expect(decairPulso(p, 3, 0.5)).toBeLessThan(0.01);
  });
  it('só o excesso de MnO4- deixa o rosa persistir', () => {
    expect(intensidadeRosa(0, 0)).toBe(0);
    expect(intensidadeRosa(0, 0.05)).toBeGreaterThan(0.3);
    expect(intensidadeRosa(0, 0, true)).toBeGreaterThan(0.4);
  });
  it('misturar cores', () => {
    expect(misturarCor('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(corDoErlenmeyer(1).cor).toBe('#d5329a');
    expect(corDoErlenmeyer(0).opacidade).toBeLessThan(corDoErlenmeyer(1).opacidade);
  });
});
