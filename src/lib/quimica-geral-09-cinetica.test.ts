import { describe, expect, it } from 'vitest';
import { area, arrhenius, batida, colisoes, dados, ganho, resta, vBromato, vezesK } from './quimica-geral-09-cinetica';
describe('cinética introdutória', () => {
  it('lei do bromato reproduz os quatro ensaios', () => { for (const e of dados.bromato.ensaios) expect(Math.abs(vBromato(e.bro3, e.br, e.h) / e.v - 1)).toBeLessThan(0.04); });
  it('controle: ordem 1 em H⁺ não reproduz o ensaio 4', () => { const [a, , , d] = dados.bromato.ensaios; expect((d.bro3 * d.br * d.h) / (a.bro3 * a.br * a.h) / (d.v / a.v)).toBeLessThan(0.7); });
  it('bromoetano: ajuste dos seis pontos dá 89 kJ/mol (o livro lê 84 no gráfico); a escala vai de 1 a 15,9', () => { const b = dados.bromoetano, x = b.T_C.map((t) => 1 / (t + 273.15)), y = b.k.map(Math.log), m = (v: number[]) => v.reduce((s, q) => s + q, 0) / v.length, mx = m(x), my = m(y); const inc = x.reduce((s, q, i) => s + (q - mx) * (y[i] - my), 0) / x.reduce((s, q) => s + (q - mx) ** 2, 0); expect((-inc * 8.314) / 1000).toBeCloseTo(88.8, 0); expect(arrhenius(b.Ea_ajuste_kJ, 25, 50)).toBeCloseTo(vezesK(50), 0); expect(vezesK(25)).toBe(1); expect(vezesK(35)).toBeCloseTo(3.18, 2); });
  it('colisões crescem só 1,02 em 10 K', () => expect(colisoes(0, 10)).toBeCloseTo(dados.colisao.aumento_10K, 2));
  it('mercúrio: 3% depois de 30 dias', () => { expect(resta(30, 6)).toBeCloseTo(0.031, 3); expect(resta(12, 6)).toBe(0.25); });
  it('iodeto acelera cerca de 2000 vezes', () => { expect(ganho(76, 57, 25)).toBeGreaterThan(1900); expect(ganho(76, 57, 25)).toBeLessThan(2300); });
  it('batida: energia e lado', () => { expect(batida(1.2, 10)).toBe('reage'); expect(batida(1.2, 120)).toBe('lado'); expect(batida(0.5, 0)).toBe('fraca'); expect(batida(0.5, 90)).toBe('nada'); expect(area(4)).toBe(4); });
});
