import { describe, expect, it } from 'vitest';
import { acoplam, cabe, dados, insaturacoes, julga, massa, somaPecas } from './organica-19-elucidacao-integrada';
it('as três peças somam a massa da molécula', () => { expect(somaPecas(['co', 'me', 'ip'])).toBe(massa(5, 10, 1)); expect(dados.balanca.massa).toBe(86); expect(insaturacoes(5, 10)).toBe(1); });
it('os hidrogênios de cada irmão somam dez', () => { for (const i of dados.irmaos.itens.filter((x) => x.h.length)) expect(i.h.reduce((a, [, n]) => a + n, 0)).toBe(10); expect(dados.agua.sinais.reduce((a, s) => a + s.n, 0)).toBe(10); });
it('COSY: o CH vê os dois lados; CH3 e CH2 não se veem', () => { expect(acoplam('me', 'ch')).toBe(true); expect(acoplam('ch', 'cl')).toBe(true); expect(acoplam('me', 'cl')).toBe(false); });
describe('caso final', () => {
  it('2-metil-3-pentanona', () => expect(julga(['b1', 'b2', 'd', 'e', 'c', 'a'])).toBe('certo'));
  it('controles errados', () => { expect(julga(['b1', 'b2', 'd', 'c', 'e', 'a'])).toBe('ponta'); expect(julga(['a', 'b2', 'd', 'e', 'c', 'b1'])).toBe('pares'); expect(cabe('d', 0)).toBe(false); expect(julga([null, null, null, null, null, null])).toBe('falta'); });
  it('a conta de massa fecha em 100', () => expect(massa(6, 12, 1)).toBe(100));
});
