import { describe, expect, it } from 'vitest';
import { conversao, espectro, faixaFusao, impureza_pct, J_HZ, MHZ, massa, razao, recristalizar, solido, teorico_g } from './aldolica-cruzada';

const conv = conversao(45);
describe('aldólica cruzada', () => {
  it('2,55 mL e 0,90 mL dão 2 para 1 e perto de 2,9 g', () => { expect(razao(2.55, 0.9)).toBeCloseTo(2.06, 1); expect(teorico_g(2.55, 0.9)).toBeCloseTo(2.85, 1); });
  it('na receita, 90 a 94% de bruto, fusão 104–107 °C', () => {
    const s = solido(2.55, 0.9, conv, 3), r = massa(s) / teorico_g(2.55, 0.9), [a, b] = faixaFusao(impureza_pct(s));
    expect(r).toBeGreaterThan(0.9); expect(r).toBeLessThan(0.945);
    expect(Math.abs(a - 104)).toBeLessThan(1); expect(Math.abs(b - 107)).toBeLessThan(1);
  });
  it('recristalizada: 80% e 110–111 °C', () => {
    const s = solido(2.55, 0.9, conv, 3), x = recristalizar(s), [a, b] = faixaFusao(x.imp_pct);
    expect(x.g / s.dba).toBeCloseTo(0.8, 2); expect(a).toBeGreaterThan(109.5); expect(b).toBeGreaterThan(110.5);
  });
  it('1 para 1: menos DBA, muita BA e fusão bem mais baixa', () => {
    const s = solido(1.3, 0.9, conv, 3), m = solido(2.55, 0.9, conv, 3);
    expect(s.dba).toBeLessThan(m.dba / 3); expect(s.ba).toBeGreaterThan(m.ba * 3); expect(faixaFusao(impureza_pct(s))[1]).toBeLessThan(85);
  });
  it('sem lavar, a soda pesa e abaixa a fusão', () => { const a = solido(2.55, 0.9, conv, 0), b = solido(2.55, 0.9, conv, 3); expect(massa(a)).toBeGreaterThan(massa(b)); expect(impureza_pct(a)).toBeGreaterThan(impureza_pct(b)); });
  it('dubletos com J da fonte; a metila só aparece com BA', () => {
    const d = espectro(0).filter((l) => l.id === 'dba-alfa').map((l) => l.ppm);
    expect((d[1] - d[0]) * MHZ).toBeCloseTo(J_HZ, 6); expect(espectro(0).some((l) => l.id.startsWith('ba'))).toBe(false); expect(espectro(0.4).some((l) => l.id === 'ba-metila')).toBe(true);
  });
});
