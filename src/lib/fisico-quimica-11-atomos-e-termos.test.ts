import { describe, expect, it } from 'vitest';
import { angulo, conjunta, dados, distancia, HELIO, melhor, queda, separacao, serie, total } from './fisico-quimica-11-atomos-e-termos';
const h = (id: string) => HELIO.find((x) => x.id === id)!;
describe('termos', () => {
  it('p¹p¹: L = 2, 1, 0; S = 1, 0; ³D tem J = 3, 2, 1', () => { expect(serie(1, 1)).toEqual([2, 1, 0]); expect(serie(0.5, 0.5)).toEqual([1, 0]); expect(serie(2, 1)).toEqual([3, 2, 1]); expect(serie(0, 0.5)).toEqual([0.5]); });
  it('d²: G, F, D, P, S', () => expect(serie(2, 2)).toEqual([4, 3, 2, 1, 0]));
  it('as setas nunca ficam paralelas: 60° para D, 180° para S', () => { expect(angulo(1, 1, 2)).toBeCloseTo(60, 6); expect(angulo(1, 1, 1)).toBeCloseTo(120, 6); expect(angulo(1, 1, 0)).toBeCloseTo(180, 4); expect(angulo(0.5, 0.5, 1)).toBeCloseTo(70.5, 1); });
});
describe('dois elétrons', () => {
  it('spins paralelos: nunca no mesmo lugar e mais longe em média', () => { expect(conjunta(0.3, 0.3, -1)).toBeCloseTo(0, 12); expect(conjunta(0.3, 0.3, 1)).toBeGreaterThan(0.5); expect(distancia(-1)).toBeGreaterThan(distancia(1) * 1.5); });
  it('o campo converge a 27/16, vindo de qualquer lado', () => { let a = 2, b = 1.1; for (let i = 0; i < 6; i++) { b = melhor(a); a = melhor(b); } expect(a).toBeCloseTo(27 / 16, 3); expect(b).toBeCloseTo(27 / 16, 3); });
  it('a energia fica perto, e acima, da medida', () => { const E = total(27 / 16, 27 / 16), m = -(dados.helio.ionizacao_kJ[0] + dados.helio.ionizacao_kJ[1]) / dados.constantes.hartree_kJ; expect(E).toBeCloseTo(-2.848, 3); expect(m).toBeCloseTo(-2.903, 3); expect(E).toBeGreaterThan(m); });
});
describe('espectros', () => {
  it('as seis linhas visíveis do hélio obedecem às regras; as cruzadas não', () => { for (const l of dados.helio.linhas) expect(queda(h(l.de), h(l.para))).toBe('ok'); expect(queda(h('2³S'), h('1¹S'))).toBe('spin'); expect(queda(h('3¹D'), h('2¹S'))).toBe('L'); });
  it('sódio: 17,2 cm⁻¹ entre os níveis; o par de linhas confere', () => { const s = dados.sodio; expect(separacao(11.5)).toBeCloseTo(17.25, 6); expect(s.j32.cm - s.j12.cm).toBeCloseTo(17.2, 6); expect(1e7 / s.j32.cm).toBeCloseTo(s.j32.nm, 1); expect(1e7 / s.j12.cm).toBeCloseTo(s.j12.nm, 1); });
  it('o acoplamento cresce descendo o grupo', () => { const a = dados.alcalinos.A_cm; a.slice(1).forEach((x, i) => expect(x.A).toBeGreaterThan(a[i].A)); });
});
