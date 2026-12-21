import { describe, it, expect } from 'vitest';
import {
  DADOS, ruidoTermicoRms, ruidoShotRms, razaoSinalRuido, mediaDeConjuntoSR, varreduraParaGanho, conjuntoDeVarreduras, mediaDasPrimeiras, rms,
  razaoSinalRuidoMedida, densidadeDeRuido, razaoSRNaFrequencia, ganhoDeModular, equacaoRedeDifracao, lambdaNaRotacao, rotacaoParaLambda,
  ordensNoMesmoAngulo, dispersaoReciproca, larguraBandaEfetiva, resolveLinhas, fendaParaResolver, trianguloDeFenda, varrerLinhas, razaoValePico,
  sinalDeLinhas, potenciaRelativaDaFenda, ruidoRelativoPorVarredura, varreduraParaRecuperar, cmParaNm, fontesQueCobrem, janelasQueTransmitem,
  ganhoDaPMT, deltaParaGanho, potencialDoDinodo, tempoDeEspectro, ganhoSRMulticanal, suavizacaoMediaMovel, pesosSavitzkyGolay,
  suavizacaoSavitzkyGolay, filtroPassaBaixaFFT, distorcaoDoPico, espectroDeExemplo, regressaoLinearMQO, normaisPadrao,
} from './instrumental-sinais-optica';

describe('ruído térmico e shot (Inst5, Eq. 5-3 p. 101 e Eq. 5-5 p. 102)', () => {
  it('Exemplo 5-1 (p. 102): de 1 s a 1 µs de tempo de resposta a banda vai de 1 Hz a 10⁶ Hz e o ruído térmico sobe 1000 vezes', () => {
    expect(ruidoTermicoRms(298, 1e6, 1e6) / ruidoTermicoRms(298, 1e6, 1)).toBeCloseTo(1000, 8);
    expect(ruidoTermicoRms(298, 1e6, 1e6) / ruidoTermicoRms(298, 1e6, 1)).not.toBeCloseTo(1e6, 0); // controle: proporcional a Δf, não à raiz
  });
  it('resfriar de 298 K a 77 K reduz o ruído térmico à metade (p. 102)', () => {
    const r = ruidoTermicoRms(77, 1e3, 1) / ruidoTermicoRms(298, 1e3, 1);
    expect(r).toBeCloseTo(0.508, 3);
    expect(Math.abs(r - 0.5)).toBeLessThan(0.01);
    expect(Math.abs(r - 77 / 298)).toBeGreaterThan(0.2); // controle: a dependência é √T
  });
  it('valor absoluto da Eq. 5-3 e da Eq. 5-5', () => {
    expect(ruidoTermicoRms(298, 1e6, 1)).toBeCloseTo(Math.sqrt(4 * 1.38e-23 * 298 * 1e6), 20); // ≈ 4,06 µV
    expect(ruidoShotRms(1e-6, 1)).toBeCloseTo(Math.sqrt(2 * 1e-6 * 1.6e-19), 22);
    expect(ruidoShotRms(1e-6, 4) / ruidoShotRms(1e-6, 1)).toBeCloseTo(2, 10); // 4× a banda, 2× o ruído
  });
  it('S/N = média/desvio-padrão = 1/RSD (p. 100)', () => {
    expect(razaoSinalRuido(10, 2.5)).toBe(4);
    expect(razaoSinalRuido(10, 2.5)).toBeCloseTo(1 / (2.5 / 10), 12);
  });
});

