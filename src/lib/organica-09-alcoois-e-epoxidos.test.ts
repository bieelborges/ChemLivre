import { describe, expect, it } from 'vitest';
import { abertura, dados, encaixe, ionizado, oxidar, principal, reagir, williamson } from './organica-09-alcoois-e-epoxidos';
describe('epóxidos', () => {
  it('ácido: carbono primário no epoxipropano, terciário no isobutileno; base: sempre o menos impedido', () => { expect(principal('prop', 'acido')).toBe('dir'); expect(principal('isob', 'acido')).toBe('esq'); for (const e of dados.epoxidos.itens) { expect(principal(e.id, 'base')).toBe('dir'); for (const m of ['acido', 'base'] as const) expect(abertura(e.id, m).esq + abertura(e.id, m).dir).toBe(100); } });
});
describe('acidez no funil', () => {
  it('no pKa, metade; em pH 8,5 só o nitrofenol desce; em pH 12, o fenol também, o álcool nunca', () => { expect(ionizado(9.89, 9.89)).toBeCloseTo(0.5, 9); expect(ionizado(7.15, 8.5)).toBeGreaterThan(0.95); expect(ionizado(9.89, 8.5)).toBeLessThan(0.05); expect(ionizado(9.89, 12)).toBeGreaterThan(0.99); expect(ionizado(16, 13)).toBeLessThan(0.002); });
});
describe('inversões do (R)-2-octanol', () => {
  const R = { g: 'OH', lado: 1 } as const;
  it('por tosilato: uma inversão; por brometo: duas', () => { expect(reagir(reagir(R, 'TosCl')!, 'EtO')).toEqual({ g: 'OEt', lado: -1 }); expect(reagir(reagir(R, 'PBr3')!, 'EtO')).toEqual({ g: 'OEt', lado: 1 }); });
  it('controle: hidróxido não sai sozinho', () => { expect(reagir(R, 'EtO')).toBeNull(); });
});
describe('oxidação, Williamson e coroas', () => {
  it('PCC para no aldeído; CrO₃ em água vai ao ácido; terciário não reage', () => { expect(oxidar('prim', 0, 'PCC')).toBe(1); expect(oxidar('prim', 0, 'CrO3')).toBe(2); expect(oxidar('prim', 1, 'CrO3')).toBe(2); expect(oxidar('prim', 2, 'PCC')).toBe(2); expect(oxidar('sec', 0, 'CrO3')).toBe(1); expect(oxidar('terc', 0, 'CrO3')).toBe(0); });
  it('atacar o carbono terciário dá alqueno', () => { expect(williamson('terc')).toBe('alqueno'); expect(williamson('CH3')).toBe('éter'); });
  it('cada íon tem sua coroa', () => { expect(encaixe('K', 6)).toBe(0); expect(encaixe('K', 4)).toBe(-1); expect(encaixe('Li', 6)).toBe(1); });
});
