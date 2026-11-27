// Testes da cor do feixe monocromático (npm run testar).
import { describe, expect, it } from 'vitest';
import { corDoComprimentoDeOnda } from './cor';

describe('Cor do feixe monocromático', () => {
  it('450 nm é azul, 530 nm é verde e 620 nm é vermelho (canal dominante)', () => {
    const dom = (c: number[]) => c.indexOf(Math.max(...c));
    expect(dom(corDoComprimentoDeOnda(450))).toBe(2);
    expect(dom(corDoComprimentoDeOnda(530))).toBe(1);
    expect(dom(corDoComprimentoDeOnda(620))).toBe(0);
  });
  it('fica sempre dentro de 0–255', () => {
    for (let l = 340; l <= 625; l += 5) for (const v of corDoComprimentoDeOnda(l)) expect(v >= 0 && v <= 255).toBe(true);
  });
});
