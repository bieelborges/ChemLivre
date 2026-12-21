// Testes do M20 (cromatografia gasosa). Valores do livro citam a página impressa; cada bloco tem um CONTROLE PLANTADO (o caso errado que o teste precisa reprovar).
// Os tempos do forno são EXEMPLO NOSSO: os testes conferem a FORMA da Fig. 27-5 (Inst5, p. 624), não números do livro.
import { describe, it, expect } from 'vitest';
import {
  DADOS, MODOS_FORNO, homologosPadrao, kDoHomologo, temperaturaDoForno, simularCromatogramaIsotermicoVsRampa as sim, resolucoesDosVizinhos, tempoDaCorrida,
  paresNaoResolvidos, larguraMedia, razaoSplit, termoDaRazao, fluxoDeSplitParaRazao, volumeNaColuna, posicaoNaFaixaDoLivro, sobrecargaDoCapilar,
  vanDeemterCapilar, vazoesDoCapilar, faseEstacionaria, pratosTotais, kComFilme, tempoComFilme, fasesQueAguentam, respostaDoDetector, picosVisiveis, detector,
  indiceRetencaoKovats, indiceDoProblema2720, fmt, curvaAdaptativa,
} from './instrumental-cg';
import { fatorDeRetencao } from './instrumental-teoria-cromatografica';

const H = homologosPadrao();
const frio = sim(H, 'isotermico_baixo');
const quente = sim(H, 'isotermico_alto');
const rampa = sim(H, 'rampa', 30, 10);

