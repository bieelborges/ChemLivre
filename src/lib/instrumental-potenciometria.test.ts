// Testes do modelo do M10 (potenciometria). Páginas = impressas, de Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed. (Inst5),
// e dos cabeçalhos da cópia em espanhol de Skoog et al., Fundamentos, 8ª ed. (Fund8).
import { describe, it, expect } from 'vitest';
import {
  DADOS, ERROS_TAB_21R1, ILUSTRACAO_TISAB, K_H_NA, MEMBRANAS, SISTEMAS, T_REF,
  atividadeAparente, atividadeMaximaInterferente, atividadeMinimaDoAnalito, coeficienteDeLeitura, curvaDoSistema, emOutraReferencia,
  entradaMinimaParaErro, erroDeCargaMedidor, erroDeConcentracaoPorErroDePotencial, erroDePhPorErroDePotencial, erroPorForcaIonica,
  erroRelativoInterferente, estadoDoPhFluoreto, inclinacaoMV, inclinacaoPorDecada, pALimite, pAAparente, pesoDoInterferente,
  phLidoNoVidro, phOperacional, potencialDaReferencia, potencialNikolskyEisenman, sistema,
} from './instrumental-potenciometria';
import { INCLINACAO_NERNST } from './redox';

describe('inclinação de Nernst (Eq. 23-12 e 23-16, p. 534 e 536)', () => {
  it('59,16 mV/década para |z| = 1 e 29,58 mV para |z| = 2 a 25 °C (o livro arredonda para 0,0592 e 0,0296, p. 534 e 546)', () => {
    expect(inclinacaoMV(1)).toBeCloseTo(59.16, 2);
    expect(inclinacaoMV(2)).toBeCloseTo(29.58, 2);
    expect(inclinacaoMV(1)).toBeCloseTo(59.2, 0);
    expect(inclinacaoPorDecada(1)).toBe(INCLINACAO_NERNST);
  });
  it('ânion tem inclinação negativa em E × log a (Eq. 23-16: E = L − 0,0592 log a_F) e a temperatura escala a inclinação', () => {
    expect(inclinacaoMV(-1)).toBeCloseTo(-59.16, 2);
    expect(inclinacaoMV(1, 310.15) / inclinacaoMV(1)).toBeCloseTo(310.15 / 298.15, 6);
    expect(T_REF).toBe(298.15);
  });
  it('controle plantado: 0,0592 por década não vale para íon divalente', () => {
    expect(inclinacaoMV(2)).not.toBeCloseTo(59.16, 0);
  });
});

describe('Nikolsky–Eisenman (Eq. 23-15, p. 534–535)', () => {
  it('sem interferente, E muda 59,16 mV por década de a_A (cátion monovalente) e −59,16 (ânion)', () => {
    const e = (a: number) => potencialNikolskyEisenman(0, 1, a, []);
    expect((e(1e-2) - e(1e-3)) * 1000).toBeCloseTo(59.16, 2);
    const f = (a: number) => potencialNikolskyEisenman(0, -1, a, []);
    expect((f(1e-3) - f(1e-2)) * 1000).toBeCloseTo(59.16, 2);
  });
  it('a constante K só desloca a curva', () => {
    expect(potencialNikolskyEisenman(0.25, 1, 1e-3, []) - potencialNikolskyEisenman(0, 1, 1e-3, [])).toBeCloseTo(0.25, 10);
  });
  it('divalente: 29,58 mV por década', () => {
    const e = (a: number) => potencialNikolskyEisenman(0, 2, a, []);
    expect((e(1e-2) - e(1e-3)) * 1000).toBeCloseTo(29.58, 2);
  });
  it('k = 1 significa resposta igual ao analito; k = 0,001, resposta mil vezes menor (p. 534–535)', () => {
    expect(atividadeAparente(1e-3, 1, [{ aB: 1e-3, zB: 1, kAB: 1 }])).toBeCloseTo(2e-3, 12);
    expect(atividadeAparente(1e-3, 1, [{ aB: 1, zB: 1, kAB: 0.001 }])).toBeCloseTo(2e-3, 12);
  });
  it('expoente z_A/z_B: Ca²⁺ medido com Na⁺ interferindo entra com a_Na²', () => {
    expect(atividadeAparente(1e-3, 2, [{ aB: 0.1, zB: 1, kAB: 0.01 }])).toBeCloseTo(1e-3 + 0.01 * 0.01, 12);
  });
  it('um interferente com atividade grande acaba controlando o potencial (patamar): E deixa de seguir a_A', () => {
    const s = sistema('potassio');
    const intf = [{ aB: 1, zB: 1, kAB: s.k_ab }];
    const e = (pK: number) => potencialNikolskyEisenman(0, 1, 10 ** -pK, intf) * 1000;
    expect(e(1) - e(2)).toBeCloseTo(59.16, 0); // ainda linear: a_K = 0,1 ≫ k·a_Na = 10⁻⁴
    expect(Math.abs(e(6) - e(8))).toBeLessThan(0.3); // patamar: k·a_Na = 10⁻⁴ manda no sinal
  });
});

