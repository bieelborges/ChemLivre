import { describe, expect, it } from 'vitest';
import { distanciaAteCaixa, maisProxima } from './toque-proximo';

const caixa = (left: number, top: number, lado = 8) => ({ left, top, right: left + lado, bottom: top + lado });

describe('toque no botão mais próximo', () => {
  it('mede da borda, e zero dentro da caixa', () => {
    expect(distanciaAteCaixa(4, 4, caixa(0, 0))).toBe(0);
    expect(distanciaAteCaixa(11, 12, caixa(0, 0))).toBe(5);
  });
  it('escolhe o mais próximo e ignora o que está longe', () => {
    const c = [caixa(0, 0), caixa(30, 0)];
    expect(maisProxima(12, 4, c)).toBe(0);
    expect(maisProxima(25, 4, c)).toBe(1);
    expect(maisProxima(100, 100, c)).toBe(-1);
    expect(maisProxima(1, 1, [])).toBe(-1);
  });
});
