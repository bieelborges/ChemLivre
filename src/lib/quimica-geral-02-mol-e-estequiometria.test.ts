import { describe, it, expect } from 'vitest';
import {
  calcularMassaMolar, converterMassaMolsParticulas, determinarFormulaEmpiricaEMolecular, verificarBalanceamento,
  resolverEstequiometriaLimitante, reagirParticulas, formulaParaTexto, equacaoTexto, umMol, REACOES, MASSAS_ATOMICAS, AVOGADRO,
} from './quimica-geral-02-mol-e-estequiometria';
import dados from '../data/quimica-geral-02-mol-e-estequiometria.json';

const M = (f: Record<string, number>) => calcularMassaMolar(f).massaMolar_g_mol;

describe('composição percentual (Brady, vol. 1, Ex. 2.10, p. 44)', () => {
  it('CHCl₃ dá 10,06 % C, 0,84 % H e 89,09 % Cl', () => {
    const c = calcularMassaMolar({ C: 1, H: 1, Cl: 3 }).composicaoPercentual;
    expect(c.C).toBeCloseTo(10.06, 1);
    expect(c.H).toBeCloseTo(0.84, 1);
    expect(c.Cl).toBeCloseTo(89.09, 1);
  });
  it('as porcentagens somam 100', () => {
    const c = calcularMassaMolar({ C: 12, H: 22, O: 11 }).composicaoPercentual;
    expect(Object.values(c).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 8);
  });
  it('controle plantado: elemento desconhecido lança erro', () => {
    expect(() => calcularMassaMolar({ Xx: 1 })).toThrow();
  });
});

describe('massa, mols e partículas', () => {
  it('1 mol de água tem N_A moléculas e cerca de 18,015 g', () => {
    const r = converterMassaMolsParticulas({ mols: 1, massaMolar_g_mol: M({ H: 2, O: 1 }) });
    expect(r.particulas).toBeCloseTo(AVOGADRO, -10);
    expect(r.massa_g).toBeCloseTo(18.015, 2);
  });
  it('ida e volta massa → partículas → massa', () => {
    const a = converterMassaMolsParticulas({ massa_g: 5, massaMolar_g_mol: 58.44 });
    const b = converterMassaMolsParticulas({ particulas: a.particulas, massaMolar_g_mol: 58.44 });
    expect(b.massa_g).toBeCloseTo(5, 10);
  });
  it('controle plantado: sem dado ou M ≤ 0 lança erro', () => {
    expect(() => converterMassaMolsParticulas({ massaMolar_g_mol: 18 })).toThrow();
    expect(() => converterMassaMolsParticulas({ mols: 1, massaMolar_g_mol: 0 })).toThrow();
  });
});

describe('fórmula empírica e molecular', () => {
  it('54,53 % C, 9,15 % H, 36,32 % O e M = 88,11 → C₂H₄O e C₄H₈O₂', () => {
    const r = determinarFormulaEmpiricaEMolecular({ C: 54.53, H: 9.15, O: 36.32 }, MASSAS_ATOMICAS, 88.11);
    expect(r.formulaEmpirica).toEqual({ C: 2, H: 4, O: 1 });
    expect(r.fatorMolecular).toBe(2);
    expect(r.formulaMolecular).toEqual({ C: 4, H: 8, O: 2 });
  });
  it('razão 1,5 pede multiplicador 2', () => {
    const r = determinarFormulaEmpiricaEMolecular({ Fe: 2 * 55.845, O: 3 * 15.9994 });
    expect(r.multiplicadorInteiro).toBe(2);
    expect(r.formulaEmpirica).toEqual({ Fe: 2, O: 3 });
  });
  it('os quatro compostos do arquivo de dados voltam à própria fórmula', () => {
    for (const c of dados.compostos_analise_elementar) {
      const pct = calcularMassaMolar(c.empirica).composicaoPercentual;
      const r = determinarFormulaEmpiricaEMolecular(pct, MASSAS_ATOMICAS, M(c.molecular));
      expect(r.formulaEmpirica, c.id).toEqual(c.empirica);
      expect(r.formulaMolecular, c.id).toEqual(c.molecular);
    }
  });
  it('controle plantado: razão que não fecha em inteiros pequenos lança erro', () => {
    expect(() => determinarFormulaEmpiricaEMolecular({ C: 12.0107 * 1.0, H: 1.00794 * 1.37 })).toThrow();
  });
});

describe('balanceamento', () => {
  it('as cinco reações do arquivo de dados estão balanceadas', () => {
    for (const r of REACOES) expect(verificarBalanceamento(r.reagentes, r.produtos).balanceada, r.id).toBe(true);
  });
  it('controle plantado: errar um coeficiente reprova só o elemento afetado', () => {
    const r = REACOES.find((x) => x.id === 'propano')!;
    const ruim = r.produtos.map((p) => (p.id === 'H2O' ? { ...p, coef: 3 } : p));
    const v = verificarBalanceamento(r.reagentes, ruim);
    expect(v.balanceada).toBe(false);
    expect(v.balancoPorElemento.C.esquerda).toBe(v.balancoPorElemento.C.direita);
    expect(v.balancoPorElemento.H.esquerda).not.toBe(v.balancoPorElemento.H.direita);
  });
});

