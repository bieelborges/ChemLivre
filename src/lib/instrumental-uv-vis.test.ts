// Testes do M14 (UV-Vis). Valores do livro citam a página impressa; cada bloco tem um CONTROLE PLANTADO (caso errado que o teste reprova).
import { describe, it, expect } from 'vitest';
import {
  DADOS, absorbancia, absorbanciaComDesvios, tetoLuzEspuria, absorbanciaBandaLarga, desvioQuimicoIndicador, absorbanciaIndicador,
  concentracaoLidaPorReta, incertezaRelativaConcentracao, minimoDoErro, janelaDeErro, fatorDeDiluicao, absorbanciaAposDiluicao,
  resolverMisturaDoisComponentes, absorbanciasDaMistura, misturaComErroDeLeitura, epsilonEsquematico, matrizDoPar,
  titulacaoFotometrica, pontoFinalPorExtrapolacao, volumeDeEquivalencia, erroDeDeriva, CO_ACAC3, epsilonCoAcac3, corCoAcac3, type CasoRuido,
} from './instrumental-uv-vis';

describe('desvios instrumentais: luz espúria e feixe policromático (Inst5 p. 280–282)', () => {
  it('sem desvios devolve Beer: A = ε·b·c', () => {
    expect(absorbanciaComDesvios({ c: 5e-4, b: 1, eps1: 2000 })).toBeCloseTo(absorbancia(2000, 1, 5e-4), 12);
  });
  it('1% de luz espúria trava A em ≈ 2,00 mesmo com c enorme (teto = log 101)', () => {
    const a = absorbanciaComDesvios({ c: 1, b: 1, eps1: 2000, fracaoLuzEspuria: 0.01 });
    expect(a).toBeCloseTo(2.0043, 3);
    expect(tetoLuzEspuria(0.01)).toBeCloseTo(2.0043, 3);
    expect(tetoLuzEspuria(0.001)).toBeCloseTo(3.0004, 3);
    expect(tetoLuzEspuria(0.05)).toBeCloseTo(1.3222, 3);
    // CONTROLE: sem luz espúria a absorbância de c = 1 M seria ε·b·c = 2000, não 2
    expect(a).not.toBeCloseTo(2000, 0);
  });
  it('a luz espúria sempre dá A menor que a teórica (p. 281: desvios instrumentais, erro negativo)', () => {
    for (const c of [1e-4, 5e-4, 1e-3]) {
      expect(absorbanciaComDesvios({ c, b: 1, eps1: 2000, fracaoLuzEspuria: 0.01 })).toBeLessThan(absorbancia(2000, 1, c));
    }
  });
  it('ε1 = ε2: a lei de Beer vale; ε1 ≠ ε2: curva abaixo da média das absorbâncias (Fig. 13-4, p. 280)', () => {
    const c = 8e-4;
    expect(absorbanciaComDesvios({ c, b: 1, eps1: 2000, eps2: 2000, p1: 0.5, p2: 0.5 })).toBeCloseTo(absorbancia(2000, 1, c), 12);
    const a = absorbanciaComDesvios({ c, b: 1, eps1: 2000, eps2: 400, p1: 0.5, p2: 0.5 });
    const media = (absorbancia(2000, 1, c) + absorbancia(400, 1, c)) / 2;
    expect(a).toBeLessThan(media - 0.2);
    // CONTROLE: o modelo errado "média das absorbâncias" seria linear; o certo não é
    const a2 = absorbanciaComDesvios({ c: 2 * c, b: 1, eps1: 2000, eps2: 400, p1: 0.5, p2: 0.5 });
    expect(a2).toBeLessThan(2 * a - 0.05);
  });
  it('feixe largo sobre uma banda estreita lê menos; sobre o topo plano com fenda estreita, quase Beer', () => {
    const banda = (l: number) => 126 * Math.exp(-((l - 595) ** 2) / (2 * 30 ** 2));
    const ideal = absorbancia(126, 1, 8e-3);
    const larga = absorbanciaBandaLarga(banda, 595, 100, 8e-3, 1);
    const fina = absorbanciaBandaLarga(banda, 595, 2, 8e-3, 1);
    expect(ideal - fina).toBeLessThan(0.001);
    expect(ideal - larga).toBeGreaterThan(0.1);
    // no flanco o desvio de uma banda larga também aparece
    expect(absorbanciaBandaLarga(banda, 595, 0.001, 8e-3, 1)).toBeCloseTo(ideal, 3);
  });
});

