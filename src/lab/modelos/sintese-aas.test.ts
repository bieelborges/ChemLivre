import { describe, expect, it } from 'vitest';
import { absorbanciaIV, conversao, corFeCl3, economiaAtomica, espectroIV, fracaoSa, intensidadeFeCl3, massaSolido, pontoDeFusao, recristalizar, rendimento, solidoBruto, teoricoSintese } from './sintese-aas';

describe('estequiometria do AAS', () => {
  const t = teoricoSintese(3.0, 5.0);
  it('3 g de ácido salicílico = 21,7 mmol; 5 mL de anidrido = 53,0 mmol', () => {
    expect(t.nSa * 1000).toBeCloseTo(21.72, 1);
    expect(t.nAnidrido * 1000).toBeCloseTo(52.99, 1);
  });
  it('o limitante é o ácido salicílico e a massa teórica é ≈ 3,91 g', () => {
    expect(t.limitante).toBe('ácido salicílico');
    expect(t.teorico_g).toBeCloseTo(3.913, 2);
  });
  it('com pouco anidrido o limitante muda', () => expect(teoricoSintese(3.0, 1.0).limitante).toBe('anidrido acético'));
  it('rendimento e economia atômica', () => {
    expect(rendimento(3.0, 4.0)).toBeCloseTo(75, 5);
    expect(economiaAtomica()).toBeCloseTo(74.9, 0);
  });
});

describe('composição e erros', () => {
  const t = teoricoSintese(3.0, 5.0);
  const ideal = conversao({ catalisador: true, banho_C: 55, erlenmeyerSeco: true });
  it('sem catalisador, banho frio ou vidraria molhada a conversão cai', () => {
    expect(conversao({ catalisador: false, banho_C: 55, erlenmeyerSeco: true })).toBeLessThan(ideal);
    expect(conversao({ catalisador: true, banho_C: 30, erlenmeyerSeco: true })).toBeLessThan(ideal);
    expect(conversao({ catalisador: true, banho_C: 55, erlenmeyerSeco: false })).toBeLessThan(ideal);
  });
  it('lavar com água quente perde massa', () => {
    expect(massaSolido(solidoBruto(t, ideal, true))).toBeLessThan(massaSolido(solidoBruto(t, ideal, false)));
  });
  it('recristalizar tira o ácido salicílico; ferver em água devolve parte dele', () => {
    const b = solidoBruto(t, ideal, false);
    const r = recristalizar(b, false);
    expect(fracaoSa(r)).toBeLessThan(fracaoSa(b));
    expect(fracaoSa(recristalizar(b, true))).toBeGreaterThan(fracaoSa(r));
  });
  it('caminho ideal: recristalizado dá FeCl3 negativo e PF perto de 136 °C', () => {
    const r = recristalizar(solidoBruto(t, ideal, false), false);
    expect(intensidadeFeCl3(fracaoSa(r))).toBe(0);
    expect(pontoDeFusao(fracaoSa(r)).fim).toBeGreaterThan(135);
    expect(pontoDeFusao(fracaoSa(r)).fim).toBeLessThanOrEqual(136);
  });
  it('bruto sem catalisador: violeta e PF baixo e largo', () => {
    const b = solidoBruto(t, conversao({ catalisador: false, banho_C: 55, erlenmeyerSeco: true }), false);
    const pf = pontoDeFusao(fracaoSa(b));
    expect(intensidadeFeCl3(fracaoSa(b))).toBeGreaterThan(0.8);
    expect(pf.fim - pf.inicio).toBeGreaterThan(5);
  });
  it('ácido salicílico puro funde perto de 158,6 °C e dá violeta', () => {
    expect(pontoDeFusao(1).fim).toBeCloseTo(158.6, 1);
    expect(corFeCl3(intensidadeFeCl3(1))).toBe('#6e2878');
  });
});

describe('IV esquemático', () => {
  it('éster C=O (1735) só no AAS; O–H de fenol (3450) só no ácido salicílico', () => {
    expect(absorbanciaIV(1735, 1)).toBeGreaterThan(absorbanciaIV(1735, 0) + 0.3);
    expect(absorbanciaIV(3450, 0)).toBeGreaterThan(absorbanciaIV(3450, 1) + 0.2);
  });
  it('sem contato no ATR o espectro é só linha de base', () => {
    const e = espectroIV(1, () => 0, false);
    expect(Math.min(...e.map((p) => p.T))).toBeGreaterThan(99);
    expect(e[0].nu).toBe(4000);
  });
});
