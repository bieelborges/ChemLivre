// Testes do M19 (preparo de amostras e teoria cromatográfica). Valores do livro citam a página impressa; cada bloco tem um CONTROLE PLANTADO.
import { describe, it, expect } from 'vitest';
import {
  DADOS, fracaoRestanteExtracao, concentracaoRestante, porcoesMinimas, ganhoDeDividir, fatorPreConcentracao,
  fatorDeRetencao, tempoDeRetencao, fatorDeSeparacao, fatorDeSeparacaoDeTempos, numeroDePratos, numeroDePratosMeiaAltura, alturaDoPrato, larguraNaBase, sigmaDoPico,
  resolucaoDePicos, resolucaoCromatografica, pratosNecessarios, tempoRelativo, sobreposicaoPct, classeDeResolucao,
  picoPorPratos, alturaDoPico, curvaDoCromatograma, parDePicos, vanDeemter, coeficientesEmpacotada, coeficientesCapilar, vazoesDaFase, cromatogramaDaCondicao,
  exemplo261, pratosParaNovaResolucao, eluicaoComPrograma, picosDaCorrida, resolucoesVizinhas, tempoTotal, kNaCondicao, densidadeNormal,
} from './instrumental-teoria-cromatografica';
import * as AE from './analitica-estatistica';

describe('Extração líquido-líquido múltipla (Fund8, Eq. 30.3 e Ejemplo 30.1, p. 923)', () => {
  const E = DADOS.extracao_particao.exemplo_livro;
  it('os três casos impressos do Ejemplo 30.1 (I₂, K = 85, 50,0 mL)', () => {
    for (const c of E.casos) {
      const c1 = concentracaoRestante(E.conc_inicial_m, E.v_aq_ml, E.v_org_total_ml, c.n, E.K);
      expect(c1 / c.conc_final_m).toBeCloseTo(1, 2); // 3 algarismos significativos do livro
    }
    expect(concentracaoRestante(1e-3, 50, 50, 1, 85)).toBeCloseTo(1.16e-5, 7);
    expect(concentracaoRestante(1e-3, 50, 50, 5, 85)).toBeCloseTo(5.29e-10, 12);
  });
  it('2 × 25 mL dá 5,28 × 10⁻⁷ M (e NÃO o 5,28 × 10⁻⁸ do rascunho do contrato)', () => {
    const v = concentracaoRestante(1e-3, 50, 50, 2, 85);
    expect(v).toBeCloseTo(5.28e-7, 9);
    // CONTROLE PLANTADO: o expoente do rascunho não bate com a Eq. 30.3
    expect(v / 5.28e-8).not.toBeCloseTo(1, 1);
  });
  it('mais porções extraem sempre mais (volume total fixo), com ganho decrescente (Fig. 30.2, p. 924)', () => {
    let ant = 0, antGanho = Infinity;
    for (let n = 1; n <= 10; n++) {
      const p = fracaoRestanteExtracao(100, 100, n, 2).percentualExtraido;
      expect(p).toBeGreaterThan(ant);
      if (n > 1) { const g = p - ant; expect(g).toBeLessThan(antGanho); antGanho = g; }
      ant = p;
    }
  });
  it('K = 2, 100 mL de água e 100 mL de solvente: 1 porção deixa 1/3 e 5 porções deixam bem menos', () => {
    expect(fracaoRestanteExtracao(100, 100, 1, 2).fracaoRestante).toBeCloseTo(1 / 3, 10);
    expect(fracaoRestanteExtracao(100, 100, 5, 2).fracaoRestante).toBeCloseTo((100 / (20 * 2 + 100)) ** 5, 12);
  });
  it('cenários nossos: 5 × 20 mL vence 1 × 100 mL para todo K (e o ganho é enorme para K grande)', () => {
    for (const K of DADOS.extracao_particao.cenarios_nossos.K) expect(ganhoDeDividir(100, 100, 5, K)).toBeGreaterThan(1);
    expect(ganhoDeDividir(100, 100, 5, 40)).toBeGreaterThan(ganhoDeDividir(100, 100, 5, 2));
    // CONTROLE: com K → 0 (soluto que não passa ao orgânico) dividir não ganha nada
    expect(ganhoDeDividir(100, 100, 5, 1e-9)).toBeCloseTo(1, 6);
  });
  it('questão 1: 30 mL de água, 60 mL de solvente, K = 4: precisa de 4 porções para passar de 98 %', () => {
    expect(porcoesMinimas(30, 60, 4, 98)).toBe(4);
    expect(fracaoRestanteExtracao(30, 60, 3, 4).percentualExtraido).toBeLessThan(98); // 3 porções: 97,97 %
    expect(fracaoRestanteExtracao(30, 60, 4, 4).percentualExtraido).toBeGreaterThan(98);
  });
  it('pré-concentração da SPE: divisão dos volumes (exemplo nosso)', () => {
    const e = DADOS.preparo_moderno.spe.preconcentracao_exemplo;
    expect(fatorPreConcentracao(e.v_amostra_ml, e.v_eluato_ml)).toBe(100);
  });
  it('entradas inválidas são recusadas', () => {
    expect(() => fracaoRestanteExtracao(50, 50, 0, 85)).toThrow();
    expect(() => fracaoRestanteExtracao(50, 50, 2.5, 85)).toThrow();
  });
});