describe('média de conjunto: S/R ∝ √N (Inst5, Eq. 5-7 a 5-10, p. 107–108)', () => {
  it('para melhorar a S/R em 10 vezes são precisas N = 100 varreduras; para 4 vezes, N = 16', () => {
    expect(varreduraParaGanho(10)).toBe(100);
    expect(varreduraParaGanho(4)).toBe(16);
    expect(mediaDeConjuntoSR(1, 0.5, 100).srN / mediaDeConjuntoSR(1, 0.5, 1).srN).toBeCloseTo(10, 10);
    expect(mediaDeConjuntoSR(1, 0.5, 10).srN / mediaDeConjuntoSR(1, 0.5, 1).srN).not.toBeCloseTo(10, 0); // controle: N = 10 só dá √10
    expect(() => mediaDeConjuntoSR(1, 0.5, 2.5)).toThrow();
  });
  const limpo = espectroDeExemplo(400, [{ centro: 0.4, altura: 1, largura: 0.05 }]);
  const conj = conjuntoDeVarreduras(limpo, 0.2, 7, 64);
  it('com ruído aleatório de semente, o ruído residual cai como 1/√N (regressão log–log de inclinação −0,5)', () => {
    const ns = [1, 4, 16, 64];
    const r = ns.map((n) => rms(mediaDasPrimeiras(conj, n), limpo));
    const reg = regressaoLinearMQO(ns.map(Math.log), r.map(Math.log));
    expect(reg.m).toBeCloseTo(-0.5, 1);
    expect(r[0] / r[3]).toBeGreaterThan(7);
    expect(r[0] / r[3]).toBeLessThan(9); // ≈ 8 = √64
  });
  it('a mesma semente dá a mesma série (determinístico); semente diferente dá outra', () => {
    expect(conjuntoDeVarreduras(limpo, 0.2, 7, 2)[1]).toEqual(conj[1]);
    expect(conjuntoDeVarreduras(limpo, 0.2, 8, 2)[1]).not.toEqual(conj[1]);
    expect(normaisPadrao(3, 5)).toEqual(normaisPadrao(3, 5));
  });
  it('CONTROLE: ruído que se repete igual em todas as varreduras (deriva sistemática) NÃO diminui com N', () => {
    const deriva = limpo.map((v, i) => v + 0.2 * Math.sin(i / 7));
    const conjDeriva = Array.from({ length: 64 }, () => deriva);
    expect(rms(mediaDasPrimeiras(conjDeriva, 64), limpo)).toBeCloseTo(rms(mediaDasPrimeiras(conjDeriva, 1), limpo), 12);
  });
  it('a S/R medida cresce cerca de 8 vezes de N = 1 a N = 64', () => {
    const g = razaoSinalRuidoMedida(limpo, mediaDasPrimeiras(conj, 64)) / razaoSinalRuidoMedida(limpo, mediaDasPrimeiras(conj, 1));
    expect(g).toBeGreaterThan(7);
    expect(g).toBeLessThan(9);
  });
});

describe('espectro de ruído e modulação (Inst5, p. 102–105; forma esquemática nossa)', () => {
  const total = (f: number) => densidadeDeRuido(f).total;
  it('o flicker domina abaixo de ~100 Hz e cai com 1/f; acima disso fica o piso branco', () => {
    expect(total(0.1)).toBeGreaterThan(total(10));
    expect(total(10)).toBeGreaterThan(total(1000));
    expect(total(1e5)).toBeCloseTo(1, 2);
    const fs = [0.1, 0.2, 0.5, 1];
    expect(regressaoLinearMQO(fs.map(Math.log), fs.map((f) => Math.log(total(f)))).m).toBeCloseTo(-1, 1);
  });
  it('o ruído branco (térmico/shot) tem inclinação zero; o flicker puro tem −1 (controle da forma)', () => {
    const fs = [1e3, 1e4, 1e5, 1e6];
    expect(Math.abs(regressaoLinearMQO(fs.map(Math.log), fs.map((f) => Math.log(densidadeDeRuido(f).branco))).m)).toBeLessThan(1e-9);
    expect(Math.abs(regressaoLinearMQO(fs.map(Math.log), fs.map((f) => Math.log(densidadeDeRuido(f).flicker))).m + 1)).toBeLessThan(1e-9);
  });
  it('há um pico ambiental em 60 Hz e modular em 400 Hz (exemplo do livro, p. 105) dá S/R muito maior que em cc', () => {
    expect(total(60)).toBeGreaterThan(total(40) * 3);
    expect(total(60)).toBeGreaterThan(total(80) * 3);
    expect(ganhoDeModular(400)).toBeGreaterThan(20);
    expect(razaoSRNaFrequencia(60)).toBeLessThan(razaoSRNaFrequencia(400)); // controle: modular exatamente em 60 Hz não ajuda
    expect(ganhoDeModular(60)).toBeLessThan(ganhoDeModular(400) / 5);
  });
});

