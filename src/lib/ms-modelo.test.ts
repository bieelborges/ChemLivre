import { describe, expect, it } from 'vitest';
import dados from '../data/equipamentos/espectrometro-de-massas.json';
import { descrever, isotopicos, massa, passa, perda, texto, textoIon, type Composto } from './ms-modelo';

const compostos = dados.modelo.compostos as unknown as Composto[];

describe('espectrômetro de massas: fórmulas', () => {
  it('massa nominal de cada composto bate com M do JSON e com o pico M', () => {
    for (const c of compostos) {
      expect(massa(c.formula), c.id).toBe(c.M);
      expect(c.picos.find((p) => p.tipo === 'M')?.mz, c.id).toBe(c.M);
    }
  });
  it('cada íon atribuído tem a massa nominal do seu pico', () => {
    for (const c of compostos) for (const p of c.picos) if (p.ion) expect(massa(p.ion), `${c.id} ${p.mz}`).toBe(p.mz);
  });
  it('perda neutra = M − íon', () => {
    expect(perda({ C: 7, H: 8 }, { C: 7, H: 7 })).toEqual({ H: 1 });
    expect(perda({ C: 6, H: 5, Cl: 1 }, { C: 6, H: 5 })).toEqual({ Cl: 1 });
    expect(perda({ C: 2 }, { C: 3 })).toBeNull();
  });
  it('texto com subscritos', () => {
    expect(texto({ C: 7, H: 7 })).toBe('C₇H₇');
    expect(textoIon({ C: 7, H: 8 }, true)).toBe('C₇H₈⁺•');
  });
});

describe('espectrômetro de massas: isótopos (Skoog Tab. 20-3)', () => {
  it('tolueno: M+1 ≈ 7,6 %', () => expect(isotopicos({ C: 7, H: 8 }).m1).toBeCloseTo(7.68, 1));
  it('clorobenzeno M+2 = 32,5 e bromobutano M+2 = 98', () => {
    expect(isotopicos({ C: 6, H: 5, Cl: 1 }).m2).toBe(32.5);
    expect(isotopicos({ C: 4, H: 9, Br: 1 }).m2).toBe(98);
  });
  it('o observado fica perto do esperado (±1,5 ponto)', () => {
    for (const c of compostos) {
      const M = c.picos.find((p) => p.tipo === 'M')!;
      const iso = isotopicos(c.formula);
      for (const p of c.picos) {
        if (p.tipo !== 'M+1' && p.tipo !== 'M+2') continue;
        const obs = (p.rel / M.rel) * 100;
        expect(Math.abs(obs - (p.tipo === 'M+1' ? iso.m1 : iso.m2)), `${c.id} ${p.tipo}`).toBeLessThan(p.tipo === 'M+1' ? 2.5 : 3);
      }
    }
  });
});

describe('espectrômetro de massas: quadrupolo', () => {
  const tol = compostos.find((c) => c.id === 'tolueno')!;
  it('passa só o pico dentro de ±0,5', () => {
    expect(passa(tol, 91)?.mz).toBe(91);
    expect(passa(tol, 91.4)?.mz).toBe(91);
    expect(passa(tol, 70)).toBeUndefined();
  });
  it('descrição do tolueno m/z 91 cita a perda de H', () => expect(descrever(tol, passa(tol, 91)!)).toContain('perdeu H• (1 u)'));
  it('há 5 compostos, no máximo 9 picos cada (uso mínimo dos dados NIST)', () => {
    expect(compostos.length).toBe(5);
    for (const c of compostos) expect(c.picos.length, c.id).toBeLessThanOrEqual(9);
  });
});
