import { describe, expect, it } from 'vitest';
import { BancadaAldolica } from './aldolica-cruzada.svelte';

const ate = (b: BancadaAldolica, id: string) => { for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); } return b; };
describe('motor da aldólica cruzada', () => {
  it('a demonstração cumpre todas as etapas, sem erro', () => {
    const b = new BancadaAldolica(); b.roteiroDemonstracao().forEach((f) => f());
    expect(b.concluido).toBe(true); expect(b.erros).toEqual([]);
    expect(b.pesagem!.g / b.teorico).toBeGreaterThan(0.9); expect(b.pfPuro![0]).toBeGreaterThan(b.pfBruto![1]);
  });
  it('no tutorial, não mistura fora de 2 para 1 nem filtra cedo', () => {
    const b = ate(new BancadaAldolica(), 'medir');
    b.medir('benz', 1.3); b.medir('acet', 0.9); expect(b.misturar()).toBe(false);
    b.medir('benz', 2.55); expect(b.misturar()).toBe(true); b.juntar(); expect(b.juntar()).toBe(false); expect(b.filtrar()).toBe(false);
  });
  it('livre com 1 para 1: benzalacetona, fusão baixa e CH₃ no RMN', () => {
    const b = new BancadaAldolica(); b.trocarModo('livre'); b.lerFichas(); b.porBase(); b.agitar();
    b.medir('benz', 1.3); b.medir('acet', 0.9); b.misturar(); b.juntar(); b.esperar(); b.juntar(); b.esperar(); b.filtrar(); b.lavar(); b.lavar(); b.lavar(); b.secar(); b.pesar();
    expect(b.erros).toEqual(['acetona']); b.medirPf('bruto'); expect(b.pfBruto![1]).toBeLessThan(85); b.porTubo(); expect(b.fracBA).toBeGreaterThan(0.2);
  });
  it('molhado pesa mais que o possível; J errado não passa; destino errado avisa', () => {
    const b = ate(new BancadaAldolica(), 'pesar'); b.pesar(); expect(b.pesagem!.g).toBeGreaterThan(b.teorico); expect(b.erros).toContain('umido');
    b.secar(); b.pesar(); b.recristalizar(); b.porTubo(); expect(b.medirJ(9)).toBe(false); expect(b.medirJ(16)).toBe(true); expect(b.descartar('tubo', 'organico')).toBe(false);
  });
});
