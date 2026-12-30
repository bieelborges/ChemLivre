import { describe, expect, it } from 'vitest';
import { QUEIMAS, filtro, niveisCO2, tirarPesos } from './fisico-quimica-02-figuras';
import { trabalhoExpansao } from './fisico-quimica-02-primeira-lei';
const b = { n: 1, Ti: 300, Vi: 0.01, Vf: 0.04 };
describe('figuras da primeira lei', () => {
  it('um peso só = expansão contra p final; muitos pesos tendem ao reversível', () => {
    expect(tirarPesos(1, 1).w_J).toBeCloseTo(trabalhoExpansao({ ...b, modo: 'isobarica' }).w_J, 6);
    expect(tirarPesos(2000, 2000).w_J / trabalhoExpansao({ ...b, modo: 'isotermica_rev' }).w_J).toBeCloseTo(1, 2);
    expect(tirarPesos(4, 4).V).toBeCloseTo(0.04, 9);
  });
  it('|w| cresce ao partir os pesos', () => { const w = [1, 2, 4, 8, 16].map((N) => -tirarPesos(N, N).w_J); expect(w).toEqual([...w].sort((x, y) => x - y)); });
  it('queimas: ΔU = ΔH − Δν RT', () => { const [g, bz, p] = QUEIMAS; expect(g!.dU).toBeCloseTo(g!.dH, 9); expect(bz!.dU).toBeCloseTo(-3264.28, 1); expect(p!.dU - p!.dH).toBeCloseTo(7.44, 1); });
  it('Kirchhoff do CO₂: −1,5 kJ de 298 a 1000 K', () => { expect(niveisCO2(298.15).dH).toBeCloseTo(-393.51, 6); expect(niveisCO2(1000).dH + 393.51).toBeCloseTo(-1.52, 2); });
  it('N₂ esfria e H₂ aquece a 298 K; zero na inversão', () => { expect(filtro(0, 298).dT).toBeLessThan(0); expect(filtro(1, 298).dT).toBeGreaterThan(0); expect(filtro(1, filtro(1, 300).Tinv).dT).toBeCloseTo(0, 9); });
});
