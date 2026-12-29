import { describe, expect, it } from 'vitest';
import { dados, De, fora, limite, linha, lotacao, nivelMorse, paraKJ, potencial, psi, rotacional, rotor } from './fisico-quimica-10-oscilador-e-rotor';
describe('oscilador', () => {
  it('fora do limite clássico: 16% em v = 0 e 7% em v = 6', () => { expect(fora(0)).toBeCloseTo(dados.fora.v0, 2); expect(fora(6)).toBeCloseTo(dados.fora.v6, 2); expect(limite(0)).toBe(1); });
  it('ψ₁ tem um nó no centro; ψ₀ não', () => { expect(psi(1, 0)).toBeCloseTo(0, 9); expect(psi(0, 0)).toBeGreaterThan(0.7); });
  it('parábola: degraus iguais; Morse: encolhem até a dissociação', () => { expect(nivelMorse(3, 0) - nivelMorse(2, 0)).toBeCloseTo(dados.hcl.nu_cm, 6); expect(nivelMorse(3, 1) - nivelMorse(2, 1)).toBeLessThan(nivelMorse(1, 1) - nivelMorse(0, 1)); expect(potencial(1200, 1)).toBeCloseTo(De, 0); expect(potencial(600, 0)).toBeGreaterThan(5 * De); });
  it('ν̃ do HCl sai da constante de força: 2990 cm⁻¹', () => { const h = dados.hcl, c = dados.constantes, mu = ((h.m1_u * h.m2_u) / (h.m1_u + h.m2_u)) * c.u_kg; expect(Math.sqrt(h.k_N_m / mu) / (2 * Math.PI * c.c_cm_s) / h.nu_cm).toBeCloseTo(1, 3); });
  it('HgH: a soma dos degraus dá 35,6 kJ/mol', () => expect(paraKJ(dados.hgh.saltos_cm.reduce((a, b) => a + b, 0))).toBeCloseTo(dados.hgh.D0_kJ, 1));
});
describe('rotor', () => {
  it('B do HCl devolve 127,45 pm', () => { expect(rotacional(dados.hcl.R_pm)).toBeCloseTo(dados.hcl.B_cm, 1); expect(rotacional(150)).toBeLessThan(8); });
  it('a 298 K o mais cheio é J = 3; a 30 K, J = 1 ou menos', () => { const m = (T: number) => { const l = lotacao(T); return l.indexOf(Math.max(...l)); }; expect(m(298)).toBe(3); expect(m(30)).toBeLessThanOrEqual(1); expect(lotacao(298).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9); });
  it('linhas: R sobe, P desce, Q proibida, vão de 4B', () => { const B = dados.hcl.B_cm; expect(linha(0, 1)).toBeCloseTo(2 * B, 9); expect(linha(1, 0)).toBeCloseTo(-2 * B, 9); expect(linha(2, 2)).toBeNull(); expect(linha(1, 3)).toBeNull(); expect(linha(3, 4)! - linha(2, 3)!).toBeCloseTo(2 * B, 9); expect(rotor(2)).toBeCloseTo(6 * B, 9); });
});