describe('equação da rede (Inst5, Eq. 7-6 p. 153; Exemplo 7-1 p. 154)', () => {
  it('reproduz a tabela do Exemplo 7-1: 1450 linhas/mm, i = 48°, r = 20°, 10° e 0°', () => {
    for (const l of DADOS.redes_difracao.exemplo_7_1.linhas) {
      l.lambda_nm.forEach((esperado, k) => {
        const v = equacaoRedeDifracao(1450, 48, l.r_graus, k + 1);
        expect(Math.abs(v - esperado)).toBeLessThanOrEqual(1);
      });
    }
    expect(Math.abs(equacaoRedeDifracao(1450, 48, 20) - 700)).toBeGreaterThan(40); // controle: 748 nm, não 700
  });
  it('p. 153: 900 nm em 1ª ordem coincide com 450 nm em 2ª e 300 nm em 3ª ordem', () => {
    const o = ordensNoMesmoAngulo(900);
    expect(o.map((x) => x.lambdaNm)).toEqual([900, 450, 300]);
    expect(o.every((x) => !x.bloqueada)).toBe(true); // sem filtro nada é bloqueado
  });
  it('600 nm em n = 1 e 300 nm em n = 2 caem no MESMO ângulo (exige filtro de ordem); 300 nm em n = 1 cai em outro', () => {
    const a1 = rotacaoParaLambda(1200, 10, 600, 1)!;
    const a2 = rotacaoParaLambda(1200, 10, 300, 2)!;
    expect(a1).toBeCloseTo(a2, 10);
    expect(rotacaoParaLambda(1200, 10, 300, 1)!).not.toBeCloseTo(a1, 0);
    // e a equação da rede devolve λ no ângulo calculado, com i = φ + K e r = φ − K
    expect(lambdaNaRotacao(1200, 10, a1, 1)).toBeCloseTo(600, 8);
    expect(lambdaNaRotacao(1200, 10, a1, 2)).toBeCloseTo(300, 8);
  });
  it('o filtro de vidro (corta abaixo de 350 nm, p. 153–154) bloqueia o fantasma só quando λ/2 < 350 nm', () => {
    const corte = DADOS.redes_difracao.filtro_de_corte_vidro_nm;
    expect(corte).toBe(350);
    expect(ordensNoMesmoAngulo(680, 3, corte)[1].bloqueada).toBe(true); // 340 nm
    expect(ordensNoMesmoAngulo(720, 3, corte)[1].bloqueada).toBe(false); // 360 nm passa: o filtro não protege acima de 700 nm
    expect(ordensNoMesmoAngulo(500, 3, corte)[0].bloqueada).toBe(false); // a 1ª ordem nunca é bloqueada
    expect(rotacaoParaLambda(1200, 10, 3000, 1)).toBeNull(); // a rede não alcança
  });
});

