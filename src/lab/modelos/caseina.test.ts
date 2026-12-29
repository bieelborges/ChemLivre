import { describe, expect, it } from 'vitest';
import { CASEINA_G, PH0, PI, composicao, fracaoSolida, phDoLeite } from './caseina';

const z = { acetico: 0, hcl: 0, naoh: 0 };
const vol = (q: 'acetico' | 'hcl', alvo: number) => { let v = 0; while (phDoLeite({ ...z, [q]: v }) > alvo) v += 0.1; return v; };
describe('caseína do leite', () => {
  it('100 mL de desnatado têm 2,72 g', () => expect(CASEINA_G).toBeCloseTo(2.72, 6));
  it('começa em 6,6 e o ácido só desce o pH', () => {
    expect(phDoLeite(z)).toBe(PH0);
    let a = PH0;
    for (let v = 1; v < 60; v++) { const p = phDoLeite({ ...z, acetico: v }); expect(p).toBeLessThan(a); a = p; }
  });
  it('de 4,6 a 4,0: poucos mL de HCl, muitos de acético', () => {
    expect(vol('acetico', PI)).toBeGreaterThan(8); expect(vol('acetico', PI)).toBeLessThan(25);
    expect(vol('acetico', 4) / vol('acetico', PI)).toBeGreaterThan(2 * (vol('hcl', 4) / vol('hcl', PI) - 1));
  });
  it('NaOH traz o pH de volta', () => expect(phDoLeite({ ...z, hcl: 40, naoh: 20 })).toBeGreaterThan(phDoLeite({ ...z, hcl: 40 })));
  it('máximo de sólido no pI, quase nada no leite e volta a dissolver em pH 3', () => {
    for (let p = 2; p < 6.6; p += 0.1) expect(fracaoSolida(p)).toBeLessThanOrEqual(fracaoSolida(PI));
    expect(fracaoSolida(6.6)).toBeLessThan(1e-6); expect(fracaoSolida(3)).toBeLessThan(0.05);
  });
  it('leite integral e calor demais pesam mais', () => {
    const c = { pH: PI, integral: false, quente: false, gelo: true, lavada: true }, t = (x: ReturnType<typeof composicao>) => x.caseina + x.gordura + x.soro;
    expect(t(composicao(c))).toBeLessThan(CASEINA_G);
    expect(t(composicao({ ...c, integral: true }))).toBeGreaterThan(CASEINA_G);
    expect(t(composicao({ ...c, quente: true }))).toBeGreaterThan(t(composicao(c)));
  });
});
