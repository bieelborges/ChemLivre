import { describe, expect, it } from 'vitest';
import { conc, curvatura, explode, lindemann, perfil, relaxa, rendimentos, tMax } from './fisico-quimica-13-cinetica-integrada';
describe('A → I → P', () => {
  it('I é máximo em t_max, e vale (ka/kb)^c (Atkins, p. 812)', () => { const ka = 0.6, kb = 0.3, t = tMax(ka, kb), m = perfil(ka, kb, t).i; expect(m).toBeGreaterThan(perfil(ka, kb, t * 0.9).i); expect(m).toBeGreaterThan(perfil(ka, kb, t * 1.1).i); expect(m).toBeCloseTo((ka / kb) ** (kb / (kb - ka)), 6); });
  it('nada se perde, mesmo com ka = kb', () => { for (const kb of [0.2, 0.5]) { const q = perfil(0.5, kb, 2); expect(q.a + q.i + q.p).toBeCloseTo(1, 9); expect(q.i).toBeGreaterThan(0); } });
  it('com kb = 20 ka, I fica perto de (ka/kb)[A]', () => { const q = perfil(1, 20, 1); expect(q.i / q.a).toBeCloseTo(1 / 19, 6); });
});
describe('ordens', () => it('cada ordem endireita com a sua régua, e só com ela', () => { for (const [o, q] of [[0, 1], [1, 0], [2, -1]] as const) { expect(curvatura(o, q)).toBeLessThan(1e-9); for (const z of [1, 0, -1]) if (z !== q) expect(curvatura(o, z)).toBeGreaterThan(0.05); expect(conc(o, 1)).toBeCloseTo(0.15, 9); } }));
it('relaxação: metade do caminho no mesmo tempo, qualquer que seja o salto', () => { const t = Math.LN2 / 0.9; expect(relaxa(4, 0.5, 0.4, t)).toBeCloseTo(2, 9); expect(relaxa(1, 0.5, 0.4, t)).toBeCloseTo(0.5, 9); });
it('Lindemann: ordem 2 a baixa pressão e 1 a alta', () => { expect(lindemann(0.01).ordem).toBeCloseTo(2, 2); expect(lindemann(1e5).ordem).toBeCloseTo(1, 2); expect(lindemann(1e5).v / 1e5).toBeCloseTo(10, 1); });
it('explosão só entre os dois limites', () => { expect([1, 2, 10, 20, 50, 100].map(explode)).toEqual([false, false, true, true, false, false]); });
it('rendimentos somam 1', () => { expect(rendimentos([2, 3, 5, 10])[3]).toBe(0.5); expect(rendimentos([2, 3, 5, 10]).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9); });
