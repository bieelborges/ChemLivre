import { describe, expect, it } from 'vitest';
import { E0, anodo, cor, cruzamento, ferroProtegido, halo } from './corrosao-galvanica';

describe('corrosão galvânica', () => {
  it('o menor E° cede: zinco pelo ferro, ferro pelo cobre e pelo estanho', () => { expect(anodo('Fe', 'Zn')).toBe('Zn'); expect(anodo('Fe', 'Cu')).toBe('Fe'); expect(anodo('Fe', 'Sn')).toBe('Fe'); });
  it('as cores de cada placa', () => {
    expect([cor('dobrado', 'cabeca'), cor('dobrado', 'haste'), cor('dobrado', 'dobra')]).toEqual(['azul', 'rosa', 'azul']);
    expect([cor('cobre', 'ponta'), cor('cobre', 'metal')]).toEqual(['azul', 'rosa']); expect([cor('zinco', 'ponta'), cor('zinco', 'metal')]).toEqual(['rosa', 'nada']);
  });
  it('sem contato, o zinco não protege', () => expect(cor('zinco', 'ponta', false)).toBe('azul'));
  it('o cobre aumenta a corrente; o zinco leva o potencial abaixo do E° do ferro', () => {
    expect(cruzamento('cobre').I).toBeGreaterThan(5 * cruzamento('dobrado').I); expect(ferroProtegido('zinco')).toBe(true); expect(ferroProtegido('cobre')).toBe(false); expect(ferroProtegido('dobrado')).toBe(false);
    for (const p of ['dobrado', 'cobre', 'zinco'] as const) { const x = cruzamento(p); expect(x.E).toBeGreaterThan(E0[x.cede]); expect(x.E).toBeLessThan(E0.O2); }
  });
  it('o halo cresce e o sal acelera', () => { expect(halo(60, true)).toBeGreaterThan(0.9); expect(halo(60, false)).toBeLessThan(0.2); });
});
