import { describe, it, expect } from 'vitest';
import dados from '../data/fisico-quimica-02-primeira-lei.json';
import {
  R, trabalhoExpansao, CP_COEF, HF, capacidadeCalorifica, variacaoEntalpiaPolinomial, leiDeKirchhoff, deltaCpDaReacao,
  diferencaEntalpiaEnergiaInterna, somaHess, coeficienteJouleThomsonVdw, temperaturaInversaoVdw, gasJT,
} from './fisico-quimica-02-primeira-lei';

describe('dados: fonte e revisão', () => {
  it('tem "revisao": "ia" e fontes com página', () => {
    expect(dados.revisao).toBe('ia');
    expect(dados.capacidades_calorificas_polinomiais.fonte).toMatch(/p\. 992/);
    expect(dados.entalpias_kJ_mol.fonte).toMatch(/Tab\. 2\.5/);
  });
});

describe('livro: Atkins 8ª ed.', () => {
  it('Exemplo 2.4 (p. 45): N2 de 298 a 373 K, ΔH ≈ +2,20 kJ/mol', () => {
    expect(variacaoEntalpiaPolinomial(CP_COEF.N2, 298, 373) / 1000).toBeCloseTo(2.2, 2);
  });
  it('Exemplo 2.5 (p. 54): combustão do propeno = −124 − 2220 + 285,83 ≈ −2058', () => {
    const e = dados.exemplos_do_livro.exemplo_2_5;
    const dH = somaHess([{ dH: e.hidrogenacao_propeno, fator: 1 }, { dH: e.combustao_propano, fator: 1 }, { dH: HF.H2O_l.fH, fator: -1 }]);
    expect(dH).toBeCloseTo(-2058.17, 2);
    expect(Math.round(dH)).toBe(e.dHc_propeno);
  });
  it('Ilustração 2.5 (p. 48): Ar adiabático reversível, 0,020 mol, 298 K, 0,50→1,00 dm³: Tf ≈ 188 K, w ≈ −27 J', () => {
    const r = trabalhoExpansao({ modo: 'adiabatica_rev', n: 0.02, Ti: 298, Vi: 0.5e-3, Vf: 1e-3, gamma: 5 / 3 });
    expect(r.Tf_K).toBeCloseTo(188, 0);
    expect(r.w_J).toBeCloseTo(-27.5, 0);
    expect(r.q_J).toBe(0);
  });
  it('Ilustração 2.6 (p. 48): p_f = 100·(1/2)^(5/3) ≈ 32 kPa', () => {
    const r = trabalhoExpansao({ modo: 'adiabatica_rev', n: 1, Ti: 300, Vi: 1e-3, Vf: 2e-3 });
    const p0 = (1 * R * 300) / 1e-3;
    expect(r.curvaPV[r.curvaPV.length - 1].p / p0 * 100).toBeCloseTo(31.5, 1);
  });
});

