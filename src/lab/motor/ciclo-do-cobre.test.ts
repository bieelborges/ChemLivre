import { describe, expect, it } from 'vitest';
import { BancadaCiclo } from './ciclo-do-cobre.svelte';

const ate = (b: BancadaCiclo, id: string) => { for (const p of b.roteiroNarrado()) { if (p.id === id) break; p.executar(); } return b; };
const livre = () => { const b = new BancadaCiclo(); b.trocarModo('livre'); b.lerFichas(); b.pesarFio(); return b; };
describe('motor do ciclo do cobre', () => {
  it('a demonstração cumpre tudo e recupera de 90 a 100%', () => {
    const b = new BancadaCiclo(); b.roteiroDemonstracao().forEach((f) => f());
    expect(b.concluido).toBe(true); expect(b.erros).toEqual([]); expect(b.palpites.every((p) => p.certo)).toBe(true); expect(b.palpites).toHaveLength(5);
    expect(b.recuperacao!).toBeGreaterThan(0.9); expect(b.recuperacao!).toBeLessThan(1);
  });
  it('pede o palpite antes de juntar e não dilui com fio', () => {
    const b = ate(new BancadaCiclo(), 'nitrato'); expect(b.juntar('hno3')).toBe(false); b.prever('preto'); expect(b.juntar('hno3')).toBe(true); expect(b.diluir()).toBe(false);
    b.esperar(() => !b.reagindo); expect(b.palpites[0].certo).toBe(false); expect(b.diluir()).toBe(true);
  });
  it('inclinar demais perde bem mais cobre que inclinar pouco', () => {
    const a = ate(new BancadaCiclo(), 'verter'), z = ate(new BancadaCiclo(), 'verter');
    for (const [b, t] of [[a, 0.55], [z, 1]] as const) { b.aquecer(); b.agitar(); b.verterTudo(t); }
    expect(z.perdido).toBeGreaterThan(5 * a.perdido); expect(z.erros).toContain('demais'); expect(a.erros).toEqual([]);
  });
  it('livre: aquecer parado projeta; diluir cedo deixa fio', () => {
    const b = livre(); b.juntar('hno3'); b.passar(1); b.diluir(); expect(b.fio).toBeGreaterThan(0.3);
    b.juntar('naoh'); b.esperar(() => !b.reagindo); b.aquecer(); b.esperar(() => b.x >= 1 && b.especie === 'oxido'); b.passar(2); expect(b.erros).toEqual(['cedo', 'parado']);
  });
  it('úmido passa de 100%; com zinco também', () => {
    const b = ate(new BancadaCiclo(), 'balanca'); b.pesar(); expect(b.pesagem!.g).toBeGreaterThan(b.massa0!); expect(b.erros).toContain('umido');
    const c = new BancadaCiclo(); ate(c, 'limpar'); c.trocarModo('livre'); c.verterTudo(); c.secar(); c.pesar(); expect(c.pesagem!.g).toBeGreaterThan(c.massa0!); expect(c.erros).toContain('zinco');
  });
});
