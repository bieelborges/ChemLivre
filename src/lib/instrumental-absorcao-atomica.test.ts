// Testes do M17 (absorção atômica). Valores do livro citam a página impressa; cada bloco tem um CONTROLE PLANTADO (caso errado que o teste reprova).
import { describe, it, expect } from 'vitest';
import {
  DADOS, razaoBoltzmannExcitados, larguraNaturalNm, larguraDopplerNm, absorbanciaAparenteFonteContinuaVsHCL, curvaDeCalibracaoAparente,
  sensibilidadeRelativa, absorbanciaSemModulacao, absorbanciaModulada, correcaoFundoDeuterio, sinaisDeCorrecaoD2, absorbanciaZeeman, pesosZeeman,
  chamaPorId, chamaVoltaAoQueimador, perfilAbsorbanciaChama, alturaDoMaximo, programaDoForno, razaoDeResidencia, faixaDasRazoesDeLOD, razaoDeLOD,
  grauDeIonizacao, interferenciaQuimicaEIonizacao,
} from './instrumental-absorcao-atomica';

describe('Boltzmann (Inst5, Eq. 8-1 e Ex. 8-2, p. 188)', () => {
  it('Na, 5893 Å, g1/g0 = 3: 1,72e-4 a 2500 K e 1,79e-4 a 2510 K', () => {
    const lambda = DADOS.boltzmann.lambda_na_angstrom / 10;
    const r1 = razaoBoltzmannExcitados(lambda, 2500, 3);
    const r2 = razaoBoltzmannExcitados(lambda, 2510, 3);
    expect(r1).toBeCloseTo(1.72e-4, 6);
    expect(r2).toBeCloseTo(1.79e-4, 6);
    // 10 K a mais: cerca de 4 % mais átomos excitados (p. 188)
    expect(r2 / r1 - 1).toBeGreaterThan(0.035);
    expect(r2 / r1 - 1).toBeLessThan(0.045);
    // só ~0,017 % dos átomos estão excitados (p. 188)
    expect(r1 / (1 + r1)).toBeCloseTo(1.7e-4, 5);
    // CONTROLE: esquecer o fator estatístico g1/g0 = 3 daria 5,7e-5
    expect(razaoBoltzmannExcitados(lambda, 2500, 1)).not.toBeCloseTo(1.72e-4, 5);
  });
  it('mais quente, mais excitados', () => {
    expect(razaoBoltzmannExcitados(589, 3000)).toBeGreaterThan(razaoBoltzmannExcitados(589, 2000));
  });
});

describe('larguras de linha (Inst5, Ex. 8-1, p. 186; p. 187; p. 201)', () => {
  it('Ex. 8-1: Hg 253,7 nm, τ = 2e-8 s dá ≈ 1,1e-4 Å = 1,1e-5 nm', () => {
    const w = larguraNaturalNm(2e-8, 253.7);
    expect(w).toBeGreaterThan(1.0e-5);
    expect(w).toBeLessThan(1.15e-5);
    // CONTROLE: a largura natural não chega perto de 0,002 nm (isso é Doppler/pressão)
    expect(w).toBeLessThan(DADOS.larguras_de_linha.linha_absorcao_min_nm / 100);
  });
  it('Doppler do Na a 2500 K cai na faixa de 0,002 a 0,005 nm e é de 1 a 2 ordens acima da natural', () => {
    const na = DADOS.linhas_atomicas.itens.find((x) => x.id === 'na')!;
    const d = larguraDopplerNm(na.lambda_nm, 2500, na.massa_atomica);
    expect(d).toBeGreaterThanOrEqual(DADOS.larguras_de_linha.linha_absorcao_min_nm);
    expect(d).toBeLessThanOrEqual(DADOS.larguras_de_linha.linha_absorcao_max_nm);
    expect(d / larguraNaturalNm(1e-8, na.lambda_nm)).toBeGreaterThan(20);
  });
  it('a lâmpada mais fria tem linha mais estreita (∝ √T; p. 201)', () => {
    const T = DADOS.larguras_de_linha.temperaturas_doppler_k;
    const quente = larguraDopplerNm(285.2, T.chama, 24.31);
    const fria = larguraDopplerNm(285.2, T.hcl, 24.31);
    expect(quente / fria).toBeCloseTo(Math.sqrt(T.chama / T.hcl), 10);
    // CONTROLE: a linha da fonte mais larga que a de absorção quebraria o princípio de Walsh
    expect(fria).toBeLessThan(quente);
    // elemento mais pesado, linha mais estreita
    expect(larguraDopplerNm(285.2, 2500, 207.2)).toBeLessThan(quente);
  });
});

