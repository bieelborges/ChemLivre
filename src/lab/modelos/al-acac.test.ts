import { describe, expect, it } from 'vitest';
import d from '../../data/lab/al-acac3-bancada.json';
import { MM, RHO_HACAC, recristalizar, teoricoSintese, volumeBaseEquivalente, rendimento } from './al-acac-sintese';
import { alfaAcac, curvaBase, fracaoComplexo, phComBase, phParaFracao, volumeDoSalto, type ParamsBase } from './al-acac-equilibrio';
import { COMPARACAO, eecc, ocupacaoOctaedrica } from './al-acac-comparacao';

const S = d.simulacao;
const R = d.sintese.reagentes;
const ENT = { mSal_g: R[0].massa_g!, vHacac_mL: R[1].volume_mL! };
const T = teoricoSintese(ENT);
const V0 = R[0].volume_agua_mL! + R[1].volume_mL!;
// escala massa de sal, Hacac e água juntos (mesma proporção do roteiro)
const base = (mSal: number): ParamsBase => {
  const f = mSal / ENT.mSal_g, V = V0 * f;
  const nAl = mSal / MM.nitratoNona, nL = (ENT.vHacac_mL * f * RHO_HACAC) / MM.Hacac;
  return { pKa: S.pKa_Hacac_didatico, log_beta3: S.log_beta3_didatico, cAl: nAl / (V / 1000), cL: nL / (V / 1000), V0_mL: V, cNH3: R[2].c_mol_L!, pKaNH4: d.equilibrio.pKa_NH4.valor };
};

describe('massas molares', () => {
  it('Al(acac)3 ≈ 324,3 g/mol; nitrato nona ≈ 375,1', () => {
    expect(MM.AlAcac3).toBeCloseTo(324.31, 1);
    expect(MM.nitratoNona).toBeCloseTo(375.13, 1);
    expect(MM.Hacac).toBeCloseTo(100.117, 2);
  });
});

describe('estequiometria', () => {
  it('Al é o limitante e o teórico é ≈ 2,59 g', () => {
    expect(T.limitante).toBe('Al(NO₃)₃·9H₂O');
    expect(T.teorico_g).toBeCloseTo(2.593, 2);
    expect(T.razaoHacacPorAl).toBeGreaterThan(3);
  });
  it('mais Hacac não muda o teórico; menos Hacac troca o limitante', () => {
    expect(teoricoSintese({ ...ENT, vHacac_mL: 5 }).teorico_g).toBeCloseTo(T.teorico_g, 6);
    expect(teoricoSintese({ ...ENT, vHacac_mL: 1 }).limitante).toBe('acetilacetona');
  });
  it('rendimento e recristalização', () => {
    expect(rendimento(2.0, 2.5)).toBeCloseTo(80, 6);
    expect(recristalizar(2, 0.85)).toBeCloseTo(1.7, 6);
    expect(() => recristalizar(2, 1.2)).toThrow();
  });
  it('base equivalente = 3 mol por Al', () => {
    expect(volumeBaseEquivalente(T.nAl, 2)).toBeCloseTo((3 * T.nAl) / 2 * 1000, 6);
  });
});

describe('equilíbrio ácido-base e formação do complexo', () => {
  it('α = 0,5 em pH = pKa; cresce com o pH', () => {
    expect(alfaAcac(9, 9)).toBeCloseTo(0.5, 9);
    expect(alfaAcac(7, 9)).toBeLessThan(alfaAcac(8, 9));
  });
  it('fração de complexo cresce com o pH e é ~1 em pH 7–8', () => {
    const p = base(3);
    const xs = [1, 2, 3, 4, 5, 6, 7, 8].map((pH) => fracaoComplexo(pH, p));
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThanOrEqual(xs[i - 1] - 1e-9);
    expect(xs[0]).toBeLessThan(0.5);
    expect(xs[6]).toBeGreaterThan(0.99);
  });
  it('pH de 99% de complexo fica na faixa neutra e é consistente', () => {
    const p = base(3);
    const ph = phParaFracao(0.99, p);
    expect(ph).toBeGreaterThan(3);
    expect(ph).toBeLessThan(7);
    expect(fracaoComplexo(ph, p)).toBeGreaterThanOrEqual(0.99 - 1e-6);
    expect(fracaoComplexo(ph - 0.3, p)).toBeLessThan(0.99);
  });
  it('sem base, o pH fica ácido; com a base equivalente, passa de 7', () => {
    const p = base(3);
    expect(phComBase(0, p)).toBeLessThan(3.5);
    const veq = volumeBaseEquivalente(T.nAl, p.cNH3);
    expect(phComBase(veq * 1.02, p)).toBeGreaterThan(6);
    expect(phComBase(veq * 1.2, p)).toBeGreaterThan(phComBase(veq * 0.8, p));
  });
  it('pH sobe com a base (monótono)', () => {
    const c = curvaBase(base(3), 16, 64);
    for (let i = 1; i < c.length; i++) expect(c[i].pH).toBeGreaterThanOrEqual(c[i - 1].pH - 1e-6);
  });
  it('volume do salto ≈ equivalente (erro < 5%)', () => {
    const p = base(3);
    const veq = volumeBaseEquivalente(T.nAl, p.cNH3);
    const v = volumeDoSalto(curvaBase(p, 20, 200));
    expect(Math.abs(v - veq) / veq).toBeLessThan(0.05);
  });
  it('volume do salto × massa de sal é reta (R² > 0,99)', async () => {
    const { regressaoLinear } = await import('./espectro');
    const pts = [2, 3, 4].map((m) => {
      const p = base(m);
      return { x: m, y: volumeDoSalto(curvaBase(p, 24, 240)) };
    });
    expect(regressaoLinear(pts).r2).toBeGreaterThan(0.99);
  });
});

describe('d⁰ × d⁶', () => {
  it('ocupações e EECC', () => {
    expect(ocupacaoOctaedrica(6, true)).toEqual({ t2g: 6, eg: 0, desemparelhados: 0 });
    expect(ocupacaoOctaedrica(6, false).desemparelhados).toBe(4);
    expect(eecc(0, true)).toBeCloseTo(0, 9);
    expect(eecc(6, true)).toBeCloseTo(-2.4, 9);
    expect(eecc(6, false)).toBeCloseTo(-0.4, 9);
  });
  it('tabela comparativa reaproveita dados da bancada 1', () => {
    const al = COMPARACAO.find((c) => c.id === 'Al')!, co = COMPARACAO.find((c) => c.id === 'Co')!;
    expect(al.eecc_Do).toBe(0);
    expect(co.eecc_Do).toBeCloseTo(-2.4, 9);
    expect(co.massaMolar).toBeCloseTo(356.26, 1);
  });
});
