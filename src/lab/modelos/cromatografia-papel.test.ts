import { describe, expect, it } from 'vitest';
import { AA, FOLHA, distancia, frenteEm, maisProximo, manchas, naRaia, rf, subida, xRaia } from './cromatografia-papel';

const e = (quem: number, fator = 1, toca = false) => ({ gotas: [2, 2, 2, 2, 2, 2], quem, fator, f: 10, toca, lavada: false, cor: 1 });
describe('cromatografia em papel', () => {
  it('com a frente a 10,0 cm, manchas a 2,8; 3,7; 4,5; 5,7 e 7,9 cm', () => { expect(AA.map((_, i) => +distancia(i, e(2)).toFixed(2))).toEqual([2.8, 3.7, 4.5, 5.7, 7.9]); });
  it('a frente chega em 50 min e sobe cada vez mais devagar', () => { expect(subida(50)).toBeCloseTo(10, 9); expect(subida(12.5)).toBeCloseTo(5, 9); });
  it('o desconhecido cai sobre o seu padrão em qualquer folha', () => {
    for (let q = 0; q < 5; q++) for (const f of [0.95, 1.04]) { const r = [0, 1, 2, 3, 4, 5].map((i) => rf(distancia(i, e(q, f)), 10)); expect(maisProximo(r.slice(0, 5), r[5])).toBe(q); expect(Math.max(...r)).toBeLessThan(1); }
  });
  it('bordas encostadas entortam a frente e separam as raias da ponta', () => { expect(frenteEm(0, 10, true)).toBeGreaterThan(12); expect(frenteEm(6, 10, false)).toBe(10); expect(distancia(5, e(0, 1, true))).toBeGreaterThan(distancia(5, e(0))); });
  it('tudo cabe na folha', () => { expect(FOLHA.L).toBeCloseTo(12.5, 9); expect(FOLHA.H).toBeCloseTo(13.5, 9); for (const m of manchas(e(4, 1.04, true))) { expect(m.x).toBeGreaterThan(0.5); expect(m.x).toBeLessThan(12); } expect(xRaia(5)).toBe(10); expect(naRaia(5, 3)).toBe(3); });
  it('sem calor não há cor; lavada, quase nada', () => { expect(manchas({ ...e(1), cor: 0 })[0].op).toBe(0); expect(manchas({ ...e(1), lavada: true })[0].op).toBeLessThan(0.2); });
});