describe('desvio químico: indicador HIn não tamponado (Ex. 13-1, p. 279–280; Fund8 Tab. 24.4, p. 739)', () => {
  const { Ka } = DADOS.indicador_hin;
  it('reproduz o exemplo: c = 2,00e-5 M → [In⁻] = 1,12e-5, A430 = 0,236 e A570 = 0,073', () => {
    const r430 = absorbanciaIndicador(2e-5, 430);
    expect(r430.in_ / 1e-5).toBeCloseTo(1.12, 2);
    expect(r430.absorbancia).toBeCloseTo(0.236, 3);
    expect(absorbanciaIndicador(2e-5, 570).absorbancia).toBeCloseTo(0.073, 2); // o livro usa [In⁻] arredondado (0,0732)
  });
  it('reproduz as cinco linhas da Tab. 24.4 (arredondamento do livro)', () => {
    for (const l of DADOS.indicador_hin.tabela_24_4) {
      expect(absorbanciaIndicador(l.c_total, 430).absorbancia).toBeCloseTo(l.A430, 2);
      expect(absorbanciaIndicador(l.c_total, 570).absorbancia).toBeCloseTo(l.A570, 2);
      expect(absorbanciaIndicador(l.c_total, 430).in_ / 1e-5).toBeCloseTo(l.In / 1e-5, 1);
    }
  });
  it('curvatura oposta nos dois λ (Fig. 13-3): A430/c cai com c e A570/c sobe', () => {
    const r = (c: number, l: 430 | 570) => absorbanciaIndicador(c, l).absorbancia / c;
    expect(r(16e-5, 430)).toBeLessThan(r(2e-5, 430));
    expect(r(16e-5, 570)).toBeGreaterThan(r(2e-5, 570));
  });
  it('com tampão (nosso: pH = pKa) A é proporcional a c; sem tampão não é', () => {
    const e = DADOS.indicador_hin.epsilon['430'];
    const t = (c: number) => desvioQuimicoIndicador(c, Ka, e.HIn, e.In, 1).absorbanciaTamponada;
    expect(t(16e-5) / t(2e-5)).toBeCloseTo(8, 10);
    const sem = (c: number) => desvioQuimicoIndicador(c, Ka, e.HIn, e.In, 1).absorbancia;
    expect(sem(16e-5) / sem(2e-5)).toBeLessThan(7);
  });
  it('CONTROLE: com um Ka errado (10×) a linha da tabela não fecha', () => {
    const e = DADOS.indicador_hin.epsilon['430'];
    expect(Math.abs(desvioQuimicoIndicador(2e-5, 10 * Ka, e.HIn, e.In, 1).absorbancia - 0.236)).toBeGreaterThan(0.05);
  });
});

describe('calibração que entorta: reta ajustada em padrões baixos', () => {
  it('sem desvio: lê a amostra exatamente; com 5% de luz espúria: lê menos (erro negativo)', () => {
    const ideal = (c: number) => absorbancia(2000, 1, c);
    const espuria = (c: number) => absorbanciaComDesvios({ c, b: 1, eps1: 2000, fracaoLuzEspuria: 0.05 });
    const padroes = [1e-4, 2e-4, 3e-4];
    expect(concentracaoLidaPorReta(ideal, padroes, 1e-3).erroRelativo).toBeCloseTo(0, 10);
    const r = concentracaoLidaPorReta(espuria, padroes, 1e-3);
    expect(r.erroRelativo).toBeLessThan(-0.3);
    expect(r.r2).toBeGreaterThan(0.99); // a reta parece boa: o defeito só aparece em c alta
  });
});

