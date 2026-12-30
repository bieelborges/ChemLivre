import { describe, expect, it } from 'vitest';
import { caboDeGuerra, cilindro, fatores, prensa, vizinhanca } from './fisico-quimica-01-figuras';
import { constantesCriticasVdw, gasPorId, pressaoVanDerWaals, zVanDerWaals, ATM } from './fisico-quimica-01-gases-reais';
const co2 = gasPorId('CO2'), ar = gasPorId('Ar');
describe('figuras de gases reais', () => {
  it('Exemplo 1.4: a 0,366 dm³ e 500 K a pressão é perto de 100 atm e o ideal ocupa 0,41 dm³', () => { const r = prensa(co2, 0.366, 500); expect(r.p).toBeCloseTo(100, -0.5); expect(r.Vi).toBeCloseTo(0.41, 1); expect(r.Z).toBeLessThan(1); });
  it('cabo de guerra soma o mesmo Z do modelo', () => { for (const p of [10, 100, 600]) expect(caboDeGuerra(co2, p, 350).Z).toBeCloseTo(zVanDerWaals(p * ATM, 350, co2.a, co2.b), 9); });
  it('a 1 atm o vizinho está a mais de dez diâmetros; a 500 atm, a menos de dois', () => { const a = vizinhanca(ar, 1, 300), b = vizinhanca(ar, 500, 300); expect(a.d / a.diam).toBeGreaterThan(10); expect(b.d / b.diam).toBeLessThan(2); });
  it('no patamar a pressão não muda; acima de Tc não há líquido', () => { const T = 0.9 * constantesCriticasVdw(co2.a, co2.b).Tc; expect(cilindro(co2, 0.2, T).p).toBeCloseTo(cilindro(co2, 0.25, T).p, 6); expect(cilindro(co2, 0.2, T).fase).toBe('dois'); expect(cilindro(co2, 0.2, 330).liquido).toBe(0); });
  it('esticar a folha do argônio cai em cima da do CO₂', () => { const f = fatores(ar, co2), cA = constantesCriticasVdw(ar.a, ar.b), cC = constantesCriticasVdw(co2.a, co2.b); for (const v of [1, 2, 5]) expect(pressaoVanDerWaals(v * cA.Vc, 1.1 * cA.Tc, ar.a, ar.b) * f.y).toBeCloseTo(pressaoVanDerWaals(v * cA.Vc * f.x, 1.1 * cC.Tc, co2.a, co2.b), 0); });
});
