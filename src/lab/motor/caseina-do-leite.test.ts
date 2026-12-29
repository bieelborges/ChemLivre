import { describe, expect, it } from 'vitest';
import { CASEINA_G } from '../modelos/caseina';
import { BancadaCaseina, ETAPAS } from './caseina-do-leite.svelte';

const ate = (id: string, modo?: 'livre') => {
  const b = new BancadaCaseina();
  if (modo) b.trocarModo(modo);
  for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); }
  return b;
};
const seguir = (b: BancadaCaseina, de: string) => { let vai = false; for (const p of b.roteiroNarrado()) { if (p.id === de) vai = true; if (vai) p.executar(); } };

describe('bancada da caseína', () => {
  it('a demonstração cumpre tudo sem erro e rende de 85 a 100%', () => {
    const b = ate('fim');
    expect(b.etapa).toBe(ETAPAS.length); expect(b.erros).toEqual([]);
    expect(b.rendimento!).toBeGreaterThan(0.85); expect(b.rendimento!).toBeLessThan(1);
  });
  it('sem previsão não pinga; fora de 4,6 não vai ao gelo', () => {
    const b = ate('prever'); expect(b.abrir('acetico')).toBe(false);
    b.prever(5); b.pingarAte(5.2); expect(b.gelar()).toBe(false); expect(b.atual.id).toBe('acido');
  });
  it('passar do ponto dissolve de novo, e o NaOH conserta', () => {
    const b = ate('talha'); b.pingarAte(3.6, 'hcl');
    expect(b.erros).toEqual(['passou']); const s = b.solido;
    b.pingarAte(4.55, 'naoh'); expect(b.solido).toBeGreaterThan(s); expect(b.atual.id).toBe('gelo');
  });
  it('leite quente demais e integral pesam mais que a caseína', () => {
    const a = ate('aquecer'); a.porLeite('integral'); a.ajustarT(40); a.esperar(14); seguir(a, 'prever');
    expect(a.erros).toEqual(['integral']); expect(a.pesagem!.g).toBeGreaterThan(CASEINA_G); expect(a.concluido).toBe(true);
    const q = ate('aquecer'); q.porLeite('desnatado'); q.ajustarT(85); q.esperar(20); q.ajustarT(40); q.esperar(20); seguir(q, 'prever');
    expect(q.erros).toEqual(['quente']); expect(q.partes!.soro).toBeGreaterThan(0.4);
  });
  it('molhado pesa mais que o leite tinha; seco, menos', () => {
    const b = ate('secar'); b.pesar(); expect(b.pesagem!.g).toBeGreaterThan(CASEINA_G); expect(b.atual.id).toBe('secar');
    b.secar(); b.pesar(); expect(b.pesagem!.g).toBeLessThan(CASEINA_G); expect(b.atual.id).toBe('biureto');
  });
  it('livre: filtra sem gelo e perde flocos', () => {
    const b = ate('gelo', 'livre'); expect(b.filtrar()).toBe(true);
    expect(b.erros).toEqual(['semGelo']); expect(b.partes!.caseina).toBeLessThan(0.9 * CASEINA_G);
  });
  it('soro na pia, cobre nos metais; recomeçar limpa', () => {
    const b = ate('residuos'); expect(b.descartar('tubos', 'pia')).toBe(false); expect(b.descartar('soro', 'metais')).toBe(false);
    expect(b.descartar('tubos', 'metais')).toBe(true); expect(b.descartar('soro', 'aquoso')).toBe(true); expect(b.concluido).toBe(true);
    b.recomecar(); expect([b.etapa, b.posto, b.acido, b.coleta, b.pH]).toEqual([0, false, 0, null, 6.6]);
  });
});