describe('Parâmetros do cromatograma (Inst5, Eq. 26-8, 26-10 a 26-12, 26-17 e 26-18)', () => {
  it('k = (tR − tM)/tM e tR = tM(1 + k)', () => {
    expect(fatorDeRetencao(16.4, 1.3)).toBeCloseTo(11.615, 2);
    expect(tempoDeRetencao(1.3, fatorDeRetencao(16.4, 1.3))).toBeCloseTo(16.4, 10);
    expect(fatorDeRetencao(1.3, 1.3)).toBe(0); // espécie não retida
  });
  it('α pelos k e pelos tempos dão o mesmo valor, e é ≥ 1 quando B é o mais retido', () => {
    expect(fatorDeSeparacao(4.5, 4.7)).toBeCloseTo(1.044, 3);
    expect(fatorDeSeparacaoDeTempos(16.4, 17.63, 1.3)).toBeCloseTo(fatorDeSeparacao(fatorDeRetencao(16.4, 1.3), fatorDeRetencao(17.63, 1.3)), 10);
    expect(fatorDeSeparacao(2, 3)).toBeGreaterThanOrEqual(1);
    // CONTROLE: o texto traduzido ('α menor que um') é erro de OCR/tradução: nenhum par com B mais retido dá α < 1
    expect(fatorDeSeparacao(3, 2)).toBeLessThan(1); // só se trocar A e B
  });
  it('anisol/benzeno: 50 % MeOH α ≈ 1,04 e 37 % THF α ≈ 1,20 (p. 612–613)', () => {
    const a = DADOS.resolucao.anisol_benzeno;
    expect(fatorDeSeparacao(a.metanol_50.k[0], a.metanol_50.k[1])).toBeCloseTo(a.metanol_50.alfa, 1);
    expect(fatorDeSeparacao(a.thf_37.k[0], a.thf_37.k[1])).toBeCloseTo(a.thf_37.alfa, 1); // k do livro vêm arredondados (1,205 → 1,20)
  });
  it('N = 16 (tR/W)² e H = L/N', () => {
    expect(numeroDePratos(16.4, 1.11)).toBeCloseTo(3.49e3, -1);
    expect(numeroDePratos(10, 1)).toBe(1600);
    expect(alturaDoPrato(30, 3440)).toBeCloseTo(8.72e-3, 5);
    // CONTROLE: sem o 16 o resultado seria 16 vezes menor
    expect(numeroDePratos(10, 1)).not.toBe(100);
  });
  it('W = 4 tR/√N é a inversa da Eq. 26-17', () => {
    const N = 2500, tR = 12;
    expect(numeroDePratos(tR, larguraNaBase(tR, N))).toBeCloseTo(N, 8);
    expect(sigmaDoPico(tR, N) * 4).toBeCloseTo(larguraNaBase(tR, N), 12);
  });
  it('N pela meia altura (5,54): para pico gaussiano dá o mesmo N (W½ = 2,355 σ)', () => {
    const N = 4000, tR = 20, s = sigmaDoPico(tR, N);
    expect(numeroDePratosMeiaAltura(tR, 2.3548 * s)).toBeCloseTo(N, -1);
  });
});

