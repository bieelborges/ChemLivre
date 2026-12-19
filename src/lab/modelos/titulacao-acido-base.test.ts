import { describe, expect, it } from 'vitest';
import { BCG, FENOLFTALEINA, SISTEMA_H3PO4, SISTEMA_KHP, concentracaoNaOH, corDaTitulacao, derivadas, emJanelaDoBCG, equivalenciasPotenciometricas, fatorCarbonato, fracoesH3PO4, massaKhpParaVolume, mediaDesvio, phNoVolume, rosaVisivel, volumeNoPh } from './titulacao-acido-base';

const C = 0.1043;
const curva = (f = 0, passo = 0.25) => Array.from({ length: Math.round(46 / passo) + 1 }, (_, i) => i * passo).map((v) => ({ v, pH: phNoVolume(SISTEMA_H3PO4, 0.04, 50, C, v, f) }));

describe('modelo A-2: KHP e H₃PO₄', () => {
  it('KHP: pH do ponto de equivalência é básico e a conta c = m/(M·V) fecha', () => {
    const m = 0.82;
    const cAn = m / 204.2 / 0.05;
    const vEq = (m / 204.2) / C * 1000;
    expect(phNoVolume(SISTEMA_KHP, cAn, 50, C, vEq)).toBeGreaterThan(8.5);
    expect(phNoVolume(SISTEMA_KHP, cAn, 50, C, vEq)).toBeLessThan(9.5);
    expect(phNoVolume(SISTEMA_KHP, cAn, 50, C, 0)).toBeGreaterThan(3.5);
    expect(concentracaoNaOH(m, vEq)).toBeCloseTo(C, 6);
    expect(massaKhpParaVolume(40, 0.1)).toBeCloseTo(0.8168, 3);
  });
  it('H₃PO₄: V₂ = 2·V₁ e os pHs dos dois saltos', () => {
    const n = 0.1 * 20;
    const v1 = n / C; const v2 = 2 * v1;
    expect(volumeNoPh(SISTEMA_H3PO4, 0.04, 50, C, 4.68)).toBeCloseTo(v1, 0);
    expect(phNoVolume(SISTEMA_H3PO4, 0.04, 50, C, v1)).toBeGreaterThan(4.3);
    expect(phNoVolume(SISTEMA_H3PO4, 0.04, 50, C, v1)).toBeLessThan(5.0);
    expect(phNoVolume(SISTEMA_H3PO4, 0.04, 50, C, v2)).toBeGreaterThan(9.3);
  });
  it('picos de dpH/dV dão V₁ e V₂ com erro < 2%', () => {
    const n = 0.1 * 20; const v1 = n / C;
    const eq = equivalenciasPotenciometricas(curva());
    expect(Math.abs(eq.v1! - v1) / v1).toBeLessThan(0.02);
    expect(Math.abs(eq.v2! - 2 * v1) / (2 * v1)).toBeLessThan(0.02);
    expect(derivadas(curva()).length).toBeGreaterThan(100);
  });
  it('CO₂ no titulante: a razão V₂/V₁ passa de 2', () => {
    const f = 0.08;
    const v1 = volumeNoPh(SISTEMA_H3PO4, 0.04, 50, C, 4.68, f);
    const v2 = volumeNoPh(SISTEMA_H3PO4, 0.04, 50, C, 9.76, f);
    expect(v2 / v1).toBeGreaterThan(2.05);
    expect(fatorCarbonato(0, 10)).toBe(1);
    expect(fatorCarbonato(f, 12)).toBeCloseTo(1 / (1 - f / 2), 2);
    expect(fatorCarbonato(f, 3)).toBeCloseTo(1, 2);
  });
  it('cores: incolor, verde de bromocresol, rosa', () => {
    expect(corDaTitulacao(3, false, false).rotulo).toBe('incolor');
    expect(corDaTitulacao(3, true, false).rotulo).toBe('amarelo');
    expect(corDaTitulacao(6.5, true, false).rotulo).toBe('azul');
    expect(corDaTitulacao(10, true, true).rotulo).toBe('rosa');
    expect(corDaTitulacao(10, false, true).rotulo).toBe('rosa');
    expect(rosaVisivel(7)).toBe(false);
    expect(rosaVisivel(9.5)).toBe(true);
    expect(emJanelaDoBCG(BCG.pk_in)).toBe(true);
    expect(emJanelaDoBCG(3)).toBe(false);
    expect(FENOLFTALEINA.faixa[0]).toBe(8.3);
  });
  it('frações do H₃PO₄ somam 1 e média/desvio', () => {
    expect(fracoesH3PO4(2.16)[0]).toBeCloseTo(0.5, 1);
    expect(fracoesH3PO4(7).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
    const r = mediaDesvio([0.1, 0.102, 0.098]);
    expect(r.media).toBeCloseTo(0.1, 6);
    expect(r.rsd).toBeCloseTo(2, 1);
  });
});