describe('princípio de Walsh: fonte contínua × HCL (Inst5, p. 201, Fig. 9-10)', () => {
  const w = 0.002;
  it('fonte contínua com fenda de 0,2 nm e linha de 0,002 nm absorve menos de 1 % da luz → sensibilidade quase nula', () => {
    const r = absorbanciaAparenteFonteContinuaVsHCL(w, 0.2, 1);
    // o contrato diz 'menos de 1 %'; a conta exata com A = 1 dá cerca de 1,3 %: ordem de 1 % (divergência declarada)
    expect(r.fracaoAbsorvida).toBeLessThan(0.02);
    expect(r.fracaoAbsorvida).toBeGreaterThan(0.005);
    expect(absorbanciaAparenteFonteContinuaVsHCL(w, 0.2, 0.3).fracaoAbsorvida).toBeLessThan(0.01);
    expect(r.aparente).toBeLessThan(0.01);
    expect(r.razao).toBeLessThan(0.01);
  });
  it('HCL com 0,001 nm (mais estreita que a linha) lê quase a absorbância real', () => {
    const r = absorbanciaAparenteFonteContinuaVsHCL(w, 0.001, 1);
    expect(r.razao).toBeGreaterThan(0.9);
    // CONTROLE: a fonte contínua NÃO pode dar o mesmo resultado
    expect(absorbanciaAparenteFonteContinuaVsHCL(w, 0.2, 1).aparente).toBeLessThan(r.aparente / 100);
  });
  it('janela muito mais larga que a linha: A_ap ≈ A·(1,0645·w/W) em baixa absorbância', () => {
    const W = 0.2;
    expect(sensibilidadeRelativa(w, W)).toBeCloseTo((Math.sqrt(Math.PI / Math.LN2) / 2) * (w / W), 2);
  });
  it('quanto mais larga a janela, menor a sensibilidade (monótona)', () => {
    const s = [0.001, 0.01, 0.1, 0.2, 1].map((W) => sensibilidadeRelativa(w, W));
    for (let i = 1; i < s.length; i++) expect(s[i]).toBeLessThan(s[i - 1]);
  });
  it('perda de Beer: com fonte contínua a curva entorta (R² e linearidade pioram), com HCL fica reta', () => {
    const aReais = [0.1, 0.3, 0.6, 1.0, 1.5];
    const hcl = curvaDeCalibracaoAparente(w, 0.001, aReais);
    const cont = curvaDeCalibracaoAparente(w, 0.2, aReais);
    expect(hcl.ajuste.m).toBeGreaterThan(0.85);
    expect(hcl.ajuste.r2).toBeGreaterThan(0.98);
    expect(cont.ajuste.m).toBeLessThan(0.01);
    // a razão A_ap/A_real da fonte contínua DIMINUI com a concentração (curva côncava para baixo)
    const razoes = cont.aparentes.map((a, i) => a / aReais[i]);
    expect(razoes[razoes.length - 1]).toBeLessThan(razoes[0]);
    // CONTROLE: a razão da HCL varia bem menos que a da fonte contínua, em termos relativos
    const razH = hcl.aparentes.map((a, i) => a / aReais[i]);
    expect((razH[0] - razH[razH.length - 1]) / razH[0]).toBeLessThan((razoes[0] - razoes[razoes.length - 1]) / razoes[0]);
  });
  it('sem átomos, sem absorção; A real nula → razão 1 por convenção', () => {
    expect(absorbanciaAparenteFonteContinuaVsHCL(w, 0.2, 0).aparente).toBeCloseTo(0, 12);
    expect(absorbanciaAparenteFonteContinuaVsHCL(w, 0.2, 0).razao).toBe(1);
  });
});

describe('modulação da fonte (Inst5, p. 202–204)', () => {
  it('sem emissão da chama, modulado ou não dá A real', () => {
    expect(absorbanciaSemModulacao(0.3, 0)).toBeCloseTo(0.3, 12);
    expect(absorbanciaModulada(0.3, 0)).toBe(0.3);
  });
  it('com emissão da chama, sem chopper a absorbância cai; com chopper permanece A real', () => {
    const a = 0.3;
    for (const E of DADOS.modulacao.emissoes_relativas.filter((e) => e > 0)) {
      expect(absorbanciaSemModulacao(a, E)).toBeLessThan(a);
      expect(absorbanciaModulada(a, E)).toBe(a);
    }
    // CONTROLE: mais emissão, mais erro (monótono)
    expect(absorbanciaSemModulacao(a, 0.5)).toBeLessThan(absorbanciaSemModulacao(a, 0.05));
  });
  it('valor de mão: A real 0,6, E = 0,5 → −log10(0,2512 + 0,5) = 0,124', () => {
    expect(absorbanciaSemModulacao(0.6, 0.5)).toBeCloseTo(0.1241, 3);
  });
});

