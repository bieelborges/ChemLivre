import { describe, expect, it } from 'vitest';
import { angulo, barreira, dados, energia, espessura, gamaSabao, gotasParaCoagular, interpola, kelvin, laplace, parede, raioCritico } from './fisico-quimica-16-superficies-e-coloides';
describe('dupla camada e barreira', () => {
  it('0,304 nm com 1 mol/L e dez vezes mais com um centésimo', () => { expect(espessura(1)).toBeCloseTo(0.304, 2); expect(espessura(0.01) / espessura(1)).toBeCloseTo(10, 6); });
  it('rio barra, mar não', () => { expect(barreira(0.001).v).toBeGreaterThan(30); expect(parede(0.001)).toBeGreaterThan(1); expect(parede(0.7)).toBe(0); });
  it('há um segundo poço raso com sal médio', () => expect(energia(4, 0.1)).toBeLessThan(-1));
  it('Schulze–Hardy: íon de carga maior precisa de menos gotas', () => { const g = [1, 2, 3].map(gotasParaCoagular); expect(g[0]).toBeGreaterThan(g[1]); expect(g[1]).toBeGreaterThan(g[2]); expect(g).toEqual([13, 5, 3]); });
});
describe('curvatura (Atkins, p. 643–645)', () => {
  it('bolha de 0,10 mm: cerca de 1,5 kPa', () => expect(laplace(0.1) / 1000).toBeCloseTo(1.5, 1));
  it('gotas de 1 µm e 1 nm: 1,001 e 3', () => { expect(kelvin(1000)).toBeCloseTo(1.001, 3); expect(Math.round(kelvin(1))).toBe(3); });
  it('raio crítico com 1% de excesso perto de 100 nm', () => { expect(raioCritico()).toBeGreaterThan(95); expect(raioCritico()).toBeLessThan(115); });
});
it('monocamada: o esteárico resiste quatro vezes mais que o cresil', () => {
  expect(interpola(dados.filme['esteárico'], 0.15) / interpola(dados.filme.cresil, 0.15)).toBeCloseTo(4.25, 2);
  expect(interpola(dados.filme['esteárico'], 0.6)).toBeLessThan(interpola(dados.filme.cresil, 0.6));
});
it('sabão: a gota se achata até a superfície encher', () => { expect(angulo(4)).toBeLessThan(angulo(0)); expect(gamaSabao(7)).toBe(gamaSabao(4)); });
it('controle errado: gota menor não tem pressão de vapor menor', () => expect(kelvin(10)).not.toBeLessThan(kelvin(100)));
