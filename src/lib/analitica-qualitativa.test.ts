import { describe, expect, it } from 'vitest';
import { PH_GRUPO_II, PH_GRUPO_III, SULFETOS, concentracaoSulfetoLivre, phMinimoQuantitativo, quaisSulfetosPrecipitam } from './analitica-qualitativa';

const por = (ph: number) => Object.fromEntries(quaisSulfetosPrecipitam(ph).map((r) => [r.id, r]));

describe('[S²⁻] controlado pelo pH (Skoog, Eq. 11.42)', () => {
  it('pH 0,5 e H2S 0,10 mol/L dá ≈ 1,2×10⁻²¹', () => {
    expect(concentracaoSulfetoLivre(0.5)).toBeCloseTo(1.2e-21, 22);
  });
  it('cada unidade de pH muda [S²⁻] por 100×', () => {
    expect(concentracaoSulfetoLivre(3) / concentracaoSulfetoLivre(2)).toBeCloseTo(100, 6);
  });
  it('de pH 0,5 a pH 9 sobe 17 ordens de grandeza', () => {
    expect(Math.log10(concentracaoSulfetoLivre(9) / concentracaoSulfetoLivre(0.5))).toBeCloseTo(17, 6);
  });
});

describe('separação grupo II × grupo III', () => {
  it('em pH 0,5 só CuS, PbS e CdS precipitam, e de forma quantitativa', () => {
    const r = por(PH_GRUPO_II);
    for (const id of ['CuS', 'PbS', 'CdS']) {
      expect(r[id].precipita).toBe(true);
      expect(r[id].quantitativo).toBe(true);
    }
    for (const id of ['ZnS', 'FeS', 'MnS']) expect(r[id].precipita).toBe(false);
  });
  it('em pH 9 os seis precipitam quantitativamente', () => {
    const r = por(PH_GRUPO_III);
    for (const s of SULFETOS) expect(r[s.id].quantitativo).toBe(true);
  });
  it('o pH mínimo nunca diminui na ordem CuS ≤ CdS < ZnS < FeS < MnS', () => {
    const ph = ['CuS', 'CdS', 'ZnS', 'FeS', 'MnS'].map((id) => phMinimoQuantitativo(id)!);
    expect(ph[1]).toBeGreaterThanOrEqual(ph[0]);
    for (let i = 2; i < ph.length; i++) expect(ph[i]).toBeGreaterThan(ph[i - 1]);
  });
  it('a janela é estreita: com Kps do ZnS-β, o ZnS começa a precipitar um pouco acima de pH 0,5', () => {
    expect(por(0.5).ZnS.precipita).toBe(false);
    expect(por(1.0).ZnS.precipita).toBe(true);
  });
});
