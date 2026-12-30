import { describe, it, expect } from 'vitest';
import { ativa, diedro, dist, helice, INICIO, maiorChoque, mexer, residuo } from './bioquimica-02-figuras';

describe('peptídeo que gira', () => {
  it('os diedros medidos são os pedidos', () => {
    for (const [f, s] of [[-57, -47], [-139, 135], [60, 40]] as const) {
      const p = residuo(f, s);
      expect(diedro(p.C0, p.N, p.CA, p.C)).toBeCloseTo(f, 5); expect(diedro(p.N, p.CA, p.C, p.N2)).toBeCloseTo(s, 5);
    }
  });
  it('é um L-aminoácido: visto do H, CO–R–N no sentido horário', () => {
    const p = residuo(-60, -45), m = (a: number[], b: number[]) => a[0]! * b[1]! - a[1]! * b[0]!;
    // produto misto (N × C) · CB > 0 para L neste sistema de eixos
    const v = p.N[1]! * p.C[2]! - p.N[2]! * p.C[1]!, w = p.N[2]! * p.C[0]! - p.N[0]! * p.C[2]!;
    const misto = v * p.CB[0]! + w * p.CB[1]! + m(p.N, p.C) * p.CB[2]!;
    expect(misto).toBeGreaterThan(0);
  });
  it('(0°, 0°) aperta mais os átomos do que hélice e folha', () => {
    const c = (f: number, s: number) => maiorChoque(residuo(f, s)).invade;
    expect(c(0, 0)).toBeGreaterThan(c(-57, -47) + 0.5); expect(c(0, 0)).toBeGreaterThan(c(-139, 135) + 0.5);
  });
});
describe('hélice α', () => {
  it('o O de i fica a uma ponte de H do H de i+4, e de nenhum outro', () => {
    const o = helice(0).O, d = [2, 3, 4, 5, 6].map((k) => dist(o, helice(k).H));
    expect(d.indexOf(Math.min(...d))).toBe(2); expect(d[2]).toBeGreaterThan(1.5); expect(d[2]).toBeLessThan(2.4);
  });
});
describe('frasco de Anfinsen', () => {
  const aberta = mexer(mexer(INICIO, 'ureia', true), 'redutor', true);
  it('abre, e volta ativa se a ureia sai antes do redutor', () => {
    expect(aberta.pontes).toBe('nenhuma'); expect(ativa(aberta)).toBe(false);
    expect(ativa(mexer(mexer(aberta, 'ureia', false), 'redutor', false))).toBe(true);
  });
  it('redutor sai primeiro: pontes trocadas; um pouco de redutor conserta', () => {
    const t = mexer(mexer(aberta, 'redutor', false), 'ureia', false);
    expect(t.pontes).toBe('trocadas'); expect(ativa(t)).toBe(false);
    expect(ativa(mexer(t, 'redutor', true))).toBe(true);
  });
  it('só ureia não mexe nas pontes', () => expect(mexer(INICIO, 'ureia', true).pontes).toBe('nativas'));
});
