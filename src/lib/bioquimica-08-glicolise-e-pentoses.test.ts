import { describe, expect, it } from 'vitest';
import { altura, cortaEm, corte, custoVolta, dados, fbpase, nadh, passos, pfk, saldo, transfere, type Acucar } from './bioquimica-08-glicolise-e-pentoses';
describe('glicólise', () => {
  it('investe 2, recebe 4: sobra 2 ATP e 2 NADH', () => { expect(saldo(5)).toBe(-2); expect(saldo(7)).toBe(0); expect(saldo(10)).toBe(2); expect(nadh(10)).toBe(2); });
  it('fosfatos: cada ATP gasto põe um, cada ATP ganho tira um, e o passo 6 põe dois do meio', () => { let p = 0; for (const x of passos) { p += -x.atp + (x.n === 6 ? 2 : 0); expect(p).toBe(x.p); } });
  it('três passos irreversíveis: 1, 3 e 10; queda total de 72,3 kJ', () => { expect(passos.filter((p) => p.irrev).map((p) => p.n)).toEqual([1, 3, 10]); expect(altura(10)).toBeCloseTo(-72.3, 1); });
  it('soma dos ΔG°′ de uma glicose, com o dobro da segunda fase, é negativa', () => { const s = passos.reduce((a, p) => a + p.dG0 * (p.n > 5 ? 2 : 1), 0); expect(s).toBeLessThan(-60); });
  it('corte: aldose dá 2 + 4, cetose dá 3 + 3', () => { expect(corte(1)).toEqual([2, 4]); expect(corte(2)).toEqual([3, 3]); expect(cortaEm(2, 3)).toBe(true); expect(cortaEm(1, 3)).toBe(false); });
  it('voltar custa 6 ligações fosfato', () => expect(custoVolta()).toBe(dados.desvios.custo_total));
});
describe('pentoses e freio', () => {
  it('três pentoses viram duas hexoses e uma triose', () => {
    let l: Acucar[] = [{ n: 5, ceto: true }, { n: 5, ceto: false }, { n: 5, ceto: true }];
    for (const [a, b, k] of [[0, 1, 2], [1, 0, 3], [2, 1, 2]] as [number, number, 2 | 3][]) { const r = transfere(l, a, b, k); expect(r.ok).toBe(true); l = r.l; expect(l.reduce((s, x) => s + x.n, 0)).toBe(15); }
    expect(l.map((x) => x.n).sort()).toEqual([3, 6, 6]);
  });
  it('controle: aldose não doa, cetose não recebe', () => { const l = [{ n: 5, ceto: false }, { n: 5, ceto: true }]; expect(transfere(l, 0, 1, 2).motivo).toBe('doador'); expect(transfere([l[1], l[1]], 0, 1, 2).motivo).toBe('aceptor'); expect(transfere([l[1], l[0]], 0, 1, 3).motivo).toBe('curto'); });
  it('F2,6BP acelera a ida e freia a volta', () => { expect(pfk(1) / pfk(0)).toBeGreaterThan(4); expect(fbpase(0)).toBeCloseTo(0.5, 6); expect(fbpase(1)).toBeLessThan(0.08); });
});
