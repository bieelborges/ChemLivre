// Testes do M15 (luminescência molecular). Valores do livro citam a página impressa; cada bloco tem um CONTROLE PLANTADO (caso errado que o teste reprova).
import { describe, it, expect } from 'vitest';
import {
  DADOS, rendimentoQuantico, rendimentoIntersistemas, constanteSternVolmer, razaoSternVolmer, serieSternVolmer,
  intensidadeFluorescenciaReal, erroDaAproximacaoLinear, absorbanciaParaErroLinear, fluorescenciaJanela90, concentracaoDoMaximo, concentracaoGemea,
  absorbanciaDeUmaAmostra, fluorescenciaComGanho, incertezaRelativaAbsorcao, incertezaRelativaFluorescencia,
  resultadoDoCenario, taxasDoCenario, excitacaoNu, fluorescenciaNu, fosforescenciaLambda, fluorescenciaLambda, excitacaoLambda,
  lambda00, deslocamentoDeStokesNm, intensidadeQL, fotonsIntegradosQL, instanteDoMaximoQL, absorbancia,
} from './instrumental-luminescencia';

describe('rendimento quântico (Inst5, Eq. 15-1, p. 326)', () => {
  it('sem outros caminhos Φ = 1; só kf não zera; mais caminhos baixam Φ', () => {
    expect(rendimentoQuantico(1e8, 0, 0, 0)).toBe(1);
    expect(rendimentoQuantico(1e8, 1e8, 0, 0)).toBeCloseTo(0.5, 12);
    expect(rendimentoQuantico(1e8, 1e8, 1e8, 1e8)).toBeCloseTo(0.25, 12);
    // CONTROLE: somar só kf no denominador (esquecer os outros termos) daria 0,5 em vez de 0,25
    expect(rendimentoQuantico(1e8, 1e8, 1e8, 1e8)).not.toBeCloseTo(0.5, 2);
  });
  it('pré-dissociação e dissociação (kpd, kd) entram no denominador', () => {
    expect(rendimentoQuantico(1, 0, 0, 0, 0, 0, 1, 2)).toBeCloseTo(0.25, 12);
  });
  it('bifenila ≈ 0,2 e fluoreno ≈ 1,0 (rigidez, Inst5, p. 328)', () => {
    const b = resultadoDoCenario({ molecula: 'bifenila', atomoPesado: false, oxigenio: false, frio: false });
    const f = resultadoDoCenario({ molecula: 'fluoreno', atomoPesado: false, oxigenio: false, frio: false });
    expect(b.phiF).toBeCloseTo(DADOS.moleculas_modelo.itens[0].phi_livro, 2);
    expect(f.phiF).toBeGreaterThan(0.95);
    expect(f.phiF).toBeLessThanOrEqual(1);
    // CONTROLE: a molécula flexível não pode render quase 1
    expect(b.phiF).toBeLessThan(0.3);
  });
  it('só kci muda entre as duas moléculas (a ponte –CH₂– trava os anéis)', () => {
    const [b, f] = DADOS.moleculas_modelo.itens;
    expect(b.kf).toBe(f.kf); expect(b.kisc).toBe(f.kisc); expect(b.kec).toBe(f.kec);
    expect(b.kci).toBeGreaterThan(100 * f.kci);
  });
  it('as frações de desativação do singleto somam 1 em qualquer cenário', () => {
    for (const molecula of ['bifenila', 'fluoreno'] as const) for (const atomoPesado of [false, true]) for (const oxigenio of [false, true]) for (const frio of [false, true]) {
      const r = resultadoDoCenario({ molecula, atomoPesado, oxigenio, frio });
      const s = Object.values(r.fracoes).reduce((a, v) => a + v, 0);
      expect(s).toBeCloseTo(1, 12);
      expect(r.fracoes.fluorescencia).toBeCloseTo(r.phiF, 12);
    }
  });
});

