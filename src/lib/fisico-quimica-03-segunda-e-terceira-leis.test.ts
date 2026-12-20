import { describe, it, expect } from 'vitest';
import dados from '../data/fisico-quimica-03-segunda-e-terceira-leis.json';
import {
  R, KB, cicloCarnot, entropiaBoltzmann, variacaoEntropiaGasPerfeito, entalpiaVaporizacaoTrouton, energiaGibbsReacao,
  energiaHelmholtzReacao, gibbsHelmholtz, dGmGasPerfeito, dGmCondensada, LIQUIDOS, ETAPAS_N2, REACOES,
} from './fisico-quimica-03-segunda-e-terceira-leis';

describe('dados: fonte e revisão', () => {
  it('tem "revisao": "ia" e fontes com página', () => {
    expect(dados.revisao).toBe('ia');
    expect(dados.entropias_vaporizacao.fonte).toMatch(/p\. 88/);
    expect(dados.reacoes.fonte).toMatch(/p\. 100/);
  });
});

describe('livro: Atkins 8ª ed.', () => {
  it('Ilustração 3.3 (p. 89): Br₂, Tb = 332,4 K → ΔvapH ≈ 28 kJ/mol', () => {
    expect(entalpiaVaporizacaoTrouton(332.4) / 1000).toBeCloseTo(28.25, 1);
  });
  it('Self-test 3.3: etano, Tb = −88,6 °C → ≈ 16 kJ/mol', () => {
    expect(entalpiaVaporizacaoTrouton(273.15 - 88.6) / 1000).toBeCloseTo(15.7, 1);
  });
  it('Tab. 3.2: ΔvapS = ΔvapH/Tb dentro de 0,5 J/K/mol', () => {
    for (const l of Object.values(LIQUIDOS)) expect(Math.abs((l.dH * 1000) / (l.tb + 273.15) - l.dS)).toBeLessThan(0.6);
  });
  it('Tab. 3.2: só a água é marcada como associada e passa de 100', () => {
    expect(Object.values(LIQUIDOS).filter((l) => l.associado).map((l) => l.nome)).toEqual(['Água']);
    expect(LIQUIDOS.agua.dS).toBeGreaterThan(100);
  });
  it('Ilustração 3.4 (p. 92–93): etapas do N₂ somam 192,06 J/K/mol', () => {
    expect(ETAPAS_N2.reduce((s, e) => s + e.S, 0)).toBeCloseTo(dados.entropia_N2_298K.total, 2);
  });
  it('Exemplo 3.4 (p. 98): glicose, ΔrA = −2862 kJ a 298 K; ΔrH = ΔrU (Δν = 0)', () => {
    const g = REACOES.glicose;
    const r = energiaHelmholtzReacao(g.dH_kJ * 1000, g.dS_J_K, g.deltaNuGas, 298);
    expect(r.dU_J / 1000).toBeCloseTo(-2808, 6);
    expect(r.dA_J / 1000).toBeCloseTo(-2862, 0);
  });
  it('Exemplo 3.5 (p. 99): glicose a 310 K, ΔrG ≈ −2865 kJ/mol', () => {
    const g = REACOES.glicose;
    const r = energiaGibbsReacao(g.dH_kJ * 1000, g.dS_J_K, 310);
    expect(r.dG_J / 1000).toBeCloseTo(-2864.5, 0);
    expect(r.espontanea).toBe(true);
    expect(r.temperaturaInversao_K).toBeUndefined();
  });
  it('Self-tests 3.7 e 3.8 (p. 98–99): CH₄, |w_máx| ≈ 813 kJ (ΔrA) e 818 kJ (ΔrG)', () => {
    const m = REACOES.metano;
    expect(-energiaHelmholtzReacao(m.dH_kJ * 1000, m.dS_J_K, m.deltaNuGas, 298).dA_J / 1000).toBeCloseTo(813, -1);
    expect(-energiaGibbsReacao(m.dH_kJ * 1000, m.dS_J_K, 298).dG_J / 1000).toBeCloseTo(817.6, 0);
  });
  it('Ilustração 3.7 e Self-test 3.9 (p. 100): combustão do CH₄ pela Tab. 3.4 = −818 kJ/mol', () => {
    const f = REACOES.formacao_dG_kJ;
    expect(f.CO2_g + 2 * f.H2O_l - f.CH4_g).toBeCloseTo(-817.9, 1);
  });
  it('Self-test 3.13: vapor de água, 1 → 2 bar a 298 K: +1,7 kJ/mol', () => {
    expect(dGmGasPerfeito(298, 1, 2) / 1000).toBeCloseTo(1.72, 1);
  });
  it('Seção 3.9: p × 10 a 298 K soma RT ln 10 ≈ 5,7 kJ/mol ("≈ 6")', () => {
    expect(dGmGasPerfeito(298, 1, 10) / 1000).toBeCloseTo(5.7, 1);
  });
});