describe('correção de fundo (Inst5, p. 204–206)', () => {
  it('subtração exata: A_HCL − A_D2', () => {
    expect(correcaoFundoDeuterio(0.62, 0.3)).toBeCloseTo(0.32, 12);
    // CONTROLE: sem corrigir, o fundo entra inteiro como erro positivo
    expect(0.62 - 0.32).toBeCloseTo(0.3, 12);
  });
  it('o resultado corrigido não depende do tamanho do fundo (espalhamento atenua os dois igualmente)', () => {
    const base = sinaisDeCorrecaoD2(0.3, 0).corrigida;
    for (const f of DADOS.fundo.fundos) expect(sinaisDeCorrecaoD2(0.3, f).corrigida).toBeCloseTo(base, 10);
  });
  it('a lâmpada de D₂ quase não enxerga os átomos: erro residual de poucos %, e o fundo é todo descontado', () => {
    const r = sinaisDeCorrecaoD2(0.3, 1.0);
    expect(r.hcl).toBeGreaterThan(1.2); // átomos + fundo
    expect(r.d2).toBeGreaterThan(1.0);
    expect(r.d2).toBeLessThan(1.01);
    expect(Math.abs(r.erro) / 0.3).toBeLessThan(0.05);
    // CONTROLE: sem correção o erro seria o fundo inteiro (1,0), muito maior
    expect(Math.abs(r.hcl - 0.3)).toBeGreaterThan(0.9);
  });
  it('Zeeman: paralelo − perpendicular dá o analito exato; pesos 1:2:1 somam 1 (p. 205)', () => {
    const z = absorbanciaZeeman(0.25, 0.8);
    expect(z.paralelo).toBeCloseTo(1.05, 12);
    expect(z.perpendicular).toBeCloseTo(0.8, 12);
    expect(z.corrigida).toBeCloseTo(0.25, 12);
    expect(pesosZeeman.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 12);
    expect(pesosZeeman[1]).toBeCloseTo(2 * pesosZeeman[0], 12);
    expect(pesosZeeman[0]).toBe(pesosZeeman[2]);
  });
});

describe('chamas e perfis (Inst5, Tab. 9-1, p. 195; Fig. 9-4, p. 196)', () => {
  it('Tab. 9-1: acetileno/ar 2100–2400 °C (158–266 cm/s) e acetileno/N₂O 2600–2800 °C (285 cm/s)', () => {
    const ar = chamaPorId('c2h2-ar'), n2o = chamaPorId('c2h2-n2o');
    expect([ar.t_min_c, ar.t_max_c, ar.v_min_cm_s, ar.v_max_cm_s]).toEqual([2100, 2400, 158, 266]);
    expect([n2o.t_min_c, n2o.t_max_c, n2o.v_max_cm_s]).toEqual([2600, 2800, 285]);
    expect(DADOS.chamas_tab_9_1.itens).toHaveLength(7);
    // CONTROLE: o oxidante N₂O é mais quente que o ar com o mesmo combustível
    expect(n2o.t_min_c).toBeGreaterThan(ar.t_max_c);
    // com ar a faixa vai de 1700 a 2400 °C (p. 195)
    const comAr = DADOS.chamas_tab_9_1.itens.filter((c) => c.oxidante === 'Ar');
    expect(Math.min(...comAr.map((c) => c.t_min_c))).toBe(1700);
    expect(Math.max(...comAr.map((c) => c.t_max_c))).toBe(2400);
  });
  it('flashback se o fluxo não excede a velocidade de queima (p. 195)', () => {
    expect(chamaVoltaAoQueimador(100, chamaPorId('c2h2-ar').v_max_cm_s)).toBe(true);
    expect(chamaVoltaAoQueimador(400, chamaPorId('c2h2-ar').v_max_cm_s)).toBe(false);
  });
  it('Mg: máximo no meio da chama; Ag: sobe sempre; Cr: só diminui (Fig. 9-4, p. 196)', () => {
    const hMg = alturaDoMaximo('mg');
    expect(hMg).toBeGreaterThan(0.3);
    expect(hMg).toBeLessThan(0.7);
    expect(perfilAbsorbanciaChama('mg', 1)).toBeLessThan(perfilAbsorbanciaChama('mg', hMg));
    expect(perfilAbsorbanciaChama('mg', 0.05)).toBeLessThan(perfilAbsorbanciaChama('mg', hMg));
    const ag = [0.1, 0.3, 0.5, 0.7, 0.9, 1].map((h) => perfilAbsorbanciaChama('ag', h));
    for (let i = 1; i < ag.length; i++) expect(ag[i]).toBeGreaterThan(ag[i - 1]);
    const cr = [0.2, 0.3, 0.5, 0.7, 0.9, 1].map((h) => perfilAbsorbanciaChama('cr', h));
    for (let i = 1; i < cr.length; i++) expect(cr[i]).toBeLessThan(cr[i - 1]);
    // CONTROLE: o Cr não pode ter o máximo no meio como o Mg
    expect(alturaDoMaximo('cr')).toBeLessThan(0.15);
    expect(alturaDoMaximo('ag')).toBeGreaterThan(0.9);
  });
});