describe('dispersão e largura de banda (Inst5, Eq. 7-10 p. 155; Tab. 7-1 p. 157; Eq. 7-17 e Ex. 7-2 p. 158)', () => {
  it('Tab. 7-1: 1200 linhas/mm, F = 0,5 m, r ≈ 10°22′ dá D⁻¹ ≈ 1,6 nm/mm (16 Å/mm)', () => {
    const t = DADOS.redes_difracao.tab_7_1_convencional;
    const d = dispersaoReciproca(t.ranhuras_mm, t.focal_m * 1000, t.angulo_difracao_graus);
    expect(d).toBeCloseTo(t.dispersao_reciproca_nm_mm, 1);
    expect(Math.abs(d - 3.2)).toBeGreaterThan(1); // controle
    expect(dispersaoReciproca(1200, 500, 0)).toBeCloseTo(1.667, 3); // Eq. 7-11 (ângulo pequeno): d/(nF)
  });
  it('mais ranhuras ou maior ordem dispersam mais (D⁻¹ menor)', () => {
    expect(dispersaoReciproca(2400, 500)).toBeLessThan(dispersaoReciproca(1200, 500));
    expect(dispersaoReciproca(1200, 500, 0, 2)).toBeCloseTo(dispersaoReciproca(1200, 500) / 2, 10);
  });
  it('Exemplo 7-2 (p. 158): D⁻¹ = 1,2 nm/mm separa Na 589,0/589,6 nm com Δλ_ef = 0,3 nm, fenda de 0,25 mm', () => {
    const e = DADOS.redes_difracao.exemplo_7_2;
    expect(fendaParaResolver(e.linhas_nm[1] - e.linhas_nm[0], e.dispersao_reciproca_nm_mm)).toBeCloseTo(0.25, 10);
    expect(resolveLinhas(0.6, 0.3)).toBe(true);
    expect(resolveLinhas(0.6, 0.45)).toBe(false);
    expect(resolveLinhas(0.6, 0.6)).toBe(false);
    // Eq. 7-17 com uma rede cujo D⁻¹ é 1,2 nm/mm (ranhuras escolhidas para isso): w·D⁻¹
    const d = 1.2;
    const w = (1e6 / (d * 500)) ; // ranhuras/mm com F = 500 mm e r = 0: D⁻¹ = 1e6/(ranhuras·F)
    expect(larguraBandaEfetiva(w, 500, 0.25).deltaLambda_nm).toBeCloseTo(0.3, 8);
    expect(larguraBandaEfetiva(w, 500, 0.5).deltaLambda_nm).toBeCloseTo(0.6, 8); // dobrou a fenda, dobrou a banda
  });
  it('Fig. 7-23 (p. 159): Δλ_ef = Δλ não resolve (vale/pico = 1); 3/4 resolve em parte; 1/2 resolve por completo', () => {
    expect(razaoValePico(0.6, 0.6)).toBeCloseTo(1, 10);
    expect(razaoValePico(0.6, 0.45)).toBeGreaterThan(0.5);
    expect(razaoValePico(0.6, 0.45)).toBeLessThan(0.8);
    expect(razaoValePico(0.6, 0.3)).toBeCloseTo(0, 10);
    expect(razaoValePico(0.6, 0.1)).toBeCloseTo(0, 10);
    expect(razaoValePico(0.6, 1.5)).toBeCloseTo(1, 10); // controle: fenda larga demais não separa
    expect(trianguloDeFenda(0, 0.3)).toBe(1);
    expect(trianguloDeFenda(0.3, 0.3)).toBe(0);
    const v = varrerLinhas([{ lambda: 589, intensidade: 1 }, { lambda: 589.6, intensidade: 1 }], 588, 590.6, 261, 0.3);
    expect(Math.max(...v.map((p) => p.sinal))).toBeCloseTo(1, 6);
    expect(sinalDeLinhas([{ lambda: 589, intensidade: 1 }], 589, 0.3)).toBe(1);
  });
});

describe('compromisso fenda × potência × S/R (dedução NOSSA: P ∝ w²)', () => {
  it('reduzir a fenda à metade deixa P em 1/4 (e não em 1/2)', () => {
    expect(potenciaRelativaDaFenda(0.5, 1)).toBeCloseTo(0.25, 12);
    expect(Math.abs(potenciaRelativaDaFenda(0.5, 1) - 0.5)).toBeGreaterThan(0.2); // controle: escalamento linear reprovado
    expect(potenciaRelativaDaFenda(0.1, 1)).toBeCloseTo(0.01, 12);
  });
  it('com ruído de detector constante, a S/R de uma varredura cai como w² e recuperá-la custa (w_ref/w)⁴ varreduras', () => {
    const s = (w: number) => 1 / ruidoRelativoPorVarredura(w, 1, 0.002);
    expect(s(0.5) / s(1)).toBeCloseTo(0.25, 10);
    expect(varreduraParaRecuperar(1, 0.5)).toBe(16);
    expect(mediaDeConjuntoSR(s(0.5), 1, 16).srN).toBeCloseTo(s(1), 6);
    expect(varreduraParaRecuperar(1, 0.5)).not.toBe(4); // controle
    expect(varreduraParaRecuperar(1, 2)).toBe(1);
    expect(DADOS.ruido.regra_deteccao.sr_minimo).toEqual([2, 3]);
    expect(s(0.05)).toBeLessThan(2); // a fenda mais fechada do painel cai abaixo do limite de detecção do livro (p. 100)
  });
});

