import { describe, expect, it } from 'vitest';
import { ate, dados, dens, fotonSalto, kappa, logT, massa, nivel, placa, transmissao } from './fisico-quimica-09-caixa-e-tunelamento';
describe('caixa', () => {
  it('β-caroteno do livro: 1,60 × 10⁻¹⁹ J, bem longe dos 497 nm medidos', () => { const k = dados.caroteno; expect(((nivel(k.n + 1, k.L_nm) - nivel(k.n, k.L_nm)) * 1.602e-19) / 1e-19).toBeCloseTo(1.6, 1); expect(fotonSalto(k.n, k.L_nm)).toBeGreaterThan(2 * k.medido_nm); });
  it('níveis crescem com n² e com 1/L²', () => { expect(nivel(3, 1)).toBeCloseTo(9 * nivel(1, 1), 9); expect(nivel(1, 0.5)).toBeCloseTo(4 * nivel(1, 1), 9); });
  it('salto 1 → 2 cobre o visível de 0,6 a 0,8 nm', () => { expect(fotonSalto(1, 0.61)).toBeGreaterThan(400); expect(fotonSalto(1, 0.61)).toBeLessThan(420); expect(fotonSalto(1, 0.79)).toBeLessThan(700); });
  it('P de 0 a 0,2 L: 0,05 com n = 1, 0,2 com n grande; meio central: 0,82', () => { expect(ate(1, 0.2)).toBeCloseTo(0.05, 2); expect(ate(60, 0.2)).toBeCloseTo(0.2, 2); expect(ate(1, 0.75) - ate(1, 0.25)).toBeCloseTo(0.82, 2); expect(dens(2, 0.5)).toBeCloseTo(0, 9); });
  it('placa quadrada: (1,2) e (2,1) iguais; controle: retangular, diferentes', () => { expect(placa(1, 2, 1, 1)).toBe(placa(2, 1, 1, 1)); expect(placa(1, 2, 1.2, 1)).toBeGreaterThan(placa(2, 1, 1.2, 1)); });
});
describe('túnel', () => {
  it('exemplo da ponta de STM: 0,1 nm a mais derruba a corrente a 0,23', () => { const s = dados.stm, k = kappa(s.V_menos_E_eV); expect(k * s.L1_nm).toBeCloseTo(3.6, 1); expect(Math.exp(-2 * k * (s.L2_nm - s.L1_nm))).toBeCloseTo(s.fator, 2); });
  it('leve passa, pesado não; H passa mais que D', () => { expect(transmissao(1, 2, 0.1)).toBeGreaterThan(0.5); expect(logT(1, 2, 0.05, massa('p'))).toBeGreaterThan(logT(1, 2, 0.05, massa('d'))); expect(logT(1, 2, 0.3, massa('p'))).toBeLessThan(-50); });
  it('log e direto concordam', () => { expect(logT(1, 3, 0.8)).toBeCloseTo(Math.log10(transmissao(1, 3, 0.8)), 6); expect(transmissao(1, 1.0001, 1e-6)).toBeCloseTo(1, 6); });
});
