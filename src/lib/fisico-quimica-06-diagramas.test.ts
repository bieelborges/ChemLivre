import { describe, expect, it } from 'vitest';
import { MISTURA } from '../lab/modelos/diagrama-ternario';
import { alavanca, azeotropo, camadas, dados, ebulicao, liga, liquidoVapor, liquidus, misturar, naCurvaT, noEutetico, pratos, resfriar, ternario, vaporDe } from './fisico-quimica-06-diagramas';

const AR = dados.ar.pontos, BC = dados.butanol_clorobenzeno.pontos;
describe('destilação', () => {
  it('ar: de 82% de O₂ no balão, passa de 98% de N₂ no 4º prato, não no 3º', () => {
    const p = pratos(dados.ar.pontos, 0.82, 5);
    expect(p[1]).toBeCloseTo(0.52, 6); expect(p[3]).toBeGreaterThan(0.02); expect(p[4]).toBeLessThan(0.02);
  });
  it('azeótropo do 1-butanol perto de 0,69, e os dois lados vão para ele', () => {
    expect(azeotropo).toBeGreaterThan(0.6091); expect(azeotropo).toBeLessThan(0.7171);
    for (const z of [0.1, 0.95]) expect(Math.abs(pratos(BC, z, 60)[60] - azeotropo)).toBeLessThan(0.02);
    expect(ebulicao(BC, 0.3)).toBeCloseTo(391.1, 1);
  });
});
describe('alavanca', () => {
  it('exemplo 6.2: 7 vezes mais fase rica em hexano; controle: braços trocados dão o inverso', () => {
    const d = dados.nitrobenzeno_hexano, f = alavanca(d.a, d.b, d.z);
    expect(f / (1 - f)).toBeCloseTo(7, 6); expect(alavanca(d.b, d.a, d.z)).toBeCloseTo(1 - f, 9); expect(alavanca(d.b, d.a, d.z)).toBeLessThan(0.2);
  });
  it('conserva a massa entre as fases', () => {
    const r = liquidoVapor(AR, 0.5, 83.5); expect(r.fases).toBe(2); expect(r.liq * r.x + (1 - r.liq) * r.y).toBeCloseTo(0.5, 9);
    expect(liquidoVapor(AR, 0.5, 80).liq).toBe(1); expect(liquidoVapor(AR, 0.5, 88).liq).toBe(0);
  });
});
describe('camadas', () => it('0,75 de DMA a 296 K: 0,168 e 0,804; vira uma só perto de 302,5 K', () => {
  const c = camadas(0.75, 296); expect([c.a, c.b]).toEqual([0.168, 0.804]); expect(c.cima).toBeCloseTo(0.085, 3);
  expect(camadas(0.75, 302).fases).toBe(2); expect(camadas(0.75, 303).fases).toBe(1);
}));
describe('solda', () => {
  it('extremos, massa e parada', () => {
    expect([liquidus(0), liquidus(61.9), liquidus(100)].map((v) => +v.toFixed(2))).toEqual([327.46, 183, 231.93]);
    const r = liga(30, 220); expect(r.liq * r.wl).toBeCloseTo(30, 9); expect(r.solido).toBe('chumbo');
    const q = liga(80, 200); expect(q.liq * (100 - q.wl)).toBeCloseTo(20, 9);
    expect(noEutetico(61.9)).toBe(1); expect(noEutetico(30)).toBeCloseTo(liga(30, 183).liq, 9);
    const c = resfriar(30); expect(naCurvaT(c, c[2].t + 0.1)).toBeCloseTo(183, 9);
  });
});
describe('ternário', () => {
  it('a mistura do artigo tem duas fases; muito ácido dá uma; quase só água, uma', () => {
    const r = ternario(MISTURA); expect(r.fases).toBe(2); expect(r.aq![0]).toBeCloseTo(0.0446, 1);
    expect(ternario(misturar([30, 40, 40])).fases).toBe(1); expect(ternario(misturar([0, 95, 3])).fases).toBe(1);
  });
  it('conserva a água', () => { const m = misturar([6, 50, 50]), r = ternario(m); expect(r.massaAq! * r.aq![1] + (1 - r.massaAq!) * r.org![1]).toBeCloseTo(m[1], 2); });
});
