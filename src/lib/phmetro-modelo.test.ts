import { describe, expect, it } from 'vitest';
import { SOLUCOES, alvo, estavel, inclinacaoCal, inclinacao_mV, kappaForte, relaxar, tensao_mV, LAMBDA } from './phmetro-modelo';

describe('pHmetro: Nernst', () => {
  it('a 25 °C a inclinação é 59,16 mV/pH', () => expect(inclinacao_mV(25)).toBeCloseTo(59.16, 2));
  it('cresce com a temperatura (Skoog: 0,05916 V a 25 °C)', () => expect(inclinacao_mV(50)).toBeGreaterThan(inclinacao_mV(10)));
  it('E = 0 em pH 7 e sinal oposto ao do pH', () => {
    expect(tensao_mV(7, 25)).toBeCloseTo(0, 10);
    expect(tensao_mV(4, 25)).toBeCloseTo(177.5, 0);
    expect(tensao_mV(10, 25)).toBeCloseTo(-177.5, 0);
  });
});

describe('pHmetro: condutividade (Moore p. 398)', () => {
  it('HCl 0,01 mol/L ≈ 4262 µS/cm', () => expect(SOLUCOES[0].kappa).toBeCloseTo(4261.6, 0));
  it('NaOH 0,01 mol/L ≈ 2481 µS/cm', () => expect(SOLUCOES[4].kappa).toBeCloseTo(2481.1, 0));
  it('água pura ideal ≈ 0,055 µS/cm', () => expect(SOLUCOES[5].kappa).toBeCloseTo(0.0548, 3));
  it('tampões ficam sem valor (sem fonte)', () => expect(SOLUCOES.filter((s) => s.kappa === null).map((s) => s.id)).toEqual(['4', '7', '10']));
  it('kappaForte é linear na concentração', () => expect(kappaForte(0.02, LAMBDA.H, LAMBDA.Cl)).toBeCloseTo(2 * kappaForte(0.01, LAMBDA.H, LAMBDA.Cl), 6));
});

describe('pHmetro: leitura', () => {
  it('alvo por modo', () => {
    expect(alvo('ph', SOLUCOES[0], 25)).toBe(2);
    expect(alvo('mv', SOLUCOES[0], 25)).toBeCloseTo(295.8, 0);
    expect(alvo('cond', SOLUCOES[2], 25)).toBeNull();
  });
  it('relaxação converge e estabiliza', () => {
    let v = 7;
    for (let i = 0; i < 400; i++) v = relaxar(v, 2, 0.05, 1.5);
    expect(estavel(v, 2, 2)).toBe(true);
    expect(estavel(5, 2, 2)).toBe(false);
  });
  it('calibração com eletrodo ideal dá 100 %', () => {
    const t = 25;
    const pts = [7, 4].map((ph) => ({ ph, mV: tensao_mV(ph, t) }));
    expect(inclinacaoCal(pts, t)).toBeCloseTo(100, 6);
    expect(inclinacaoCal(pts.slice(0, 1), t)).toBeNull();
  });
});
