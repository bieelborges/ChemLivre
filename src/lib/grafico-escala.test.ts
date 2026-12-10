// Testes da régua do GraficoSVG (grafico-escala.ts): matemática pura, sem fonte bibliográfica.
import { describe, expect, it } from 'vitest';
import { dominioRedondo, escalaLinear, escalaLog, extremos, marcasLineares, marcasLog, passoRedondo } from './grafico-escala';

describe('escalas', () => {
  it('a linear leva as pontas do domínio às pontas da faixa (e o eixo y pode ser invertido)', () => {
    const y = escalaLinear([0, 20], [300, 0]);
    expect(y(0)).toBe(300);
    expect(y(20)).toBe(0);
    expect(y(5)).toBe(225);
  });
  it('domínio de largura zero não divide por zero: cai no meio da faixa', () => {
    expect(escalaLinear([3, 3], [0, 100])(3)).toBe(50);
  });
  it('a logarítmica dá o mesmo espaço a cada ordem de grandeza', () => {
    const x = escalaLog([1, 1000], [0, 300]);
    expect(x(1)).toBeCloseTo(0);
    expect(x(10)).toBeCloseTo(100);
    expect(x(100)).toBeCloseTo(200);
  });
  it('controle plantado: a logarítmica recusa zero', () => {
    expect(() => escalaLog([0, 10], [0, 1])).toThrow();
  });
});

describe('marcas do eixo', () => {
  it('o passo é 1, 2 ou 5 vezes uma potência de 10', () => {
    expect(passoRedondo(0, 23, 5)).toBe(5);
    expect(passoRedondo(0, 0.9, 5)).toBe(0.2);
    expect(passoRedondo(50, 250, 4)).toBe(50);
  });
  it('as marcas lineares são redondas e sem lixo de ponto flutuante', () => {
    expect(marcasLineares(0, 1, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
    expect(marcasLineares(4.2, 24.6, 5)).toEqual([5, 10, 15, 20]);
  });
  it('o domínio redondo começa e termina numa marca', () => {
    expect(dominioRedondo(4.2, 24.6, 5)).toEqual([0, 25]);
  });
  it('as marcas logarítmicas são potências de 10 (ou 1-2-5 se forem poucas)', () => {
    expect(marcasLog(1, 10000)).toEqual([1, 10, 100, 1000, 10000]);
    expect(marcasLog(3, 60)).toEqual([5, 10, 20, 50]);
  });
  it('extremos ignoram "sem dado" (null) em vez de tratá-lo como zero', () => {
    expect(extremos([null, 5, 2, undefined, 9])).toEqual([2, 9]);
    expect(extremos([null])).toBeNull();
  });
});
