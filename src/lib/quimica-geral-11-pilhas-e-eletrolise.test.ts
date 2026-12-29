import { describe, expect, it } from 'vitest';
import { corrente, dados, emSerie, massa, pilha, reduzidos, tempo } from './quimica-geral-11-pilhas-e-eletrolise';
const E = (e: string) => dados.metais.lista.find((m) => m.e === e)!.E;
describe('pilhas', () => {
  it('Daniell: 1,10 V, zinco é o ânodo, em qualquer lado', () => { expect(pilha(E('Zn'), E('Cu')).V).toBeCloseTo(dados.daniell_V.valor, 9); expect(pilha(E('Zn'), E('Cu')).anodo).toBe(0); expect(pilha(E('Cu'), E('Zn')).anodo).toBe(1); });
  it('o par mais forte da mesa é Mg–Ag', () => { const l = dados.metais.lista; const m = Math.max(...l.flatMap((a) => l.map((b) => pilha(a.E, b.E).V))); expect(m).toBeCloseTo(3.16, 9); });
  it('a fonte inverte a corrente acima de 1,10 V', () => { expect(corrente(1.1, 0)).toBeGreaterThan(0); expect(corrente(1.1, 1.1)).toBe(0); expect(corrente(1.1, 1.5)).toBeLessThan(0); });
  it('seis células dão 12 V; uma virada, 8 V e não 10', () => { expect(emSerie([1, 1, 1, 1, 1, 1])).toBe(12); expect(emSerie([1, 1, -1, 1, 1, 1])).toBe(8); });
});
describe('eletrólise', () => {
  it('alumínio em 1 dia a 1,00 × 10⁵ A: 805 kg', () => expect(massa(1e5 * 86400, 26.98, 3) / 1000).toBeCloseTo(805, 0));
  it('7,00 g de Mg a 7,30 A: 2,11 h', () => expect(tempo(7, 24.31, 2, 7.3) / 3600).toBeCloseTo(2.11, 2));
  it('mesma carga: a prata ganha mais massa, o cromo menos', () => { const m = dados.tanques.lista.map((t) => massa(5789, t.M, t.n)); expect(m[0]).toBeGreaterThan(m[1]); expect(m[1]).toBeGreaterThan(m[2]); expect(m[0]).toBeCloseTo(6.47, 2); });
  it('na fila do cátodo a água vem antes do zinco', () => { expect(reduzidos(0.9)).toEqual([]); expect(reduzidos(0.5)).toEqual(['Ag']); expect(reduzidos(-0.5)).toEqual(['Ag', 'Cu', 'Pb', 'H₂']); expect(reduzidos(-0.8)).toContain('Zn'); });
});