describe('Exemplo 26-1 (Inst5, p. 611–612)', () => {
  const r = exemplo261();
  it('k, α, N e H', () => {
    expect(r.kA).toBeCloseTo(11.62, 2);
    expect(r.kB).toBeCloseTo(12.56, 2);
    expect(r.NA).toBeCloseTo(3.49e3, -1);
    expect(r.NB).toBeCloseTo(3.40e3, -1);
    expect(r.N).toBeCloseTo(3.44e3, -1);
    expect(r.H).toBeCloseTo(8.7e-3, 4);
  });
  it('(a) Rs = 2 (17,63 − 16,40)/(1,11 + 1,21) = 1,06', () => {
    expect(r.Rs).toBeCloseTo(1.06, 2);
    expect(resolucaoDePicos(16.4, 17.63, 1.11, 1.21)).toBeCloseTo(DADOS.resolucao.exemplo_26_1.Rs, 2);
  });
  it('(d) para Rs = 1,5: N ≈ 6,9 × 10³ e L = 60 cm; (e) tR,B ≈ 35 min', () => {
    const N2 = pratosParaNovaResolucao(r.N, r.Rs, 1.5);
    expect(N2).toBeCloseTo(6.9e3, -2);
    expect(N2 * r.H).toBeCloseTo(60, 0);
    expect(17.63 * (1.5 / 1.06) ** 2).toBeCloseTo(35, 0);
    // CONTROLE: o L do livro não é o dobro de √2: dobrar N pede dobrar L, e Rs só sobe √2
    expect(Math.sqrt(2)).toBeLessThan(2);
  });
  it('(f) H para Rs = 1,5 em 30 cm no mesmo tempo: 4,3 × 10⁻³ cm (metade)', () => {
    expect(r.H * (1.06 / 1.5) ** 2).toBeCloseTo(4.3e-3, 4);
  });
  it('a Eq. 26-21 (1,02) difere um pouco da Eq. 26-20 (1,06): ela supõe larguras iguais, e kB aqui passa de 10', () => {
    expect(r.RsEq2621).toBeGreaterThan(0.95);
    expect(r.RsEq2621).toBeLessThan(1.06);
    expect(r.RsEq2621).not.toBeCloseTo(1.06, 2);
  });
  it('kB = 12,6 está acima da janela de 1 a 5 (p. 612): reduzir k e manter N dá resolução menor, em muito menos tempo', () => {
    const J = DADOS.resolucao.janela_k;
    expect(r.kB).toBeGreaterThan(J.evitar_acima);
    const a = resolucaoCromatografica(3440, r.alfa, r.kB).Rs, b = resolucaoCromatografica(3440, r.alfa, 3).Rs;
    expect(b).toBeLessThan(a);
    expect(tempoRelativo(3440, 3, 3440, r.kB)).toBeLessThan(0.35);
  });
});

