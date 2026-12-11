// ============================================================
// tlv-e-tom-multiplas.test.ts — eteno e etino seguem as regras do Miessler (5ª ed., p. 159, 160, 162)?
// Controle plantado: uma "molécula" com ordem C–C errada (eteno com tripla) tem de sair INCOERENTE.
// ============================================================
import { describe, expect, it } from 'vitest';
import { MOLECULAS, contagem, hibridoDoCarbono, molecula } from './tlv-e-tom-multiplas';

describe('ligações múltiplas na TLV', () => {
  it('eteno: C sp², 5 σ e 1 π', () => {
    const c = contagem(molecula('C2H4'));
    expect(c.hibrido.id).toBe('sp2');
    expect(c.hibrido.angulo_ideal_graus).toEqual([120]);
    expect([c.sigma, c.pi, c.pSobramPorCarbono]).toEqual([5, 1, 1]);
    expect(c.coerente).toBe(true);
  });
  it('etino: C sp, 3 σ e 2 π', () => {
    const c = contagem(molecula('C2H2'));
    expect(c.hibrido.id).toBe('sp');
    expect(c.hibrido.angulo_ideal_graus).toEqual([180]);
    expect([c.sigma, c.pi, c.pSobramPorCarbono]).toEqual([3, 2, 2]);
    expect(c.coerente).toBe(true);
  });
  it('controle plantado: eteno com ligação tripla fica incoerente', () => {
    const errado = { ...molecula('C2H4'), ordemCC: 3 };
    expect(contagem(errado).coerente).toBe(false);
  });
  it('etano hipotético (3 H por C) daria sp³ — a regra é a mesma', () => {
    expect(hibridoDoCarbono({ ...molecula('C2H4'), hPorCarbono: 3, ordemCC: 1 }).id).toBe('sp3');
  });
  it('toda molécula tem fonte e revisão "ia"', () => {
    for (const m of MOLECULAS) {
      expect(m.fonte).toMatch(/p\. \d+/);
      expect(m.revisao).toBe('ia');
    }
  });
});
