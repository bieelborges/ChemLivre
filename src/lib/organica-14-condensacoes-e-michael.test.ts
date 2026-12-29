import { describe, expect, it } from 'vitest';
import { ALVOS, anel, dados, firme, produtos } from './organica-14-condensacoes-e-michael';
const m = (id: string) => dados.mista.lista.find((x) => x.id === id)!;
describe('aldólica mista (McMurry, p. 885–886)', () => {
  it('acetaldeído com propanal: quatro produtos', () => expect(produtos(m('acetaldeído'), m('propanal'))).toBe(4));
  it('benzaldeído com 2-metilciclo-hexanona: um só', () => expect(produtos(m('benzaldeído'), m('2-metilciclo-hexanona'))).toBe(1));
  it('benzaldeído com propanal: dois', () => expect(produtos(m('benzaldeído'), m('propanal'))).toBe(2));
});
describe('anéis (p. 886–888)', () => {
  it('2,5-hexanodiona: 5 ou 3 lados; só o de 5 fica', () => { expect(anel(1, 5)).toBe(5); expect(anel(3, 5)).toBe(3); expect(firme(5)).toBe(true); expect(firme(3)).toBe(false); });
  it('2,6-heptanodiona: 6 ou 4 lados', () => { expect(anel(1, 6)).toBe(6); expect(anel(3, 6)).toBe(4); expect(firme(4)).toBe(false); });
});
describe('onde foi a solda', () => it('toda ligação formada toca um carbono vizinho de C=O', () => { for (const a of ALVOS) for (const s of a.solda) { const alfa = (i: number) => a.c[i] !== '=O' && (a.c[i - 1] === '=O' || a.c[i + 1] === '=O'); expect(alfa(s) || alfa(s + 1)).toBe(true); } }));