describe('Equação mestra da resolução (Inst5, Eq. 26-21, p. 610)', () => {
  it('é o produto dos três termos', () => {
    const r = resolucaoCromatografica(10000, 1.1, 4);
    expect(r.termoEficiencia).toBeCloseTo(25, 10);
    expect(r.termoSeletividade).toBeCloseTo(0.1 / 1.1, 10);
    expect(r.termoRetencao).toBeCloseTo(0.8, 10);
    expect(r.Rs).toBeCloseTo(25 * (0.1 / 1.1) * 0.8, 10);
  });
  it('α = 1 dá Rs = 0 para qualquer N (só mudar a química separa)', () => {
    expect(resolucaoCromatografica(1e12, 1, 5).Rs).toBe(0);
    expect(resolucaoCromatografica(1e12, 1.05, 5).Rs).toBeGreaterThan(1.5);
  });
  it('dobrar N melhora Rs só por √2, mas dobra o tempo; quadruplicar N dobra Rs', () => {
    const a = resolucaoCromatografica(4000, 1.05, 2).Rs;
    expect(resolucaoCromatografica(8000, 1.05, 2).Rs / a).toBeCloseTo(Math.SQRT2, 10);
    expect(resolucaoCromatografica(16000, 1.05, 2).Rs / a).toBeCloseTo(2, 10);
    expect(tempoRelativo(8000, 2, 4000, 2)).toBeCloseTo(2, 10);
    // CONTROLE: Rs não dobra ao dobrar N
    expect(resolucaoCromatografica(8000, 1.05, 2).Rs / a).not.toBeCloseTo(2, 1);
  });
  it('α pesa mais que √N: α de 1,05 para 1,15 triplica (α−1)/α mais que o ganho de dobrar N', () => {
    const base = resolucaoCromatografica(4000, 1.05, 2).Rs;
    const maisAlfa = resolucaoCromatografica(4000, 1.15, 2).Rs;
    const maisN = resolucaoCromatografica(8000, 1.05, 2).Rs;
    expect(maisAlfa / base).toBeGreaterThan(2.5);
    expect(maisAlfa).toBeGreaterThan(maisN);
  });
  it('o termo de retenção k/(1+k) satura: de k = 10 para k = 25 ganha menos de 5 %; de 0,5 para 2 ganha 100 %', () => {
    const f = (k: number) => resolucaoCromatografica(4000, 1.1, k).Rs;
    expect(f(25) / f(10)).toBeLessThan(1.06);
    expect(f(2) / f(0.5)).toBeGreaterThan(1.9);
    // CONTROLE: k = 25 não "melhora muito" a resolução
    expect(f(25) / f(10)).not.toBeGreaterThan(1.5);
  });
  it('Eq. 26-22: N necessário para Rs = 1,5; α = 1 é impossível', () => {
    const N = pratosNecessarios(1.5, 1.05, 2);
    expect(resolucaoCromatografica(N, 1.05, 2).Rs).toBeCloseTo(1.5, 8);
    expect(pratosNecessarios(1.5, 1, 2)).toBe(Infinity);
  });
});