describe('trabalho de expansão isotérmica de gás perfeito', () => {
  const base = { n: 2, Ti: 300, Vi: 0.010, Vf: 0.040 };
  const w = (modo: 'livre' | 'isobarica' | 'multidegraus' | 'isotermica_rev', degraus?: number) => Math.abs(trabalhoExpansao({ ...base, modo, degraus }).w_J);
  it('|w| cresce com a reversibilidade: livre < 1 degrau < 4 degraus < 20 < reversível', () => {
    expect(w('livre')).toBe(0);
    expect(w('isobarica')).toBeGreaterThan(0);
    expect(w('multidegraus', 4)).toBeGreaterThan(w('isobarica'));
    expect(w('multidegraus', 20)).toBeGreaterThan(w('multidegraus', 4));
    expect(w('isotermica_rev')).toBeGreaterThan(w('multidegraus', 20));
  });
  it('1 degrau de multidegraus = isobárica, e N grande tende ao reversível', () => {
    expect(w('multidegraus', 1)).toBeCloseTo(w('isobarica'), 6);
    expect(Math.abs(w('multidegraus', 5000) / w('isotermica_rev') - 1)).toBeLessThan(2e-4);
  });
  it('ΔU = 0 e q = −w no processo isotérmico', () => {
    const r = trabalhoExpansao({ ...base, modo: 'isotermica_rev' });
    expect(r.dU_J).toBe(0);
    expect(r.q_J).toBeCloseTo(-r.w_J, 9);
    expect(r.w_J).toBeCloseTo(-2 * R * 300 * Math.log(4), 6);
  });
  it('adiabático: ΔU = w, ΔH = γΔU, esfria, e |w| < isotérmico reversível', () => {
    const a = trabalhoExpansao({ ...base, modo: 'adiabatica_rev', gamma: 7 / 5 });
    expect(a.dU_J).toBeCloseTo(a.w_J, 9);
    expect(a.dH_J).toBeCloseTo(1.4 * a.dU_J, 9);
    expect(a.Tf_K).toBeLessThan(300);
    expect(Math.abs(a.w_J)).toBeLessThan(w('isotermica_rev'));
  });
  it('recusa Vf ≤ Vi e γ ≤ 1', () => {
    expect(() => trabalhoExpansao({ ...base, modo: 'livre', Vf: base.Vi })).toThrow();
    expect(() => trabalhoExpansao({ ...base, modo: 'adiabatica_rev', gamma: 1 })).toThrow();
  });
  it('adiabática de gás monoatômico (questão 2): 1,5 mol, 320 K, 4 → 1 bar: Tf ≈ 183,8 K, ΔU ≈ −2,55 kJ', () => {
    const Vi = (1.5 * R * 320) / 4e5; const Vf = (1.5 * R * 320) / 1e5; // só para fixar p; o volume final real vem de p_f = p_i(Vi/Vf)^γ
    const Vf2 = Vi * Math.pow(4, 3 / 5);
    const r = trabalhoExpansao({ modo: 'adiabatica_rev', n: 1.5, Ti: 320, Vi, Vf: Vf2, gamma: 5 / 3 });
    expect(Vf2).toBeLessThan(Vf);
    expect(r.Tf_K).toBeCloseTo(320 * Math.pow(0.25, 0.4), 6);
    expect(r.Tf_K).toBeCloseTo(183.8, 0);
    expect(r.dU_J / 1000).toBeCloseTo(-2.55, 1);
  });
});

describe('ΔH e ΔU, Kirchhoff', () => {
  it('benzeno em bomba (questão 4): ΔcU ≈ −3264,3 kJ/mol', () => {
    expect(diferencaEntalpiaEnergiaInterna(-3268e3, -1.5, 298.15) / 1000).toBeCloseTo(-3264.28, 1);
  });
  it('Kirchhoff: C(grafite) + O2 → CO2, ΔCp calculado da Tab. 2.2', () => {
    const d = deltaCpDaReacao([{ especie: 'CO2', nu: 1 }, { especie: 'C_grafite', nu: -1 }, { especie: 'O2', nu: -1 }]);
    expect(d.da).toBeCloseTo(-2.6, 6);
    expect(d.db).toBeCloseTo(-0.16e-3, 9);
    expect(d.dc).toBeCloseTo(1.59e5, 3);
    const H1000 = leiDeKirchhoff(HF.CO2_g.fH * 1000, d, 298.15, 1000) / 1000;
    expect(H1000 - HF.CO2_g.fH).toBeCloseTo(-1.52, 2); // ΔCp pequeno: muda ~1,5 kJ/mol de 298 a 1000 K
    expect(leiDeKirchhoff(-393510, d, 298.15, 298.15)).toBe(-393510);
  });
  it('Cp(T) do N2 a 298 K ≈ 29,1 J/K/mol (livro: 29,14 no Exemplo 2.4)', () => {
    expect(capacidadeCalorifica(CP_COEF.N2, 298)).toBeCloseTo(29.14, 1);
  });
});

describe('Joule–Thomson (vdW, baixa pressão)', () => {
  const mu = (id: string, T: number) => {
    const g = gasJT(id);
    const cp = id === 'H2' ? CP_COEF.H2 : id === 'N2' ? CP_COEF.N2 : CP_COEF.Ar;
    return coeficienteJouleThomsonVdw(T, capacidadeCalorifica(cp, T), g.a, g.b);
  };
  it('N2 a 298 K resfria; H2 a 298 K aquece; sinal muda em T_i = 2a/Rb', () => {
    expect(mu('N2', 298)).toBeGreaterThan(0);
    expect(mu('H2', 298)).toBeLessThan(0);
    const Ti = temperaturaInversaoVdw(gasJT('H2').a, gasJT('H2').b);
    expect(Ti).toBeLessThan(298);
    expect(mu('H2', Ti * 0.9)).toBeGreaterThan(0);
  });
});