describe('fontes e janelas (Fund8, Tab. 25.1 p. 756; Inst5 p. 159, 350, 364–365)', () => {
  it('a Tab. 25.1 tem as sete faixas do livro', () => {
    const f = Object.fromEntries(DADOS.fontes_opticas.itens.map((x) => [x.id, x.faixa_nm]));
    expect(f).toEqual({
      xenonio: [250, 600], deuterio: [160, 380], 'tungstenio-halogenio': [240, 2500], tungstenio: [350, 2200],
      nernst: [400, 20000], nicromo: [750, 20000], globar: [1200, 40000],
    });
  });
  it('220 nm: só deutério/H₂ cobre; quartzo transmite, vidro não (< 350 nm)', () => {
    expect(fontesQueCobrem(220).map((x) => x.id)).toEqual(['deuterio']);
    expect(janelasQueTransmitem(220).map((x) => x.id)).toContain('quartzo');
    expect(janelasQueTransmitem(220).map((x) => x.id)).not.toContain('vidro-silicato');
  });
  it('520 nm: tungstênio serve, deutério não; vidro de silicato serve', () => {
    const ids = fontesQueCobrem(520).map((x) => x.id);
    expect(ids).toContain('tungstenio');
    expect(ids).not.toContain('deuterio');
    expect(janelasQueTransmitem(520).map((x) => x.id)).toContain('vidro-silicato');
  });
  it('1700 cm⁻¹ = 5882 nm: Globar cobre, tungstênio (até 2500 nm) não; janela de NaCl, não de vidro', () => {
    const nm = cmParaNm(1700);
    expect(nm).toBeCloseTo(5882.35, 1);
    expect(fontesQueCobrem(nm).map((x) => x.id)).toContain('globar');
    expect(fontesQueCobrem(nm).map((x) => x.id)).not.toContain('tungstenio-halogenio');
    expect(janelasQueTransmitem(nm).map((x) => x.id)).toEqual(['nacl', 'kbr', 'znse']);
    expect(cmParaNm(400)).toBeCloseTo(25000, 6); // corte do KBr, p. 365
  });
  it('KBr (250–25 000 nm) e ZnSe (600–20 000 nm) têm faixa conferida na Fig. 7-2a e em especificações ópticas', () => {
    const kbr = DADOS.materiais_janelas.itens.find((x) => x.id === 'kbr')!;
    const znse = DADOS.materiais_janelas.itens.find((x) => x.id === 'znse')!;
    expect(kbr.faixa_nm).toEqual([250, 25000]);
    expect(znse.faixa_nm).toEqual([600, 20000]);
    expect(kbr.faixa_conferir).not.toContain('PENDENTE_FONTE');
    expect(znse.faixa_conferir).not.toContain('PENDENTE_FONTE');
  });
});

describe('transdutores (Inst5, p. 162–166)', () => {
  it('nove dinodos com δ entre 5 e 6 dão 10⁶ a 10⁷ elétrons por fóton (p. 163); δ = 4 fica abaixo', () => {
    const p = DADOS.transdutores.pmt;
    expect(deltaParaGanho(p.ganho_minimo)).toBeCloseTo(4.642, 3);
    expect(deltaParaGanho(p.ganho_maximo)).toBeCloseTo(5.995, 3);
    expect(ganhoDaPMT(9, 6)).toBeGreaterThan(p.ganho_minimo);
    expect(ganhoDaPMT(9, 6)).toBeLessThan(1.1e7);
    expect(ganhoDaPMT(9, 5)).toBeGreaterThan(p.ganho_minimo);
    expect(ganhoDaPMT(9, 4)).toBeLessThan(p.ganho_minimo); // controle
    expect(ganhoDaPMT(0, 5)).toBe(1);
  });
  it('cada dinodo está 90 V acima do anterior: o 9º a 810 V do cátodo', () => {
    expect(potencialDoDinodo(1)).toBe(90);
    expect(potencialDoDinodo(9)).toBe(810);
  });
  it('um arranjo registra o espectro de uma vez; a PMT varre ponto a ponto (nosso: multicanal ganha √n de S/R, em teoria)', () => {
    expect(tempoDeEspectro(1024, 0.5, 'sequencial')).toBe(512);
    expect(tempoDeEspectro(1024, 0.5, 'paralelo')).toBe(0.5);
    expect(ganhoSRMulticanal(1024)).toBe(32);
    expect(DADOS.transdutores.pda.elementos_comum).toBe(1024);
  });
});