describe('Dois picos gaussianos e a sobreposição (Inst5, Fig. 26-11, p. 610)', () => {
  it('Rs = 1,0 deixa cerca de 4 % (4,6 %) e Rs = 1,5 cerca de 0,3 % (0,27 %)', () => {
    expect(sobreposicaoPct(1.0)).toBeGreaterThan(3.5);
    expect(sobreposicaoPct(1.0)).toBeLessThan(5);
    expect(sobreposicaoPct(1.5)).toBeGreaterThan(0.2);
    expect(sobreposicaoPct(1.5)).toBeLessThan(0.4);
    expect(sobreposicaoPct(0.75)).toBeGreaterThan(sobreposicaoPct(1.0));
    expect(sobreposicaoPct(0)).toBe(100);
  });
  it('classes: 0,75 não separa bem, 1,0 quase completa, 1,5 linha de base', () => {
    expect(classeDeResolucao(0.6)).toBe('coeluicao');
    expect(classeDeResolucao(0.8)).toBe('parcial');
    expect(classeDeResolucao(1.0)).toBe('quase');
    expect(classeDeResolucao(1.5)).toBe('linha-de-base');
    // CONTROLE: Rs = 1,0 não é linha de base
    expect(classeDeResolucao(1.0)).not.toBe('linha-de-base');
  });
  it('densidadeNormal é a do M2 (não foi recriada)', () => expect(densidadeNormal).toBe(AE.densidadeNormal));
  it('pico gaussiano: área 1 (integral numérica) e máximo em tR', () => {
    const p = picoPorPratos('A', 10, 2500);
    const c = curvaDoCromatograma([p], 8, 12, 4000);
    const area = c.reduce((s, q) => s + q.y, 0) * (4 / 4000);
    expect(area).toBeCloseTo(1, 3);
    const top = c.reduce((m, q) => (q.y > m.y ? q : m));
    expect(top.t).toBeCloseTo(10, 2);
    expect(alturaDoPico(p, 10)).toBeCloseTo(1 / (p.sigma * Math.sqrt(2 * Math.PI)), 10);
  });
  it('a medida de W pelos pontos de inflexão dá W = 4σ: a tangente na inflexão corta a base em ±2σ', () => {
    const p = picoPorPratos('A', 10, 2500); // σ = 0,2
    const t1 = p.tR - p.sigma, h1 = alturaDoPico(p, t1), dh = (alturaDoPico(p, t1 + 1e-6) - alturaDoPico(p, t1 - 1e-6)) / 2e-6;
    const base = t1 - h1 / dh; // onde a tangente zera
    expect(base).toBeCloseTo(p.tR - 2 * p.sigma, 5);
  });
  it('par de picos: Rs da Eq. 26-20 (com larguras de cada pico) ≈ Eq. 26-21 quando α e k são pequenos', () => {
    const q = parDePicos(4000, 1.05, 2);
    expect(q.RsEq2620 / q.resolucao.Rs).toBeGreaterThan(0.97);
    expect(q.RsEq2620 / q.resolucao.Rs).toBeLessThan(1.03);
    expect(q.tRB).toBeCloseTo(3, 10);
    expect(q.kA).toBeCloseTo(2 / 1.05, 10);
  });
  it('três regimes da Fig. 26-11 via a equação mestra: Rs = 0,75, 1,0 e 1,5 por escolha de N', () => {
    for (const rs of [0.75, 1.0, 1.5]) {
      const N = pratosNecessarios(rs, 1.1, 3);
      const q = parDePicos(N, 1.1, 3);
      expect(q.resolucao.Rs).toBeCloseTo(rs, 8);
      expect(q.RsEq2620).toBeGreaterThan(rs * 0.95);
      expect(q.RsEq2620).toBeLessThan(rs * 1.05);
    }
  });
});