describe('erro alcalino do vidro (p. 534)', () => {
  it('Corning 015, Na⁺ 1 M: em pH 12 o vidro registra pH 11,3 (reproduz o livro)', () => {
    expect(phLidoNoVidro(12, 1)).toBeCloseTo(11.3, 6);
    expect(K_H_NA).toBeCloseTo(4.0119e-12, 14);
    expect(coeficienteDeLeitura(1e-12, 10 ** -11.3, 1, 1, 1)).toBeCloseTo(K_H_NA, 14);
  });
  it('controle plantado: sem sódio a leitura é o pH verdadeiro; e o pH 12 não vira 11,3 por acaso com Na⁺ 0,01 M', () => {
    expect(phLidoNoVidro(12, 0)).toBeCloseTo(12, 10);
    expect(phLidoNoVidro(12, 0.01)).not.toBeCloseTo(11.3, 1);
  });
  it('abaixo de pH 9 o erro alcalino é desprezível (p. 531 e 535)', () => {
    expect(phLidoNoVidro(9, 1)).toBeCloseTo(9, 2);
    expect(erroRelativoInterferente(1e-9, 1, 1, 1, K_H_NA)).toBeLessThan(1);
  });
  it('DIVERGÊNCIA declarada: com um k só, Na⁺ 0,1 M dá 11,85; o livro lê 11,7 no gráfico (diferença ≈ 0,15 pH)', () => {
    const lido = phLidoNoVidro(12, 0.1);
    expect(lido).toBeCloseTo(11.85, 2);
    expect(Math.abs(lido - DADOS.vidro_ph.alcalino_outro_ponto.ph_lido)).toBeLessThan(0.2);
  });
  it('o ponto do livro está no JSON', () => {
    expect(DADOS.vidro_ph.alcalino.ph_lido).toBe(11.3);
    expect(DADOS.vidro_ph.composicao_corning_015_pct).toEqual({ Na2O: 22, CaO: 6, SiO2: 72 });
  });
  it('com Na⁺ 1 M o Na⁺ responde por 80% do sinal em pH 12 e por 50% quando a_H = k (pH 11,4)', () => {
    expect(pesoDoInterferente(1e-12, 1, [{ aB: 1, zB: 1, kAB: K_H_NA }])).toBeCloseTo(0.8, 2);
    expect(pesoDoInterferente(K_H_NA, 1, [{ aB: 1, zB: 1, kAB: K_H_NA }])).toBeCloseTo(0.5, 10);
  });
});