describe('efeitos do ambiente e fosforescência (Inst5, p. 325–329)', () => {
  const base = { molecula: 'fluoreno' as const, atomoPesado: false, oxigenio: false, frio: false };
  it('átomo pesado eleva kisc e derruba Φ_F (Tab. 15-1, p. 328; p. 326)', () => {
    const a = resultadoDoCenario(base), b = resultadoDoCenario({ ...base, atomoPesado: true });
    expect(taxasDoCenario({ ...base, atomoPesado: true }).kisc).toBeGreaterThan(taxasDoCenario(base).kisc);
    expect(b.phiF).toBeLessThan(a.phiF);
    expect(b.phiISC).toBeGreaterThan(a.phiISC);
  });
  it('O₂ dissolvido suprime a fluorescência (p. 328–329) mas não a 77 K em matriz rígida (nosso)', () => {
    const a = resultadoDoCenario(base), b = resultadoDoCenario({ ...base, oxigenio: true });
    expect(b.phiF).toBeLessThan(a.phiF);
    expect(resultadoDoCenario({ ...base, oxigenio: true, frio: true }).fracoes.supressao).toBe(0);
  });
  it('só a 77 K a fosforescência é apreciável; à temperatura ambiente é desprezível (p. 326)', () => {
    const com = { ...base, atomoPesado: true };
    expect(resultadoDoCenario(com).phiP).toBeLessThan(1e-4);
    expect(resultadoDoCenario({ ...com, frio: true }).phiP).toBeGreaterThan(0.1);
    // CONTROLE: sem cruzamento intersistemas relevante (fluoreno, sem átomo pesado) o tripleto quase não se povoa
    expect(resultadoDoCenario({ ...base, frio: true }).phiP).toBeLessThan(0.02);
  });
  it('tempo de vida do tripleto cai na faixa 10⁻⁴ a 10 s do livro (p. 326)', () => {
    const t = resultadoDoCenario({ ...base, frio: true }).tauPS;
    expect(t).toBeGreaterThan(1e-4); expect(t).toBeLessThan(10);
    // o do singleto é nanossegundos, ordens de grandeza menor
    expect(resultadoDoCenario(base).tauFNs).toBeLessThan(1000);
  });
  it('rendimento intersistemas é kisc/(soma) e cresce com kisc', () => {
    expect(rendimentoIntersistemas(1, 1, 0, 0)).toBeCloseTo(0.5, 12);
    expect(rendimentoIntersistemas(1, 3, 0, 0)).toBeGreaterThan(rendimentoIntersistemas(1, 1, 0, 0));
  });
});

describe('Stern–Volmer (Atkins, Eq. 23.35, p. 849; Fig. 23.14, p. 850)', () => {
  it('F0/F = Φ0/Φ = 1 + Ksv·[Q], com Ksv = τ0·kQ', () => {
    const kf = 1e8, kisc = 1e7, kec = 1e6, kci = 2e7, kq = 1e10, Q = 0.01;
    const tau0 = 1 / (kf + kisc + kec + kci);
    const phi0 = rendimentoQuantico(kf, kisc, kec, kci);
    const phi = rendimentoQuantico(kf, kisc, kec, kci, kq, Q);
    expect(phi0 / phi).toBeCloseTo(razaoSternVolmer(constanteSternVolmer(tau0, kq), Q), 10);
    // CONTROLE: esquecer o τ0 (usar só kq·[Q]) erra por ordens de grandeza
    expect(phi0 / phi).not.toBeCloseTo(1 + kq * Q, 0);
  });
  it('τ0 = 2,6 ns (triptofano, Atkins, p. 849) e kf = Φ/τ0 = 7,7 × 10⁷ s⁻¹', () => {
    const t = DADOS.fluoroforos_exemplo.itens.find((x) => x.id === 'triptofano')!;
    expect(t.phi! / (t.tau0_ns! * 1e-9)).toBeCloseTo(7.7e7, -6);
  });
  it('a reta ajustada recupera Ksv a menos de 5 % com 1 % de ruído; sem ruído, exatamente', () => {
    const S = DADOS.supressao_exemplo;
    const ksv = constanteSternVolmer(S.tau0_s, S.kq_L_mol_s);
    expect(ksv).toBeCloseTo(26, 10);
    const cs = S.concentracoes_mmol_L.map((x) => x / 1000);
    const sem = serieSternVolmer(cs, ksv, 0, S.semente_ruido).ajuste;
    expect(sem.m).toBeCloseTo(ksv, 8);
    const com = serieSternVolmer(cs, ksv, S.ruido_relativo, S.semente_ruido).ajuste;
    expect(Math.abs(com.m - ksv) / ksv).toBeLessThan(0.05);
    // CONTROLE: a inclinação da reta de F/F0 (e não de F0/F) seria negativa
    expect(com.m).toBeGreaterThan(0);
  });
});

