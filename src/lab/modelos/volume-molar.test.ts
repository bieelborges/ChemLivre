import { describe, expect, it } from 'vitest';
import { molMg, noTubo, rMedido, vapor, volumeMolarIdeal, volumeUmido } from './volume-molar';

describe('volume molar do hidrogênio', () => {
  it('contas de conferência do briefing', () => {
    expect(molMg(0.04) * 1000).toBeCloseTo(1.646, 3); expect(volumeUmido(molMg(0.04), 25, 101.325)).toBeCloseTo(41.6, 0); expect(volumeMolarIdeal(25, 101.325)).toBeCloseTo(24.47, 2);
  });
  it('níveis iguais: a pressão do gás é a da sala; tubo erguido: volume um pouco maior', () => {
    const n = molMg(0.035), V0 = volumeUmido(n, 24, 100.2), g = noTubo(n, 24, 100.2, V0 / 2);
    expect(g.h).toBeCloseTo(0, 6); expect(g.V).toBeCloseTo(V0, 6); expect(noTubo(n, 24, 100.2, V0 / 2 + 8).V).toBeGreaterThan(V0); expect(noTubo(n, 24, 100.2, V0 / 2 + 8).Pgas).toBeLessThan(100.2); expect(noTubo(n, 24, 100.2, V0 / 2 - 8).V).toBeLessThan(V0);
  });
  it('sem descontar o vapor, R sai cerca de 3% alto', () => {
    const n = molMg(0.035), V = volumeUmido(n, 24, 100.2); expect(rMedido(100.2 - vapor(24), V, n, 24)).toBeCloseTo(8.314, 3); expect(rMedido(100.2, V, n, 24) / 8.314).toBeCloseTo(1.031, 2);
  });
});
