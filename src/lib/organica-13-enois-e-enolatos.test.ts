import { describe, expect, it } from 'vitest';
import { arranca, dados, PEDIDOS, produto, tempoHalogenacao, TUBOS } from './organica-13-enois-e-enolatos';
const pk = (id: string) => dados.acidos.lista.find((a) => a.id === id)!.pKa, { EtO, LDA } = dados.bases;
describe('acidez alfa', () => {
  it('etóxido: traço na acetona, tudo nas dicarbonílicas (McMurry, p. 851–856)', () => { expect(arranca(pk('acetona'), EtO)).toBe('traco'); expect(arranca(pk('malonato'), EtO)).toBe('tudo'); expect(arranca(pk('pentanodiona'), EtO)).toBe('tudo'); });
  it('LDA arranca da acetona, nada do etano', () => { expect(arranca(pk('acetona'), LDA)).toBe('tudo'); expect(arranca(pk('etano'), LDA)).toBe('nada'); expect(arranca(pk('etano'), EtO)).toBe('nada'); });
});
describe('halogenação', () => it('dobrar o bromo não muda; dobrar o ácido corta à metade', () => { expect(tempoHalogenacao(1, 2)).toBe(tempoHalogenacao(1, 1)); expect(tempoHalogenacao(2, 1)).toBe(0.5); }));
describe('sínteses', () => {
  it('exemplos do livro: butil → hexanoico, etil → 2-pentanona, pentil → heptanoico', () => { expect(produto('malonato', 4).nome).toBe('ácido hexanoico'); expect(produto('acetoacetato', 2).nome).toBe('2-pentanona'); expect(produto('malonato', 5).nome).toBe('ácido heptanoico'); });
  it('dois ou três carbonos a mais', () => { expect(produto('malonato', 4).carbonos).toBe(6); expect(produto('acetoacetato', 2).carbonos).toBe(5); });
  it('todo pedido tem solução', () => { for (const p of PEDIDOS) expect((['malonato', 'acetoacetato'] as const).some((e) => [1, 2, 3, 4, 5].some((n) => produto(e, n).nome === p))).toBe(true); });
});
describe('iodofórmio', () => it('só metilcetonas', () => { for (const t of TUBOS) expect(t.ok).toBe(t.f.includes('CH₃')); }));