describe('linearidade de F com c (Inst5, Eq. 15-4 a 15-7, p. 329–330)', () => {
  it('a intensidade é proporcional a P0 (por isso mais lâmpada = mais sinal)', () => {
    const a = intensidadeFluorescenciaReal(1, 0.5, 1e4, 1, 2e-6), b = intensidadeFluorescenciaReal(10, 0.5, 1e4, 1, 2e-6);
    expect(b.exata / a.exata).toBeCloseTo(10, 10);
    expect(b.linear / a.linear).toBeCloseTo(10, 10);
    // CONTROLE: a absorbância NÃO depende de P0
    expect(absorbancia(1e4, 1, 2e-6)).toBe(absorbancia(1e4, 1, 2e-6));
    expect(absorbanciaDeUmaAmostra(1, 0.02)).toBeCloseTo(absorbanciaDeUmaAmostra(1000, 0.02), 12);
  });
  it('reta e exata coincidem em A → 0 e a reta supera a exata acima (F fica abaixo da extrapolação, p. 329)', () => {
    const f1 = intensidadeFluorescenciaReal(1, 1, 1e4, 1, 1e-9);
    expect(f1.exata / f1.linear).toBeCloseTo(1, 4);
    const f2 = intensidadeFluorescenciaReal(1, 1, 1e4, 1, 1e-4); // A = 1
    expect(f2.exata).toBeLessThan(f2.linear);
    expect(f2.exata).toBeCloseTo(0.9, 10);
  });
  it('DIVERGÊNCIA do livro: o erro da reta em A = 0,05 NÃO é 0,13 %, é cerca de 5,9 %', () => {
    // O livro (p. 329) afirma erro relativo máximo de 0,13 % para A < 0,05; a conta exata de 1 − 10^(−A) contra 2,303·A não reproduz isso.
    expect(erroDaAproximacaoLinear(0.05)).toBeCloseTo(0.0587, 3);
    expect(erroDaAproximacaoLinear(0.05)).toBeGreaterThan(0.05);
    // CONTROLE: o valor do livro (0,13 %) só seria atingido em A ≈ 0,0011
    expect(erroDaAproximacaoLinear(0.05)).not.toBeLessThan(0.0013);
    expect(absorbanciaParaErroLinear(0.0013)).toBeCloseTo(0.00113, 4);
    expect(absorbanciaParaErroLinear(0.01)).toBeCloseTo(0.0087, 3);
  });
  it('o erro do 2º termo da série ≈ 2,303·A/2 (aproximação para A pequeno)', () => {
    expect(erroDaAproximacaoLinear(0.001)).toBeCloseTo((LN10 * 0.001) / 2, 5);
  });
});
const LN10 = Math.LN10;

describe('detector a 90° e filtro interno (nosso modelo; Fund8, p. 841–842)', () => {
  const eExc = DADOS.filtro_interno.eps_exc_L_mol_cm, eEm = eExc * DADOS.filtro_interno.razao_eps_em, b = 1;
  it('para c → 0 a janela central coincide com a reta da Eq. 15-6', () => {
    const c = 1e-9;
    expect(fluorescenciaJanela90(1, 1, eExc, eEm, b, c) / intensidadeFluorescenciaReal(1, 1, eExc, b, c).linear).toBeCloseTo(1, 4);
  });
  it('tem um máximo em c* = 2/(2,303·(ε_exc + ε_em)·b) e cai depois', () => {
    const cm = concentracaoDoMaximo(eExc, eEm, b);
    const f = (c: number) => fluorescenciaJanela90(1, 1, eExc, eEm, b, c);
    expect(f(cm)).toBeGreaterThan(f(0.9 * cm)); expect(f(cm)).toBeGreaterThan(f(1.1 * cm));
    expect(f(10 * cm)).toBeLessThan(f(cm) / 5);
    // CONTROLE: a Eq. 15-4 (emissão total) só sobe, nunca cai
    expect(intensidadeFluorescenciaReal(1, 1, eExc, b, 10 * cm).exata).toBeGreaterThan(intensidadeFluorescenciaReal(1, 1, eExc, b, cm).exata);
  });
  it('duas concentrações (uma diluída, outra concentrada) dão a mesma leitura; a diluição denuncia a concentrada', () => {
    const cm = concentracaoDoMaximo(eExc, eEm, b);
    const c1 = 0.3 * cm;
    const c2 = concentracaoGemea(eExc, eEm, b, c1)!;
    expect(c2).toBeGreaterThan(cm);
    expect(fluorescenciaJanela90(1, 1, eExc, eEm, b, c2)).toBeCloseTo(fluorescenciaJanela90(1, 1, eExc, eEm, b, c1), 8);
    // simetria: a gêmea da gêmea volta ao ponto de partida
    expect(Math.abs(concentracaoGemea(eExc, eEm, b, c2)! - c1) / c1).toBeLessThan(1e-6);
    // diluir 2× a concentrada: a leitura SOBE; diluir 2× a diluída: ela cai
    expect(fluorescenciaJanela90(1, 1, eExc, eEm, b, c2 / 2)).toBeGreaterThan(fluorescenciaJanela90(1, 1, eExc, eEm, b, c2));
    expect(fluorescenciaJanela90(1, 1, eExc, eEm, b, c1 / 2)).toBeLessThan(fluorescenciaJanela90(1, 1, eExc, eEm, b, c1));
  });
  it('sem superposição (ε_em = 0) o máximo cai em A_exc = 2/2,303 = 0,87', () => {
    expect(eExc * b * concentracaoDoMaximo(eExc, 0, b)).toBeCloseTo(2 / LN10, 10);
  });
});

