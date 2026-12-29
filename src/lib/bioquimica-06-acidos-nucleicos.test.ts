import { describe, expect, it } from 'vitest';
import { aberta, complementar, copias, dados, encontro, faixas, porcentos, Tm, type Base } from './bioquimica-06-acidos-nucleicos';

const B: Base[] = ['A', 'T', 'G', 'C'];
describe('pares', () => {
  it('A–T faz 2 pontes, G–C faz 3, sem choque', () => { expect(encontro('A', 'T')).toMatchObject({ pontes: 2, choques: 0, certo: true }); expect(encontro('G', 'C')).toMatchObject({ pontes: 3, choques: 0, certo: true }); });
  it('controle: todo outro par falha pela largura ou por choque', () => { for (const a of B) for (const b of B) { const e = encontro(a, b); if (!e.certo) expect(e.largo || e.estreito || e.choques > 0).toBe(true); else expect(e.largo || e.estreito).toBe(false); } });
});
describe('fusão', () => {
  it('X e Y do livro; pouco sal, 20 °C a menos', () => { expect(Tm(36)).toBeCloseTo(84.1, 1); expect(Tm(66)).toBeCloseTo(96.4, 1); expect(Tm(50) - Tm(50, true)).toBe(20); expect(aberta(Tm(50), Tm(50))).toBe(0.5); });
  it('Chargaff: 32% de A dá 18% de G; 17% dá 33%', () => { expect(porcentos(32).G).toBe(18); expect(porcentos(17).G).toBe(33); });
});
describe('PCR', () => it('20 ciclos passam de um milhão; 30, de um bilhão', () => { expect(copias(20)).toBeGreaterThan(1e6); expect(copias(30)).toBeGreaterThan(1e9); }));
describe('gel', () => it('as quatro colunas juntas dão a sequência inteira', () => { const s = dados.gel.sequencia; const r = B.flatMap((b) => faixas(s, b).map((n) => [n, b] as const)).sort((p, q) => p[0] - q[0]); expect(r.map((x) => x[1]).join('')).toBe(s); expect(complementar('TGAC')).toBe('ACTG'); }));
