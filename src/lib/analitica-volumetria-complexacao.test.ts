// Testes do modelo do módulo 8 (titulação com EDTA). Páginas = cabeçalhos da cópia em espanhol de Skoog et al., 8ª ed., Cap. 17.
import { describe, it, expect } from 'vitest';
import {
  ALFA4_FIG_17_4, EXEMPLOS, CATIONS, ERIOCROMO, KA_EDTA, K_MIN, alfa4Edta, alfasEdta, alfaMNh3, alfaMetalComAuxiliar, BETAS_ZN_NH3, kmy, constanteCondicional,
  phMinimoSatisfatorio, titulaveisEmPh, razaoHidroxido, vEquivalencia, pMEmVolume, curvaTitulacaoEdta, saltoDePM, nitidezDoSalto, cTLivreMisto,
  metaisLivresNaMistura, coresEriocromo, pMCentroDaFaixa, pMEtapas, curvaEtapas, vEquivalenciaEtapas, durezaMgCaCO3PorLitro, MM_CACO3, mascaramentoSequencial,
} from './analitica-volumetria-complexacao';

const pontoEm = (c: { v: number; pM: number }[], v: number) => c.reduce((a, b) => (Math.abs(b.v - v) < Math.abs(a.v - v) ? b : a));

describe('α4 do EDTA (Eq. 17.26–17.27, p. 471; Fig. 17.4, p. 472)', () => {
  it('reproduz a planilha da Fig. 17.4 (2 algarismos) de pH 1 a 14', () => {
    for (const [ph, a] of ALFA4_FIG_17_4) expect(Math.abs(alfa4Edta(ph) / a - 1), `pH ${ph}`).toBeLessThan(0.02);
  });
  it('Ex. 17.1 (p. 472): [Y⁴⁻] = 0,35 × 0,0200 = 7,0 × 10⁻³ M em pH 10', () => {
    expect(alfa4Edta(10) * EXEMPLOS.ex_17_1.cEdta).toBeCloseTo(EXEMPLOS.ex_17_1.Y4, 3);
  });
  it('as cinco frações somam 1 e H₂Y²⁻ domina em pH 3–6 (p. 466)', () => {
    for (const ph of [0, 2, 5, 9, 12]) expect(alfasEdta(ph).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    for (const ph of [3.5, 4.5, 5.5]) { const a = alfasEdta(ph); expect(a[2]).toBe(Math.max(...a)); }
  });
  it('CONTROLE PLANTADO: constantes na ordem trocada NÃO dão 0,35 em pH 10', () => {
    expect(Math.abs(alfa4Edta(10, [...KA_EDTA].reverse()) - 0.35)).toBeGreaterThan(0.1);
  });
});

describe('constante condicional e pH mínimo', () => {
  it('Tab. 17.3 (p. 470) e Fig. 17.6 (p. 478): K\'CaY = 1,75 × 10¹⁰ e K\'MgY = 1,72 × 10⁸ em pH 10', () => {
    expect(constanteCondicional(kmy('Ca'), 10) / 1.75e10).toBeCloseTo(1, 1);
    expect(constanteCondicional(kmy('Mg'), 10) / 1.72e8).toBeCloseTo(1, 1);
  });
  it('Ex. 17.2 (p. 473): NiY²⁻ 0,0150 M, K\' = 1,05 × 10⁸ (pH 3) e 2,27 × 10¹⁶ (pH 8); [Ni²⁺] = 1,2 × 10⁻⁵ e 8,1 × 10⁻¹⁰ M', () => {
    const e = EXEMPLOS.ex_17_2;
    for (const [ph, ref] of [[3, e.pH3], [8, e.pH8]] as const) {
      const k = constanteCondicional(kmy('Ni'), ph);
      expect(Math.abs(k / ref.Kcond - 1), `pH ${ph}`).toBeLessThan(0.1);
      expect(Math.abs(Math.sqrt(e.cNiY / k) / ref.Ni - 1)).toBeLessThan(0.07);
    }
  });
  it('p. 478 (Fig. 17.7): o Ca²⁺ pede pH perto de 8; o critério 10⁸ dá cerca de 7,5, o de 10⁶ daria 6 (por isso 10⁸ é o padrão)', () => {
    const p8 = phMinimoSatisfatorio(kmy('Ca'), K_MIN)!;
    const p6 = phMinimoSatisfatorio(kmy('Ca'), 1e6)!;
    expect(p8).toBeGreaterThan(7.2); expect(p8).toBeLessThan(8);
    expect(p6).toBeGreaterThan(5.8); expect(p6).toBeLessThan(6.2);
  });
  it('p. 488: Fe³⁺ perto de pH 1 sem os bivalentes; Zn²⁺ e Cd²⁺ em pH 7 sem Mg²⁺', () => {
    expect(phMinimoSatisfatorio(kmy('Fe3'))!).toBeLessThan(1.5);
    const em1 = titulaveisEmPh(1.5);
    expect(em1).toContain('Fe3'); expect(em1).not.toContain('Ca'); expect(em1).not.toContain('Zn');
    const em7 = titulaveisEmPh(7);
    expect(em7).toContain('Zn'); expect(em7).toContain('Cd'); expect(em7).not.toContain('Mg');
  });
  it('o pH mínimo cresce quando log K cai (Mg > Ca > Zn > Fe³⁺)', () => {
    const f = (id: string) => phMinimoSatisfatorio(kmy(id))!;
    expect(f('Mg')).toBeGreaterThan(f('Ca')); expect(f('Ca')).toBeGreaterThan(f('Zn')); expect(f('Zn')).toBeGreaterThan(f('Fe3'));
  });
  it('a Tab. 17.3 tem 18 cátions e nenhum Bi³⁺', () => {
    expect(CATIONS).toHaveLength(18);
    expect(CATIONS.some((c) => c.id.startsWith('Bi'))).toBe(false);
  });
  it('hidróxidos (Apêndice 2): Zn(OH)₂ precipita em pH 9 sem NH₃ (c = 0,005 M) e não com 0,100 M de NH₃; Fe³⁺ só abaixo de pH ~2', () => {
    expect(razaoHidroxido('Zn', 9, 0.005)!).toBeGreaterThan(1);
    expect(razaoHidroxido('Zn', 9, 0.005, alfaMNh3('Zn', 0.1))!).toBeLessThan(1);
    expect(razaoHidroxido('Fe3', 1, 0.005)!).toBeLessThan(1);
    expect(razaoHidroxido('Fe3', 3, 0.005)!).toBeGreaterThan(1);
    expect(razaoHidroxido('Ag', 9, 0.005)).toBeNull();
  });
});

describe('curva pM exata', () => {
  it('Ex. 17.3 (p. 474): 50 mL de Ni²⁺ 0,0300 M + 50 mL de EDTA 0,0500 M em pH 3 → [Ni²⁺] = 1,4 × 10⁻⁸ M', () => {
    const e = EXEMPLOS.ex_17_3;
    const k = constanteCondicional(kmy('Ni'), e.pH);
    const pM = pMEmVolume(e.cNi, e.vNi, e.cEdta, k, e.vEdta);
    expect(Math.abs(10 ** -pM / e.Ni - 1)).toBeLessThan(0.08);
  });
  it('Ex. 17.4 (p. 475–477): Ca²⁺ 0,00500 M com EDTA 0,0100 M, pH 10 (K\' = 1,75 × 10¹⁰), contas do texto refeitas', () => {
    const e = EXEMPLOS.ex_17_4;
    const K = e.Kcond;
    const pca = (v: number) => pMEmVolume(e.cCa, e.vCa, e.cEdta, K, v);
    expect(pca(0)).toBeCloseTo(-Math.log10(0.005), 9);
    expect(pca(5)).toBeCloseTo(-Math.log10((50 * 0.005 - 5 * 0.01) / 55), 3); // 3,64 × 10⁻³ M
    expect(pca(25)).toBeCloseTo(-Math.log10(Math.sqrt((50 * 0.005) / 75 / K)), 2); // raiz de c_CaY/K'
    expect(pca(25)).toBeCloseTo(e.pCaEq, 1);
    const cCaY = (50 * 0.005) / 76, cEdtaLivre = (26 * 0.01 - 50 * 0.005) / 76;
    expect(pca(26)).toBeCloseTo(-Math.log10(cCaY / (cEdtaLivre * K)), 2);
  });
  it('Recuadro 17.5 (p. 481–483): Zn²⁺ em tampão NH₃ 0,100 M, pH 9 → αM = 1,17 × 10⁻⁵, K\'\' = 1,9 × 10¹⁰, pZn = 8,08; 11,31; 14,51', () => {
    const r = EXEMPLOS.recuadro_17_5;
    const aM = alfaMNh3('Zn', r.NH3);
    expect(Math.abs(aM / r.alfaM - 1)).toBeLessThan(0.01);
    const k = constanteCondicional(kmy('Zn'), r.pH, aM);
    expect(Math.abs(k / r.Kcond2 - 1)).toBeLessThan(0.06);
    for (const [v, ref] of Object.entries(r.pZn)) expect(pMEmVolume(r.cZn, r.vZn, r.cEdta, k, Number(v), aM), `${v} mL`).toBeCloseTo(ref, 1);
  });
  it('Fig. 17.10 (p. 480–481): mais NH₃ sobe o pZn ANTES do PE e não mexe depois: o salto encolhe', () => {
    const r = EXEMPLOS.recuadro_17_5;
    const pzn = (nh3: number, v: number) => { const a = alfaMNh3('Zn', nh3); return pMEmVolume(r.cZn, r.vZn, r.cEdta, constanteCondicional(kmy('Zn'), 9, a), v, a); };
    expect(pzn(0.5, 20)).toBeGreaterThan(pzn(0.1, 20) + 1);
    expect(pzn(0.1, 20)).toBeGreaterThan(pzn(0.01, 20) + 1);
    expect(pzn(0.5, 30)).toBeCloseTo(pzn(0.01, 30), 2);
    const salto = (nh3: number) => { const a = alfaMNh3('Zn', nh3); return saltoDePM(r.cZn, r.vZn, r.cEdta, constanteCondicional(kmy('Zn'), 9, a), a); };
    expect(salto(0.5)).toBeLessThan(salto(0.1)); expect(salto(0.1)).toBeLessThan(salto(0.01)); expect(salto(0.01)).toBeLessThan(salto(0));
  });
  it('CONTROLE PLANTADO: ignorar o αM (K\'\' sem αM) erra o pZn do Recuadro 17.5 em mais de 3 unidades antes do PE', () => {
    const r = EXEMPLOS.recuadro_17_5;
    const errado = pMEmVolume(r.cZn, r.vZn, r.cEdta, constanteCondicional(kmy('Zn'), 9), 20);
    expect(Math.abs(errado - r.pZn['20'])).toBeGreaterThan(3);
  });
  it('Fig. 17.6 (p. 478) e Fig. 17.7: o salto do Ca²⁺ é maior que o do Mg²⁺ e encolhe com a queda do pH', () => {
    const s = (id: string, ph: number) => saltoDePM(0.005, 50, 0.01, constanteCondicional(kmy(id), ph));
    expect(s('Ca', 10)).toBeGreaterThan(s('Mg', 10));
    expect(s('Ca', 10)).toBeGreaterThan(s('Ca', 8)); expect(s('Ca', 8)).toBeGreaterThan(s('Ca', 6));
    expect(nitidezDoSalto(s('Ca', 10))).toBe('nitido');
    expect(nitidezDoSalto(s('Ca', 6))).toBe('ausente');
    expect(nitidezDoSalto(s('Ca', 8))).toBe('marginal');
  });
  it('a curva é monótona (pM só cresce com o volume) e a equivalência vale c·V/c', () => {
    expect(vEquivalencia(0.005, 50, 0.01)).toBe(25);
    const c = curvaTitulacaoEdta(0.005, 50, 0.01, 1.75e10);
    for (let i = 1; i < c.length; i++) expect(c[i].pM).toBeGreaterThanOrEqual(c[i - 1].pM - 1e-9);
    expect(pontoEm(c, 25).v).toBe(25);
  });
});

describe('vários metais e indicador (Ex. 17.5, p. 485)', () => {
  it('com um metal só, o solver misto coincide com a curva exata', () => {
    const k = 1.75e10;
    const livre = metaisLivresNaMistura([{ id: 'Ca', c: 0.005, k }], 50, 24, 0.01).Ca;
    expect(-Math.log10(livre)).toBeCloseTo(pMEmVolume(0.005, 50, 0.01, k, 24), 6);
    expect(cTLivreMisto([], 0)).toBe(0);
  });
  it('faixa de transição em pH 10: pMg = 5,4 ± 1 e pCa = 3,8 ± 1; K_CaIn é 1/40 do K_MgIn', () => {
    expect(pMCentroDaFaixa(ERIOCROMO.kfMg, 10)).toBeCloseTo(5.4, 1);
    expect(pMCentroDaFaixa(ERIOCROMO.kfCa, 10)).toBeCloseTo(3.8, 1);
    expect(ERIOCROMO.kfMg / ERIOCROMO.kfCa).toBe(40);
  });
  it('cores: sem metal e pH 10 predomina o azul; com [Mg²⁺] = 3,6 × 10⁻⁷ M (pMg 6,4) já está azul e em 3,6 × 10⁻⁵ M vermelho', () => {
    expect(coresEriocromo(10, 0, 0).azul).toBeGreaterThan(0.9);
    expect(coresEriocromo(10, 3.6e-7, 0).azul).toBeGreaterThan(0.85);
    expect(coresEriocromo(10, 3.6e-5, 0).vermelho).toBeGreaterThan(0.8);
    expect(coresEriocromo(10, 1e-3, 0).vermelho).toBeGreaterThan(0.99);
    const c = coresEriocromo(8, 0, 0); expect(c.vermelho + c.azul + c.laranja).toBeCloseTo(1, 9);
  });
  it('Mg²⁺: o indicador vira (50 %) bem perto do PE; Ca²⁺ vira ~4 % antes; com MgY²⁻ no titulante o Ca²⁺ vira junto do PE', () => {
    const kMg = constanteCondicional(kmy('Mg'), 10), kCa = constanteCondicional(kmy('Ca'), 10);
    const virada = (f: (v: number) => number) => { let v = 0; while (f(v) > 0.5 && v < 40) v += 0.001; return v; };
    const vMg = virada((v) => coresEriocromo(10, metaisLivresNaMistura([{ id: 'Mg', c: 0.005, k: kMg }], 50, v, 0.01).Mg, 0).vermelho);
    expect(Math.abs(vMg - 25) / 25).toBeLessThan(0.01);
    const vCa = virada((v) => coresEriocromo(10, 0, metaisLivresNaMistura([{ id: 'Ca', c: 0.005, k: kCa }], 50, v, 0.01).Ca).vermelho);
    expect((25 - vCa) / 25).toBeGreaterThan(0.02);
    const x = 0.0002;
    const vMgY = virada((v) => { const l = metaisLivresNaMistura([{ id: 'Ca', c: 0.005, k: kCa }], 50, v, 0.01, { x, k: kMg }); return coresEriocromo(10, l.MgExtra, l.Ca).vermelho; });
    expect(Math.abs(vMgY - 25) / 25).toBeLessThan(0.01);
  });
});

describe('monodentado × multidentado (Fig. 17.1, p. 463–464)', () => {
  const f = EXEMPLOS.fig_17_1;
  const casos = [f.A, f.B, f.C];
  it('os três casos têm equivalência em 60,0 mL', () => {
    for (const c of casos) expect(vEquivalenciaEtapas(c, f.cM, f.vM)).toBeCloseTo(60, 9);
  });
  it('A (1 etapa, β = 10²⁰): pM no PE = ½(20 + pc) = 11,0 (raiz de c/β)', () => {
    expect(pMEtapas([1e20], 0.01, 0.01)).toBeCloseTo(11.0, 1);
    const cA = curvaEtapas(f.A, f.cM, f.vM, 90);
    expect(pontoEm(cA, 60).pM).toBeCloseTo(11.0, 0);
  });
  it('o salto em ±0,1 % do PE cai de A para B e de B para C', () => {
    const salto = (c: (typeof casos)[number]) => { const q = curvaEtapas(c, f.cM, f.vM, 90); return pontoEm(q, 60.06).pM - pontoEm(q, 59.94).pM; };
    expect(salto(f.A)).toBeGreaterThan(salto(f.B)); expect(salto(f.B)).toBeGreaterThan(salto(f.C));
    expect(salto(f.A)).toBeGreaterThan(5); expect(salto(f.C)).toBeLessThan(2);
  });
  it('CONTROLE PLANTADO: dar ao monodentado o β de uma etapa só (10²⁰) devolveria o salto de A, não o de C', () => {
    const q = curvaEtapas({ betas: [1e20], cL: 0.02 }, f.cM, f.vM, 90);
    const salto = pontoEm(q, 60.06).pM - pontoEm(q, 59.94).pM;
    const qc = curvaEtapas(f.C, f.cM, f.vM, 90);
    expect(salto).toBeGreaterThan(pontoEm(qc, 60.06).pM - pontoEm(qc, 59.94).pM + 3);
  });
});

describe('mascaramento e dureza', () => {
  it('Recuadro 17.6 (p. 488–489): 7,515 % Pb, 4,303 % Mg e 9,459 % Zn', () => {
    const r = mascaramentoSequencial();
    expect(r.mmolPbMg).toBeCloseTo(0.87142, 4); expect(r.mmolPb).toBeCloseTo(0.14816, 4); expect(r.mmolMg).toBeCloseTo(0.72326, 4);
    expect(r.percent.Pb).toBeCloseTo(7.515, 2); expect(r.percent.Mg).toBeCloseTo(4.303, 2); expect(r.percent.Zn).toBeCloseTo(9.459, 2);
  });
  it('dureza (Seção 17D.9, p. 489–490): MM(CaCO₃) = 100,09 e 18,65 mL de EDTA 0,01240 M em 100,0 mL → 231,5 mg/L', () => {
    expect(MM_CACO3).toBeCloseTo(100.09, 2);
    const d = (EXEMPLOS as unknown as Record<string, unknown>) && durezaMgCaCO3PorLitro(18.65, 0.0124, 100);
    expect(d).toBeCloseTo(231.5, 0);
  });
  it('CONTROLE PLANTADO: esquecer o litro (usar mL) erra por fator 1000', () => {
    expect(durezaMgCaCO3PorLitro(18.65, 0.0124, 100) / ((18.65 * 0.0124 * MM_CACO3) / 100)).toBeCloseTo(1000, 6);
  });
  it('betas do Zn/NH₃ (Recuadro 17.5): 1,62 × 10², 3,16 × 10⁴, 7,24 × 10⁶, 7,76 × 10⁸; αM em 0,0100 M ≈ 4,8 × 10⁻²', () => {
    expect(BETAS_ZN_NH3[3] / 7.76e8).toBeCloseTo(1, 1);
    expect(alfaMetalComAuxiliar(BETAS_ZN_NH3, 0.01)).toBeCloseTo(0.0481, 3);
    expect(alfaMetalComAuxiliar(BETAS_ZN_NH3, 0)).toBe(1);
  });
});