describe('sensibilidade: fundo escuro × diferença de dois sinais grandes (Inst5, p. 331; Fund8, p. 842–843)', () => {
  const S = DADOS.sensibilidade;
  it('o ganho de P0 multiplica F por igual; a incerteza relativa na absorção não muda', () => {
    const A = 0.01;
    expect(fluorescenciaComGanho(100, A, S.phi) / fluorescenciaComGanho(1, A, S.phi)).toBeCloseTo(100, 10);
    const u = incertezaRelativaAbsorcao(A, S.sigma_T);
    expect(u).toBeGreaterThan(0.1); // A = 0,01 e σT = 0,003: ≈ 13 % (Eq. 13-13)
    expect(incertezaRelativaFluorescencia(1000, A, S.phi, S.ruido_escuro_relativo)).toBeLessThan(u / 1000);
  });
  it('a incerteza na fluorescência cai com P0 (1/ganho); na absorção a leitura de A baixo é ruim', () => {
    const f = (g: number) => incertezaRelativaFluorescencia(g, 0.01, S.phi, S.ruido_escuro_relativo);
    expect(f(1) / f(10)).toBeCloseTo(10, 10);
    // CONTROLE: se o ruído fosse proporcional ao sinal (como o da transmitância), o ganho não ajudaria
    expect(f(10)).not.toBeCloseTo(f(1), 3);
  });
});

describe('diagrama de Jablonski e tempos (Inst5, p. 324–326; Fund8, Fig. 27.1, p. 838)', () => {
  const P = DADOS.processos_jablonski.itens;
  const id = (x: string) => P.find((p) => p.id === x)!;
  it('relação de tempos: absorção < conversão interna < relaxação vibracional < fluorescência < fosforescência', () => {
    expect(id('absorcao').tempo_max_s!).toBeLessThan(id('conversao-interna').tempo_min_s!);
    expect(id('conversao-interna').tempo_max_s!).toBeLessThan(id('relaxacao-vibracional').tempo_min_s!);
    expect(id('relaxacao-vibracional').tempo_max_s!).toBeLessThan(id('fluorescencia').tempo_min_s!);
    expect(id('fluorescencia').tempo_max_s!).toBeLessThan(id('fosforescencia').tempo_min_s!);
  });
  it('fosforescência = 10⁻⁴ a 10 s; cruzamento intersistemas = 10⁻¹¹ a 10⁻³ s (Chemistry LibreTexts)', () => {
    expect(id('fosforescencia').tempo_min_s).toBe(1e-4); expect(id('fosforescencia').tempo_max_s).toBe(10);
    expect(id('cruzamento-intersistemas').tempo_min_s).toBe(1e-11);
    expect(id('cruzamento-intersistemas').tempo_max_s).toBe(1e-3);
    expect(id('cruzamento-intersistemas').fonte).not.toContain('PENDENTE_FONTE');
  });
  it('só cruzamento intersistemas e fosforescência mudam o spin; só fluorescência e fosforescência emitem', () => {
    expect(P.filter((p) => p.muda_spin).map((p) => p.id).sort()).toEqual(['cruzamento-intersistemas', 'fosforescencia']);
    expect(P.filter((p) => p.emite).map((p) => p.id).sort()).toEqual(['fluorescencia', 'fosforescencia']);
  });
});

