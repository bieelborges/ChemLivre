import { describe, expect, it } from 'vitest';
import { aparencia, balanco, gCu, massaFinal, mmolCu, perdaPorSegundo, vazao } from './ciclo-cobre';

describe('ciclo do cobre', () => {
  it('0,250 g são 3,934 mmol, 0,384 g de hidróxido e 0,313 g de óxido', () => {
    const b = balanco(0.25);
    expect(b.cu).toBeCloseTo(3.934, 3); expect(b.CuOH2_g).toBeCloseTo(0.384, 3); expect(b.CuO_g).toBeCloseTo(0.313, 3); expect(gCu(mmolCu(0.25))).toBeCloseTo(0.25, 9);
  });
  it('em cada etapa o reagente juntado sobra', () => {
    const b = balanco(0.2514);
    for (const v of [b.sobraH, b.sobraOH, b.sobraAcido, b.sobraZn]) expect(v).toBeGreaterThan(0);
    expect(b.zn).toBeCloseTo(30.6, 1);
  });
  it('verter devagar, assentado, quase não perde; cedo, demais ou até o fim, perde', () => {
    const bom = perdaPorSegundo(0.55, 0.02, 80);
    expect(vazao(0.2)).toBe(0); expect(perdaPorSegundo(0.2, 1, 80)).toBe(0); expect(bom).toBeLessThan(0.01);
    for (const p of [perdaPorSegundo(0.55, 1, 80), perdaPorSegundo(1, 0.02, 80), perdaPorSegundo(0.55, 0.02, 4)]) expect(p).toBeGreaterThan(10 * bom);
  });
  it('cores: azul, azul sólido, preto, azul, cobre', () => {
    expect(aparencia('nitrato', 1, true).quanto).toBe(0); expect(aparencia('hidroxido', 1, true).quanto).toBe(1); expect(aparencia('oxido', 1, true).solido).toBe('#15171b'); expect(aparencia('cobre', 1, true).liq).toBe('#e6f0f6');
  });
  it('molhado ou com zinco pesa mais que o cobre', () => { expect(massaFinal(3.9, 0, true)).toBeGreaterThan(massaFinal(3.9, 0, false)); expect(massaFinal(3.9, 1, false)).toBeGreaterThan(gCu(3.9)); });
});
