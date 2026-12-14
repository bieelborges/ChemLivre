import { describe, expect, it } from 'vitest';
import { alturaNoBequer, corDoLiquido, fluxoBureta, formatarPh, particulasPrecipitado } from './pecasAlAcacLogica';

describe('lógica da cena [Al(acac)3]', () => {
  it('visor do pHmetro', () => {
    expect(formatarPh(7.123)).toBe('pH 7,12');
    expect(formatarPh(null)).toBe('pH –,––');
  });
  it('torneira: fechada, gotas e jorro', () => {
    expect(fluxoBureta(0).mLporSeg).toBe(0);
    const g = fluxoBureta(0.3);
    expect(g.jorro).toBe(false);
    expect(g.gotasPorSeg).toBeGreaterThan(1);
    expect(fluxoBureta(0.04).gotasPorSeg).toBeCloseTo(1, 5);
    expect(fluxoBureta(0.6).jorro).toBe(true);
    expect(fluxoBureta(1).mLporSeg).toBeCloseTo(3, 5);
    // contínuo na passagem gota → jorro
    expect(fluxoBureta(0.5999).mLporSeg).toBeCloseTo(fluxoBureta(0.6).mLporSeg, 1);
  });
  it('altura, partículas e cor', () => {
    expect(alturaNoBequer(Math.PI * 4, 2)).toBeCloseTo(1, 6);
    expect(particulasPrecipitado(0)).toBe(0);
    expect(particulasPrecipitado(1)).toBe(260);
    expect(corDoLiquido(1).opacidade).toBeGreaterThan(corDoLiquido(0).opacidade);
    expect(corDoLiquido(0).hex).toBe('#ddeaf8');
  });
});
