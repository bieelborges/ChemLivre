import { describe, expect, it } from 'vitest';
import { K, N_ALCOOL, TEORICA_g, avanco, bruto, colhido, conversao, conversaoComAcido, molAcido, temperatura } from './esterificacao-fischer';

describe('esterificação de Fischer', () => {
  it('quantidades iguais dão 2/3; o excesso do roteiro dá 88%', () => {
    expect(conversao(1)).toBeCloseTo(2 / 3, 6); expect(molAcido(20)).toBeCloseTo(0.348, 3); expect(N_ALCOOL).toBeCloseTo(0.138, 3);
    expect(conversaoComAcido(20)).toBeCloseTo(0.88, 2); expect(TEORICA_g).toBeCloseTo(18.0, 1);
  });
  it('a raiz satisfaz K e nunca passa de 100%', () => { for (const r of [0.3, 1, 2.5, 10]) { const x = conversao(r); expect((x * x) / ((1 - x) * (r - x))).toBeCloseTo(K, 6); expect(x).toBeLessThan(Math.min(1, r)); } });
  it('em uma hora já parou', () => { expect(avanco(20, 60) / conversaoComAcido(20)).toBeGreaterThan(0.98); expect(avanco(20, 0)).toBe(0); });
  it('a destilação chega a 134 °C no fim da cabeça e fica abaixo de 143', () => {
    const b = bruto(0.88, 0.96); expect(temperatura(b, b.cabeca)).toBeCloseTo(134, 6); expect(temperatura(b, b.total)).toBeLessThan(143); expect(temperatura(b, 0)).toBe(118);
    const bom = colhido(b, b.cabeca, b.total - 1), cedo = colhido(b, b.cabeca / 2, b.total - 1); expect(bom.alcool).toBeCloseTo(0, 6); expect(cedo.alcool).toBeGreaterThan(0.04); expect(bom.massa / TEORICA_g).toBeLessThan(0.88);
  });
});
