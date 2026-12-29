import { describe, expect, it } from 'vitest';
import d from '../../data/lab/teste-de-chama.json';
import { ELEMENTOS, chama, composicao, cromaticidade, energiaFoton, limpar, picos, suja, transmitancia } from './espectro-chama';

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

describe('espectro da chama', () => {
  it('E = hc/λ nas linhas do sódio e do lítio', () => {
    expect(energiaFoton(589.59).J).toBeCloseTo(3.369e-19, 22);
    expect(energiaFoton(589.59).eV).toBeCloseTo(2.103, 3);
    expect(energiaFoton(670.78).eV).toBeCloseTo(1.848, 3);
  });
  it('as faixas da tabela 2 dão as cores medidas da tabela 3 do artigo', () => {
    const ref = d.cores_do_artigo as unknown as Record<string, number[]>;
    for (const e of ELEMENTOS) for (const f of e.faixas) {
      const [x, y] = cromaticidade(f.picos.map(([nm, I]) => ({ nm, I, tipo: 'faixa' as const })));
      expect(Math.hypot(x - ref[f.especie][0], y - ref[f.especie][1]), f.especie).toBeLessThan(0.13);
    }
    for (const [id, k] of [['k', 'K'], ['na', 'Na']] as const) {
      const [x, y] = cromaticidade(picos({ [id]: 1 }));
      expect(Math.hypot(x - ref[k][0], y - ref[k][1]), k).toBeLessThan(0.02);
    }
  });
  it('pelo vidro azul, cálcio fica esverdeado e estrôncio violeta (Housecroft, p. 279)', () => {
    const [r, g, b] = rgb(chama({ ca: 1 }, true).cor); expect(g).toBeGreaterThan(r); expect(g).toBeGreaterThan(b);
    const s = rgb(chama({ sr: 1 }, true).cor); expect(s[2]).toBeGreaterThan(s[1]); expect(s[0]).toBeGreaterThan(s[1]);
  });
  it('o vidro corta o sódio muito mais que o potássio', () => { expect(transmitancia(767) / transmitancia(589)).toBeGreaterThan(1000); });
  it('na mistura, o olho vê o sódio; com o vidro, o potássio', () => {
    const m = composicao('M'), d2 = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
    expect(d2(chama(m).cor, chama({ na: 1 }).cor)).toBeLessThan(20);
    expect(d2(chama(m, true).cor, chama({ k: 1 }, true).cor)).toBeLessThan(40);
  });
  it('lítio e estrôncio quase têm a mesma cor', () => { const a = rgb(chama({ li: 1 }).cor), b = rgb(chama({ sr: 1 }).cor); expect(Math.hypot(...a.map((v, i) => v - b[i]))).toBeLessThan(60); });
  it('o sódio só some na segunda limpeza; os outros, na primeira', () => {
    expect(suja(limpar({ na: 1 }))).toBe(true); expect(suja(limpar(limpar({ na: 1 })))).toBe(false); expect(suja(limpar({ ba: 1 }))).toBe(false);
  });
});