describe('Programação de temperatura (Inst5, Fig. 27-5, p. 624; Fund8, Fig. 31.7, p. 963)', () => {
  it('a série é C6 a C15 e os três modos existem', () => {
    expect(H).toEqual([6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    expect(MODOS_FORNO.map((m) => m.id)).toEqual(['isotermico_baixo', 'isotermico_alto', 'rampa']);
  });
  it('isoterma a 45 °C (Fig. 27-5a): os leves se resolvem, mas os pesados saem largos e depois de horas', () => {
    expect(resolucoesDosVizinhos(frio).every((r) => r >= 1.5)).toBe(true);
    expect(tempoDaCorrida(frio)).toBeGreaterThan(600); // mais de 10 h (exemplo nosso)
    const w = [...frio].sort((a, b) => a.tR - b.tR);
    expect(w[w.length - 1].W / w[0].W).toBeGreaterThan(100);
  });
  it('isoterma a 145 °C (Fig. 27-5b): tudo sai logo, mas os leves se amontoam (Rs < 1,5 só entre os primeiros)', () => {
    expect(tempoDaCorrida(quente)).toBeLessThan(10);
    const nao = paresNaoResolvidos(quente);
    expect(nao.length).toBeGreaterThanOrEqual(3);
    expect(nao).toContain('C6–C7');
    expect(nao).not.toContain('C14–C15'); // os pesados ficam separados
  });
  it('rampa de 30 a 180 °C (Fig. 27-5c): todos resolvidos, em tempo curto, picos de largura parecida e espaçados', () => {
    expect(paresNaoResolvidos(rampa)).toEqual([]);
    expect(tempoDaCorrida(rampa)).toBeLessThan(30);
    const o = [...rampa].sort((a, b) => a.tR - b.tR);
    expect(o[o.length - 1].W / o[0].W).toBeLessThan(5);
    const folgas = o.slice(1).map((p, i) => p.tR - o[i].tR).slice(2); // de C8 em diante
    expect(Math.max(...folgas) / Math.min(...folgas)).toBeLessThan(2);
  });
  it('CONTROLE: nenhum isotérmico faz o que a rampa faz (resolve tudo E termina logo)', () => {
    const boa = (p: typeof frio) => paresNaoResolvidos(p).length === 0 && tempoDaCorrida(p) < 30;
    expect(boa(rampa)).toBe(true);
    expect(boa(frio)).toBe(false);
    expect(boa(quente)).toBe(false);
  });
  it('em qualquer modo a ordem de saída segue o número de carbonos', () => {
    for (const p of [frio, quente, rampa]) {
      const tr = p.map((x) => x.tR);
      expect(tr).toEqual([...tr].sort((a, b) => a - b));
      expect(new Set(tr).size).toBe(tr.length);
    }
  });
  it('isotérmico: tR = tM(1 + k), o mesmo da Eq. 26-8 (Inst5, p. 602)', () => {
    const c10 = quente.find((p) => p.n === 10)!;
    const k = kDoHomologo(10, DADOS.forno.isotermico_alto_c);
    expect(c10.tR).toBeCloseTo(DADOS.forno.tM_min * (1 + k), 9);
    expect(fatorDeRetencao(c10.tR, DADOS.forno.tM_min)).toBeCloseTo(k, 9);
  });
  it('k cai quando a temperatura sobe e cresce com o número de carbonos', () => {
    for (const n of H) expect(kDoHomologo(n, 45)).toBeGreaterThan(kDoHomologo(n, 145));
    for (const T of [45, 145]) for (let n = 6; n < 15; n++) expect(kDoHomologo(n + 1, T)).toBeGreaterThan(kDoHomologo(n, T));
  });
  it('log do tempo ajustado é linear no número de carbonos a temperatura fixa (Inst5, p. 634, Fig. 27-12)', () => {
    const lt = H.map((n) => Math.log10(kDoHomologo(n, 60)));
    const d = lt.slice(1).map((v, i) => v - lt[i]);
    for (const x of d) expect(x).toBeCloseTo(d[0], 9);
    // CONTROLE: com o tempo (e não o log) a diferença NÃO é constante
    const t = H.map((n) => kDoHomologo(n, 60));
    const dt = t.slice(1).map((v, i) => v - t[i]);
    expect(dt[dt.length - 1] / dt[0]).toBeGreaterThan(5);
  });
  it('na rampa, quem é mais pesado sai com o forno mais quente', () => {
    const T = rampa.map((p) => p.tSaidaC);
    for (let i = 1; i < T.length; i++) expect(T[i]).toBeGreaterThan(T[i - 1]);
    expect(T[T.length - 1]).toBeLessThanOrEqual(DADOS.forno.rampa.t_final_c);
  });
  it('compromisso: rampa mais rápida encurta a corrida mas piora os leves; começar mais quente também', () => {
    const lenta = sim(H, 'rampa', 30, 5), rapida = sim(H, 'rampa', 30, 20), quenteIni = sim(H, 'rampa', 50, 10);
    expect(tempoDaCorrida(rapida)).toBeLessThan(tempoDaCorrida(lenta));
    expect(resolucoesDosVizinhos(rapida)[0]).toBeLessThan(resolucoesDosVizinhos(lenta)[0]);
    expect(resolucoesDosVizinhos(quenteIni)[0]).toBeLessThan(resolucoesDosVizinhos(rampa)[0]);
    // CONTROLE: a rampa não pode ser mais lenta que a isoterma fria
    expect(tempoDaCorrida(lenta)).toBeLessThan(tempoDaCorrida(frio));
  });
  it('perfil de temperatura: constante nos isotérmicos; rampa sobe e para em 180 °C', () => {
    expect(temperaturaDoForno('isotermico_baixo', 30, 10, 99)).toBe(45);
    expect(temperaturaDoForno('isotermico_alto', 30, 10, 0)).toBe(145);
    expect(temperaturaDoForno('rampa', 30, 10, 5)).toBe(80);
    expect(temperaturaDoForno('rampa', 30, 10, 1000)).toBe(180);
  });
  it('picos mais largos aparecem nos mais retidos: largura média do isotérmico frio é maior que a da rampa', () => {
    expect(larguraMedia(frio)).toBeGreaterThan(larguraMedia(rampa));
  });
  it('rampa com taxa que cabe: o fim da rampa vale para quem sai depois dele (patamar em 180 °C)', () => {
    const p = sim([15], 'rampa', 30, 100); // rampa de 1,5 min: o C15 sai no patamar
    expect(p[0].tSaidaC).toBe(180);
    expect(p[0].tR).toBeGreaterThan(1.5);
  });
});

describe('Injetor com divisor (Inst5, p. 622; Fund8, p. 961)', () => {
  it('razão 1:50 com 1,0 mL/min na coluna pede 49 mL/min de ventilação (fração = Fcol/(Fcol + Fsplit))', () => {
    expect(fluxoDeSplitParaRazao(1, 50)).toBe(49);
    expect(razaoSplit(1, 49)).toBeCloseTo(1 / 50, 12);
    expect(termoDaRazao(1, 49)).toBeCloseTo(50, 10);
    // CONTROLE PLANTADO: 50 mL/min NÃO dá 1:50 (dá 1:51)
    expect(razaoSplit(1, 50)).not.toBeCloseTo(1 / 50, 6);
    expect(termoDaRazao(1, 50)).toBeCloseTo(51, 10);
  });
  it('sem ventilação entra tudo; 1:100 a 1:500 do Fund8 reduz o volume na mesma proporção', () => {
    expect(razaoSplit(1, 0)).toBe(1);
    expect(volumeNaColuna(1, 1, 99)).toBeCloseTo(0.01, 12);
    expect(volumeNaColuna(1, 1, 499)).toBeCloseTo(0.002, 12);
    expect(fluxoDeSplitParaRazao(1.5, 100)).toBeCloseTo(148.5, 10);
  });
  it('faixa do livro: 1:100 a 1:500', () => {
    expect(DADOS.injetor.faixa_livro.de).toBe(100);
    expect(DADOS.injetor.faixa_livro.ate).toBe(500);
    expect(posicaoNaFaixaDoLivro(50)).toBe('abaixo');
    expect(posicaoNaFaixaDoLivro(100)).toBe('dentro');
    expect(posicaoNaFaixaDoLivro(500)).toBe('dentro');
    expect(posicaoNaFaixaDoLivro(501)).toBe('acima');
  });
  it('sobrecarga: 1 µL sem divisão chega a mil vezes o alvo de um capilar (~10⁻³ µL); no 1:500 chega a cerca de duas vezes', () => {
    expect(sobrecargaDoCapilar(volumeNaColuna(1, 1, 0))).toBeCloseTo(1000, 6);
    expect(sobrecargaDoCapilar(volumeNaColuna(1, 1, 499))).toBeCloseTo(2, 6);
    // CONTROLE: com menos divisão a sobrecarga SEMPRE é maior
    const sobre = DADOS.injetor.passos_f_split_ml_min.map((f) => sobrecargaDoCapilar(volumeNaColuna(1, 1, f)));
    for (let i = 1; i < sobre.length; i++) expect(sobre[i]).toBeLessThan(sobre[i - 1]);
  });
  it('entradas inválidas são recusadas', () => {
    expect(() => razaoSplit(0, 10)).toThrow();
    expect(() => razaoSplit(1, -1)).toThrow();
  });
  it('os passos de ventilação dão os rótulos 1:1, 1:5, 1:10, 1:20, 1:50, 1:100, 1:200 e 1:500', () => {
    const f = DADOS.injetor.f_coluna_ml_min;
    expect(DADOS.injetor.passos_f_split_ml_min.map((v) => Math.round(termoDaRazao(f, v)))).toEqual([1, 5, 10, 20, 50, 100, 200, 500]);
  });
  it('splitless e on-column com fonte documentada (Shimadzu Nexis GC-2030)', () => {
    expect(DADOS.injetor.modos_sem_fonte).not.toContain('[PENDENTE_FONTE]');
    expect(DADOS.injetor.modos_sem_fonte).toContain('Shimadzu');
  });
});

describe('Gás de arraste: van Deemter de capilar (Inst5, Tab. 26-3, p. 607; B/u maior no gás, p. 621)', () => {
  const us = vazoesDoCapilar(400);
  const curva = (f: number, d: number) => us.map((u) => vanDeemterCapilar(u, f, d).H);
  it('capilar aberto não tem o termo A (caminhos múltiplos)', () => {
    expect(vanDeemterCapilar(30, 1, 0.32).termoCaminhosMultiplos).toBe(0);
  });
  it('a curva tem um mínimo: H nas pontas passa de H mínimo e o mínimo numérico bate com 2√(B·C)', () => {
    const r = vanDeemterCapilar(30, 1, 0.32);
    const h = curva(1, 0.32);
    expect(h[0]).toBeGreaterThan(r.hMinimo);
    expect(h[h.length - 1]).toBeGreaterThan(r.hMinimo);
    expect(Math.min(...h) / r.hMinimo).toBeLessThan(1.01);
    expect(Math.min(...h)).toBeGreaterThanOrEqual(r.hMinimo * (1 - 1e-9));
  });
  it('gás que difunde mais tem u ótimo maior (B ∝ D, C_M ∝ 1/D): corre mais rápido no mesmo ótimo', () => {
    const a = vanDeemterCapilar(30, 0.5, 0.32).uOtimo, b = vanDeemterCapilar(30, 1, 0.32).uOtimo, c = vanDeemterCapilar(30, 2, 0.32).uOtimo;
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    expect(c / b).toBeGreaterThan(1.5);
    expect(c / b).toBeLessThan(2);
    // CONTROLE: o H mínimo praticamente NÃO depende do gás (só do diâmetro): diferença < 15 % entre D e 2D
    const h1 = vanDeemterCapilar(30, 1, 0.32).hMinimo, h2 = vanDeemterCapilar(30, 2, 0.32).hMinimo;
    expect(Math.abs(h2 - h1) / h1).toBeLessThan(0.15);
  });
  it('diâmetro menor dá H mínimo menor (colunas de 150 µm são "de alta resolução", Inst5, p. 629)', () => {
    const hs = DADOS.gases_arraste.van_deemter_capilar.passos_d_mm.map((d) => vanDeemterCapilar(30, 1, d).hMinimo);
    expect(hs[0]).toBeLessThan(hs[1]);
    expect(hs[1]).toBeLessThan(hs[2]);
  });
  it('u ótimo numérico por gás documentado (Shimadzu Nexis GC-2030); o D_M do gás é cerca de mil vezes o do líquido (M19)', () => {
    expect(DADOS.gases_arraste.u_otimo_numerico).not.toContain('[PENDENTE_FONTE]');
    expect(DADOS.gases_arraste.gases.map((g) => g.id)).toEqual(['he', 'n2', 'h2']);
  });
});

describe('Colunas e fases (Inst5, Tab. 27-1, p. 630; Tab. 27-2, p. 632; Fund8, Tab. 31.4, p. 972 e Tab. 31.5, p. 974)', () => {
  it('seis fases em ordem crescente de polaridade, com as temperaturas máximas da Tab. 27-2', () => {
    const f = DADOS.colunas.fases.lista;
    expect(f).toHaveLength(6);
    expect(f.map((x) => x.t_max_c)).toEqual([350, 350, 250, 200, 250, 240]);
    expect(faseEstacionaria('pdms').polaridade).toBe('apolar');
    expect(faseEstacionaria('peg').nome).toContain('Carbowax 20M');
    expect(faseEstacionaria('peg').t_max_c).toBe(250);
    // CONTROLE: o "50 % cianopropilfenil" do rascunho do contrato NÃO está na tabela
    expect(f.some((x) => /cianopropil/i.test(x.nome))).toBe(false);
    expect(() => faseEstacionaria('cianopropilfenil')).toThrow();
  });
  it('temperatura de trabalho limita a fase: a 300 °C só as duas de 350 °C; a 200 °C todas', () => {
    expect(fasesQueAguentam(300).map((f) => f.id)).toEqual(['pdms', 'fenil10']);
    expect(fasesQueAguentam(200)).toHaveLength(6);
    expect(fasesQueAguentam(351)).toHaveLength(0);
  });
  it('pratos totais coerentes com a Tab. 27-1: FSOT (20–400)×10³, WCOT (10–400)×10³, SCOT (6–120)×10³', () => {
    const t = (id: string) => DADOS.colunas.tipos.find((x) => x.id === id)!;
    const [p0, p1] = [t('fsot').pratos_por_m[0] * t('fsot').comprimento_m[0], t('fsot').pratos_por_m[1] * t('fsot').comprimento_m[1]];
    expect([p0, p1]).toEqual([20000, 400000]);
    expect(pratosTotais(1000, 10)).toBe(10000);
    expect(pratosTotais(4000, 100)).toBe(400000);
    expect(pratosTotais(t('scot').pratos_por_m[0], 10)).toBe(6000);
    expect(pratosTotais(t('scot').pratos_por_m[1], 100)).toBe(120000);
    expect(DADOS.forno.n_pratos).toBe(10000); // limite inferior da WCOT
  });
  it('só a FSOT é flexível e a empacotada é a de pressão alta e velocidade lenta', () => {
    expect(DADOS.colunas.tipos.filter((c) => c.flexivel).map((c) => c.id)).toEqual(['fsot']);
    const e = DADOS.colunas.tipos.find((c) => c.id === 'empacotada')!;
    expect([e.pressao, e.velocidade]).toEqual(['alta', 'lenta']);
    expect(e.amostra_ng[1]).toBe(1e6);
  });
  it('filme: retenção proporcional à espessura (k), tempo NÃO proporcional (tR = tM(1 + k))', () => {
    expect(kComFilme(2, 0.26, 0.52)).toBeCloseTo(4, 10);
    expect(kComFilme(2, 0.26, 5)).toBeCloseTo(2 * (5 / 0.26), 8);
    const t1 = tempoComFilme(1, 2), t2 = tempoComFilme(1, kComFilme(2, 0.26, 0.52));
    expect(t2).toBeGreaterThan(t1);
    // CONTROLE: dobrar o filme NÃO dobra o tempo de retenção
    expect(t2 / t1).not.toBeCloseTo(2, 1);
    expect(t2 / t1).toBeCloseTo(5 / 3, 10);
    expect(DADOS.colunas.filme.passos_um).toContain(0.26);
  });
});

describe('Detectores (Inst5, p. 624–626; Fund8, Tab. 31.1, p. 964)', () => {
  it('FID não responde à água; responde a hidrocarbonetos; no clorofórmio só fraco', () => {
    expect(respostaDoDetector('fid', 'agua').estado).toBe('nao');
    expect(respostaDoDetector('fid', 'metano').estado).toBe('sim');
    expect(respostaDoDetector('fid', 'hexano').estado).toBe('sim');
    expect(respostaDoDetector('fid', 'cloroformio').estado).toBe('fraco');
    // CONTROLE: o contrato não deve afirmar nada do livro sobre N₂ e CS₂ no FID: ar fica "não citado"
    expect(respostaDoDetector('fid', 'ar').estado).toBe('nao-citado');
  });
  it('TCD é universal: todos os cinco aparecem', () => {
    expect(picosVisiveis('tcd')).toHaveLength(5);
  });
  it('ECD só vê o halogenado entre os conhecidos; não é sensível a hidrocarbonetos', () => {
    expect(picosVisiveis('ecd')).toEqual(['cloroformio']);
    expect(respostaDoDetector('ecd', 'metano').estado).toBe('nao');
    expect(respostaDoDetector('ecd', 'hexano').estado).toBe('nao');
    expect(respostaDoDetector('ecd', 'agua').estado).toBe('nao-citado');
  });
  it('FID mostra 3 dos 5 (metano, hexano, clorofórmio fraco) e nunca a água', () => {
    expect(picosVisiveis('fid')).toEqual(['metano', 'hexano', 'cloroformio']);
    expect(picosVisiveis('fid')).not.toContain('agua');
  });
  it('limites de detecção do Fund8 (Tab. 31.1, p. 964) e faixas lineares do Inst5', () => {
    expect(detector('fid').limite_deteccao).toContain('0,2 pg/s');
    expect(detector('tcd').limite_deteccao).toContain('500 pg/mL');
    expect(detector('ecd').limite_deteccao).toContain('5 fg/s');
    expect([detector('fid').faixa_linear, detector('tcd').faixa_linear, detector('ecd').faixa_linear]).toEqual(['~10⁷', '~10⁵', '~10²']);
    expect([detector('fid').destrutivo, detector('tcd').destrutivo, detector('ecd').destrutivo]).toEqual([true, false, false]);
    expect(() => detector('xyz')).toThrow();
  });
  it('todo estado de resposta tem justificativa com página', () => {
    for (const d of ['fid', 'tcd', 'ecd'] as const) for (const a of DADOS.detectores.analitos) {
      const r = respostaDoDetector(d, a.id);
      expect(['sim', 'fraco', 'nao', 'nao-citado']).toContain(r.estado);
      expect(r.porque).toMatch(/p\. \d{3}|livro/);
    }
  });
});

describe('Índice de retenção de Kovats (Inst5, p. 633–634, Fig. 27-12; Problema 27-20, p. 639)', () => {
  // n-alcanos de exemplo (tempos nossos, isotérmicos): tM = 1
  const tM = 1;
  const tr = (n: number) => tM * (1 + kDoHomologo(n, 60));
  it('o próprio n-alcano dá 100·n exato (heptano = 700 em qualquer coluna, p. 634)', () => {
    expect(indiceRetencaoKovats(tr(7), tM, tr(7), tr(8), 7)).toBeCloseTo(700, 8);
    expect(indiceRetencaoKovats(tr(8), tM, tr(7), tr(8), 7)).toBeCloseTo(800, 8);
    // CONTROLE: usar o n errado desloca 100 unidades
    expect(indiceRetencaoKovats(tr(7), tM, tr(7), tr(8), 8)).not.toBeCloseTo(700, 0);
  });
  it('interpolação em LOG: tempo ajustado igual à média geométrica dá 550 exato (a aritmética NÃO)', () => {
    const t5 = 2.16, t6 = 4.23, tm = 0.571;
    const geom = tm + Math.sqrt((t5 - tm) * (t6 - tm));
    const arit = tm + ((t5 - tm) + (t6 - tm)) / 2;
    expect(indiceRetencaoKovats(geom, tm, t5, t6, 5)).toBeCloseTo(550, 8);
    expect(Math.abs(indiceRetencaoKovats(arit, tm, t5, t6, 5) - 550)).toBeGreaterThan(5);
  });
  it('Problema 27-20 (p. 639): 1-hexeno entre o n-pentano e o n-hexano, índice cerca de 558 (cálculo nosso)', () => {
    const I = indiceDoProblema2720();
    expect(I).toBeGreaterThan(500);
    expect(I).toBeLessThan(600);
    expect(I).toBeCloseTo(558.06, 1);
    expect(DADOS.kovats.problema_27_20.tM_min).toBe(0.571);
    expect(DADOS.kovats.problema_27_20.hexeno_min).toBe(3.15);
  });
  it('o índice não muda se o tempo de todos escala pelo mesmo fator (vazão do gás): só depende de razões de tempos ajustados', () => {
    const f = 3;
    const a = indiceRetencaoKovats(3.15, 0.571, 2.16, 4.23, 5);
    const b = indiceRetencaoKovats(0.571 + f * (3.15 - 0.571), 0.571, 0.571 + f * (2.16 - 0.571), 0.571 + f * (4.23 - 0.571), 5);
    expect(b).toBeCloseTo(a, 9);
  });
  it('mais retido, índice maior; e a escala de alcanos é crescente com o número de carbonos', () => {
    const I = (x: number) => indiceRetencaoKovats(x, 0.571, 2.16, 4.23, 5);
    expect(I(2.5)).toBeLessThan(I(3.15));
    expect(I(3.15)).toBeLessThan(I(3.8));
  });
  it('tempos inválidos são recusados (analito não retido, alcanos fora de ordem)', () => {
    expect(() => indiceRetencaoKovats(0.5, 0.571, 2.16, 4.23, 5)).toThrow();
    expect(() => indiceRetencaoKovats(3, 0.571, 4.23, 2.16, 5)).toThrow();
  });
  it('dados do livro: benzeno 644 e tolueno 749 (esqualano, 60 °C); acenafteno 1 460, 1 500 e 2 084 em 140 °C', () => {
    const [b, t] = DADOS.kovats.fig_27_12;
    expect([b.indice, t.indice]).toEqual([644, 749]);
    expect(b.indice).toBeGreaterThan(600); // entre n-hexano e n-heptano
    expect(b.indice).toBeLessThan(700);
    expect(t.indice).toBeGreaterThan(700);
    expect(DADOS.kovats.acenafteno.map((a) => a.indice)).toEqual([1460, 1500, 2084]);
    // o índice do mesmo soluto cresce com a polaridade da fase (ordem da tabela: apolar → polar)
    const ac = DADOS.kovats.acenafteno.map((a) => a.indice);
    expect(ac[0]).toBeLessThan(ac[1]);
    expect(ac[1]).toBeLessThan(ac[2]);
    // CONTROLE: n-alcano NÃO muda com a fase, o acenafteno muda
    expect(new Set(ac).size).toBe(3);
  });
});

describe('Curva de picos estreitos', () => {
  it('a curva adaptativa enxerga o pico estreito do C6 no isotérmico frio (a grade uniforme de 45 min não enxergaria)', () => {
    const c = curvaAdaptativa(frio, 0, 45, 240);
    const max = Math.max(...c.map((q) => q.y));
    const hC6 = 1 / (frio[0].sigma * Math.sqrt(2 * Math.PI));
    expect(max).toBeGreaterThan(0.95 * hC6);
    // CONTROLE: a mesma grade uniforme, sem os pontos extras, passa muito longe do topo
    const uniforme = Array.from({ length: 241 }, (_, i) => Math.max(...[(45 * i) / 240].map((t) => frio.reduce((s, p) => s + Math.exp(-0.5 * ((t - p.tR) / p.sigma) ** 2) / (p.sigma * Math.sqrt(2 * Math.PI)), 0))));
    expect(Math.max(...uniforme)).toBeLessThan(0.5 * hC6);
    expect(c.every((q, i) => i === 0 || q.t > c[i - 1].t)).toBe(true);
  });
});

describe('Formatação e fontes', () => {
  it('fmt usa vírgula decimal', () => {
    expect(fmt(558.06, 1)).toBe('558,1');
  });
  it('cada bloco de dados cita fonte e o arquivo tem revisão "ia"', () => {
    expect(DADOS.revisao).toBe('ia');
    for (const b of [DADOS.forno, DADOS.gases_arraste, DADOS.injetor, DADOS.colunas, DADOS.detectores, DADOS.kovats]) expect(b.fonte.length).toBeGreaterThan(40);
    expect(DADOS.forno.modelo.fonte).toContain('EXEMPLO NOSSO');
  });
});