describe('erro relativo por interferente e atividade máxima tolerável', () => {
  it('valinomicina (k = 10⁻⁴): K⁺ 10⁻³ M com Na⁺ 0,5 M dá erro de 5%', () => {
    const k = sistema('potassio').k_ab;
    expect(k).toBe(1e-4);
    expect(erroRelativoInterferente(1e-3, 1, 0.5, 1, k)).toBeCloseTo(5, 10);
    expect(atividadeMaximaInterferente(1e-3, 1, 1, k, 5)).toBeCloseTo(0.5, 10);
  });
  it('a inversa devolve o erro (ida e volta) também para z diferentes', () => {
    const aMax = atividadeMaximaInterferente(2e-4, 2, 1, 0.003, 4);
    expect(erroRelativoInterferente(2e-4, 2, aMax, 1, 0.003)).toBeCloseTo(4, 8);
  });
  it('sem interferente, erro zero; e mais interferente, mais erro', () => {
    expect(erroRelativoInterferente(1e-3, 1, 0, 1, 1e-4)).toBe(0);
    expect(erroRelativoInterferente(1e-3, 1, 1, 1, 1e-4)).toBeGreaterThan(erroRelativoInterferente(1e-3, 1, 0.1, 1, 1e-4));
  });
  it('controle plantado: o erro não é 5% se o Na⁺ for 5 M', () => {
    expect(erroRelativoInterferente(1e-3, 1, 5, 1, 1e-4)).not.toBeCloseTo(5, 0);
  });
  it('pA limite: início do patamar no vidro com Na⁺ 1 M', () => {
    const v = sistema('vidro');
    expect(pALimite(v, 0)).toBeNull();
    expect(pALimite(v, 1)).toBeCloseTo(-Math.log10(atividadeMinimaDoAnalito(1, 1, 1, K_H_NA, 5)), 10);
    expect(pALimite(v, 1)!).toBeGreaterThan(10);
    expect(pALimite(v, 1)!).toBeLessThan(11);
    expect(pAAparente(1e-12, 1, [{ aB: 1, zB: 1, kAB: K_H_NA }])).toBeCloseTo(11.3, 10);
  });
});

describe('curvas dos sistemas da âncora', () => {
  it('há três sistemas com k, eixo e passos do interferente', () => {
    expect(SISTEMAS.map((s) => s.id)).toEqual(['vidro', 'fluoreto', 'potassio']);
    for (const s of SISTEMAS) {
      expect(s.interferente_m[0]).toBe(0);
      expect(s.k_ab).toBeGreaterThan(0);
    }
  });
  it('sem interferente a curva real coincide com a ideal e tem a inclinação de Nernst', () => {
    const c = curvaDoSistema(sistema('potassio'), 0, 7);
    for (const p of c) {
      expect(p.eMV).toBeCloseTo(p.eIdealMV, 8);
      expect(p.erroPct).toBe(0);
    }
    expect((c[0].eMV - c[1].eMV)).toBeCloseTo(59.16, 2);
  });
  it('fluoreto (ânion): E sobe com o pF, e o OH⁻ achata a curva nas pontas diluídas', () => {
    const c = curvaDoSistema(sistema('fluoreto'), 0.1, 7);
    expect(c[1].eIdealMV).toBeGreaterThan(c[0].eIdealMV);
    expect(c[6].eMV).toBeLessThan(c[6].eIdealMV - 100);
    expect(c[0].erroPct).toBeLessThan(0.2);
  });
  it('vidro com Na⁺ 1 M: de pH 13 a 14 a inclinação cai a menos de 5% da de Nernst', () => {
    const v = sistema('vidro');
    const c = curvaDoSistema(v, 1, 15);
    const i13 = c.findIndex((p) => Math.abs(p.pA - 13) < 1e-9);
    const dE = Math.abs(c[i13 + 1].eMV - c[i13].eMV);
    expect(dE).toBeLessThan(0.05 * 59.16);
  });
  it('Tab. 23-3, p. 537 (leitura do OCR): OH⁻ 0,1 M dá 10% com F⁻ 10⁻³ M', () => {
    const f = sistema('fluoreto');
    expect(erroRelativoInterferente(1e-3, -1, 0.1, -1, f.k_ab)).toBeCloseTo(10, 8);
  });
});