describe('reagente limitante (Russell, vol. 1, Ex. 2.21, p. 100)', () => {
  const MH2 = M({ H: 2 });
  const MO2 = M({ O: 2 });
  const MH2O = M({ H: 2, O: 1 });
  it('3,65 g de H₂ com 26,7 g de O₂: O₂ limita', () => {
    const r = resolverEstequiometriaLimitante(
      [{ id: 'H2', coef: 2, massa_g: 3.65, massaMolar: MH2 }, { id: 'O2', coef: 1, massa_g: 26.7, massaMolar: MO2 }],
      [{ id: 'H2O', coef: 2, massaMolar: MH2O }],
    );
    expect(r.limitanteId).toBe('O2');
    expect(r.rendimentoTeorico_g).toBeCloseTo(30.0, 0);
    expect(r.excessoPorReagente_g.O2).toBe(0);
    expect(r.excessoPorReagente_g.H2).toBeGreaterThan(0);
  });
  it('2 Al + 3 Br₂ → 2 AlBr₃: Br₂ limita e o rendimento é cerca de 80 %', () => {
    const r = resolverEstequiometriaLimitante(
      [{ id: 'Al', coef: 2, massa_g: 10.8, massaMolar: M({ Al: 1 }) }, { id: 'Br2', coef: 3, massa_g: 79.9, massaMolar: M({ Br: 2 }) }],
      [{ id: 'AlBr3', coef: 2, massaMolar: M({ Al: 1, Br: 3 }) }],
      71.2,
    );
    expect(r.limitanteId).toBe('Br2');
    expect(r.rendimentoTeorico_g).toBeCloseTo(88.9, 0);
    expect(r.rendimentoPercentual!).toBeCloseTo(80.1, 0);
  });
  it('N₂ 42,0 g pede cerca de 9,07 g de H₂ sem sobra', () => {
    const mH2 = (42.0 / M({ N: 2 })) * 3 * MH2;
    expect(mH2).toBeCloseTo(9.07, 1);
    const r = resolverEstequiometriaLimitante(
      [{ id: 'N2', coef: 1, massa_g: 42.0, massaMolar: M({ N: 2 }) }, { id: 'H2', coef: 3, massa_g: mH2, massaMolar: MH2 }],
      [{ id: 'NH3', coef: 2, massaMolar: M({ N: 1, H: 3 }) }],
    );
    expect(r.excessoPorReagente_g.N2).toBeCloseTo(0, 8);
    expect(r.excessoPorReagente_g.H2).toBeCloseTo(0, 8);
  });
  it('controle plantado: reagente com massa zero dá rendimento teórico zero e percentual nulo', () => {
    const r = resolverEstequiometriaLimitante(
      [{ id: 'H2', coef: 2, massa_g: 0, massaMolar: MH2 }, { id: 'O2', coef: 1, massa_g: 10, massaMolar: MO2 }],
      [{ id: 'H2O', coef: 2, massaMolar: MH2O }],
      5,
    );
    expect(r.limitanteId).toBe('H2');
    expect(r.rendimentoTeorico_g).toBe(0);
    expect(r.rendimentoPercentual).toBeNull();
  });
});

describe('partículas inteiras', () => {
  it('6 CO + 5 O₂ → 6 CO₂ e sobram 2 O₂ (contagem do desenho)', () => {
    const r = reagirParticulas([{ id: 'CO', coef: 2, n: 6 }, { id: 'O2', coef: 1, n: 5 }], [{ id: 'CO2', coef: 2 }]);
    expect(r.limitanteId).toBe('CO');
    expect(r.formados.CO2).toBe(6);
    expect(r.restos).toEqual({ CO: 0, O2: 2 });
  });
  it('átomos se conservam: sobra de A mais o que foi gasto é o que havia', () => {
    const r = reagirParticulas([{ id: 'N2', coef: 1, n: 7 }, { id: 'H2', coef: 3, n: 10 }], [{ id: 'NH3', coef: 2 }]);
    expect(r.eventos).toBe(3);
    expect(r.restos.N2 + r.eventos).toBe(7);
    expect(r.restos.H2 + r.eventos * 3).toBe(10);
  });
});

describe('textos e um mol', () => {
  it('fórmulas na ordem dada e equação com coeficientes', () => {
    expect(formulaParaTexto({ H: 2, O: 2 })).toBe('H₂O₂');
    expect(formulaParaTexto({ C: 1, H: 1, Cl: 3 })).toBe('CHCl₃');
    expect(equacaoTexto(REACOES.find((r) => r.id === 'amonia')!)).toBe('N₂ + 3 H₂ → 2 NH₃');
  });
  it('1 mol: mesma contagem, massas e volumes muito diferentes', () => {
    const fe = umMol('ferro'), ac = umMol('sacarose');
    expect(fe.particulas).toBe(ac.particulas);
    expect(ac.massa_g).toBeGreaterThan(5 * fe.massa_g);
    expect(ac.volume_cm3).toBeGreaterThan(20 * fe.volume_cm3);
    expect(() => umMol('xx')).toThrow();
  });
  it('toda entrada de dados tem revisão "ia" e fonte', () => {
    for (const l of [dados.reacoes_estequiometricas, dados.compostos_analise_elementar]) for (const e of l) { expect(e.revisao).toBe('ia'); expect(e.fonte.length).toBeGreaterThan(5); }
    for (const e of dados.escalas_de_mol) { expect(e.revisao).toBe('ia'); expect(e.fonte_densidade.length).toBeGreaterThan(5); }
  });
});