describe('forno de grafite e comparativo (Inst5, p. 197–199 e 211; Fund8, p. 865)', () => {
  it('4 etapas em ordem: secagem, pirólise, atomização, limpeza; atomização a 2000–3000 °C', () => {
    const p = programaDoForno();
    expect(p.map((e) => e.id)).toEqual(['secagem', 'pirolise', 'atomizacao', 'limpeza']);
    for (let i = 1; i < p.length; i++) expect(p[i].inicio).toBe(p[i - 1].fim);
    const at = p[2];
    expect([at.tMin, at.tMax]).toEqual([2000, 3000]);
    expect([p[0].tMin, p[1].tMin, p[1].tMax]).toEqual([110, 300, 1200]);
    // CONTROLE: a atomização é bem mais quente que a pirólise (senão perderia o analito antes)
    expect(at.tMin!).toBeGreaterThan(p[1].tMax!);
    // a limpeza não tem temperatura em nenhum livro do acervo
    expect(p[3].tMin).toBeNull();
    expect(DADOS.forno_grafite.etapas[3].fonte).toContain('[PENDENTE_FONTE]');
    // Fig. 9-7, p. 199: 20 s de secagem e 60 s de incineração
    expect([DADOS.forno_grafite.etapas[0].duracao_s, DADOS.forno_grafite.etapas[1].duracao_s]).toEqual([20, 60]);
  });
  it('tempo de residência: ≥ 1 s no forno contra ≈ 1e-4 s na chama → 10 000 vezes', () => {
    expect(razaoDeResidencia()).toBeCloseTo(1e4, 6);
  });
  it('Tab. 9-3, p. 211: Pb 10 contra 0,002 ng/mL (5000×); Cd 1 contra 0,0001 (10 000×)', () => {
    const it = DADOS.comparativo_faas_gfaa.itens;
    const pb = it.find((x) => x.id === 'pb')!, cd = it.find((x) => x.id === 'cd')!;
    expect([pb.faas, pb.gfaa]).toEqual([10, 0.002]);
    expect([cd.faas, cd.gfaa]).toEqual([1, 0.0001]);
    expect(razaoDeLOD(pb)).toBeCloseTo(5000, 6);
    expect(razaoDeLOD(cd)).toBeCloseTo(10000, 6);
    expect(it).toHaveLength(17);
  });
  it('divergência declarada: as razões da tabela vão além de 100–1000× (de 50× a 40 000×)', () => {
    const f = faixaDasRazoesDeLOD();
    expect(f.min).toBeCloseTo(50, 6); // Ca: 1 contra 0,02
    expect(f.max).toBeCloseTo(40000, 6); // Zn: 2 contra 0,00005
    // CONTROLE: o forno é sempre melhor que a chama em todos os 17 elementos
    for (const l of DADOS.comparativo_faas_gfaa.itens) expect(l.gfaa).toBeLessThan(l.faas);
  });
});

