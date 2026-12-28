import { describe, expect, it } from 'vitest';
import { meiaLargura, yDoVolume } from './vidraria-svg';

describe('vidraria-svg', () => {
  it('erlenmeyer: vazio no fundo, 250 mL em y = 190, e marcas mais espaçadas onde o cone estreita', () => {
    expect(yDoVolume('erlenmeyer', 0)).toBeCloseTo(350, 6);
    expect(yDoVolume('erlenmeyer', 250)).toBeCloseTo(190, 6);
    const y = [0, 50, 100, 150, 200].map((v) => yDoVolume('erlenmeyer', v));
    const vaos = y.slice(1).map((v, i) => y[i] - v);
    for (let i = 1; i < vaos.length; i++) expect(vaos[i]).toBeGreaterThan(vaos[i - 1]);
  });
  it('erlenmeyer: a altura calculada devolve o volume pela área das fatias', () => {
    const fatias = (de: number, ate: number) => {
      let s = 0; const n = 4000, h = (de - ate) / n;
      for (let i = 0; i < n; i++) { const r = 28 + ((ate + (i + 0.5) * h - 172) * 74) / 154; s += r * r * h; }
      return s;
    };
    expect(fatias(350, yDoVolume('erlenmeyer', 100)) / fatias(350, 190)).toBeCloseTo(0.4, 4);
  });
  it('proveta sobe com o volume; bureta lê de cima para baixo', () => {
    expect(yDoVolume('proveta', 70)).toBe(194);
    expect(yDoVolume('bureta', 0)).toBeLessThan(yDoVolume('bureta', 50));
  });
  it('menisco cabe no vidro', () => {
    expect(meiaLargura('erlenmeyer', 172)).toBe(28);
    expect(meiaLargura('erlenmeyer', 326)).toBe(102);
  });
});
