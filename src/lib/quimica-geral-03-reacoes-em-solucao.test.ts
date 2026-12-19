import { describe, it, expect } from 'vitest';
import {
  calcularMolaridade, resolverDiluicao, misturarSolucoesMesmoSoluto, titulacaoEstequiometrica, estadoTitulacao,
  solubilidade, formulaSal, equacaoPrecipitacao, preverPrecipitacao, verificarBalancoIonico, ionsDepois, brilhoRelativo, IONS,
} from './quimica-geral-03-reacoes-em-solucao';
import dados from '../data/quimica-geral-03-reacoes-em-solucao.json';

describe('molaridade', () => {
  it('0,500 mol em 250 mL dá 2,00 mol/L', () => {
    expect(calcularMolaridade({ mols: 0.5, volume_L: 0.25 }).molaridade_mol_L).toBeCloseTo(2, 10);
  });
  it('por massa: 5,844 g de NaCl (58,44 g/mol) em 0,500 L dá 0,200 mol/L', () => {
    expect(calcularMolaridade({ massa_g: 5.844, massaMolar_g_mol: 58.44, volume_L: 0.5 }).molaridade_mol_L).toBeCloseTo(0.2, 10);
  });
  it('controle plantado: volume zero ou dado faltando lança erro', () => {
    expect(() => calcularMolaridade({ mols: 1, volume_L: 0 })).toThrow();
    expect(() => calcularMolaridade({ volume_L: 1 })).toThrow();
  });
});

describe('diluição C1V1 = C2V2', () => {
  it('250,0 mL a 0,150 mol/L a partir de 2,40 mol/L pedem 15,625 mL', () => {
    const r = resolverDiluicao({ c1: 2.4, c2: 0.15, v2_mL: 250 });
    expect(r.v1_mL).toBeCloseTo(15.625, 8);
    expect(r.fatorDiluicao).toBeCloseTo(16, 8);
    expect(r.volumeSolventeAdicionado_mL).toBeCloseTo(234.375, 8);
  });
  it('os mols de soluto antes e depois são iguais', () => {
    const r = resolverDiluicao({ c1: 1.2, v1_mL: 10, v2_mL: 60 });
    expect(r.c1 * r.v1_mL).toBeCloseTo(r.c2 * r.v2_mL, 10);
    expect(r.c2).toBeCloseTo(0.2, 10);
  });
  it('controle plantado: V2 < V1 ou C2 > C1 é concentração impossível', () => {
    expect(() => resolverDiluicao({ c1: 1, v1_mL: 100, v2_mL: 50 })).toThrow(/impossível/);
    expect(() => resolverDiluicao({ c1: 1, c2: 2, v1_mL: 10 })).toThrow(/impossível/);
  });
  it('exige exatamente três grandezas', () => {
    expect(() => resolverDiluicao({ c1: 1, c2: 0.5 })).toThrow();
    expect(() => resolverDiluicao({ c1: 1, c2: 0.5, v1_mL: 1, v2_mL: 2 })).toThrow();
  });
});

describe('mistura do mesmo soluto', () => {
  it('100 mL a 0,50 + 300 mL a 0,10 dão 0,20 mol/L em 400 mL', () => {
    const r = misturarSolucoesMesmoSoluto([{ c_mol_L: 0.5, v_mL: 100 }, { c_mol_L: 0.1, v_mL: 300 }]);
    expect(r.cFinal_mol_L).toBeCloseTo(0.2, 10);
    expect(r.vTotal_mL).toBe(400);
    expect(r.molsTotais).toBeCloseTo(0.08, 10);
  });
  it('lista vazia lança erro', () => expect(() => misturarSolucoesMesmoSoluto([])).toThrow());
});

