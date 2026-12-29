import { describe, expect, it } from 'vitest';
import { BancadaTernario, FRASCOS } from './diagrama-ternario.svelte';
import { MISTURA, desvio } from '../modelos/diagrama-ternario';

const ate = (b: BancadaTernario, id: string) => { for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); } return b; };
const pinga = (b: BancadaTernario, V: number) => { b.girar(0.5); while (b.V < V) b.passar(0.02); b.girar(0); };
describe('motor do diagrama ternário', () => {
  it('a demonstração faz seis pontos e uma linha, sem erros, com a alavanca a menos de 5%', () => {
    const b = new BancadaTernario(); b.roteiroDemonstracao().forEach((f) => f());
    expect(b.concluido).toBe(true); expect(b.erros).toEqual([]); expect(b.feitos).toBe(6);
    b.pontos.forEach((V, i) => expect(Math.abs(V! - FRASCOS[i].Veq)).toBeLessThan(0.1));
    expect(Math.abs(b.pelaAlavanca / b.pelaBalanca - 1)).toBeLessThan(0.05); expect(desvio(b.linha.aq, b.linha.org, MISTURA)).toBeLessThan(0.01);
  });
  it('turvação passageira não vale; a que fica vale; passar pede repetição', () => {
    const b = ate(new BancadaTernario(), 'agua'); expect(b.girar(0.5)).toBe(false); b.agitar(); pinga(b, 2.2); expect(b.turvo).toBe(0); expect(b.marcar()).toBe(false);
    pinga(b, 2.55); expect(b.marcar()).toBe(true); b.escolher(1); pinga(b, 6); expect(b.marcar()).toBe(false); expect(b.V).toBe(0); expect(b.erros).toEqual(['passou']);
  });
  it('livre: sem agitar o ponto sai cedo; sem aliviar a rolha salta; escoar demais leva a camada de cima', () => {
    const b = new BancadaTernario(); b.trocarModo('livre'); b.lerFichas(); b.escolher(0); pinga(b, 1.4); expect(b.marcar()).toBe(true); expect(b.erros).toEqual(['local']);
    b.carregar(); b.agitarFunil(); expect(b.Vaq).toBeLessThan(21); expect(b.girarFunil(1)).toBe(false); b.alternarRolha(); b.girarFunil(1); for (let i = 0; i < 100; i++) b.passar(0.05); b.girarFunil(0);
    expect(b.erros).toEqual(['local', 'pressao', 'interface']);
  });
  it('só traça com as duas pontas no teor medido', () => { const b = ate(new BancadaTernario(), 'amarrar'); expect(b.tracar()).toBe(false); b.mover('aq', b.uDoTeor('aq')); expect(b.tracar()).toBe(false); b.mover('org', b.uDoTeor('org')); expect(b.tracar()).toBe(true); });
});