describe('interferências químicas e ionização (Inst5, p. 206–209) — modelo qualitativo', () => {
  it('fosfato/Ca em ar–acetileno: sem aditivo cai ao patamar de 30–50 % (p. 206)', () => {
    const r = interferenciaQuimicaEIonizacao('Ca', 'ar-acetileno', false, false, 0.5);
    expect(r.fatorVolatil).toBeGreaterThanOrEqual(DADOS.interferencias.patamar_min);
    expect(r.fatorVolatil).toBeLessThanOrEqual(DADOS.interferencias.patamar_max);
    // queda linear até 0,5 e nivela (p. 206)
    expect(interferenciaQuimicaEIonizacao('Ca', 'ar-acetileno', false, false, 0.25).fatorVolatil).toBeCloseTo((1 + r.fatorVolatil) / 2, 10);
    expect(interferenciaQuimicaEIonizacao('Ca', 'ar-acetileno', false, false, 2).fatorVolatil).toBeCloseTo(r.fatorVolatil, 12);
    // sem fosfato, nada acontece
    expect(interferenciaQuimicaEIonizacao('Ca', 'ar-acetileno', false, false, 0).fatorVolatil).toBe(1);
  });
  it('liberador La³⁺ devolve o sinal; N₂O ajuda, mas ioniza', () => {
    const sem = interferenciaQuimicaEIonizacao('Ca', 'ar-acetileno', false, false);
    const com = interferenciaQuimicaEIonizacao('Ca', 'ar-acetileno', true, false);
    expect(com.fracaoLivre).toBeGreaterThan(2 * sem.fracaoLivre);
    expect(com.fatorVolatil).toBe(1);
    const n2o = interferenciaQuimicaEIonizacao('Ca', 'n2o-acetileno', false, false);
    expect(n2o.fatorVolatil).toBeGreaterThan(sem.fatorVolatil);
    expect(n2o.alfa).toBeGreaterThan(sem.alfa);
    // CONTROLE: o liberador não pode mexer na ionização
    expect(com.alfa).toBeCloseTo(sem.alfa, 12);
  });
  it('supressor de ionização K⁺ (Le Chatelier): α cai e M⁰ sobe em chama quente (Fig. 9-17, p. 209)', () => {
    const sem = interferenciaQuimicaEIonizacao('Sr', 'n2o-acetileno', false, false);
    const com = interferenciaQuimicaEIonizacao('Sr', 'n2o-acetileno', false, true);
    expect(com.alfa).toBeLessThan(sem.alfa / 5);
    expect(com.fracaoLivre).toBeGreaterThan(sem.fracaoLivre);
    // em chama com ar a ionização já é pequena (p. 208): o efeito do K⁺ é pequeno
    const ar = interferenciaQuimicaEIonizacao('Sr', 'ar-acetileno', false, false);
    expect(ar.alfa).toBeLessThan(0.05);
    // CONTROLE: Sr não sofre a interferência do fosfato no modelo (o livro não a mostra)
    expect(interferenciaQuimicaEIonizacao('Sr', 'ar-acetileno', false, false, 0.5).fatorVolatil).toBe(1);
  });
  it('as frações se fecham em 1 e α satisfaz a lei de ação das massas', () => {
    for (const el of ['Ca', 'Sr'] as const) for (const m of ['ar-acetileno', 'n2o-acetileno'] as const) for (const la of [false, true]) for (const k of [false, true]) {
      const r = interferenciaQuimicaEIonizacao(el, m, la, k, 0.4);
      expect(r.fracaoLivre + r.fracaoEmComposto + r.fracaoIonizada).toBeCloseTo(1, 12);
    }
    const kk = DADOS.interferencias.ionizacao_k.n2o;
    const a = grauDeIonizacao(kk, 0);
    expect((a * a) / (1 - a)).toBeCloseTo(kk, 10);
    const s = DADOS.interferencias.ionizacao_eletrons_supressor;
    const b = grauDeIonizacao(kk, s);
    expect((b * (b + s)) / (1 - b)).toBeCloseTo(kk, 10);
  });
});

describe('dados com fonte e pendências declaradas', () => {
  it('linhas: Na 589,0; Ca 422,7; Mg 285,2; Fe 248,3; Pb 283,3; Hg 253,7 nm', () => {
    const l = Object.fromEntries(DADOS.linhas_atomicas.itens.map((x) => [x.elemento, x.lambda_nm]));
    expect(l).toEqual({ Na: 589.0, Ca: 422.7, Mg: 285.2, Fe: 248.3, Pb: 283.3, Hg: 253.7 });
    for (const x of DADOS.linhas_atomicas.itens) { expect(x.fonte.length).toBeGreaterThan(5); expect(x.revisao).toBe('ia'); }
  });
  it('pendências registradas: Tab. 9-2, lista de refratários, parada de fluxo, limpeza', () => {
    const texto = JSON.stringify(DADOS);
    expect((texto.match(/\[PENDENTE_FONTE\]/g) ?? []).length).toBeGreaterThanOrEqual(5);
    expect(DADOS.interferencias.fonte).toContain('Tabela 9-2');
  });
});
