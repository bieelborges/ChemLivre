import { describe, expect, it } from 'vitest';
import { alfa, alfaP, dados, fracaoB, fundo, G, inclinacao, K, Qnh3, R, reagir, reducao, vantHoff } from './fisico-quimica-07-equilibrio';

describe('G ao longo da reação', () => {
  it('no fundo a inclinação é zero e Q = K', () => { for (const g of [-3, 0, 2]) { const x = fundo(g); expect(inclinacao(x, g)).toBeCloseTo(0, 9); expect(x / (1 - x)).toBeCloseTo(K(g), 9); for (const d of [-0.05, 0.05]) expect(G(x + d, g)).toBeGreaterThan(G(x, g)); } });
  it('controle: sem mistura não há mínimo no meio', () => expect(G(0.5, 2, false)).toBeCloseTo(1, 9));
});
describe('amônia', () => {
  it('K a 298 K e a 500 K como no livro', () => { expect(K(dados.amonia.dG298_kJ_mol)).toBeGreaterThan(5.8e5); expect(K(dados.amonia.dG298_kJ_mol)).toBeLessThan(6.4e5); expect(vantHoff(6.1e5, 298, 500, -92.2)).toBeCloseTo(0.18, 2); });
  it('reagir leva Q a K e conserva os átomos', () => { for (const p of [{ n: 2, h: 5, a: 0.5 }, { n: 1, h: 2, a: 6 }]) { const q = reagir(p); expect(Qnh3(q)).toBeCloseTo(0.18, 5); expect(2 * q.n + q.a).toBeCloseTo(2 * p.n + p.a, 6); expect(2 * q.h + 3 * q.a).toBeCloseTo(2 * p.h + 3 * p.a, 6); } });
});
describe('N₂O₄', () => {
  it('as duas fórmulas de α concordam e apertar diminui α', () => { const c = 1, a = alfa(c); expect(alfaP((1 + a) * c)).toBeCloseTo(a, 9); expect(alfa(4)).toBeLessThan(alfa(1)); });
  it('ao apertar, a concentração de NO₂ ainda sobe, menos que na hora', () => { const antes = 2 * alfa(1), hora = antes * 3, fim = 2 * alfa(3) * 3; expect(fim).toBeGreaterThan(antes); expect(fim).toBeLessThan(hora); });
  it('perto de 18,5% a 1 bar; K perto de 15 a 100 °C', () => { expect(alfaP(1)).toBeCloseTo(0.19, 2); expect(vantHoff(0.15, 298, 373, 57.2)).toBeGreaterThan(14); expect(vantHoff(0.15, 298, 373, 57.2)).toBeLessThan(16); });
});
describe('prata', () => it('a reta dos quatro pontos dá +80 kJ/mol', () => { const p = dados.ag2co3.pontos.map(([T, k]) => [1 / T, Math.log(k)]), mx = p.reduce((s, q) => s + q[0], 0) / 4, my = p.reduce((s, q) => s + q[1], 0) / 4; const m = p.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / p.reduce((s, q) => s + (q[0] - mx) ** 2, 0); expect(-m * R).toBeCloseTo(80, 0); }));
describe('óxidos', () => it('a ordem é cobre, ferro, zinco, alumínio', () => { const t = ['cu', 'fe', 'zn', 'al'].map((i) => reducao(i).T0); expect(t[0]).toBeLessThan(298); expect(t[1]).toBeGreaterThan(850); expect(t[1]).toBeLessThan(950); expect(t[2]).toBeGreaterThan(1200); expect(t[2]).toBeLessThan(1300); expect(t[3]).toBeGreaterThan(2200); }));
describe('níveis', () => it('degraus apertados fazem B vencer; largos, não', () => { expect(fracaoB(2, 1.5, 1)).toBeLessThan(0.5); expect(fracaoB(2, 1.5, 0.2)).toBeGreaterThan(0.5); expect(fracaoB(3, 1.5, 1)).toBeGreaterThan(fracaoB(1, 1.5, 1)); }));