describe('ciclo de Carnot', () => {
  const c = cicloCarnot(600, 300, 1, 0.001, 0.003, 5 / 3);
  it('η = 1 − Tc/Th e η = w/qh', () => {
    expect(c.eficiencia).toBeCloseTo(0.5, 12);
    expect(c.wLiquido_J / c.qh_J).toBeCloseTo(c.eficiencia, 12);
  });
  it('∮dq/T = 0', () => { expect(Math.abs(c.dS_ciclo)).toBeLessThan(1e-9); });
  it('qh > 0, qc < 0 e w = qh + qc', () => {
    expect(c.qh_J).toBeGreaterThan(0); expect(c.qc_J).toBeLessThan(0);
    expect(c.wLiquido_J).toBeCloseTo(c.qh_J + c.qc_J, 9);
  });
  it('curva p–V fecha: último ponto = primeiro', () => {
    const a = c.pontosPV[0], z = c.pontosPV[c.pontosPV.length - 1];
    expect(z.V / a.V).toBeCloseTo(1, 9); expect(z.p / a.p).toBeCloseTo(1, 9);
  });
  it('rejeita Th ≤ Tc', () => { expect(() => cicloCarnot(300, 300, 1, 1, 2)).toThrow(RangeError); });
  it('metade de Tc não dobra η: Th = 600; Tc 300 → 150 dá 0,5 → 0,75', () => {
    expect(cicloCarnot(600, 150, 1, 0.001, 0.003).eficiencia).toBeCloseTo(0.75, 12);
  });
});

describe('Boltzmann', () => {
  it('W(20,10) = 184756 e S = kB ln W', () => {
    const e = entropiaBoltzmann(20, 10);
    expect(Math.round(e.W)).toBe(184756);
    expect(e.S_JK).toBeCloseTo(KB * Math.log(184756), 30);
    expect(e.S_normalizado).toBeCloseTo(1, 12);
  });
  it('tudo de um lado: W = 1, S = 0', () => {
    const e = entropiaBoltzmann(50, 0);
    expect(e.W).toBeCloseTo(1, 9); expect(e.S_JK).toBe(0);
  });
  it('máximo em nA = N/2 e simetria', () => {
    expect(entropiaBoltzmann(30, 15).lnW).toBeGreaterThan(entropiaBoltzmann(30, 14).lnW);
    expect(entropiaBoltzmann(30, 10).lnW).toBeCloseTo(entropiaBoltzmann(30, 20).lnW, 12);
  });
  it('rejeita N fora de 1–200', () => { expect(() => entropiaBoltzmann(201, 1)).toThrow(RangeError); });
});

describe('ΔS de gás perfeito', () => {
  it('dobrar V a T constante: nR ln 2 ≈ 5,76 J/K por mol', () => {
    const r = variacaoEntropiaGasPerfeito(1, 1.5 * R, 300, 300, 1, 2);
    expect(r.dS_vol).toBeCloseTo(R * Math.log(2), 10);
    expect(r.dS_temp).toBe(0);
  });
  it('soma as partes', () => {
    const r = variacaoEntropiaGasPerfeito(2, 2.5 * R, 300, 400, 1, 3);
    expect(r.dS_total).toBeCloseTo(r.dS_vol + r.dS_temp, 12);
  });
});

describe('ΔG = ΔH − TΔS e Gibbs–Helmholtz', () => {
  it('endotérmica com ΔS > 0: T de inversão = 400 K (96 kJ e 240 J/K)', () => {
    const r = energiaGibbsReacao(96000, 240, 300);
    expect(r.temperaturaInversao_K).toBeCloseTo(400, 9);
    expect(r.espontanea).toBe(false);
    expect(energiaGibbsReacao(96000, 240, 500).espontanea).toBe(true);
    expect(energiaGibbsReacao(96000, 240, 400).dG_J).toBeCloseTo(0, 6);
  });
  it('ΔH < 0 e ΔS > 0 sempre espontânea; ΔH > 0 e ΔS < 0 nunca', () => {
    for (const T of [100, 300, 1000]) {
      expect(energiaGibbsReacao(-1000, 10, T).espontanea).toBe(true);
      expect(energiaGibbsReacao(1000, -10, T).espontanea).toBe(false);
    }
    expect(energiaGibbsReacao(-1000, 10, 300).temperaturaInversao_K).toBeUndefined();
  });
  it('Gibbs–Helmholtz com ΔH e ΔS constantes reproduz ΔH − TΔS', () => {
    const dH = -92000, dS = -199;
    const g1 = dH - 298 * dS;
    expect(gibbsHelmholtz(g1, dH, 298, 500)).toBeCloseTo(dH - 500 * dS, 6);
  });
});

describe('G(p)', () => {
  it('gás: kJ/mol; condensada (água, 18 cm³/mol, 1→100 bar): < 0,3 kJ/mol', () => {
    const gas = dGmGasPerfeito(298, 1e5, 1e7);
    const liq = dGmCondensada(18e-6, 1e5, 1e7);
    expect(gas / 1000).toBeCloseTo(11.4, 1);
    expect(liq / 1000).toBeLessThan(0.3);
    expect(liq).toBeGreaterThan(0);
  });
});
