import { describe, expect, it } from 'vitest';
import { alturaCapilar, conduz, dados, estado, faseDe, gama, K, previsto, pVapor, tEbulicao, trechos } from './quimica-geral-07-forcas-intermoleculares';
const G = dados.gases.itens;
describe('atração entre moléculas', () => {
  it('nos gases nobres, mais elétrons e mais polarizável: ebulição mais alta', () => { for (let i = 1; i < 5; i++) { expect(G[i].pe_C).toBeGreaterThan(G[i - 1].pe_C); expect(G[i].pol_A3!).toBeGreaterThan(G[i - 1].pol_A3!); } });
  it('controle: só contar elétrons falha para o HCl, que tem 18 como o Ar', () => { expect(G[5].eletrons).toBe(G[2].eletrons); expect(K(G[5].pe_C) - K(G[2].pe_C)).toBeGreaterThan(100); });
  it('HF, H₂O e NH₃ fogem da linha; CH₄ não', () => { const e = dados.hidretos.familias.map((f) => { const p = f.pontos.map((x) => x[1] as number); return p[0] - previsto(p); }); expect(e[0]).toBeGreaterThan(170); expect(e[1]).toBeGreaterThan(100); expect(e[2]).toBeGreaterThan(70); expect(Math.abs(e[3])).toBeLessThan(30); });
});
describe('superfície e vapor', () => {
  it('capilar do Atkins: 0,20 mm sobe 7,36 cm', () => { expect(alturaCapilar(0.2) / 10).toBeCloseTo(7.36, 1); expect(alturaCapilar(0.4)).toBeCloseTo(alturaCapilar(0.2) / 2, 6); expect(gama(25)).toBeCloseTo(71.98, 1); });
  it('tabela da água e a volta', () => { expect(pVapor(80)).toBeCloseTo(47.373, 2); expect(tEbulicao(101.325)).toBeCloseTo(100, 2); for (const t of [5, 33, 71, 95]) expect(tEbulicao(pVapor(t))).toBeCloseTo(t, 4); });
});
describe('aquecimento', () => {
  it('ferver custa mais de cinco vezes aquecer de 0 a 100 °C', () => { const t = trechos(); expect(t[3].q / t[2].q).toBeGreaterThan(5); expect(t.reduce((s, x) => s + x.q, 0)).toBeCloseTo(55.6, 1); });
  it('no patamar a temperatura não muda', () => { expect(estado(3).T).toBe(0); expect(estado(6).T).toBe(0); expect(estado(30).T).toBe(100); expect(estado(0).T).toBe(-20); expect(estado(56).T).toBe(120); });
});
describe('sólidos', () => it('o sal só conduz fundido; o cobre, sempre; iodo e SiC, nunca', () => {
  const [n, i, s, c] = dados.solidos.itens; expect(conduz(n, 25)).toBe(false); expect(conduz(n, 900)).toBe(true); expect(conduz(c, 25)).toBe(true); expect(faseDe(i, 150)).toBe('liquido'); expect(conduz(i, 150)).toBe(false); expect(faseDe(s, 2500)).toBe('solido'); expect(conduz(s, 2900)).toBe(false);
}));