describe('erro fotométrico relativo (Eq. 13-13 a 13-15; Tab. 13-3 e 13-4, p. 282–285)', () => {
  const casos: CasoRuido[] = ['I', 'II', 'III'];
  it('reproduz as células legíveis da Tab. 13-4 (±% na concentração)', () => {
    for (const l of DADOS.ruido_fotometrico.tabela_13_4_pct.linhas) {
      for (const c of casos) {
        const v = l[c];
        if (v === null) continue;
        const A = -Math.log10(l.T);
        expect(incertezaRelativaConcentracao(A, c) * 100).toBeCloseTo(v, v < 5 ? 1 : 0);
      }
    }
  });
  it('Caso I: mínimo em A = 0,434 (T = 36,8%) e erro de 0,82% em T = 0,40 (p. 283)', () => {
    const m = minimoDoErro('I');
    expect(m.A).toBeCloseTo(0.4343, 2);
    expect(Math.pow(10, -m.A)).toBeCloseTo(1 / Math.E, 2);
    expect(incertezaRelativaConcentracao(-Math.log10(0.4), 'I') * 100).toBeCloseTo(0.82, 2);
    // CONTROLE: A = 1,5 está fora da janela do Caso I (erro > 2%), embora seja ótimo no Caso II
    expect(incertezaRelativaConcentracao(1.5, 'I')).toBeGreaterThan(0.02);
  });
  it('Caso II: ≤ 0,65% de A = 0,4 a 2,0 (p. 284); mínimo perto de A = 1', () => {
    for (const A of [0.4, 0.7, 1, 1.5, 2.0]) expect(incertezaRelativaConcentracao(A, 'II')).toBeLessThanOrEqual(0.0066);
    const m = minimoDoErro('II');
    expect(m.A).toBeGreaterThan(0.7);
    expect(m.A).toBeLessThan(1.1);
    expect(m.erro * 100).toBeCloseTo(0.43, 1);
    const j = janelaDeErro('II', 0.0066)!;
    expect(j.de).toBeLessThan(0.4);
    expect(j.ate).toBeGreaterThanOrEqual(2.0);
    // CONTROLE: com o mesmo limite, o Caso I só tem janela estreita em torno de 0,43
    const j1 = janelaDeErro('I', 0.0066);
    expect(j1).toBeNull(); // o mínimo do Caso I (0,82%) já passa de 0,66%
  });
  it('Caso III cai sempre com A (p. 284–285): sem mínimo interior', () => {
    expect(incertezaRelativaConcentracao(2, 'III')).toBeLessThan(incertezaRelativaConcentracao(1, 'III'));
    expect(incertezaRelativaConcentracao(1, 'III')).toBeLessThan(incertezaRelativaConcentracao(0.3, 'III'));
    expect(minimoDoErro('III').A).toBeGreaterThan(3.4);
  });
  it('diluição: A = 3,0 diluída 5× vai a 0,60, dentro da janela 0,4–1,0', () => {
    expect(absorbanciaAposDiluicao(3, 5)).toBeCloseTo(0.6, 10);
    expect(fatorDeDiluicao(3, 0.6)).toBeCloseTo(5, 10);
    expect(incertezaRelativaConcentracao(0.6, 'II')).toBeLessThan(incertezaRelativaConcentracao(3, 'II') / 2);
  });
});

describe('mistura de dois componentes (Eq. 13-9, p. 278; ε de Co/Ni com 8-hidroxiquinolina, Prob. 14-6, p. 320)', () => {
  const E = DADOS.especies_modelo.par_co_ni_8hq.epsilon;
  const M = [[E.Co['365'], E.Ni['365']], [E.Co['700'], E.Ni['700']]];
  it('os ε do problema aparecem no espectro esquemático', () => {
    expect(epsilonEsquematico('Co', 365)).toBeCloseTo(3529, 6);
    expect(epsilonEsquematico('Ni', 365)).toBeCloseTo(3228, 6);
    expect(epsilonEsquematico('Co', 700)).toBeCloseTo(428.9, 6);
    expect(epsilonEsquematico('Ni', 700)).toBeCloseTo(10.2, 6);
  });
  it('resolve o sistema 2×2 e recupera a mistura de exemplo (concentrações NOSSAS)', () => {
    const { Co: cX, Ni: cY } = DADOS.especies_modelo.par_co_ni_8hq.mistura_exemplo_mol_L;
    const [a1, a2] = absorbanciasDaMistura(cX, cY, 1, M);
    const r = resolverMisturaDoisComponentes(a1, a2, 1, M);
    expect(r.cX).toBeCloseTo(cX, 12);
    expect(r.cY).toBeCloseTo(cY, 12);
  });
  it('a absorbância da mistura é a soma das duas (aditividade)', () => {
    const [a1] = absorbanciasDaMistura(1e-4, 2e-4, 1, M);
    expect(a1).toBeCloseTo(absorbancia(3529, 1, 1e-4) + absorbancia(3228, 1, 2e-4), 12);
  });
  it('CONTROLE: λ1 ≈ λ2 (as duas leituras na mesma banda) deixa o sistema mal condicionado e o erro explode', () => {
    const cX = 6e-5, cY = 4e-5;
    const bom = misturaComErroDeLeitura(cX, cY, 1, matrizDoPar(365, 700), 0.002);
    const ruim = misturaComErroDeLeitura(cX, cY, 1, matrizDoPar(365, 380), 0.002);
    expect(bom.condicionamento).toBeLessThan(30);
    expect(ruim.condicionamento).toBeGreaterThan(10 * bom.condicionamento);
    expect(Math.abs(ruim.erroY)).toBeGreaterThan(5 * Math.abs(bom.erroY));
    expect(resolverMisturaDoisComponentes(0.3, 0.3, 1, [[100, 100], [200, 200]]).condicionamento).toBe(Infinity);
  });
});

