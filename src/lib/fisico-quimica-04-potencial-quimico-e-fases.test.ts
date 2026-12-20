import { describe, it, expect } from 'vitest';
import dados from '../data/fisico-quimica-04-potencial-quimico-e-fases.json';
import {
  R, ATM, SUBSTANCIAS, variacaoMuPressao, inclinacaoClapeyron, fronteiraSolidoLiquido, clausiusClapeyronPressao,
  efeitoPoynting, pontoTriplo, pontoCritico, pressaoVaporizacao, pressaoSublimacao, temperaturaFusao, faseEm,
  gerarDiagramaPT, sequenciaDeFases,
} from './fisico-quimica-04-potencial-quimico-e-fases';

describe('dados: fonte e revisão', () => {
  it('tem "revisao": "ia" e fontes com página', () => {
    expect(dados.revisao).toBe('ia');
    expect(dados.substancias.agua.fonte).toMatch(/p\. 124/);
    expect(dados.substancias.co2.fonte).toMatch(/p\. 120/);
    expect(dados.substancias.benzeno.fonte).toMatch(/p\. 125/);
  });
});

describe('livro: Atkins 8ª ed.', () => {
  const w = SUBSTANCIAS.agua;
  it('Exemplo 4.1 (p. 124): +1,97 (gelo) e +1,80 J/mol (água) para 1 bar', () => {
    expect(variacaoMuPressao(w.M_kg_mol, w.rho_solido_kg_m3, 1e5)).toBeCloseTo(1.97, 2);
    expect(variacaoMuPressao(w.M_kg_mol, w.rho_liquido_kg_m3, 1e5)).toBeCloseTo(1.80, 2);
  });
  it('Self-test 4.1: CO₂ líquido +1,87 e sólido +1,76 J/mol (o sólido se forma)', () => {
    const c = SUBSTANCIAS.co2;
    expect(variacaoMuPressao(c.M_kg_mol, c.rho_liquido_kg_m3, 1e5)).toBeCloseTo(1.87, 2);
    expect(variacaoMuPressao(c.M_kg_mol, c.rho_solido_kg_m3, 1e5)).toBeCloseTo(1.76, 2);
  });
  it('Ilustração 4.1: água, +10 bar a 298 K → p = 1,0073 p*', () => {
    expect(efeitoPoynting(1, 1.81e-5, 1e6, 298)).toBeCloseTo(1.0073, 4);
  });
  it('Self-test 4.2: benzeno, +100 bar a 25 °C → ≈ +43 %', () => {
    const b = SUBSTANCIAS.benzeno;
    const f = efeitoPoynting(1, b.M_kg_mol / b.rho_liquido_kg_m3, 1e7, 298.15);
    expect(f - 1).toBeCloseTo(0.43, 2);
  });
  it('Exemplo 4.2: Trouton 85 / 2,5e−2 = 3,4e3 Pa/K', () => {
    expect(inclinacaoClapeyron(85 * 373.15, 373.15, 0.025)).toBeCloseTo(3400, -1);
  });
  it('Ilustração 4.2: benzeno a 293 K ≈ 12 kPa (valor experimental 10 kPa)', () => {
    const b = SUBSTANCIAS.benzeno;
    expect(clausiusClapeyronPressao(101e3, 353, b.dH_vap_J_mol, 293) / 1000).toBeCloseTo(12, 0);
  });
});

describe('Clapeyron na fusão da água', () => {
  const w = SUBSTANCIAS.agua;
  const dV = w.M_kg_mol / w.rho_liquido_kg_m3 - w.M_kg_mol / w.rho_solido_kg_m3;
  it('ΔfusV < 0 e dp/dT < 0 (cerca de −13 MPa/K)', () => {
    expect(dV).toBeLessThan(0);
    const s = inclinacaoClapeyron(w.dH_fus_J_mol, 273.15, dV);
    expect(s).toBeLessThan(0);
    expect(s / 1e6).toBeCloseTo(-13.4, 0);
  });
  it('fronteira sólido–líquido: a 1000 bar a água funde ≈ 7 K abaixo', () => {
    const T = 273.15 - 7.4;
    expect(fronteiraSolidoLiquido(1e5, 273.15, w.dH_fus_J_mol, dV, T) / 1e5).toBeCloseTo(1000, -2);
  });
});

describe('diagrama p–T', () => {
  it('ramos convergem exatamente no ponto triplo e vaporização termina no crítico', () => {
    for (const c of ['agua', 'co2'] as const) {
      const d = gerarDiagramaPT(c), t = pontoTriplo(c), k = pontoCritico(c);
      expect(d.vaporizacao[0].p).toBeCloseTo(t.p, 6);
      expect(d.sublimacao[d.sublimacao.length - 1].p).toBeCloseTo(t.p, 6);
      expect(d.vaporizacao[d.vaporizacao.length - 1].T).toBeCloseTo(k.T, 6);
      expect(d.vaporizacao[d.vaporizacao.length - 1].p / k.p).toBeCloseTo(1, 6);
    }
  });
  it('CO₂ sublima a 194,7 K e 1 atm (Fig. 4.4)', () => {
    expect(pressaoSublimacao('co2', 194.7) / ATM).toBeCloseTo(1, 2);
  });
  it('sinal da fusão: água para a esquerda, CO₂ para a direita', () => {
    expect(temperaturaFusao('agua', 1e8)).toBeLessThan(273.16);
    expect(temperaturaFusao('co2', 1e8)).toBeGreaterThan(216.8);
  });
  it('CO₂ a 1 atm: sólido → gás (nunca líquido); a 310 K comprimindo → gás → supercrítico', () => {
    const aquecer = Array.from({ length: 120 }, (_, i) => ({ T: 180 + i, p: ATM }));
    expect(sequenciaDeFases('co2', aquecer)).toEqual(['solido', 'gas']);
    const comprimir = Array.from({ length: 91 }, (_, i) => ({ T: 310, p: (1 + i) * ATM }));
    expect(sequenciaDeFases('co2', comprimir)).toEqual(['gas', 'supercritico']);
  });
  it('CO₂ a 10 atm aquecido passa por sólido, líquido e gás', () => {
    const c = Array.from({ length: 140 }, (_, i) => ({ T: 180 + i, p: 10 * ATM }));
    expect(sequenciaDeFases('co2', c)).toEqual(['solido', 'liquido', 'gas']);
  });
  it('água a 1 atm: sólido a 260 K, líquido a 298 K, gás a 450 K', () => {
    expect(faseEm('agua', 260, ATM)).toBe('solido');
    expect(faseEm('agua', 298, ATM)).toBe('liquido');
    expect(faseEm('agua', 450, ATM)).toBe('gas');
  });
  it('água: sólido a 272 K sob 1 bar, líquido sob 1000 bar (anomalia)', () => {
    expect(faseEm('agua', 272.5, 1e5)).toBe('solido');
    expect(faseEm('agua', 272.5, 1e8)).toBe('liquido');
  });
  it('vaporização da água a 373 K dá ordem de 1 atm (ajuste por dois pontos)', () => {
    const r = pressaoVaporizacao('agua', 373.15) / ATM;
    expect(r).toBeGreaterThan(0.7); expect(r).toBeLessThan(1.6);
  });
  it('R = 8,314…', () => { expect(R).toBeCloseTo(8.314, 2); });
});
