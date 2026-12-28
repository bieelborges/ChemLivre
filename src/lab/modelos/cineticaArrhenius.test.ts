import { describe, expect, it } from 'vitest';
import { DH, DS, EA, LN_A, PADRAO, concentracoes, constante, energia, entropia, forcaIonica, k25, kDaCorrida, ordem, pontoArrhenius, pontoEyring, regressao, tempoAteAzul, velocidade } from './cineticaArrhenius';

const TS = [15, 22, 30, 37, 45];
describe('cinética e Arrhenius', () => {
  it('mistura padrão do MIT: 0,040 e 0,020 mol/L, força iônica perto de 0,20', () => {
    const c = concentracoes(PADRAO);
    expect(c.I).toBeCloseTo(0.04, 6); expect(c.S2O8).toBeCloseTo(0.02, 6); expect(c.tio).toBeCloseTo(8e-4, 8);
    expect(forcaIonica(PADRAO)).toBeCloseTo(0.2024, 4);
    expect(forcaIonica({ ...PADRAO, vI: 10 })).toBeCloseTo(0.2024, 4);
    expect(forcaIonica({ ...PADRAO, enche: 'agua' })).toBeLessThan(0.11);
  });
  it('k a 25 °C bate com o artigo de 1979 lido em s⁻¹ (1,08×10⁻³ / 0,20 mol/L)', () => {
    expect(k25(0.215) / (1.08e-3 / 0.2)).toBeGreaterThan(0.93);
    expect(k25(0.215) / (1.08e-3 / 0.2)).toBeLessThan(1.07);
    expect(k25(0)).toBeCloseTo(1.28e-3, 6);
  });
  it('o tempo cai com a temperatura e com a concentração', () => {
    const t = tempoAteAzul(PADRAO, 25);
    expect(t).toBeGreaterThan(80); expect(t).toBeLessThan(100);
    expect(t / tempoAteAzul(PADRAO, 35)).toBeCloseTo(1.96, 1);
    expect(t / tempoAteAzul({ ...PADRAO, vI: 10 }, 25)).toBeCloseTo(2, 6);
  });
  it('sem compensar o sal, a ordem do iodeto sai errada', () => {
    const o = (enche: 'sal' | 'agua') => { const a = { ...PADRAO, enche }, b = { ...a, vI: 10 }; return ordem(1, velocidade(a, tempoAteAzul(a, 22)), 2, velocidade(b, tempoAteAzul(b, 22))); };
    expect(o('sal')).toBeCloseTo(1, 6);
    expect(o('agua')).toBeGreaterThan(1.1);
  });
  it('Arrhenius e Eyring devolvem os valores de partida', () => {
    const k = TS.map((T) => kDaCorrida(PADRAO, tempoAteAzul(PADRAO, T)));
    const A = regressao(TS.map((T, i) => pontoArrhenius(T, k[i]))), E = regressao(TS.map((T, i) => pontoEyring(T, k[i])));
    expect(energia(A.b)).toBeCloseTo(EA, 3); expect(A.a / LN_A).toBeCloseTo(1, 2); expect(A.r2).toBeGreaterThan(0.9999);
    expect(energia(E.b)).toBeCloseTo(DH, 0); expect(entropia(E.a)).toBeCloseTo(DS, 0);
    expect(DH).toBeCloseTo(48.91, 1); expect(DS).toBeCloseTo(-124, 0);
    expect(constante(25)).toBeCloseTo(k25(forcaIonica(PADRAO)), 8);
  });
});
