import { describe, expect, it } from 'vitest';
import { CASOS, dados, junta, passagem, pKaCloro, vezes, type U } from './organica-11-acidos-carboxilicos-e-derivados';
describe('derivados de ácido', () => {
  it('só se desce a escada; para subir, ácido e SOCl₂', () => { expect(passagem('cloreto', 'amida')).toBe('desce'); expect(passagem('amida', 'ester')).toBe('nao'); expect(passagem('ester', 'cloreto')).toBe('nao'); expect(passagem('amida', 'acido')).toBe('agua'); expect(passagem('acido', 'cloreto')).toBe('elevador'); });
  it('num aldeído ninguém sai', () => { expect(CASOS.find((c) => c.id === 'aldeido')!.sai).toBeNull(); expect(CASOS[0].sai).toBe('Cl'); });
  it('o cloro perto do CO₂H acidifica mais; quase nada no C4', () => { expect(pKaCloro(2)).toBeLessThan(pKaCloro(3)); expect(pKaCloro(3)).toBeLessThan(pKaCloro(4)); expect(pKaCloro(4)).toBeLessThan(pKaCloro(0)); });
  it('um cloro no acético: cerca de 80 vezes; três: mais de 12 000', () => { const a = dados.cloro.acetico; expect(vezes(a[1], a[0])).toBeCloseTo(81, 0); expect(vezes(a[3], a[0])).toBeGreaterThan(12000); });
  it('náilon: pontas iguais não se ligam; qualquer pedaço com ponta certa serve', () => { expect(junta(['A'], ['A'])).toBeNull(); expect(junta(['A'], ['D'])).toHaveLength(2); const c = junta(['A', 'D'], ['A', 'D']) as U[]; expect(c.every((u, i) => !i || u !== c[i - 1])).toBe(true); expect(junta(['D', 'A', 'D'], ['D'])).toBeNull(); });
});