describe('Equação de van Deemter (Inst5, Eq. 26-19, p. 606; Tab. 26-3, p. 607)', () => {
  it('H = A + B/u + C·u e as três parcelas somam H', () => {
    const r = vanDeemter(2, 0.01, 0.4, 0.002, 0.003);
    expect(r.termoCaminhosMultiplos).toBe(0.01);
    expect(r.termoDifusaoLongitudinal).toBeCloseTo(0.2, 12);
    expect(r.termoTransferenciaMassa).toBeCloseTo(0.01, 12);
    expect(r.H).toBeCloseTo(0.01 + 0.2 + 0.01, 12);
  });
  it('mínimo analítico: u ótimo = √(B/C) e H mínimo = A + 2√(BC)', () => {
    const A = 0.01, B = 0.4, Cs = 0.002, Cm = 0.003;
    const r = vanDeemter(1, A, B, Cs, Cm);
    expect(r.uOtimo).toBeCloseTo(Math.sqrt(B / (Cs + Cm)), 12);
    expect(vanDeemter(r.uOtimo, A, B, Cs, Cm).H).toBeCloseTo(r.hMinimo, 12);
    // varredura numérica: nenhum u dá H menor
    let min = Infinity;
    for (let u = 0.1; u < 100; u *= 1.01) min = Math.min(min, vanDeemter(u, A, B, Cs, Cm).H);
    expect(min).toBeGreaterThanOrEqual(r.hMinimo - 1e-9);
    // CONTROLE: o mínimo não está em u = 1 nem em √(C/B)
    expect(vanDeemter(1, A, B, Cs, Cm).H).toBeGreaterThan(r.hMinimo);
    expect(vanDeemter(Math.sqrt((Cs + Cm) / B), A, B, Cs, Cm).H).toBeGreaterThan(r.hMinimo);
  });
  it('B/u domina em vazão baixa e C·u em vazão alta', () => {
    const lo = vanDeemter(0.01, 0.01, 0.4, 0.002, 0.003), hi = vanDeemter(100, 0.01, 0.4, 0.002, 0.003);
    expect(lo.termoDifusaoLongitudinal).toBeGreaterThan(lo.termoTransferenciaMassa);
    expect(hi.termoTransferenciaMassa).toBeGreaterThan(hi.termoDifusaoLongitudinal);
  });
  it('Tab. 26-3: A ∝ dp, C_M ∝ dp² e B ∝ D_M; B/u pesa muito mais no gás (D_M ≈ 1000 vezes)', () => {
    const a = coeficientesEmpacotada('liquido', 10), b = coeficientesEmpacotada('liquido', 20);
    expect(b.A / a.A).toBeCloseTo(2, 10);
    expect(b.Cm / a.Cm).toBeCloseTo(4, 10);
    const g = coeficientesEmpacotada('gas', 10);
    expect(g.B / a.B).toBeCloseTo(1000, 6);
    expect(g.Cm / a.Cm).toBeCloseTo(1 / 1000, 8);
  });
  it('capilar aberto: A = 0 e γ = 1 (B = 2 D_M)', () => {
    const c = coeficientesCapilar('gas', 10);
    expect(c.A).toBe(0);
    expect(c.B).toBeCloseTo(2 * 1, 10);
    // CONTROLE: em coluna empacotada o A não é zero
    expect(coeficientesEmpacotada('gas', 10).A).toBeGreaterThan(0);
  });
  it('partícula de 45 para 6 µm reduz H em ordem de dez ou mais em vazão alta (Fig. 28-2, p. 643)', () => {
    const h = (dp: number, u: number) => { const k = coeficientesEmpacotada('liquido', dp); return vanDeemter(u, k.A, k.B, k.Cs, k.Cm).H; };
    expect(h(45, 5) / h(6, 5)).toBeGreaterThan(10);
  });
  it('líquido: o mínimo fica em vazão bem menor que no gás; no CL o mínimo costuma não ser alcançado', () => {
    const k = (f: string) => { const c = coeficientesEmpacotada(f, 10); return vanDeemter(1, c.A, c.B, c.Cs, c.Cm).uOtimo; };
    expect(k('liquido')).toBeLessThan(k('gas'));
  });
  it('vazões em escala log cobrem a faixa da fase', () => {
    const u = vazoesDaFase('gas');
    expect(u.length).toBe(DADOS.van_deemter.passos_u);
    expect(u[0]).toBeCloseTo(3, 10);
    expect(u[u.length - 1]).toBeCloseTo(1000, 6);
    expect(u[2] / u[1]).toBeCloseTo(u[1] / u[0], 8);
  });
  it('coluna mais eficiente (H menor) dá picos mais estreitos e Rs maior', () => {
    const lento = cromatogramaDaCondicao('liquido', 45, 5), bom = cromatogramaDaCondicao('liquido', 6, 5);
    expect(bom.N).toBeGreaterThan(lento.N);
    expect(bom.par.resolucao.Rs).toBeGreaterThan(lento.par.resolucao.Rs);
    expect(bom.par.WB).toBeLessThan(lento.par.WB);
  });
});