describe('erro de carga do medidor (Inst5, Exemplo 23-1, p. 542–543; Fund8, Recuadro 21.4, p. 623–624)', () => {
  it('Exemplo 23-1: 0,800 V, célula de 20 MΩ e medidor de 100 MΩ → lê 0,667 V, erro −17%', () => {
    const r = erroDeCargaMedidor(0.8, 20e6, 100e6);
    expect(r.correnteA).toBeCloseTo(6.67e-9, 11);
    expect(r.eLidoV).toBeCloseTo(0.667, 3);
    expect(r.erroPct).toBeCloseTo(-16.67, 2);
    expect(Math.round(r.erroPct)).toBe(-17);
    expect(r.quedaNaCelulaV).toBeCloseTo(0.133, 3);
  });
  it('100× a resistência da célula dá cerca de 1% e 1000× cerca de 0,1% (p. 543)', () => {
    expect(erroDeCargaMedidor(1, 1e8, 1e10).erroPct).toBeCloseTo(-0.99, 2);
    expect(erroDeCargaMedidor(1, 1e8, 1e11).erroPct).toBeCloseTo(-0.0999, 3);
    expect(entradaMinimaParaErro(1e8, 1)).toBeCloseTo(99e8, 0);
    expect(entradaMinimaParaErro(1e8, 0.1)).toBeCloseTo(999e8, -1);
  });
  it('vidro de 10⁸ Ω: entrada de 10¹² Ω deixa o erro abaixo de 0,01%', () => {
    expect(Math.abs(erroDeCargaMedidor(0.5, 1e8, 1e12).erroPct)).toBeLessThan(0.011);
  });
  it('Tab. 21R.1 (p. 624): cada linha obedece a E_r = −R_s/(R_M + R_s)', () => {
    for (const l of ERROS_TAB_21R1) {
      const calc = erroDeCargaMedidor(1, 1, l.rm_sobre_rs).erroPct;
      expect(calc).toBeCloseTo(l.erro_pct, Math.abs(l.erro_pct) < 1 ? 1 : 0);
    }
  });
  it('multímetro comum de 10 MΩ (conta NOSSA) com vidro de 100 MΩ: só 9% do sinal chega, 91% se perde', () => {
    const r = erroDeCargaMedidor(0.3, 1e8, 1e7);
    expect(r.fracaoRecebida).toBeCloseTo(0.0909, 4);
    expect(r.erroPct).toBeCloseTo(-90.91, 2);
  });
  it('controle plantado: com R_M = R_s o erro é −50%, não −17%', () => {
    expect(erroDeCargaMedidor(0.8, 20e6, 20e6).erroPct).toBeCloseTo(-50, 8);
    expect(erroDeCargaMedidor(0.8, 20e6, 20e6).erroPct).not.toBeCloseTo(-17, 0);
  });
  it('o erro em volts vira erro em concentração: 1 mV ≈ 4% em H⁺ (p. 543) e ≈ 0,017 em pH', () => {
    expect(erroDeConcentracaoPorErroDePotencial(0.001, 1)).toBeCloseTo(3.97, 2);
    expect(erroDeConcentracaoPorErroDePotencial(0.001, 2)).toBeCloseTo(8.1, 1);
    expect(erroDePhPorErroDePotencial(0.001)).toBeCloseTo(0.0169, 3);
    expect(DADOS.vidro_ph.erro_1mv_conc_h_pct).toBe(4);
  });
});

describe('eletrodos de referência (Inst5, Tab. 23-1, p. 527; Fund8, Tab. 21.1, p. 600)', () => {
  it('a 25 °C: ECS 0,2444 V, Ag/AgCl saturado 0,199 V, Ag/AgCl 3,5 M 0,205 V, calomelano 3,5 M 0,250 V e 0,1 M 0,3356 V', () => {
    expect(potencialDaReferencia('ecs', 25)).toBe(0.2444);
    expect(potencialDaReferencia('agcl-sat', 25)).toBe(0.199);
    expect(potencialDaReferencia('agcl-3-5m', 25)).toBe(0.205);
    expect(potencialDaReferencia('calomelano-3-5m', 25)).toBe(0.25);
    expect(potencialDaReferencia('calomelano-0-1m', 25)).toBe(0.3356);
  });
  it('0,2411 V é o ECS a 30 °C e 0,197 V é o Ag/AgCl 3,5 M a 35 °C (rascunhos erravam a temperatura)', () => {
    expect(potencialDaReferencia('ecs', 30)).toBe(0.2411);
    expect(potencialDaReferencia('agcl-3-5m', 35)).toBe(0.197);
    expect(potencialDaReferencia('ecs', 25)).not.toBe(0.2411);
    expect(potencialDaReferencia('agcl-sat', 25)).not.toBe(0.197);
  });
  it('os potenciais caem com a temperatura (ECS: 15 → 35 °C)', () => {
    const v = [15, 20, 25, 30, 35].map((t) => potencialDaReferencia('ecs', t));
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeLessThan(v[i - 1]);
  });
  it('1,06 V vs EPH (PE do Fe²⁺ com Ce⁴⁺ no M9) vale 0,816 V vs ECS e 0,861 V vs Ag/AgCl saturado', () => {
    expect(emOutraReferencia(1.06, 'ecs', 25)).toBeCloseTo(0.8156, 4);
    expect(emOutraReferencia(1.06, 'agcl-sat', 25)).toBeCloseTo(0.861, 4);
  });
  it('temperatura sem dado dá erro (não inventa)', () => {
    expect(() => potencialDaReferencia('ecs', 22)).toThrow();
    expect(() => potencialDaReferencia('xyz', 25)).toThrow();
  });
  it('junção líquida: KCl saturado tem mobilidades que diferem 4% e o HCl 1 M | 0,01 M chega a 30 mV ou mais (p. 507–508)', () => {
    expect(DADOS.juncao_liquida.ponte_kcl.diferenca_mobilidade_pct).toBe(4);
    expect(DADOS.juncao_liquida.juncao_hcl_mv_ou_mais).toBe(30);
  });
});

