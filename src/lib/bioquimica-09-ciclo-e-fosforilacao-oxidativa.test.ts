import { describe, expect, it } from 'vitest';
import { atpPor, beta, camara, cheio, dados, forcaProton, protons, roda } from './bioquimica-09-ciclo-e-fosforilacao-oxidativa';
describe('ciclo', () => {
  it('uma volta: 3 NADH, 1 FADH₂, 1 GTP, 2 CO₂ e quatro carbonos de volta', () => { const r = roda(8); expect([r.nadh, r.fadh2, r.gtp, r.co2.length, r.cadeia.length]).toEqual([3, 1, 1, 2, 4]); expect(r.nome).toBe('oxaloacetato'); });
  it('os CO₂ da 1ª volta não são do acetil; na 2ª já sai um', () => { expect(roda(8).co2).toEqual(['v', 'v']); expect(roda(8).cadeia.filter((c) => c === 'a')).toHaveLength(2); expect(roda(16).co2.slice(2)).toContain('a'); });
  it('número de carbonos: 4, 6, 6, 5, 4', () => expect([0, 1, 2, 3, 4].map((k) => roda(k).cadeia.length + (roda(k).ramo ? 1 : 0))).toEqual([4, 6, 6, 5, 4]));
});
describe('fosforilação oxidativa', () => {
  it('10 e 6 prótons; 2,5 e 1,5 ATP', () => { expect(protons('NADH')).toBe(10); expect(protons('succinato')).toBe(6); expect(atpPor(10)).toBe(2.5); expect(atpPor(6)).toBe(1.5); });
  it('anel c: 2,7 ATP por NADH no boi e 2,3 na levedura', () => { expect(atpPor(10, dados.motor.c_boi)).toBeCloseTo(2.7, 1); expect(atpPor(10, dados.motor.c_levedura)).toBeCloseTo(2.3, 1); });
  it('força próton-motriz: 19 kJ/mol', () => expect(forcaProton(dados.forca.dPsi_V, dados.forca.dpH)).toBeCloseTo(dados.forca.dG_kJ, 0));
  it('antimicina: b cheio, c₁ vazio', () => { expect(cheio(2, 1)).toBe(true); expect(cheio(3, 1)).toBe(false); });
  it('as três β estão sempre em estados diferentes', () => { for (const t of [-2, 0, 1, 5]) expect(new Set([0, 1, 2].map((i) => beta(i, t))).size).toBe(3); expect(beta(0, 1)).toBe('ATP'); });
  it('câmara: acoplamento, oligomicina, DNP e cianeto', () => { expect(camara(['ADP'])).toEqual({ o2: 0, atp: 0 }); expect(camara(['succinato', 'ADP'])).toEqual({ o2: 1, atp: 1 }); expect(camara(['succinato', 'ADP', 'oligomicina']).o2).toBeLessThan(0.1); expect(camara(['succinato', 'ADP', 'oligomicina', 'DNP'])).toEqual({ o2: 1, atp: 0 }); expect(camara(['succinato', 'DNP', 'cianeto']).o2).toBe(0); });
});
