import { describe, expect, it } from 'vitest';
import { abs340, constante, dados, passar, queda, razaoATP, real, repulsao } from './bioquimica-07-bioenergetica';
describe('energia livre', () => {
  it('as constantes do livro: glicose 6-fosfato e ATP', () => { expect(constante(13.8) * 1e3).toBeCloseTo(3.8, 1); expect(constante(-30.5) / 1e5).toBeCloseTo(2.2, 1); expect(constante(13.8 - 30.5)).toBeCloseTo(constante(13.8) * constante(-30.5), 6); });
  it('ΔG do ATP no eritrócito: −52 kJ/mol', () => { const c = dados.celula; expect(Math.abs(real(-30.5, razaoATP(c.ATP, c.ADP, c.Pi), c.T) - c.dG)).toBeLessThan(1); });
  it('no equilíbrio, ΔG é zero; em 1 mol/L, é o padrão', () => { expect(real(-30.5, constante(-30.5))).toBeCloseTo(0, 9); expect(real(-30.5, 1)).toBe(-30.5); });
  it('fosfoglicomutase: K = 19 dá −7,3', () => { expect(real(0, 1 / 19)).toBeCloseTo(-7.3, 1); });
});
describe('fosforila', () => {
  it('desce do PEP ao ATP e do ATP à glicose', () => { expect(passar('pep', 'atp')).toBeCloseTo(-31.4, 1); expect(passar('atp', 'g6p')).toBeCloseTo(-16.7, 1); });
  it('controle: não sobe da glicose 6-fosfato ao ATP', () => { expect(passar('g6p', 'atp')).toBeGreaterThan(0); });
  it('juntar ADP e fosfato custa cada vez mais', () => { expect(repulsao(0)).toBeCloseTo(0, 9); expect(repulsao(1)).toBeCloseTo(30.5, 9); expect(repulsao(1) - repulsao(0.9)).toBeGreaterThan(repulsao(0.2) - repulsao(0.1)); });
});
describe('elétrons', () => {
  it('NADH até O₂: 1,14 V e −220 kJ/mol; acetaldeído + NADH: −23,7', () => { expect(Math.round(queda(-0.32, 0.816) / 10) * 10).toBe(-220); expect(queda(-0.32, -0.197)).toBeCloseTo(-23.7, 1); });
  it('os degraus somam a queda inteira', () => { const E = dados.redox.itens.map((x) => x.E); expect(E.slice(1).reduce((s, e, i) => s + queda(E[i], e), 0)).toBeCloseTo(queda(E[0], E.at(-1)!), 9); });
  it('0,1 mmol/L de NADH dá A = 0,62', () => { expect(abs340(0.1)).toBeCloseTo(0.62, 9); });
});
