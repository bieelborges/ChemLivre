import { describe, expect, it } from 'vitest';
import { anel, cinetica, dados, deltaV, energiaFoton, lambdaBola, lambdaEletron, lambdaMax, lambdaNeutron, limiar, planck, prob, sortear } from './fisico-quimica-08-origens-quanticas';
describe('corpo negro', () => {
  it('o máximo cai onde os dados do problema 8.2 mostram (menos de 6%)', () => { for (const [t, l] of dados.wien.pontos) expect(Math.abs(lambdaMax(t + 273.15) / l - 1)).toBeLessThan(0.06); });
  it('o máximo é mesmo o topo da curva', () => { for (const T of [1500, 5800]) { const m = lambdaMax(T); expect(planck(m, T)).toBeGreaterThan(planck(m * 0.95, T)); expect(planck(m, T)).toBeGreaterThan(planck(m * 1.05, T)); } });
  it('controle: sem pacote (clássica), a curva não para de subir no ultravioleta', () => { expect(planck(100, 3000, 0)).toBeGreaterThan(planck(200, 3000, 0)); expect(planck(100, 3000)).toBeLessThan(planck(1000, 3000)); expect(planck(5e5, 3000) / planck(5e5, 3000, 0)).toBeCloseTo(1, 1); });
});
describe('luz e metal', () => {
  it('conta da lâmpada de 100 W do livro: 2,8 × 10²⁰ fótons de 560 nm', () => { expect(100 / (energiaFoton(560) * 1.602e-19) / 1e20).toBeCloseTo(2.8, 1); });
  it('no limiar a energia cinética é zero; laranja arranca do césio, não do sódio', () => { for (const m of dados.metais.itens) expect(cinetica(limiar(m.phi_eV), m.phi_eV)).toBeCloseTo(0, 9); expect(cinetica(600, 1.95)).toBeGreaterThan(0); expect(cinetica(600, 2.36)).toBeLessThan(0); });
});
describe('ondas de matéria', () => {
  it('6,1 pm a 40 kV, 178 pm do nêutron, bola de tênis', () => { expect(lambdaEletron(40000)).toBeCloseTo(6.1, 1); expect(Math.abs(lambdaNeutron(300) - 178)).toBeLessThan(1); expect(lambdaBola(0.057, 80) / 1e-34).toBeCloseTo(5.2, 1); });
  it('mais tensão, anéis menores', () => { expect(anel(lambdaEletron(40000), [1, 1, 1])).toBeLessThan(anel(lambdaEletron(10000), [1, 1, 1])); });
});
describe('Born e Heisenberg', () => {
  it('soma 1; o lobo negativo também conta', () => { expect(prob(0, 1)).toBeCloseTo(1, 3); expect(prob(0.5, 1)).toBeGreaterThan(0.25); const s = sortear(4000); expect(s.filter((x) => x > 0.5).length / 4000).toBeCloseTo(prob(0.5, 1), 1); });
  it('elétron em 2a₀: cerca de 500 km/s', () => { expect(Math.round(deltaV(2 * 52.9) / 50) * 50).toBe(550); expect(deltaV(50)).toBeCloseTo(2 * deltaV(100), 9); });
});
