import { describe, expect, it } from 'vitest';
import { BancadaFischer } from './acetato-de-isoamila.svelte';

const ate = (b: BancadaFischer, id: string) => { for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); } return b; };
const roda = (b: BancadaFischer, s: number) => { for (let i = 0; i < s * 20; i++) b.passar(0.05); };
describe('motor do acetato de isoamila', () => {
  it('a demonstração fecha sem erros, abaixo do teto do equilíbrio', () => {
    const b = new BancadaFischer(); b.roteiroDemonstracao().forEach((f) => f());
    expect(b.concluido).toBe(true); expect(b.erros).toEqual([]); expect(b.conv).toBeGreaterThan(0.85); expect(b.rendimento).toBeLessThan(b.teto); expect(b.rendimento).toBeGreaterThan(0.55); expect(b.produto.alcool).toBeLessThan(0.02);
  });
  it('guiado: sem pedras, sem água ou antes da hora, não deixa', () => {
    const b = ate(new BancadaFischer(), 'montar'); b.porH2so4(); expect(b.ligarManta()).toBe(false); b.porPedras(); expect(b.ligarManta()).toBe(false); b.abrirAgua(); expect(b.ligarManta()).toBe(true); roda(b, 3); expect(b.ligarManta()).toBe(false); roda(b, 8); expect(b.ligarManta()).toBe(true);
  });
  it('menos ácido, menos éster', () => { const b = new BancadaFischer(); b.lerFichas(); b.medir(8); expect(b.teto).toBeCloseTo(0.67, 1); b.juntar(); b.medir(30); expect(b.acido_mL).toBe(8); });
  it('livre: cada descuido tem o seu preço', () => {
    const b = new BancadaFischer(); b.trocarModo('livre'); b.lerFichas(); b.juntar(); b.porH2so4(); b.ligarManta(); roda(b, 2); b.ligarManta(); expect(b.erros).toEqual(['salto', 'seco', 'pressa']); expect(b.retido).toBeLessThan(0.8);
    b.verter(); b.agitar(); b.tirarRolha(); b.girarFunil(1); roda(b, 6.05); b.girarFunil(0); b.verter(); b.agitar(); expect(b.erros).toContain('rolha');
  });
  it('trocar cedo leva álcool para o produto', () => { const b = ate(new BancadaFischer(), 'destilar'); b.trocarModo('livre'); const c = ate(new BancadaFischer(), 'destilar'); c.ligarManta(); roda(c, 0.5); expect(c.trocarFrasco()).toBe(false); });
});
