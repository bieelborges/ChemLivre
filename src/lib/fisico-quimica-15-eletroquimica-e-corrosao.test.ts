import { describe, expect, it } from 'vitest';
import { EFE, EH, Ecorr, butlerVolmer, dados, destino, estavel, f, jFe, jH, jcorr, pontosTafel, tafel } from './fisico-quimica-15-eletroquimica-e-corrosao';
describe('Butler–Volmer (Atkins, p. 937–938)', () => {
  it('platina a 5 mV: 0,15 mA/cm²', () => expect(butlerVolmer(0.79, 0.5, 0.005).j).toBeCloseTo(0.15, 2));
  it('1 V muda a corrente catódica por 4 × 10⁻⁹', () => expect(Math.abs(Math.exp(-0.5 * f) / 1e-9 - 3.6)).toBeLessThan(0.5));
  it('sem sobrepotencial as duas correntes se anulam, mas não são zero', () => { const b = butlerVolmer(1, 0.3, 0); expect(b.j).toBe(0); expect(b.a).toBe(1); });
});
it('Tafel: α = 0,75 e j₀ = 0,041 mA/cm² (p. 940)', () => { const p = pontosTafel.slice(1), r = tafel(p.map((x) => x.eta), p.map((x) => x.j)); expect(Math.abs(r.alfa - dados.tafel.alfa_livro)).toBeLessThan(0.01); expect(Math.abs(r.j0 - dados.tafel.j0_livro_mA_cm2)).toBeLessThan(0.003); });
describe('potencial misto (eq. 25.66, p. 949)', () => {
  it('no cruzamento as correntes são iguais', () => expect(jFe(Ecorr(1)) / jH(Ecorr(1), 1)).toBeCloseTo(1, 6));
  it('I = √(j₀j₀′)·e^(fE/4)', () => { const c = dados.corrosao; expect(jcorr(0) / (Math.sqrt(c.j0_H2_no_ferro * c.j0_ferro_ilustrativo) * Math.exp((f * (EH(0) - EFE)) / 4))).toBeCloseTo(1, 6); });
});
describe('mapa E–pH do ferro', () => {
  it('regiões conhecidas', () => { expect(estavel(-0.9, 7)).toBe('Fe'); expect(estavel(-0.2, 3)).toBe('Fe²⁺'); expect(estavel(1, 0)).toBe('Fe³⁺'); expect(estavel(0.3, 9)).toBe('Fe₂O₃'); expect(estavel(-0.6, 11)).toBe('Fe₃O₄'); });
  it('Fe²⁺/Fe a 10⁻⁶ fica perto de −0,59 V', () => { expect(estavel(-0.57, 4)).toBe('Fe²⁺'); expect(estavel(-0.61, 4)).toBe('Fe'); });
  it('destino', () => expect(destino('Fe₂O₃')).toBe('coberto'));
});
