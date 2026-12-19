import { describe, expect, it } from 'vitest';
import { ajustarReta, detalheDaCelula, erroPct, lerNaReta, PADROES, potencialFinal, potencialNoTempo, SIM, tempoEstavel, type Bequer } from './fluoreto-ise';

const comTisab = (solucao: Bequer['solucao']): Bequer => ({ solucao, diluente: 'tisab', ajuste: 'nenhum' });

describe('Modelo do ISE de fluoreto', () => {
  it('cada década a mais de F⁻ derruba E ≈ 58 mV (ânion, eficiência 98,5%)', () => {
    const e = PADROES.map((p) => potencialFinal(comTisab(p.id)));
    expect(e[1] - e[0]).toBeCloseTo(-58.3, 0);
    expect(e[2] - e[1]).toBeCloseTo(-58.3, 0);
  });
  it('reta dos padrões com TISAB recupera a amostra com TISAB', () => {
    const r = ajustarReta(PADROES.map((p) => ({ mgL: p.mgL, E: potencialFinal(comTisab(p.id)) })));
    expect(r.m).toBeLessThan(0);
    expect(r.r2).toBeGreaterThan(0.9999);
    expect(erroPct(lerNaReta(r, potencialFinal(comTisab('amostra'))))).toBeLessThan(1);
  });
  it('amostra com Al³⁺ sem TISAB lê muito menos', () => {
    const r = ajustarReta(PADROES.map((p) => ({ mgL: p.mgL, E: potencialFinal(comTisab(p.id)) })));
    const sem = lerNaReta(r, potencialFinal({ solucao: 'amostra', diluente: 'agua', ajuste: 'nenhum' }));
    expect(sem).toBeLessThan(SIM.cx_verdadeiro_mg_L * 0.6);
  });
  it('pH ácido tira F⁻ livre (HF); pH básico soma OH⁻ no sinal', () => {
    const ac = detalheDaCelula({ solucao: 'p1', diluente: 'agua', ajuste: 'acido' });
    expect(ac.hf).toBeGreaterThan(0.3);
    const ba = detalheDaCelula({ solucao: 'p01', diluente: 'agua', ajuste: 'basico' });
    expect(ba.pesoOH).toBeGreaterThan(0.1);
    const normal = detalheDaCelula({ solucao: 'p1', diluente: 'agua', ajuste: 'nenhum' });
    expect(normal.hf).toBeLessThan(0.01);
  });
  it('o TISAB fixa o pH em 5,5 mesmo se o pH tinha sido ajustado', () => {
    expect(detalheDaCelula({ solucao: 'p1', diluente: 'tisab', ajuste: 'basico' }).pH).toBe(SIM.ph_tisab);
  });
  it('a leitura se aproxima do valor final com constante de tempo τ', () => {
    expect(potencialNoTempo(0, -100, 0, true)).toBe(0);
    expect(Math.abs(potencialNoTempo(0, -100, tempoEstavel(true), true) + 100)).toBeLessThan(1.5);
    expect(Math.abs(potencialNoTempo(0, -100, tempoEstavel(false), false) + 100)).toBeLessThan(1.5);
    expect(Math.abs(potencialNoTempo(0, -100, 8, false))).toBeLessThan(Math.abs(potencialNoTempo(0, -100, 8, true)));
  });
});
