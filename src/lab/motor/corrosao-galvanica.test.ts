import { describe, expect, it } from 'vitest';
import { BancadaCorrosao, CHAVES } from './corrosao-galvanica.svelte';

const ate = (b: BancadaCorrosao, id: string) => { for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); } return b; };
const roda = (b: BancadaCorrosao, s: number) => { for (let i = 0; i < s * 20; i++) b.passar(0.05); };
describe('motor da corrosão galvânica', () => {
  it('a demonstração fecha sem erros, com as três placas previstas', () => {
    const b = new BancadaCorrosao(); b.roteiroDemonstracao().forEach((f) => f());
    expect(b.concluido).toBe(true); expect(b.erros).toEqual([]); expect(b.acertos).toBe(CHAVES.length); expect(b.halo).toBeGreaterThan(0.9);
  });
  it('guiado: não enrola sem lixar, não pinga fervendo, não verte sem previsão nem quente', () => {
    const b = new BancadaCorrosao(); b.lerFichas(); expect(b.montar('cobre')).toBe(false); ate(b, 'gel');
    const c = ate(new BancadaCorrosao(), 'gel'); expect(c.porAgar()).toBe(false); c.porSal(); c.ligar(); roda(c, 8); expect(c.porAgar()).toBe(true); expect(c.pingar()).toBe(false); c.ligar(); expect(c.pingar()).toBe(false); roda(c, 8); expect(c.pingar()).toBe(true);
    expect(c.verter()).toBe(false); expect(c.confirmar()).toBe(false); roda(c, 60); expect(c.duro).toBe(false); CHAVES.forEach((k) => c.pintar(k)); expect(c.acertos).toBeLessThan(CHAVES.length); expect(c.confirmar()).toBe(true); expect(c.verter()).toBe(true); expect(c.abrir('cobre')).toBe(false);
  });
  it('livre: sem lixar o zinco não protege; sem sal e sem ágar, nada se lê', () => {
    const b = new BancadaCorrosao(); b.trocarModo('livre'); b.lerFichas(); b.montar('dobra'); b.montar('cobre'); b.montar('zinco'); expect(b.corDe('zinco', 'ponta')).toBe('azul'); b.pingar(); expect(b.verter()).toBe(true); expect(b.erros).toEqual(expect.arrayContaining(['lixa', 'sal', 'agar'])); expect(b.misturado).toBe(true); b.soltarTempo(); roda(b, 12); expect(b.halo).toBeLessThan(0.2);
  });
  it('livre: o gel esquecido endurece, e a chapa o derrete', () => {
    const b = ate(new BancadaCorrosao(), 'prever'); b.trocarModo('livre'); 
    const c = new BancadaCorrosao(); c.trocarModo('livre'); c.lerFichas(); c.lixar(); c.montar('dobra'); c.montar('cobre'); c.montar('zinco'); c.porSal(); c.ligar(); roda(c, 8); c.porAgar(); c.ligar(); roda(c, 12); c.pingar(); roda(c, 30); expect(c.duro).toBe(true); expect(c.verter()).toBe(false); c.ligar(); roda(c, 6); c.ligar(); expect(c.verter()).toBe(true); expect(c.erros).toEqual(['duro']);
  });
  it('ácido é bloqueado no descarte', () => { const b = ate(new BancadaCorrosao(), 'residuos'); expect(b.descartar('acidos')).toBe(false); expect(b.erros).toEqual(['hcn']); expect(b.descartar('solidos')).toBe(true); });
});
