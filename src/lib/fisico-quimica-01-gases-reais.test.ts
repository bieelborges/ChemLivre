import { describe, it, expect } from 'vitest';
import dados from '../data/fisico-quimica-01-gases-reais.json';
import {
  R, ATM, GASES, gasPorId, aParaSI, bParaSI, pressaoIdeal, pressaoVanDerWaals, raizesCubica, volumeMolarVanDerWaals,
  fatorCompressibilidade, constantesCriticasVdw, pressaoReduzidaVdw, compressibilidadeVirial, segundoViriaisVdw,
  zVanDerWaals, zVirialB, maxwellVdw,
} from './fisico-quimica-01-gases-reais';

describe('dados: fonte e revisão', () => {
  it('tem "revisao": "ia" e fonte nas tabelas', () => {
    expect(dados.revisao).toBe('ia');
    expect(dados.fontes_tabelas.van_der_waals).toMatch(/p\. 992/);
    expect(dados.fontes_tabelas.criticas).toMatch(/p\. 991/);
  });
  it('Zc da tabela bate com pc·Vc/(R·Tc) em 2% (confere a leitura do OCR)', () => {
    for (const g of GASES) {
      if (g.pc === null) continue;
      const z = (g.pc * g.Vc) / (R * g.Tc);
      expect(Math.abs(z - g.Zc) / g.Zc, g.id).toBeLessThan(0.02);
    }
  });
});

describe('gás ideal e raízes da cúbica', () => {
  it('p = nRT/V: 1 mol a 273,15 K em 22,4 L dá ≈ 1 atm', () => {
    expect(pressaoIdeal(1, 273.15, 0.0224) / ATM).toBeCloseTo(1, 1);
  });
  it('raizesCubica acha (x−1)(x−2)(x−3) e uma raiz só', () => {
    const r = raizesCubica(-6, 11, -6);
    [1, 2, 3].forEach((v, i) => expect(r[i]).toBeCloseTo(v, 9));
    expect(raizesCubica(0, 0, -8)).toHaveLength(1);
  });
  it('pressaoVanDerWaals recusa Vm ≤ b', () => {
    expect(() => pressaoVanDerWaals(1e-5, 300, 0.1, 4e-5)).toThrow();
  });
});

describe('livro: Atkins 8ª ed., p. 19', () => {
  it('Exemplo 1.4: CO2 a 500 K e 100 atm, Vm ≈ 0,366 dm³/mol (ideal 0,410)', () => {
    const e = dados.exemplo_1_4;
    const a = aParaSI(e.a_atm_dm6_mol2), b = bParaSI(e.b_1e_menos2_dm3_mol);
    const p = e.p_atm * ATM;
    const { faseVapor, raizesReais } = volumeMolarVanDerWaals(p, e.T_K, a, b);
    expect(raizesReais).toHaveLength(1);
    expect(faseVapor * 1e3).toBeCloseTo(e.Vm_vdw_dm3_mol, 3);
    expect(((R * e.T_K) / p) * 1e3).toBeCloseTo(e.Vm_ideal_dm3_mol, 3);
    expect(fatorCompressibilidade(p, faseVapor, e.T_K)).toBeLessThan(1);
  });
  it('Exemplo 1.4 com a e b da Tab. 1.6 dá valor muito próximo', () => {
    const g = gasPorId('CO2');
    const { faseVapor } = volumeMolarVanDerWaals(100 * ATM, 500, g.a, g.b);
    expect(faseVapor * 1e3).toBeGreaterThan(0.36);
    expect(faseVapor * 1e3).toBeLessThan(0.372);
  });
  it('Self-test 1.5: argônio a 373,15 K e 100 atm, Vm ≈ 0,298 dm³/mol', () => {
    const s = dados.self_test_1_5; const g = gasPorId('Ar');
    const { faseVapor } = volumeMolarVanDerWaals(s.p_atm * ATM, s.T_K, g.a, g.b);
    expect(faseVapor * 1e3).toBeCloseTo(s.Vm_vdw_dm3_mol, 3);
  });
});

describe('constantes críticas e estados correspondentes', () => {
  const g = gasPorId('Ar');
  const c = constantesCriticasVdw(g.a, g.b);
  it('Vc = 3b, Zc = 3/8 e p_c·V_c/(R·T_c) = 3/8 para qualquer (a, b)', () => {
    expect(c.Vc).toBeCloseTo(3 * g.b, 15);
    expect((c.pc * c.Vc) / (R * c.Tc)).toBeCloseTo(0.375, 12);
    const c2 = constantesCriticasVdw(0.37, 4.2e-5);
    expect((c2.pc * c2.Vc) / (R * c2.Tc)).toBeCloseTo(0.375, 12);
  });
  it('T_Boyle(vdW) = a/(R·b) ≈ 509 K para o argônio (experimental 411,5 K)', () => {
    expect(c.TB).toBeGreaterThan(505); expect(c.TB).toBeLessThan(513);
    expect(gasPorId('Ar').TB).toBe(411.5);
  });
  it('pressaoReduzidaVdw(1, 1) = 1 e as duas primeiras derivadas são nulas', () => {
    expect(pressaoReduzidaVdw(1, 1)).toBeCloseTo(1, 12);
    const h = 1e-4;
    const d1 = (pressaoReduzidaVdw(1 + h, 1) - pressaoReduzidaVdw(1 - h, 1)) / (2 * h);
    const d2 = (pressaoReduzidaVdw(1 + h, 1) - 2 * pressaoReduzidaVdw(1, 1) + pressaoReduzidaVdw(1 - h, 1)) / (h * h);
    expect(Math.abs(d1)).toBeLessThan(1e-6); expect(Math.abs(d2)).toBeLessThan(1e-3);
  });
  it('pressão reduzida coincide com p/pc de pressaoVanDerWaals', () => {
    const Vr = 1.7, Tr = 1.2;
    const p = pressaoVanDerWaals(Vr * c.Vc, Tr * c.Tc, g.a, g.b);
    expect(p / c.pc).toBeCloseTo(pressaoReduzidaVdw(Vr, Tr), 9);
  });
});