describe('espectros em imagem especular e deslocamento de Stokes (Inst5, p. 324 e 330)', () => {
  const E = DADOS.moleculas_modelo.espectro;
  it('a emissão é o espelho da excitação em torno de ν00 − Stokes/2', () => {
    const centro = E.nu00_cm1 - E.stokes_cm1 / 2;
    for (const d of [0, 300, 900, 1400, 2200, 2800]) {
      expect(excitacaoNu(centro + d)).toBeCloseTo(fluorescenciaNu(centro - d), 10);
    }
    // CONTROLE: sem o espelho (comparar no MESMO ν) as bandas não coincidem
    expect(excitacaoNu(E.nu00_cm1)).not.toBeCloseTo(fluorescenciaNu(E.nu00_cm1), 1);
  });
  it('a emissão está em λ maior que a excitação (Stokes) e a fosforescência, em λ ainda maior', () => {
    expect(deslocamentoDeStokesNm()).toBeGreaterThan(0);
    expect(lambda00.fluorescencia).toBeGreaterThan(lambda00.excitacao);
    expect(lambda00.fosforescencia).toBeGreaterThan(lambda00.fluorescencia);
    expect(fluorescenciaLambda(lambda00.fluorescencia)).toBeCloseTo(1, 1); // o pico 0–0 soma a cauda do vizinho
    expect(excitacaoLambda(lambda00.excitacao)).toBeCloseTo(1, 1); // o pico 0–0 soma a cauda do vizinho
    expect(fosforescenciaLambda(lambda00.fosforescencia)).toBeCloseTo(1, 1); // o pico 0–0 soma a cauda do vizinho
    // CONTROLE: na posição da banda de excitação a emissão é desprezível
    expect(fluorescenciaLambda(lambda00.excitacao)).toBeLessThan(0.1);
  });
});

describe('quimiluminescência (Inst5, p. 338; Fig. 15-11)', () => {
  const Q = DADOS.quimiluminescencia, k = Q.k_reacao_s, tm = Q.tempo_mistura_s;
  it('o sinal sobe até um máximo e decai (Fig. 15-11); o máximo está onde o modelo diz', () => {
    const tmax = instanteDoMaximoQL(k, tm);
    const I = (t: number) => intensidadeQL(t, 1, 0.1, k, tm);
    expect(I(0)).toBeCloseTo(0, 12);
    expect(I(tmax)).toBeGreaterThan(I(tmax * 0.8)); expect(I(tmax)).toBeGreaterThan(I(tmax * 1.2));
    expect(I(60)).toBeLessThan(I(tmax) / 100);
  });
  it('a integral até o fim vale Φ·C0 (cada molécula que reage dá Φ fótons) e coincide com a numérica', () => {
    expect(fotonsIntegradosQL(1e4, 2, 0.05, k, tm)).toBeCloseTo(0.1, 8);
    let s = 0; const N = 200000, T = 30;
    for (let i = 0; i < N; i++) s += intensidadeQL(((i + 0.5) * T) / N, 2, 0.05, k, tm) * (T / N);
    expect(fotonsIntegradosQL(T, 2, 0.05, k, tm)).toBeCloseTo(s, 5);
  });
  it('o sinal integrado é linear em C0 e em Φ_QL (faixa de 0,01 a 0,2, p. 338)', () => {
    const f = (c: number, p: number) => fotonsIntegradosQL(30, c, p, k, tm);
    expect(f(4, 0.05) / f(1, 0.05)).toBeCloseTo(4, 10);
    expect(f(1, 0.2) / f(1, 0.01)).toBeCloseTo(20, 10);
    // CONTROLE: não depende de P0 nem de lâmpada: nenhum parâmetro de fonte externa existe na função
    expect(fotonsIntegradosQL.length).toBe(5);
    expect(Q.phi_ql[0]).toBe(0.01); expect(Q.phi_ql[Q.phi_ql.length - 1]).toBe(0.2);
  });
});
