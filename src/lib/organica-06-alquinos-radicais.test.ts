import { describe, expect, it } from 'vitest';
import { abstracao, ESTAGIOS, hidratar, logK, passoAmonia, produtosCloro, propagacao1, propagacao2, tiraProton } from './organica-06-alquinos-radicais';

describe('redução em amônia', () => {
  it('e⁻, H⁺, e⁻, H⁺ leva ao trans; fora de ordem não anda', () => {
    expect(ESTAGIOS[(['e', 'h', 'e', 'h'] as const).reduce(passoAmonia, 0)]).toBe('trans-alceno');
    expect(passoAmonia(0, 'h')).toBe(0);
    expect(passoAmonia(1, 'e')).toBe(1);
    expect(passoAmonia(4, 'e')).toBe(4);
  });
});
describe('hidratação', () => it('Hg²⁺ dá cetona, borano dá aldeído', () => {
  expect([hidratar('mercurio').produto, hidratar('borano').produto]).toEqual(['cetona', 'aldeído']);
  expect(hidratar('mercurio').carbono).not.toBe(hidratar('borano').carbono);
}));
describe('acidez do etino (pKa 25)', () => it('só o amideto tira o próton; K = 10¹¹', () => {
  expect(['acetato', 'hidroxido', 'amideto'].map(tiraProton)).toEqual([false, false, true]);
  expect(logK('amideto')).toBe(11);
  expect(logK('hidroxido')).toBeCloseTo(-9.3, 6);
}));
describe('radicais', () => {
  it('cada volta libera 102 kJ/mol', () => expect([propagacao1, propagacao2, propagacao1 + propagacao2]).toEqual([6, -108, -102]));
  it('Cl tira o H terciário liberando 42; Br gasta 24', () => expect([abstracao('Cl'), abstracao('Br')]).toEqual([-42, 24]));
  it('butano 30 : 70 e 2-metilpropano 65 : 35', () => {
    expect(produtosCloro({ primario: 6, secundario: 4 }).primario).toBeCloseTo(30, 0);
    expect(Math.abs(produtosCloro({ primario: 9, terciario: 1 }).terciario - 35)).toBeLessThan(1);
  });
  it('2-metilbutano: 23% terciário; controle: contar só os H daria 8%', () => {
    expect(produtosCloro({ primario: 9, secundario: 2, terciario: 1 }).terciario).toBeCloseTo(23.8, 1);
    expect(100 / 12).toBeLessThan(produtosCloro({ primario: 9, secundario: 2, terciario: 1 }).terciario / 2);
  });
});