describe('Problema geral da eluição (Inst5, p. 614)', () => {
  it('com uma etapa só, tR = 1 + k (Eq. 26-8)', () => {
    expect(eluicaoComPrograma([{ k: 4, ateTm: null }]).tR).toBeCloseTo(5, 12);
    expect(eluicaoComPrograma([{ k: 4, ateTm: 100 }, { k: 9, ateTm: null }]).tR).toBeCloseTo(5, 12); // já saiu antes da troca
  });
  it('troca de k no meio: soma as frações percorridas (conta à mão: 5,5/10 = 0,55; depois 0,45 × 4 = 1,8 → 7,3)', () => {
    const r = eluicaoComPrograma([{ k: 9, ateTm: 5.5 }, { k: 3, ateTm: null }]);
    expect(r.tR).toBeCloseTo(7.3, 10);
    expect(r.kNaSaida).toBe(3);
    // CONTROLE: não é a média simples dos dois tempos de retenção (10 e 4)
    expect(r.tR).not.toBeCloseTo(7, 1);
  });
  it('condição a: componentes 1 e 2 ótimos, 5 e 6 muito tarde e largos; condições b e c falham em outros pares', () => {
    const lim = DADOS.problema_geral.limite_resolucao;
    const a = picosDaCorrida('a'), b = picosDaCorrida('b'), c = picosDaCorrida('c');
    expect(tempoTotal(a)).toBeGreaterThan(5 * tempoTotal(b) * 0.9);
    expect(a[5].W).toBeGreaterThan(5 * a[0].W);
    expect(Math.min(...resolucoesVizinhas(b))).toBeLessThan(lim);
    expect(Math.min(...resolucoesVizinhas(c))).toBeLessThan(lim);
    // pares ótimos de cada condição resolvem (≥ 1,5): a, 1–2; c, 3–4; b, 5–6
    expect(resolucaoDePicos(a[0].tR, a[1].tR, a[0].W, a[1].W)).toBeGreaterThan(lim);
    expect(resolucaoDePicos(c[2].tR, c[3].tR, c[2].W, c[3].W)).toBeGreaterThan(lim);
    expect(resolucaoDePicos(b[4].tR, b[5].tR, b[4].W, b[5].W)).toBeGreaterThan(lim);
  });
  it('o gradiente resolve os seis componentes (todos os vizinhos ≥ 1,5) em bem menos tempo que a condição a', () => {
    const g = picosDaCorrida('gradiente'), a = picosDaCorrida('a');
    expect(Math.min(...resolucoesVizinhas(g))).toBeGreaterThanOrEqual(DADOS.problema_geral.limite_resolucao);
    expect(tempoTotal(g)).toBeLessThan(tempoTotal(a) / 2);
    // CONTROLE: nenhuma condição fixa resolve todos os pares
    for (const id of ['b', 'c']) expect(Math.min(...resolucoesVizinhas(picosDaCorrida(id)))).toBeLessThan(DADOS.problema_geral.limite_resolucao);
    // a ordem de saída é a dos componentes
    expect(g.map((p) => p.id)).toEqual(['1', '2', '3', '4', '5', '6']);
    expect(g.every((p, i) => i === 0 || p.tR > g[i - 1].tR)).toBe(true);
  });
  it('divisor da condição: k_base/divisor', () => {
    expect(kNaCondicao(22, 'a')).toBe(22);
    expect(kNaCondicao(22, 'b')).toBeCloseTo(3, 1);
  });
});

describe('Dados com fonte', () => {
  it('toda seção do JSON tem revisao "ia" e fonte', () => {
    const J = DADOS as unknown as Record<string, { revisao?: string; fonte?: string }>;
    for (const k of ['extracao_particao', 'preparo_moderno', 'van_deemter', 'resolucao', 'problema_geral', 'cromatograma_26_4', 'nomenclatura']) {
      expect(J[k].revisao, k).toBe('ia');
    }
    for (const k of ['extracao_particao', 'preparo_moderno', 'van_deemter', 'resolucao', 'problema_geral', 'nomenclatura']) expect(J[k].fonte ?? (J[k] as { fonte_numeros?: string }).fonte_numeros, k).toBeTruthy();
  });
  it('pendências declaradas: etapas de SPE sem página, SPME e 1,7 µm', () => {
    const s = DADOS.preparo_moderno.spe.etapas;
    expect(s.filter((e) => e.fonte.includes('[PENDENTE_FONTE]')).map((e) => e.id)).toEqual(['condicionamento', 'lavagem']);
    expect(DADOS.preparo_moderno.spme.fonte).toContain('[PENDENTE_FONTE]');
    expect(DADOS.van_deemter.diametros_particula_um).not.toContain(1.7);
    expect(DADOS.van_deemter.u_otimo_numerico).toContain('[PENDENTE_FONTE]');
  });
});
