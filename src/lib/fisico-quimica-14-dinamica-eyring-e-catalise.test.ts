import { describe, expect, it } from 'vitest';
import { SELA, ajuste, ativacao, custo, dados, disputa, esterico, kDif, kSol, lnkT, rSalto, superficie, theta } from './fisico-quimica-14-dinamica-eyring-e-catalise';
describe('arpão (Atkins, p. 875)', () => {
  it('fator estérico do livro', () => { for (const p of dados.arpao.pares) expect(Math.abs(esterico(p.I_kJ, p.Eea_kJ, p.d_pm) - p.P_livro)).toBeLessThan(0.1); });
  it('no ponto do salto o custo é zero', () => expect(custo(420, 250, rSalto(420, 250))).toBeCloseTo(0, 6));
});
describe('solução (p. 877–879)', () => {
  it('iodo em hexano: 2,0 × 10¹⁰', () => expect(kDif(298, 0.326) / 1e10).toBeCloseTo(2.0, 1));
  it('sem barreira, dobrar a viscosidade corta a velocidade ao meio; com barreira alta, não muda', () => { expect(kSol(0, 2).k / kSol(0, 1).k).toBeCloseTo(0.5, 2); expect(kSol(60, 2).k / kSol(60, 1).k).toBeCloseTo(1, 2); });
});
describe('superfície de energia', () => {
  it('é simétrica e tem sela na diagonal', () => { expect(superficie(0.8, 1.4)).toBeCloseTo(superficie(1.4, 0.8), 8); expect(Math.abs(superficie(0.93, 0.93) - SELA)).toBeLessThan(1); expect(superficie(0.8, 0.8)).toBeGreaterThan(SELA); expect(superficie(1.1, 1.1)).toBeGreaterThan(SELA); expect(Math.abs(superficie(2.6, 0.7413))).toBeLessThan(6); });
});
describe('Eyring (p. 882–884)', () => {
  it('devolve o k de Arrhenius na temperatura do ajuste', () => { const r = dados.eyring.reacoes[0], T = 320, x = ativacao(r.A, r.Ea_kJ, 1, T); expect(lnkT(x.dH, x.dS, T)).toBeCloseTo(Math.log((r.A * Math.exp(-r.Ea_kJ * 1000 / (8.314462 * T))) / T), 6); });
  it('duas moléculas que se juntam perdem entropia', () => { const r = dados.eyring.reacoes[1], x = ativacao(r.A, r.Ea_kJ, 2, 628); expect(x.dS).toBeLessThan(-140); expect(x.dS).toBeGreaterThan(-160); });
});
describe('Langmuir (p. 918–927)', () => {
  it('CO em carvão: 111 cm³ e 7,5 × 10⁻³ kPa⁻¹', () => { const f = ajuste(dados.langmuir.p_kPa, dados.langmuir.V_cm3); expect(Math.abs(f.Vmax - 111)).toBeLessThan(3); expect(Math.abs(f.K * 1000 - 7.51)).toBeLessThan(0.3); });
  it('meia ocupação em p = 1/K; dobrar p não dobra a ocupação', () => { expect(theta(0.01, 100)).toBeCloseTo(0.5, 9); expect(theta(0.01, 200)).toBeLessThan(0.7); });
  it('disputa: o máximo fica em a = 1 + b', () => { const v = (a: number) => disputa(a, 2).v; expect(v(3)).toBeGreaterThan(v(2.8)); expect(v(3)).toBeGreaterThan(v(3.2)); });
});
