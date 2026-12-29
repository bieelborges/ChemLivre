import { describe, expect, it } from 'vitest';
import { BUTADIENO, dados, energiaH2, energiaHF, fundoHF, ganho, junta, niveis, qual, sobreposicao } from './fisico-quimica-12-estrutura-eletronica-molecular';
describe('H₂⁺', () => {
  const pts = Array.from({ length: 361 }, (_, i) => 40 + i), min = pts.reduce((a, b) => (energiaH2(b) < energiaH2(a) ? b : a));
  it('mínimo perto de 130 pm e 1,77 eV (Atkins, p. 371)', () => { expect(Math.abs(min - dados.h2mais.calc_pm)).toBeLessThan(4); expect(-energiaH2(min)).toBeCloseTo(1.77, 1); });
  it('S ≈ 0,59 na distância medida', () => expect(sobreposicao(106 / 52.918)).toBeCloseTo(0.59, 2));
  it('o antiligante sobe mais do que o ligante desce', () => expect(energiaH2(130, -1)).toBeGreaterThan(-energiaH2(130)));
});
describe('forças', () => {
  it('no meio, o elétron vence a repulsão', () => expect(junta(0.5, 0)).toBeCloseTo(8, 6));
  it('atrás de um próton, separa', () => { expect(junta(-0.5, 0)).toBeLessThan(0); expect(junta(1.5, 0)).toBeLessThan(0); });
});
describe('variacional', () => {
  it('nenhum palpite passa do fundo', () => { for (let p = 0; p <= 1.0001; p += 0.01) expect(energiaHF(Math.min(p, 1))).toBeGreaterThanOrEqual(fundoHF() - 1e-9); });
  it('fundo em −18,8 eV', () => expect(fundoHF()).toBeCloseTo(-18.8, 1));
});
describe('Hückel', () => {
  it('butadieno', () => niveis(4).forEach((x, i) => expect(x).toBeCloseTo(BUTADIENO[i].x, 2)));
  it('benzeno: 2, 1, 1, −1, −1, −2', () => [2, 1, 1, -1, -1, -2].forEach((x, i) => expect(niveis(6, 1)[i]).toBeCloseTo(x, 6)));
  it('ganhos: butadieno ~110, ciclobutadieno 0, benzeno 460', () => { expect(ganho(4)).toBeGreaterThan(105); expect(ganho(4)).toBeLessThan(112); expect(ganho(4, 1)).toBeCloseTo(0, 6); expect(ganho(6, 1)).toBeCloseTo(460, 6); });
  it('sinais', () => { expect(qual([-1, -1, 1, 1])).toBe(1); expect(qual([1, 1, 1, -1])).toBe(-1); });
});
