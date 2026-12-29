import { describe, expect, it } from 'vitest';
import { composicoesDasFases, dados, desvioPVC, gMistura, henry, kb, kf, massaMolarOsmometria, pressaoOsmotica, PVC, R, raoult, reta, sMistura, vaporA } from './fisico-quimica-05-misturas';

describe('mistura', () => {
  it('ideal, meio a meio: ΔG = −1,72 kJ/mol e ΔS = +5,76 J/(K mol)', () => {
    expect(gMistura(0.5, 0)).toBeCloseTo(-0.693, 3);
    expect((gMistura(0.5, 0) * R * 298.15) / 1000).toBeCloseTo(-1.72, 2);
    expect(sMistura(0.5)).toBeCloseTo(5.76, 2);
  });
  it('β = 2,5 e 3 separam; β = 1,9 não (controle)', () => {
    expect(composicoesDasFases(2.5)!.map((x) => +x.toFixed(3))).toEqual([0.145, 0.855]);
    expect(composicoesDasFases(3)!.map((x) => +x.toFixed(3))).toEqual([0.071, 0.929]);
    expect(composicoesDasFases(1.9)).toBeNull();
  });
  it('as fases são mesmo os mínimos de G', () => {
    const [a] = composicoesDasFases(2.5)!;
    for (const d of [-0.02, 0.02]) expect(gMistura(a + d, 2.5)).toBeGreaterThan(gMistura(a, 2.5));
  });
});

describe('Raoult e Henry (Atkins, p. 146–147)', () => {
  it('o vapor é mais rico no volátil', () => expect(vaporA(0.5, 40, 15)).toBeCloseTo(0.727, 3));
  it('os pontos reais ficam abaixo de Raoult', () => {
    const ps = dados.acetona_cloroformio.pontos, puro = ps[5].p_cloroformio_kPa;
    for (const p of ps.slice(1, 5)) expect(p.p_cloroformio_kPa).toBeLessThan(raoult(p.x_cloroformio, puro));
  });
  it('controle: acetona e clorofórmio não cabem num β único', () => {
    // K = p* e^β: cada componente pediria um β diferente
    const a = dados.acetona_cloroformio, bC = Math.log(a.K_henry_kPa.cloroformio / a.pontos[5].p_cloroformio_kPa), bA = Math.log(a.K_henry_kPa.acetona / a.pontos[0].p_acetona_kPa);
    expect(Math.abs(bC - bA)).toBeGreaterThan(0.1);
  });
  it('O₂ a 21 kPa e a razão CO₂/O₂', () => {
    expect(henry(21, 79200) * 1000).toBeCloseTo(0.27, 2);
    expect(henry(100, 3010) / henry(100, 79200)).toBeCloseTo(26.3, 1);
  });
});

describe('coligativas (p. 150–156)', () => {
  it('constantes da água calculadas', () => { expect(kf()).toBeCloseTo(1.86, 2); expect(kb()).toBeCloseTo(0.513, 3); });
  it('Π de 0,10 mol/L = 248 kPa, cerca de 25 m de água', () => {
    expect(pressaoOsmotica(0.1, 298.15)).toBeCloseTo(248, 0);
    expect((pressaoOsmotica(0.1, 298.15) * 1000) / (997 * 9.80665)).toBeCloseTo(25.4, 0);
  });
  it('PVC por mínimos quadrados: 126 kg/mol', () => {
    const r = reta(PVC);
    expect(r.intercepto).toBeCloseTo(0.2046, 3); expect(r.inclinacao).toBeCloseTo(0.0756, 3);
    expect(massaMolarOsmometria(r.intercepto, 298, 0.98)).toBeCloseTo(126, 0);
    expect(desvioPVC(r.intercepto, r.inclinacao)).toBeLessThan(0.01);
  });
});
