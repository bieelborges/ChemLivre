import { describe, expect, it } from 'vitest';
import { cauda, concentracoes, dados, derretido, dGt, dobradasEcoli, naEntra, razaoGlicose, voltaDaBomba } from './bioquimica-05-lipideos';

describe('caudas', () => it('cada dobra derruba a fusão; a 25 °C só a reta é sólida', () => {
  const f = [0, 1, 2, 3].map((d) => cauda(d).fusao_C); expect([...f].sort((a, b) => b - a)).toEqual(f);
  expect([0, 1, 2, 3].map((d) => derretido(d, 25))).toEqual([false, true, true, true]);
}));
describe('E. coli', () => it('mais dobras no frio: 9, 8, 7 e 3 de 12', () => expect([10, 20, 30, 40].map((T) => dobradasEcoli(T))).toEqual([9, 8, 7, 3])));
describe('energia de transporte', () => {
  it('10 vezes custa 5,7 kJ/mol e 10⁴ vezes, 23, a 25 °C (exemplo 11-1)', () => { expect(dGt(1, 10, 0, 0, 298)).toBeCloseTo(5.7, 1); expect(dGt(1, 1e4, 0, 0, 298)).toBeCloseTo(23, 0); });
  it('Na⁺ que entra libera 11,2 kJ/mol; controle: sem o potencial, só 6,4', () => { expect(naEntra).toBeCloseTo(-11.25, 1); expect(dGt(145, 12)).toBeCloseTo(-6.4, 1); });
  it('uma volta da bomba custa cerca de 42 kJ/mol', () => { expect(voltaDaBomba).toBeGreaterThan(41); expect(voltaDaBomba).toBeLessThan(44); });
  it('dois Na⁺ valem o quadrado de um', () => { expect(razaoGlicose(2)).toBeCloseTo(razaoGlicose(1) ** 2, 4); expect(razaoGlicose(2)).toBeGreaterThan(5500); expect(razaoGlicose(2)).toBeLessThan(6700); expect(razaoGlicose(0)).toBe(1); });
  it('a bomba parte do igual e chega às concentrações da célula', () => { const a = concentracoes(0), b = concentracoes(40); expect([a.NaD, a.V]).toEqual([a.NaF, -0]); expect(b.NaD).toBeCloseTo(dados.celula.Na_dentro_mM, 1); expect(b.KD).toBeCloseTo(140, 1); });
});