describe('virial e fator Z', () => {
  it('segundo coeficiente: B(vdW) = b − a/RT se anula em T_Boyle', () => {
    const g = gasPorId('Ar');
    expect(segundoViriaisVdw(constantesCriticasVdw(g.a, g.b).TB, g.a, g.b)).toBeCloseTo(0, 15);
  });
  it('argônio a 273 K: B(vdW) ≈ −28 cm³/mol, mesma ordem do tabelado (−21,7)', () => {
    const g = gasPorId('Ar');
    const B = segundoViriaisVdw(273, g.a, g.b) * 1e6;
    expect(B).toBeGreaterThan(-32); expect(B).toBeLessThan(-24);
    expect(g.B['273'] * 1e6).toBeCloseTo(-21.7, 6);
  });
  it('compressibilidadeVirial = 1 sem termos e < 1 com B < 0', () => {
    expect(compressibilidadeVirial(1, 0)).toBe(1);
    expect(compressibilidadeVirial(1e-3, -2e-5)).toBeLessThan(1);
  });
  it('Z → 1 quando p → 0 (vdW e virial)', () => {
    const g = gasPorId('CO2');
    expect(zVanDerWaals(10, 300, g.a, g.b)).toBeCloseTo(1, 4);
    expect(zVirialB(10, 300, -1e-4)).toBeCloseTo(1, 4);
  });
  it('Z < 1 abaixo de T_Boyle e > 1 bem acima, em alta pressão (CO2)', () => {
    const g = gasPorId('CO2');
    expect(zVanDerWaals(50 * ATM, 300, g.a, g.b)).toBeLessThan(1);
    expect(zVanDerWaals(500 * ATM, 1500, g.a, g.b)).toBeGreaterThan(1);
  });
  it('aumentar a aprofunda o vale de Z (a×2 dá Z menor a 100 atm e T = Tc)', () => {
    const g = gasPorId('Ar'); const T = g.Tc;
    expect(zVanDerWaals(40 * ATM, T, 2 * g.a, g.b)).toBeLessThan(zVanDerWaals(40 * ATM, T, g.a, g.b));
  });
});

describe('construção de Maxwell', () => {
  const g = gasPorId('CO2');
  const { Tc } = constantesCriticasVdw(g.a, g.b);
  it('acima de Tc não há patamar', () => { expect(maxwellVdw(Tc * 1.01, g.a, g.b)).toBeNull(); });
  it('abaixo de Tc: áreas iguais, Vliq < Vvapor e p* abaixo de pc', () => {
    const T = 0.9 * Tc;
    const m = maxwellVdw(T, g.a, g.b)!;
    expect(m).not.toBeNull();
    const area = R * T * Math.log((m.Vvapor - g.b) / (m.Vliquido - g.b)) + g.a * (1 / m.Vvapor - 1 / m.Vliquido) - m.p * (m.Vvapor - m.Vliquido);
    expect(Math.abs(area) / (m.p * m.Vvapor)).toBeLessThan(1e-6);
    expect(m.Vliquido).toBeLessThan(m.Vvapor);
    expect(m.p).toBeLessThan(constantesCriticasVdw(g.a, g.b).pc);
    expect(volumeMolarVanDerWaals(m.p, T, g.a, g.b).raizesReais).toHaveLength(3);
  });
  it('perto de Tc os dois volumes se aproximam de Vc', () => {
    const m = maxwellVdw(0.999 * Tc, g.a, g.b)!;
    expect(Math.abs(m.Vliquido - 3 * g.b) / (3 * g.b)).toBeLessThan(0.1);
    expect(Math.abs(m.Vvapor - 3 * g.b) / (3 * g.b)).toBeLessThan(0.1);
  });
});

describe('auxiliares de desenho', () => {
  it('raioDeB do argônio ≈ 147 pm e b = 4·V·N_A de volta', async () => {
    const m = await import('./fisico-quimica-01-gases-reais');
    const g = gasPorId('Ar');
    const r = m.raioDeB(g.b);
    expect(r * 1e12).toBeGreaterThan(140); expect(r * 1e12).toBeLessThan(155);
    expect(4 * ((4 / 3) * Math.PI * r ** 3) * m.N_A).toBeCloseTo(g.b, 12);
  });
  it('isoterma e curvaZ: mesma pressão que a fórmula e Z(p→0) → 1; subcrítica para na pressão de vapor', async () => {
    const m = await import('./fisico-quimica-01-gases-reais');
    const g = gasPorId('CO2');
    const iso = m.isoterma(400, g.a, g.b, 2 * g.b, 50 * g.b, 10);
    expect(iso[0].p).toBeCloseTo(m.pressaoVanDerWaals(2 * g.b, 400, g.a, g.b), 6);
    const z = m.curvaZ(400, g.a, g.b, 200 * ATM);
    expect(z[0].Z).toBeCloseTo(1, 2);
    const T = 0.9 * m.constantesCriticasVdw(g.a, g.b).Tc;
    const sub = m.curvaZ(T, g.a, g.b, 1e9);
    expect(sub[sub.length - 1].p).toBeCloseTo(m.maxwellVdw(T, g.a, g.b)!.p, 3);
  });
});
