import { describe, expect, it } from 'vitest';
import d from '../../data/lab/medidas-e-densidade.json';
import { RHO_AGUA, VIDRARIAS, algarismos, amplitude, densidadeCelula, densidadeTexto, leitura, paralaxe_mL, rhoMetal, transferido } from './medidas-densidade';

describe('medidas e densidade', () => {
  it('contas de conferência: 10 mL de água e 27 g de metal', () => {
    expect(10 * RHO_AGUA).toBeCloseTo(9.982, 3); expect(27 / rhoMetal('Al')).toBeCloseTo(10, 5); expect(27 / rhoMetal('Cu')).toBeCloseTo(3.01, 2);
  });
  it('de cima lê a mais, de baixo a menos, no nível não erra', () => {
    expect(paralaxe_mL(0)).toBe(0); expect(leitura(25, 5)).toBeGreaterThan(25.5); expect(leitura(25, -5)).toBeLessThan(24.5); expect(leitura(25, 0.2)).toBe(25);
  });
  it('dispersão: béquer > proveta > pipeta, sempre dentro da tolerância', () => {
    for (let s = 0; s < 4; s++) {
      const a = VIDRARIAS.map((v) => { const x = [0, 1, 2].map((n) => transferido(v.id, n, s)); x.forEach((V) => expect(Math.abs(V - 10)).toBeLessThanOrEqual(v.tol_mL)); return amplitude(x); });
      expect(a[0]).toBeGreaterThan(a[1]); expect(a[1]).toBeGreaterThan(a[2]);
    }
  });
  it('os algarismos vêm do volume', () => { expect(algarismos(6.9)).toBe(2); expect(algarismos(20)).toBe(3); expect(densidadeTexto(54.0137, 6.9)).toBe('7,8'); expect(densidadeTexto(54.0261, 20)).toBe('2,70'); });
  it('a célula cristalina dá a densidade do CRC', () => d.literatura.rede.forEach((r) => expect(densidadeCelula(r.Z, r.M, r.a_pm)).toBeCloseTo(rhoMetal(r.id as 'Al'), 1)));
});
