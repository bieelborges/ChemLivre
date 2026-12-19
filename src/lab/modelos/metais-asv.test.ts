import { describe, expect, it } from 'vitest';
import { geradorAleatorio } from './instrumento';
import { alturaVerdadeira, calcularTeores, medirAlturas, METAIS, o2Depois, SIM, voltamograma, type Corrida, type CondicoesVarredura } from './metais-asv';

const bom = (k: number, tdepS = 120): CondicoesVarredura => ({ k, tdepS, deposicaoAgitada: true, o2: 0.02, repousou: true, agitadaNaVarredura: false });
function corridas(cond: (k: number) => CondicoesVarredura, semente = 3): Corrida[] {
  const r = geradorAleatorio(semente);
  return [0, 1, 2].map((k) => { const v = voltamograma(cond(k), r); return { k, tdepS: cond(k).tdepS, alturas: medirAlturas(v), v }; });
}

describe('Modelo da DPASV', () => {
  it('altura do pico ∝ tempo de deposição (dobra com o dobro)', () => {
    expect(alturaVerdadeira('pb', 0, 240, true) / alturaVerdadeira('pb', 0, 120, true)).toBeCloseTo(2, 10);
  });
  it('picos aparecem na ordem Cd → Pb → Cu e crescem a cada adição', () => {
    expect(METAIS.map((m) => m.ePico)).toEqual([...METAIS.map((m) => m.ePico)].sort((a, b) => a - b));
    const c = corridas(bom);
    for (const m of METAIS) expect(c[2].alturas[m.id]).toBeGreaterThan(c[0].alturas[m.id]);
  });
  it('condições idênticas e bem purgadas: erro < 5% nos três metais', () => {
    const t = calcularTeores(corridas(bom));
    for (const m of t) { expect(m.erroPct).toBeLessThan(SIM.erro_aceitavel_pct); expect(m.r2).toBeGreaterThan(0.99); }
  });
  it('mudar o tempo de deposição na 3ª corrida estraga a adição de padrão', () => {
    const t = calcularTeores(corridas((k) => bom(k, k === 2 ? 240 : 120)));
    expect(Math.max(...t.map((m) => m.erroPct))).toBeGreaterThan(20);
  });
  it('sem purga o ruído e o fundo escondem os picos (erro maior)', () => {
    const bem = calcularTeores(corridas(bom)).reduce((s, m) => s + m.erroPct, 0);
    const mal = calcularTeores(corridas((k) => ({ ...bom(k), o2: 1 }))).reduce((s, m) => s + m.erroPct, 0);
    expect(mal).toBeGreaterThan(bem * 2);
  });
  it('purgar reduz o O₂ exponencialmente', () => {
    expect(o2Depois(1, 300)).toBeLessThan(SIM.o2_limite);
    expect(o2Depois(1, 60)).toBeGreaterThan(SIM.o2_limite);
  });
});
