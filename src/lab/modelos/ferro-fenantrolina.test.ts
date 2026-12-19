import { describe, expect, it } from 'vitest';
import { corDaSolucao } from './cor';
import { aBrancoReagentes, aComEspuria, aVerdadeiraBalao, cAmostraNoBalao, cPadraoNoBalao, curvaDeCor, epsilonFe, EPSILON_MAX, janelaFotometrica, mgLParaMolL, resultadosDasRetas, SIM, volumesDaSerie } from './ferro-fenantrolina';

const opc = { lambdaNm: 510, redutor: true };
/** leitura sem ruído contra o branco de reagentes */
const leituras = (serie: 'ext' | 'adi', passo: number, redutor = true) =>
  volumesDaSerie(serie, passo).map((vs) => ({ vs_mL: vs, A: aVerdadeiraBalao(serie, vs, { lambdaNm: 510, redutor }) - aBrancoReagentes(510) }));

describe('Modelo da bancada A-4 (Fe-fenantrolina)', () => {
  it('ε em 510 nm vale o máximo e cai fora da banda', () => {
    expect(epsilonFe(510)).toBeCloseTo(EPSILON_MAX, 0);
    expect(epsilonFe(650)).toBeLessThan(EPSILON_MAX / 10);
    expect(epsilonFe(400)).toBeLessThan(EPSILON_MAX / 4);
  });
  it('volumes das séries: 6 balões na externa e 5 na adição', () => {
    expect(volumesDaSerie('ext', 2)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(volumesDaSerie('adi', 2)).toEqual([0, 2, 4, 6, 8]);
  });
  it('Beer: 1 mL de padrão em 50 mL (0,8 mg/L) dá A ≈ 0,159', () => {
    expect(cPadraoNoBalao(1)).toBeCloseTo(0.8, 6);
    expect(EPSILON_MAX * mgLParaMolL(0.8)).toBeCloseTo(0.159, 3);
  });
  it('a matriz achata a inclinação: curva externa lê MENOS, adição recupera o teor', () => {
    const r = resultadosDasRetas(leituras('ext', 2), leituras('adi', 2));
    expect(r.adi.cx).toBeCloseTo(SIM.cx_verdadeiro_mg_L, 3);
    expect(r.adi.erroPct).toBeLessThan(0.01);
    expect(r.ext.cx).toBeCloseTo(SIM.cx_verdadeiro_mg_L * SIM.fator_matriz, 3);
    expect(r.ext.erroPct).toBeCloseTo(20, 1);
    expect(r.adi.m / r.ext.m).toBeCloseTo(SIM.fator_matriz, 3);
    expect(r.ext.r2).toBeGreaterThan(0.99999);
  });
  it('sem redutor (60% Fe³⁺ na amostra): a adição subestima em 60%', () => {
    const r = resultadosDasRetas(leituras('ext', 2), leituras('adi', 2, false));
    expect(r.adi.cx).toBeCloseTo(SIM.cx_verdadeiro_mg_L * SIM.fracao_fe2_amostra, 3);
  });
  it('branco de água (sem descontar o traço de ferro dos reagentes) superestima a adição', () => {
    const adi = volumesDaSerie('adi', 2).map((vs) => ({ vs_mL: vs, A: aVerdadeiraBalao('adi', vs, opc) }));
    const ext = volumesDaSerie('ext', 2).map((vs) => ({ vs_mL: vs, A: aVerdadeiraBalao('ext', vs, opc) }));
    const r = resultadosDasRetas(ext, adi);
    expect(r.adi.cx).toBeGreaterThan(SIM.cx_verdadeiro_mg_L * 1.1);
  });
  it('luz espúria de 1% satura a absorbância perto de 2', () => {
    expect(aComEspuria(3.2)).toBeLessThan(2.0);
    expect(aComEspuria(3.2)).toBeGreaterThan(1.95);
    expect(aComEspuria(0.5)).toBeCloseTo(0.4865, 3);
    // passo grande: curva externa curva e R² cai
    const ext4 = volumesDaSerie('ext', 4).map((vs) => ({ vs_mL: vs, A: aComEspuria(aVerdadeiraBalao('ext', vs, opc)) - aComEspuria(aBrancoReagentes(510)) }));
    const adi1 = leituras('adi', 1);
    expect(resultadosDasRetas(ext4, adi1).ext.r2).toBeLessThan(0.99);
  });
  it('janela fotométrica', () => {
    expect(janelaFotometrica(0.05)).toBe('baixa');
    expect(janelaFotometrica(0.8)).toBe('boa');
    expect(janelaFotometrica(2.35)).toBe('alta');
  });
  it('a amostra no balão é 1,2 mg/L e a cor sai laranja-avermelhada (R > B)', () => {
    expect(cAmostraNoBalao()).toBeCloseTo(1.2, 6);
    const [r, , b] = corDaSolucao(curvaDeCor(), mgLParaMolL(6) , 3);
    expect(r).toBeGreaterThan(b);
  });
});
