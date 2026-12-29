import { describe, expect, it } from 'vitest';
import { PF, cabe, faixaFusao, filtrarQuente, recuperacaoMaxima, solubilidade, volumeMinimo } from './recristalizacao';

describe('recristalização da acetanilida', () => {
  it('passa pelos dois pontos medidos e só cresce', () => {
    expect(solubilidade(20)).toBeCloseTo(0.52, 6); expect(solubilidade(100)).toBeCloseTo(5.5, 6);
    for (let T = 20; T < 100; T += 5) expect(solubilidade(T + 5)).toBeGreaterThan(solubilidade(T));
  });
  it('contas do briefing: 91 mL, 0,47 g na água fria, 91% e 79%', () => {
    expect(volumeMinimo(5)).toBeCloseTo(90.9, 1); expect(cabe(91, 20)).toBeCloseTo(0.47, 2);
    expect(recuperacaoMaxima(5, 91)).toBeCloseTo(0.905, 2); expect(recuperacaoMaxima(5, 200)).toBeCloseTo(0.79, 2);
  });
  it('funil frio segura produto no papel; quente, com folga de água, não', () => {
    expect(filtrarQuente(4.75, 105, 94).papel).toBe(0);
    expect(filtrarQuente(4.75, 105, 70).papel).toBeGreaterThan(1.5);
  });
  it('fusão: puro entre 113 e 115 em menos de 2 °C; impuro antes e mais largo', () => {
    const p = faixaFusao(0.2), b = faixaFusao(5), u = faixaFusao(0.2, true);
    expect(p.ini).toBeGreaterThan(113); expect(p.fim).toBeLessThan(PF); expect(p.fim - p.ini).toBeLessThan(2);
    expect(b.fim).toBeLessThan(p.ini); expect(b.fim - b.ini).toBeGreaterThan(5);
    expect(u.fim - u.ini).toBeGreaterThan(8);
  });
});