describe('titulação estequiométrica', () => {
  it('H₂SO₄ + 2 NaOH: 25,00 mL de NaOH 0,1000 mol/L neutralizam 20,00 mL de H₂SO₄ 0,0625 mol/L', () => {
    const r = titulacaoEstequiometrica({ cTitulante_mol_L: 0.1, vTitulante_mL: 25, vAnalito_mL: 20, coefTitulante: 2, coefAnalito: 1 });
    expect(r.cAnalito_mol_L).toBeCloseTo(0.0625, 10);
    expect(r.molsTitulante).toBeCloseTo(2.5e-3, 12);
  });
  it('razão 1:1 dá o dobro da concentração da razão 1:2 (o erro típico da questão 4)', () => {
    const a = titulacaoEstequiometrica({ cTitulante_mol_L: 0.125, vTitulante_mL: 32.48, vAnalito_mL: 20, coefTitulante: 1, coefAnalito: 1 });
    const b = titulacaoEstequiometrica({ cTitulante_mol_L: 0.125, vTitulante_mL: 32.48, vAnalito_mL: 20, coefTitulante: 2, coefAnalito: 1 });
    expect(a.cAnalito_mol_L).toBeCloseTo(0.2030, 4);
    expect(b.cAnalito_mol_L).toBeCloseTo(0.1015, 4);
  });
  it('estado: antes, equivalência e depois', () => {
    const base = { cTitulante_mol_L: 0.1, cAnalito_mol_L: 0.05, vAnalito_mL: 25, coefTitulante: 2, coefAnalito: 1 };
    expect(estadoTitulacao({ ...base, vTitulante_mL: 10 }).estado).toBe('antes');
    expect(estadoTitulacao({ ...base, vTitulante_mL: 25 }).estado).toBe('equivalencia');
    expect(estadoTitulacao({ ...base, vTitulante_mL: 26 }).estado).toBe('depois');
    expect(estadoTitulacao({ ...base, vTitulante_mL: 0 }).vEquivalencia_mL).toBeCloseTo(25, 10);
  });
  it('as três titulações dos dados têm equivalência em volume razoável e conhecido', () => {
    const veq = dados.titulacoes.map((t) => estadoTitulacao({ cTitulante_mol_L: dados.c_titulante_mol_L, vTitulante_mL: 0, cAnalito_mol_L: t.c_analito_mol_L, vAnalito_mL: t.v_analito_mL, coefTitulante: t.coef_titulante, coefAnalito: t.coef_analito }).vEquivalencia_mL);
    expect(veq[0]).toBeCloseTo(20, 8);
    expect(veq[1]).toBeCloseTo(25, 8);
    expect(veq[2]).toBeCloseTo(24, 8);
  });
});

