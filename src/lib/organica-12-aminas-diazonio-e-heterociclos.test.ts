import { describe, expect, it } from 'vitest';
import { basicos, dados, energia, MOLS, passo, pronto, protonada, type Est, type Reag } from './organica-12-aminas-diazonio-e-heterociclos';
const faz = (rs: Reag[]) => rs.reduce<Est | null>((e, r) => (e ? passo(e, r) : null), { topo: 'NH2', br: 'nao' });
describe('aminas', () => {
  it('metilamina em pH 7,3: razão livre/protonada de 4,6 × 10⁻⁴ (McMurry, p. 926)', () => { const f = protonada(7.3, 10.64); expect((1 - f) / f).toBeCloseTo(4.6e-4, 5); });
  it('em pH 7,3 a anilina está livre', () => expect(protonada(7.3, 4.63)).toBeLessThan(0.01));
  it('inversão: 25 kJ/mol no plano, zero nas pirâmides', () => { expect(energia(0)).toBe(25); expect(energia(1)).toBe(0); expect(energia(-1)).toBe(0); expect(energia(0.5)).toBeLessThan(25); });
  it('a ordem de basicidade', () => { const p = dados.basicidade.lista.map((x) => x.pKa); expect([...p].sort((a, b) => b - a)).toEqual(p); });
});
describe('diazônio', () => {
  it('bromar, diazotar e retirar dá 3,5-dibromotolueno', () => expect(pronto(faz(['Br₂', 'HNO₂', 'H₃PO₂'])!)).toBe(true));
  it('retirar antes de bromar dá o produto errado', () => { const e = faz(['HNO₂', 'H₃PO₂', 'Br₂'])!; expect(e.br).toBe('errado'); expect(pronto(e)).toBe(false); });
  it('H₃PO₂ não tira NH₂', () => expect(faz(['H₃PO₂'])).toBeNull());
});
describe('heterociclos', () => {
  it('nitrogênios básicos: 1, 1, 0 e 3', () => expect(MOLS.map(basicos)).toEqual([1, 1, 0, 3]));
  it('cada átomo de anel tem no máximo uma dupla, e N com par no anel nenhuma', () => { for (const m of MOLS) { const c = m.v.map((_, i) => m.l.filter(([a, b, d]) => d && (a === i || b === i)).length); expect(Math.max(...c)).toBe(1); for (const n of m.n) expect(c[n.i]).toBe(n.par === 'anel' ? 0 : 1); } });
});
