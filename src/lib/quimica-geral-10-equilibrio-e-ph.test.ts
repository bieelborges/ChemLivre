import { describe, expect, it } from 'vitest';
import { dados, fracaoNH3, ionizado, kAmonia, pHforte, troca } from './quimica-geral-10-equilibrio-e-ph';
describe('equilíbrio', () => {
  it('as trocas param de mudar os níveis, com D/E = ida/volta, venha de onde vier', () => { for (const ini of [12, 0]) { let t = { E: ini, D: 12 - ini, tE: 0, tD: 0 }; for (let i = 0; i < 25; i++) t = troca(t); expect(t.E).toBeCloseTo(4, 3); expect(t.D / t.E).toBeCloseTo(2, 3); } });
  it('o corante atravessa sem mexer nos níveis', () => { let t = { E: 4, D: 8, tE: 1, tD: 0 }; t = troca(t); expect(t.E).toBeCloseTo(4, 9); expect(t.tD).toBeCloseTo(0.4, 9); for (let i = 0; i < 25; i++) t = troca(t); expect(t.tD).toBeCloseTo(2 / 3, 3); });
  it('K da amônia passa pela tabela e cai com T', () => { expect(kAmonia(400)).toBeCloseTo(41, 6); expect(kAmonia(500)).toBeCloseTo(0.0354, 9); expect(kAmonia(700)).toBeLessThan(1e-3); });
  it('fração satisfaz K; sobe com P e cai com T', () => { const T = 600, P = 150, y = fracaoNH3(T, P); expect((y * P) ** 2 / (((1 - y) * P) / 4) / ((3 * (1 - y) * P) / 4) ** 3 / kAmonia(T)).toBeCloseTo(1, 6); expect(fracaoNH3(600, 200)).toBeGreaterThan(fracaoNH3(600, 50)); expect(fracaoNH3(750, 200)).toBeLessThan(fracaoNH3(600, 200)); });
});
describe('pH', () => {
  it('HCl 0,020 mol/L: 1,70; HCl 10⁻⁸: perto de 7, nunca 8', () => { expect(pHforte(0.02)).toBeCloseTo(1.7, 2); expect(pHforte(1e-8)).toBeCloseTo(6.98, 2); expect(pHforte(1e-9)).toBeLessThan(7); });
  it('ácido acético 0,10 mol/L: 1,3%; diluir ioniza mais', () => { expect(100 * ionizado(0.1)).toBeCloseTo(1.3, 1); expect(ionizado(1e-5)).toBeGreaterThan(0.6); expect(-Math.log10(0.1 * ionizado(0.1))).toBeCloseTo(2.88, 2); });
  it('os líquidos estão em ordem crescente de pH', () => { const p = dados.liquidos.itens.map((i) => i.pH); expect([...p].sort((a, b) => a - b)).toEqual(p); });
});