describe('limpeza digital (Inst5, p. 108–112)', () => {
  it('os pesos de Savitzky–Golay de 5 pontos são os inteiros do livro (−3, 12, 17, 12, −3)/35 (Fig. 5-14a, p. 111)', () => {
    const w = pesosSavitzkyGolay(5).map((p) => p * 35);
    DADOS.limpeza.sg_quadratico_5.inteiros.forEach((n, i) => expect(w[i]).toBeCloseTo(n, 10));
    for (const j of [5, 9, 15, 21]) expect(pesosSavitzkyGolay(j).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(() => pesosSavitzkyGolay(4)).toThrow();
  });
  it('o Savitzky–Golay quadrático reproduz uma parábola exatamente; a média móvel a distorce (controle)', () => {
    const parab = Array.from({ length: 21 }, (_, i) => 3 - 0.1 * (i - 10) ** 2);
    const sg = suavizacaoSavitzkyGolay(parab, 5);
    const mm = suavizacaoMediaMovel(parab, 5);
    for (let i = 2; i < 19; i++) expect(sg[i]).toBeCloseTo(parab[i], 10);
    expect(Math.abs(mm[10] - parab[10])).toBeGreaterThan(0.1);
  });
  it('a média móvel e o SG deixam (w−1)/2 pontos de cada ponta sem alisar (p. 110)', () => {
    const s = [1, 5, 2, 8, 3, 9, 4];
    const m = suavizacaoMediaMovel(s, 5);
    expect(m[0]).toBe(1); expect(m[1]).toBe(5); expect(m[6]).toBe(4);
    expect(m[2]).toBeCloseTo((1 + 5 + 2 + 8 + 3) / 5, 12);
    expect(() => suavizacaoMediaMovel(s, 4)).toThrow();
  });
  const picos = DADOS.limpeza.picos;
  const limpo = espectroDeExemplo(DADOS.limpeza.n_pontos, picos);
  const ruidoso = conjuntoDeVarreduras(limpo, DADOS.limpeza.ruido_relativo, DADOS.limpeza.semente, 1)[0];
  it('suavizar baixa o ruído de uma única varredura, e o SG preserva mais a altura do pico que a média móvel (mesma janela)', () => {
    const w = 15;
    const mm = suavizacaoMediaMovel(ruidoso, w);
    const sg = suavizacaoSavitzkyGolay(ruidoso, w);
    expect(rms(mm, limpo)).toBeLessThan(rms(ruidoso, limpo));
    expect(rms(sg, limpo)).toBeLessThan(rms(ruidoso, limpo));
    const mmLimpo = suavizacaoMediaMovel(limpo, w);
    const sgLimpo = suavizacaoSavitzkyGolay(limpo, w);
    expect(distorcaoDoPico(limpo, sgLimpo)).toBeLessThan(distorcaoDoPico(limpo, mmLimpo));
    expect(distorcaoDoPico(limpo, mmLimpo)).toBeGreaterThan(0.02); // o livro avisa que todo alisamento distorce (p. 111)
  });
  it('filtro passa-baixa de Fourier: corte total devolve a série; corte baixo remove ruído, mas corte baixo demais achata os picos', () => {
    const volta = filtroPassaBaixaFFT(ruidoso, 1);
    volta.forEach((v, i) => expect(v).toBeCloseTo(ruidoso[i], 8));
    const f = filtroPassaBaixaFFT(ruidoso, 0.15);
    expect(rms(f, limpo)).toBeLessThan(rms(ruidoso, limpo));
    const forte = filtroPassaBaixaFFT(limpo, 0.02);
    expect(distorcaoDoPico(limpo, forte)).toBeGreaterThan(0.2);
    expect(distorcaoDoPico(limpo, filtroPassaBaixaFFT(limpo, 0.3))).toBeLessThan(0.05);
  });
});
