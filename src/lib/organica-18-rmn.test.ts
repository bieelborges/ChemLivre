import { describe, expect, it } from 'vitest';
import { dados, dept, forma, linhas, pascal, trocas } from './organica-18-rmn';
describe('multiplicidade (McMurry, p. 461–466)', () => {
  it('n + 1 linhas', () => { expect(pascal(2)).toEqual([1, 2, 1]); expect(pascal(3)).toEqual([1, 3, 3, 1]); expect(pascal(6).length).toBe(7); });
  it('J iguais dão tripleto; diferentes, duplo dubleto', () => { expect(linhas([7, 7]).map((l) => l[1])).toEqual([1, 2, 1]); expect(linhas([12, 6])).toEqual([[-9, 1], [-3, 1], [3, 1], [9, 1]]); });
});
it('DEPT separa os quatro tipos', () => { expect(new Set((['C', 'CH', 'CH2', 'CH3'] as const).map((t) => dept(t).join())).size).toBe(4); expect(dados.dept.picos.length).toBe(8); });
it('cada valor da para-metoxipropiofenona cai na faixa certa, salvo o CH2 junto à C=O', () => {
  const f = (d: number) => dados.regioes.faixas.find((r) => d <= r.de && d > r.ate)!.id;
  expect(dados.propiofenona.aro.map(f)).toEqual(['ar', 'ar']); expect(f(dados.propiofenona.ome)).toBe('ox'); expect(f(dados.propiofenona.ch3)).toBe('sa');
});
describe('cadeira do ciclo-hexano (p. 444–445)', () => {
  const picos = (T: number) => { const v = Array.from({ length: 401 }, (_, i) => forma(i - 200, trocas(T))); return v.filter((y, i) => i > 0 && i < 400 && y > v[i - 1] && y >= v[i + 1]).length; };
  it('um pico a 25 °C e dois a −90 °C', () => { expect(picos(298)).toBe(1); expect(picos(183)).toBe(2); });
  it('a área não muda com a temperatura', () => { const s = (T: number) => Array.from({ length: 4001 }, (_, i) => forma(i - 2000, trocas(T))).reduce((a, x) => a + x, 0); expect(s(183) / s(298)).toBeCloseTo(1, 1); });
});
