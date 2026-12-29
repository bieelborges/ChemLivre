import { describe, expect, it } from 'vitest';
import { aquece, bomba, combustaoMetano, dados, dissolver, hclPorLigacoes, mistura, porGrama } from './quimica-geral-08-termoquimica';
describe('calorimetria', () => {
  it('metanol na bomba do livro: cerca de 7,3 × 10² kJ/mol', () => { const b = dados.bomba; expect(Math.abs(bomba(b.metanol_g, b.M, b.agua_kg, b.C_kJ, b.Tf - b.Ti) - 726)).toBeLessThan(10); });
  it('problema paralelo do etanol: 1,66 × 10³ kJ/mol', () => { expect(Math.round(bomba(0.728, 46.07, 1.2, 1.06, 4.32) / 10) * 10).toBe(1660); });
  it('sinal: endotérmico esfria a água, exotérmico esquenta', () => { const [a, b, s] = dados.sais.itens; expect(dissolver(a.dH, 0.1)).toBeCloseTo(-3.07, 2); expect(dissolver(b.dH, 0.1)).toBeGreaterThan(4); expect(Math.abs(dissolver(s.dH, 0.1))).toBeLessThan(0.5); });
  it('a água manda: 100 g de metal a 100 °C mal a aquecem, e o alumínio ganha', () => { const t = dados.metais.itens.map((m) => mistura(m.c, 100, 100, 100, 20)); expect(t).toEqual([...t].sort((x, y) => y - x)); expect(t[0]).toBeCloseTo(34.1, 1); });
  it('controle: metais iguais em calor molar, não em calor por grama', () => { expect(0.897 * 26.98).toBeCloseTo(0.129 * 207.2, -1); expect(0.897 / 0.129).toBeGreaterThan(6); });
});
describe('entalpias', () => {
  it('por grama, o hidrogênio ganha; por mol, o octano', () => { const g = dados.combustiveis.itens.map((x) => porGrama(x.dH, x.M)); expect(g).toEqual([...g].sort((x, y) => y - x)); expect(g[0]).toBeCloseTo(141.9, 1); expect(aquece(g[0])).toBeCloseTo(33.9, 1); expect(Math.min(...dados.combustiveis.itens.map((x) => x.dH))).toBe(-5471); });
  it('Hess no carbono', () => { const k = dados.carbono; expect(k.total - k.co_a_co2).toBeCloseTo(k.c_a_co, 9); });
  it('metano por formação: −890', () => { expect(Math.round(combustaoMetano())).toBe(-890); });
  it('HCl por ligações concorda com a formação', () => { expect(hclPorLigacoes()).toBe(-184); expect(Math.abs(hclPorLigacoes() - 2 * dados.formacao.HCl)).toBeLessThan(1); });
});
