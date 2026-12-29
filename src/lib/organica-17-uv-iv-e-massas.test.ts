import { describe, expect, it } from 'vitest';
import { cabe, dados, faltam, hidrogenios, massa, padrao } from './organica-17-uv-iv-e-massas';
describe('isótopos (McMurry, p. 435)', () => {
  it('um cloro: três para um', () => expect(padrao('Cl', 'H')[1]).toBeCloseTo(32, 0));
  it('um bromo: quase iguais', () => expect(padrao('Br', 'H')[1]).toBeCloseTo(97, 0));
  it('dois bromos: um, dois, um', () => { const p = padrao('Br', 'Br'); expect(p[0]).toBeCloseTo(51, 0); expect(p[1]).toBe(100); expect(p[2]).toBeCloseTo(49, 0); });
});
describe('H que faltam (McMurry, p. 174–175)', () => {
  it('C6H10: 2; C4H6Br2: 1; C5H9N: 2; benzeno: 4', () => { expect(faltam(6, 10)).toBe(2); expect(faltam(4, 6, 2)).toBe(1); expect(faltam(5, 9, 0, 1)).toBe(2); expect(faltam(6, 6)).toBe(4); });
  it('esqueleto: hexano 14 H e benzeno 6', () => { const s = (b: number[]) => hidrogenios(b).reduce((a, x) => a + x, 0); expect(s([1, 1, 1, 1, 1, 0])).toBe(14); expect(s([2, 1, 2, 1, 2, 1])).toBe(6); });
  it('anel de seis recusa tripla', () => expect(cabe([3, 1, 1, 1, 1, 1])).toBe(false));
});
describe('fragmentos', () => {
  it('hexano: 71, 57, 43 e 29', () => expect([5, 4, 3, 2].map((c) => massa(c, 2 * c + 1))).toEqual([71, 57, 43, 29]));
  it('2-pentanona: 86; cortes 43 e 71; McLafferty 58', () => { expect(massa(5, 10, 1)).toBe(86); expect(massa(2, 3, 1)).toBe(43); expect(massa(4, 7, 1)).toBe(71); expect(massa(5, 10, 1) - massa(2, 4)).toBe(58); });
  it('regra do nitrogênio: piridina, C5H5N, tem massa ímpar', () => expect((massa(5, 5) + 14) % 2).toBe(1));
});
it('conjugar baixa a banda da C=O em 20 a 25 cm⁻¹', () => { for (const k of ['H', 'CH3', 'OCH3'] as const) { const d = dados.carbonila[k][0] - dados.carbonila[k][1]; expect(d).toBeGreaterThanOrEqual(20); expect(d).toBeLessThanOrEqual(25); } });
