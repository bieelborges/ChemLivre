import { describe, expect, it } from 'vitest';
import { BancadaCroma } from './cromatografia-aminoacidos.svelte';
import { AA } from '../modelos/cromatografia-papel';

const ate = (b: BancadaCroma, id: string) => { for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); } return b; };
describe('motor da cromatografia em papel', () => {
  it('a demonstração identifica o desconhecido sem erros, em cinco folhas diferentes', () => {
    const b = new BancadaCroma(), vistos = new Set<number>();
    for (let n = 0; n < 5; n++) { b.roteiroDemonstracao().forEach((f) => f()); expect(b.concluido).toBe(true); expect(b.erros).toEqual([]); expect(b.rfDe(5)).toBe(b.rfDe(b.quem)); vistos.add(b.quem); b.recomecar(); }
    expect(vistos.size).toBe(5);
  });
  it('no tutorial, não deixa tocar sem luva, encostar bordas nem mergulhar a base', () => {
    const b = new BancadaCroma(); b.lerFichas(); expect(b.riscar()).toBe(false);
    const c = ate(new BancadaCroma(), 'enrolar'); c.fechar(1); expect(c.grampear()).toBe(false); c.fechar(0.9); expect(c.grampear()).toBe(true);
    c.nivelar(2); expect(c.porFolha()).toBe(false); c.nivelar(1); expect(c.porFolha()).toBe(true); expect(c.tirar()).toBe(false);
  });
  it('livre: os quatro erros aparecem na folha', () => {
    const b = new BancadaCroma(); b.trocarModo('livre'); b.lerFichas(); b.riscar(); for (let i = 0; i < 6; i++) b.aplicar(i); b.repetir(); b.fechar(1); b.grampear(); b.nivelar(2.4); b.porFolha();
    for (let i = 0; i < 300; i++) b.passar(0.05);
    b.tirar(); b.secar(); b.borrifar(); expect(b.mover(5)).toBe(false); b.aquecer(); for (let i = 0; i < 80; i++) b.passar(0.05);
    expect(b.erros).toEqual(['dedo', 'encostou', 'mergulhada', 'frio']); expect(b.marcas[0].op).toBeLessThan(0.2); expect(b.mover(5)).toBe(false);
  });
  it('a régua lê só o que varreu; palpite errado pede outro', () => {
    const b = ate(new BancadaCroma(), 'medir'); b.mover(4); expect(b.medidos).toBeGreaterThan(1); expect(b.medidos).toBeLessThan(6); b.mover(10); expect(b.medidos).toBe(6);
    expect(b.identificar(AA[(b.quem + 1) % 5].id)).toBe(false); expect(b.erros).toEqual(['troca']); expect(b.identificar(AA[b.quem].id)).toBe(true);
  });
});
