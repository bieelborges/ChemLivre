import { describe, expect, it } from 'vitest';
import { alturaInvertida, alturaNoFunil, ALTURA_FUNIL, CAPACIDADE_FUNIL } from '../cena/funilLogica';
import { acido, amarelo, bicarbonato, distribuicaoAmina, equilibrar, escoar, juntar, misturaDe, pontoDeFusao, pressaoCO2, restaNaOrganica, total, vazia, zero } from './extracao-acido-base';

const org = () => ({ ...vazia(), Vorg: 30, org: misturaDe(3) });

describe('Extração ácido-base: modelo', () => {
  it('pH conhecido: NaHCO3 perto de 8,3 e HCl 1 mol/L em 0', () => {
    expect(equilibrar({ ...bicarbonato(25), carbonato: 0.1, sodio: 0.1 }).pH!).toBeCloseTo(8.3, 0);
    expect(equilibrar(acido(25, 1)).pH!).toBeCloseTo(0, 2);
  });
  it('NaHCO3 leva o ácido benzoico e deixa a amina e o naftaleno; solta CO2', () => {
    const m = misturaDe(3);
    const r = equilibrar(juntar(org(), bicarbonato(25)));
    expect(r.fase.aq.ab / m.ab).toBeGreaterThan(0.88);
    expect(r.fase.aq.na / m.na).toBeLessThan(0.05);
    expect(r.fase.aq.nf / m.nf).toBeLessThan(0.01);
    expect(r.gas_mmol).toBeGreaterThan(6);
    expect(pressaoCO2(r.gas_mmol, 80)).toBeGreaterThan(1);
  });
  it('conserva massa ao equilibrar e ao escoar', () => {
    const f = equilibrar(juntar(org(), acido(25, 6))).fase;
    const { de, para } = escoar(f, vazia(), 25, 'acetato');
    for (const c of ['ab', 'na', 'nf'] as const) expect(total(de)[c] + total(para)[c]).toBeCloseTo(misturaDe(3)[c], 9);
    expect(para.Vorg).toBe(0);
    expect(de.Vaq).toBeCloseTo(0, 9);
  });
  it('com diclorometano, a torneira escoa primeiro a fase orgânica', () => {
    const { para } = escoar(juntar(org(), bicarbonato(25)), vazia(), 10, 'dcm');
    expect([para.Vorg, para.Vaq]).toEqual([10, 0]);
  });
  it('a 4-nitroanilina pede ácido forte; a anilina, não', () => {
    expect(distribuicaoAmina(1.02, 6)).toBeLessThan(0.5);
    expect(distribuicaoAmina(1.02, 1)).toBeGreaterThan(1.5);
    expect(distribuicaoAmina(4.87, 1)).toBeLessThan(0.01);
    // Skoog, Ex. 30.1: K = 85, 50 mL de água; três formas de usar 50 mL de solvente orgânico (papéis das fases trocados)
    expect(restaNaOrganica(1 / 85, 50, 50, 1)).toBeCloseTo(1.16e-2, 4);
    expect(restaNaOrganica(1 / 85, 50, 25, 2)).toBeCloseTo(5.28e-4, 5);
  });
  it('ponto de fusão: puro perto do CRC; impuro mais baixo e mais largo', () => {
    const puro = pontoDeFusao({ ...zero(), nf: 5 }, false);
    const sujo = pontoDeFusao({ ab: 0, na: 0.5, nf: 5 }, false);
    expect(puro.fim).toBeCloseTo(80.3, 1);
    expect(sujo.fim).toBeLessThan(77);
    expect(sujo.fim - sujo.inicio).toBeGreaterThan(puro.fim - puro.inicio);
  });
  it('o amarelo some no ácido forte', () => {
    const f = equilibrar(juntar({ ...vazia(), aq: { ab: 0, na: 5, nf: 0 }, Vaq: 25 }, acido(25, 6)));
    expect(amarelo(f.fase, 'aq', f.pH)).toBeLessThan(0.2);
    expect(amarelo(org(), 'org', null)).toBeGreaterThan(0.9);
  });
  it('funil: 125 mL nominais com folga, altura cresce com o volume', () => {
    expect(CAPACIDADE_FUNIL).toBeGreaterThan(140);
    expect(CAPACIDADE_FUNIL).toBeLessThan(200);
    expect(alturaNoFunil(30)).toBeLessThan(alturaNoFunil(55));
    expect(alturaInvertida(55)).toBeLessThan(ALTURA_FUNIL);
  });
});