describe('titulação fotométrica (Fig. 14-18 e correção (V+v)/V, p. 315)', () => {
  it('equivalência do exemplo (nosso): 5,00 mL', () => {
    expect(volumeDeEquivalencia()).toBeCloseTo(5, 10);
  });
  it('com a correção, o cruzamento das retas dá o ponto de equivalência em todos os perfis', () => {
    for (const p of DADOS.titulacao_fotometrica.perfis) expect(pontoFinalPorExtrapolacao(p.eps, true)).toBeCloseTo(5, 6);
  });
  it('CONTROLE: sem corrigir a diluição, as curvas não são retas e o ponto final erra', () => {
    const p = DADOS.titulacao_fotometrica.perfis.find((x) => x.id === 'produto')!;
    expect(Math.abs(pontoFinalPorExtrapolacao(p.eps, false) - 5)).toBeGreaterThan(0.05);
  });
  it('só o produto absorve: sobe e depois fica constante; só o titulante: zero até a equivalência e depois sobe', () => {
    const prod = DADOS.titulacao_fotometrica.perfis.find((x) => x.id === 'produto')!.eps;
    const tit = DADOS.titulacao_fotometrica.perfis.find((x) => x.id === 'titulante')!.eps;
    expect(titulacaoFotometrica(prod, 8).corrigida).toBeCloseTo(titulacaoFotometrica(prod, 5).corrigida, 10);
    expect(titulacaoFotometrica(prod, 2).corrigida).toBeLessThan(titulacaoFotometrica(prod, 4).corrigida);
    expect(titulacaoFotometrica(tit, 4).corrigida).toBe(0);
    expect(titulacaoFotometrica(tit, 8).corrigida).toBeGreaterThan(0);
  });
});

describe('arquitetura: deriva da lâmpada entre branco e amostra (p. 288–290)', () => {
  it('feixe duplo compensa; simples e arranjo de diodos leem a mais', () => {
    expect(erroDeDeriva(0.5, 0.03, 'duplo').erroA).toBe(0);
    const s = erroDeDeriva(0.5, 0.03, 'simples');
    expect(s.erroA).toBeCloseTo(-Math.log10(0.97), 12);
    expect(erroDeDeriva(0.5, 0.03, 'pda').erroA).toBeCloseTo(s.erroA, 12);
    expect(s.erroRelativoC).toBeGreaterThan(0.01); // CONTROLE: 3% de deriva não é desprezível em A = 0,5
  });
});

describe('Co(acac)₃ da Bancada 1 e solventes (Barnum 1961, Tab. 2; Inst5 Tab. 14-6, p. 310)', () => {
  it('máximo de 595 nm com ε = 126; a curva lida é escalada para fechar com a tabela', () => {
    expect(CO_ACAC3.lambdaMaxNm).toBe(595);
    expect(CO_ACAC3.epsilon).toBe(126);
    expect(epsilonCoAcac3(595)).toBeCloseTo(126, 6);
    expect(epsilonCoAcac3(500)).toBeLessThan(126);
  });
  it('a solução muda de cor com a concentração', () => {
    expect(corCoAcac3(2e-3, 1)).not.toBe(corCoAcac3(2e-2, 1));
    expect(corCoAcac3(0, 1)).toBe('#ffffff');
  });
  it('cortes de transparência do UV (Tab. 14-6)', () => {
    const f = (n: string) => DADOS.solventes_corte_uv.itens.find((i) => i.solvente === n)!.nm;
    expect(f('água')).toBe(190);
    expect(f('acetona')).toBe(330);
    expect(f('benzeno')).toBe(280);
    expect(f('acetona')).toBeGreaterThan(f('etanol')); // CONTROLE: acetona não serve para 300 nm; etanol serve
  });
  it('ε do [Fe(phen)₃]²⁺ conferido em Chemistry LibreTexts (1,11 × 10⁴ L mol⁻¹ cm⁻¹ a 510 nm)', () => {
    expect(DADOS.especies_modelo.fe_phen3.epsilon).toBe(11100);
    expect(DADOS.especies_modelo.fe_phen3.epsilon_nota).not.toContain('[PENDENTE_FONTE]');
  });
});