describe('regras de solubilidade (Brady, vol. 1, p. 194–195)', () => {
  it.each([
    ['Na+', 'Cl-', 'soluvel'], ['K+', 'CO32-', 'soluvel'], ['NH4+', 'PO43-', 'soluvel'], ['Ag+', 'NO3-', 'soluvel'],
    ['Ag+', 'Cl-', 'insoluvel'], ['Pb2+', 'I-', 'insoluvel'], ['Pb2+', 'Cl-', 'pouco'], ['Cu2+', 'Cl-', 'soluvel'],
    ['Ba2+', 'SO42-', 'insoluvel'], ['Ca2+', 'SO42-', 'pouco'], ['Fe3+', 'SO42-', 'soluvel'],
    ['Fe3+', 'OH-', 'insoluvel'], ['Ba2+', 'OH-', 'soluvel'], ['Ca2+', 'OH-', 'pouco'], ['Ca2+', 'CO32-', 'insoluvel'], ['Cu2+', 'PO43-', 'insoluvel'],
  ])('%s + %s → %s', (c, a, esperado) => {
    expect(solubilidade(c, a).classe).toBe(esperado);
  });
  it('controle plantado: par inválido lança erro', () => {
    expect(() => solubilidade('Cl-', 'Na+')).toThrow();
  });
  it('as 8 regras estão nos dados, numeradas de 1 a 8', () => {
    expect(dados.regras_solubilidade.map((r) => r.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe('fórmula do sal e equação de precipitação', () => {
  it('cruzamento de cargas', () => {
    expect(formulaSal('Pb2+', 'I-').texto).toBe('PbI₂');
    expect(formulaSal('Fe3+', 'SO42-').texto).toBe('Fe₂(SO₄)₃');
    expect(formulaSal('Ca2+', 'PO43-').texto).toBe('Ca₃(PO₄)₂');
    expect(formulaSal('Ba2+', 'SO42-').texto).toBe('BaSO₄');
    expect(formulaSal('NH4+', 'CO32-').texto).toBe('(NH₄)₂CO₃');
  });
  it('equação líquida com coeficientes', () => {
    expect(equacaoPrecipitacao('Pb2+', 'I-')).toBe('Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s)');
  });
});

describe('previsão de precipitação', () => {
  it('Pb(NO₃)₂ + KI: PbI₂ precipita; K⁺ e NO₃⁻ são espectadores', () => {
    const r = preverPrecipitacao([{ cation: 'Pb2+', anion: 'NO3-' }, { cation: 'K+', anion: 'I-' }]);
    expect(r.precipita).toBe(true);
    expect(r.solidos.map((s) => s.formula)).toEqual(['PbI₂']);
    expect([...r.espectadores].sort()).toEqual(['K+', 'NO3-']);
    expect(r.equacaoIonicaLiquida).toBe('Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s)');
  });
  it('Ba(NO₃)₂ + K₂SO₄ (questão 3): BaSO₄ precipita', () => {
    const r = preverPrecipitacao([{ cation: 'Ba2+', anion: 'NO3-' }, { cation: 'K+', anion: 'SO42-' }]);
    expect(r.solidos[0].formula).toBe('BaSO₄');
    expect([...r.espectadores].sort()).toEqual(['K+', 'NO3-']);
  });
  it('controle plantado: NaNO₃ + KCl não precipita e nenhum íon é consumido', () => {
    const r = preverPrecipitacao([{ cation: 'Na+', anion: 'NO3-' }, { cation: 'K+', anion: 'Cl-' }]);
    expect(r.precipita).toBe(false);
    expect(r.espectadores).toHaveLength(4);
    expect(r.equacaoIonicaLiquida).toBe('');
  });
  it('AgNO₃ em excesso + CaCl₂: só AgCl precipita; Ca²⁺ e NO₃⁻ ficam', () => {
    const r = preverPrecipitacao([{ cation: 'Ag+', anion: 'NO3-' }, { cation: 'Ca2+', anion: 'Cl-' }]);
    expect(r.solidos.map((s) => s.formula)).toEqual(['AgCl']);
    expect([...r.espectadores].sort()).toEqual(['Ca2+', 'NO3-']);
  });
  it('sal pouco solúvel não conta como precipitado, mas é listado', () => {
    const r = preverPrecipitacao([{ cation: 'Pb2+', anion: 'NO3-' }, { cation: 'Na+', anion: 'Cl-' }]);
    expect(r.precipita).toBe(false);
    expect(r.poucoSoluveis).toEqual(['PbCl₂']);
  });
});

describe('dados das reações aquosas', () => {
  it.each(dados.reacoes.map((r) => [r.id, r] as const))('%s: equação líquida balanceada em átomos e carga', (_id, r) => {
    expect(verificarBalancoIonico(r.liquida.reagentes, r.liquida.produtos).balanceada).toBe(true);
  });
  it.each(dados.reacoes.map((r) => [r.id, r] as const))('%s: depois = só espectadores, com quantidade ≥ 0', (_id, r) => {
    const depois = ionsDepois(r).filter((x) => x.n !== 0);
    expect(depois.every((x) => x.n > 0)).toBe(true);
    expect(depois.map((x) => x.id).sort()).toEqual([...r.espectadores].sort());
  });
  it('as reações de precipitação coincidem com o modelo de solubilidade', () => {
    for (const r of dados.reacoes.filter((x) => x.tipo === 'precipitacao')) {
      const [c, a] = r.liquida.reagentes.map((x) => x.id);
      expect(solubilidade(c, a).classe).toBe('insoluvel');
    }
  });
  it('controle plantado: equação sem balanço de carga é reprovada', () => {
    expect(verificarBalancoIonico([{ id: 'Ag+', coef: 1 }, { id: 'Cl-', coef: 2 }], [{ id: 'AgCl', coef: 1 }]).balanceada).toBe(false);
  });
  it('todo íon usado nos dados existe e tem carga ≠ 0', () => {
    expect(IONS.every((i) => i.carga !== 0)).toBe(true);
  });
  it('todo dado tem fonte e revisão "ia"', () => {
    for (const r of [...dados.reacoes, ...dados.solutos_condutividade, ...dados.titulacoes]) {
      expect(r.fonte.length).toBeGreaterThan(3);
      expect(r.revisao).toBe('ia');
    }
  });
});

describe('condutividade', () => {
  it('brilho: forte 1, fraco quase 0, não eletrólito 0', () => {
    const b = Object.fromEntries(dados.solutos_condutividade.map((s) => [s.id, brilhoRelativo(s.percentual_ionizado)]));
    expect(b.NaCl).toBe(1);
    expect(b.acetico).toBeCloseTo(0.0042, 6);
    expect(b.sacarose).toBe(0);
  });
});
