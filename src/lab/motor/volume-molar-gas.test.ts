import { describe, expect, it } from 'vitest';
import { BancadaGas } from './volume-molar-gas.svelte';

const roda = (b: BancadaGas, s: number) => { for (let i = 0; i < s * 20; i++) b.passar(0.05); };
const livre = (o: { lixa?: boolean; espera?: number; bate?: boolean; nivel?: boolean; vapor?: boolean; cm?: number } = {}) => {
  const b = new BancadaGas(); b.trocarModo('livre'); b.lerFichas(); if (o.cm) b.cortar(o.cm); if (o.lixa !== false) b.lixar(); b.pesar(); b.confirmar(); b.porAcido(); b.porAgua(); b.fechar(); b.inverter();
  for (let i = 0; i < 2000 && !b.pronto; i++) b.passar(0.05); roda(b, o.espera ?? 20); if (o.bate !== false) b.bater(); b.levar(); if (o.nivel !== false) b.igualar(); b.ler(); b.descontar(o.vapor !== false); return b;
};
describe('motor do volume molar', () => {
  it('a demonstração fecha sem erros, com R e volume molar a menos de 2%, em qualquer sala', () => {
    const b = new BancadaGas();
    for (let i = 0; i < 3; i++) { b.roteiroDemonstracao().forEach((f) => f()); expect(b.concluido).toBe(true); expect(b.erros).toEqual([]); expect(Math.abs(b.Rmedio! / 8.314 - 1)).toBeLessThan(0.02); expect(Math.abs(b.Vmedio! / b.Videal - 1)).toBeLessThan(0.02); b.recomecar(); }
  });
  it('guiado: não pesa fita suja nem grande, não lê quente, com bolhas ou desnível', () => {
    const b = new BancadaGas(); b.lerFichas(); expect(b.pesar()).toBe(false); b.lixar(); b.cortar(5); expect(b.pesar()).toBe(false); b.cortar(3.6); expect(b.pesar()).toBe(true); b.confirmar(); expect(b.porAgua()).toBe(false); b.porAcido(); b.porAgua(); b.fechar(); b.inverter(); expect(b.levar()).toBe(false);
    for (let i = 0; i < 2000 && !b.pronto; i++) b.passar(0.05); expect(b.levar()).toBe(false); b.bater(); expect(b.levar()).toBe(false); roda(b, 15); expect(b.levar()).toBe(true); expect(b.ler()).toBe(false); b.igualar(); expect(b.ler()).toBe(true); expect(b.descontar(false)).toBe(false);
  });
  it('livre: cada descuido puxa R para o seu lado', () => {
    const certo = livre(); expect(certo.erros).toEqual([]); const R0 = certo.r(certo.medidas[0]);
    const v = (o: Parameters<typeof livre>[0]) => { const b = livre(o); return [b.r(b.medidas[0]) / R0, b.erros.join()] as const; };
    let [q, e] = v({ lixa: false }); expect(q).toBeLessThan(0.95); expect(e).toBe('oxido');
    [q, e] = v({ espera: 0 }); expect(q).toBeGreaterThan(1.005); expect(e).toBe('quente');
    [q, e] = v({ bate: false }); expect(q).toBeLessThan(0.99); expect(e).toBe('bolhas');
    [q, e] = v({ nivel: false }); expect(q).toBeGreaterThan(1.003); expect(e).toBe('desnivel');
    [q, e] = v({ vapor: false }); expect(q).toBeCloseTo(1.03, 2); expect(e).toBe('vapor');
    [q, e] = v({ cm: 5.4 }); expect(e).toContain('escapou'); expect(q).toBeLessThan(0.97);
  });
});
