import { describe, expect, it } from 'vitest';
import { METAIS } from '../modelos/medidas-densidade';
import { BancadaMedidas, CILINDROS } from './medidas-e-densidade.svelte';

const ate = (b: BancadaMedidas, id: string) => { for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); } return b; };
describe('motor de medidas e densidade', () => {
  it('a demonstração fecha sem erros, e cada cilindro cai no seu metal em qualquer série', () => {
    const b = new BancadaMedidas();
    for (let s = 0; s < 4; s++) {
      b.roteiroDemonstracao().forEach((f) => f());
      expect(b.concluido).toBe(true); expect(b.erros).toEqual([]);
      for (const c of CILINDROS) { const r = b.densidade(c.id)!; const perto = [...METAIS].sort((x, y) => Math.abs(x.rho - r) - Math.abs(y.rho - r))[0]; expect(perto.id).toBe(c.metal); }
      b.recomecar();
    }
  });
  it('guiado: não pesa sem tara, não anota torto, não solta na vertical nem lê com bolha', () => {
    const b = new BancadaMedidas(); b.prever('proveta'); expect(b.medir('bequer')).toBe(false); b.tarar(); ate(b, 'metais'); b.tarar();
    const c = ate(new BancadaMedidas(), 'metais'); c.pegar('A'); c.escolherCasas(1); expect(c.anotar()).toBe(false); c.olhar(0); expect(c.anotar()).toBe(true); expect(c.mergulhar()).toBe(false); c.inclinar(40); expect(c.mergulhar()).toBe(true); c.olhar(0); expect(c.anotar()).toBe(false); c.bater(); expect(c.anotar()).toBe(true);
    expect(c.volume('A')).toBeCloseTo(6.9, 1); expect(c.densidadeTexto('A')).toBe('7,8');
  });
  it('livre: cada descuido puxa a densidade para um lado', () => {
    const livre = (f: (b: BancadaMedidas) => void) => { const b = new BancadaMedidas(); b.trocarModo('livre'); b.pegar('B'); b.escolherCasas(1); b.olhar(0); b.anotar(); f(b); b.anotar(); return b; };
    const bolha = livre((b) => { b.inclinar(40); b.mergulhar(); b.olhar(0); }); expect(bolha.densidade('B')!).toBeLessThan(2.66); expect(bolha.erros).toEqual(['bolha']);
    const cai = livre((b) => { b.mergulhar(); b.bater(); b.olhar(0); }); expect(cai.densidade('B')!).toBeGreaterThan(2.8);
    const torto = livre((b) => { b.inclinar(40); b.mergulhar(); b.bater(); b.olhar(6); }); expect(torto.volume('B')!).toBeGreaterThan(20.5); expect(torto.erros).toEqual(['paralaxe']);
    const b = new BancadaMedidas(); b.trocarModo('livre'); b.medir('pipeta'); expect(b.massas.pipeta[0]).toBeGreaterThan(50); expect(b.erros).toEqual(['tara']);
  });
});