describe('pH operacional (Eq. 23-30, p. 548)', () => {
  it('pH_D = pH_S + (E_S − E_D)/0,05916: mais 59,16 mV de queda sobe 1 unidade de pH', () => {
    expect(phOperacional(7, 0.0, 0.0)).toBe(7);
    expect(phOperacional(7, -0.05916, 0)).toBeCloseTo(8, 3);
    expect(phOperacional(4, 0.05916, 0)).toBeCloseTo(3, 3);
  });
});

describe('TISAB e força iônica (Inst5, p. 546 e 536)', () => {
  it('janela de pH do fluoreto: HF abaixo de 5, OH⁻ acima de 8', () => {
    expect(estadoDoPhFluoreto(4.9)).toBe('hf');
    expect(estadoDoPhFluoreto(5)).toBe('janela');
    expect(estadoDoPhFluoreto(8)).toBe('janela');
    expect(estadoDoPhFluoreto(8.1)).toBe('oh');
  });
  it('sem TISAB, amostra de μ maior que os padrões lê concentração baixa; com TISAB o erro diminui', () => {
    const mp = ILUSTRACAO_TISAB.mu_padroes;
    for (const ma of ILUSTRACAO_TISAB.mu_amostras.slice(1)) {
      const sem = erroPorForcaIonica(mp, ma);
      const com = erroPorForcaIonica(mp, ma, ILUSTRACAO_TISAB.mu_diluente);
      expect(sem.erroPct).toBeLessThan(0);
      expect(Math.abs(com.erroPct)).toBeLessThan(Math.abs(sem.erroPct));
    }
  });
  it('μ igual nos dois lados dá erro zero (γ do padrão = γ da amostra)', () => {
    expect(erroPorForcaIonica(0.01, 0.01).erroPct).toBeCloseTo(0, 10);
    expect(erroPorForcaIonica(0.001, 0.001, 0.1).erroPct).toBeCloseTo(0, 10);
  });
  it('controle plantado: com a mesma μ não há erro, mas com μ diferentes não pode ser zero', () => {
    expect(Math.abs(erroPorForcaIonica(0.001, 0.1).erroPct)).toBeGreaterThan(10);
  });
  it('o JSON documenta a função do complexante (CDTA/citrato) via literatura externa', () => {
    expect(DADOS.tisab.funcao_sem_fonte).toContain('CDTA');
    expect(DADOS.tisab.componentes_do_livro).toContain('tampão de citrato');
  });
});

describe('vitrine das membranas e dados', () => {
  it('cinco tipos, cada um com mecanismo e fonte com página', () => {
    expect(MEMBRANAS).toHaveLength(5);
    for (const m of MEMBRANAS) {
      expect(m.mecanismo.length).toBeGreaterThan(30);
      expect(m.fonte).toMatch(/p\. \d+/);
    }
  });
  it('tudo no JSON é revisão "ia"', () => {
    const achados: string[] = [];
    const varre = (o: unknown, caminho: string) => {
      if (o && typeof o === 'object') {
        const r = (o as Record<string, unknown>).revisao;
        if (r !== undefined && r !== 'ia') achados.push(caminho);
        for (const [k, v] of Object.entries(o)) varre(v, `${caminho}.${k}`);
      }
    };
    varre(DADOS, 'raiz');
    expect(achados).toEqual([]);
  });
});
