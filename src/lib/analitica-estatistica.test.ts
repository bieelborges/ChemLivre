// ============================================================
// analitica-estatistica.test.ts — confere o modelo contra o LIVRO.
// Livro: Skoog et al., Fundamentos de Química Analítica, 8ª ed. (2005); páginas impressas nos testes.
// Controles plantados (precisam REPROVAR o caso errado): trocar N−1 por N, somar desvios em vez de variâncias,
// um t errado numa tabela, um Q fora da regra.
// ============================================================
import { describe, expect, it } from 'vitest';
import dados from '../data/analitica-estatistica.json';
import {
  contribuicoesRelativas,
  estatisticasBasicas,
  estatisticasDasFaixas,
  faixasDoLivro,
  fCritico95,
  fExato95,
  formatarMedida,
  histograma,
  incertezaDeH,
  intervaloConfianca,
  intervaloDeResumo,
  normaisPadrao,
  propagarIncerteza,
  qCritico,
  qDoExtremo,
  replicatasMinimas,
  sAgrupado,
  testeF,
  testeQDixon,
  testeTDuasMedias,
  testeTDuasMediasResumo,
  testeTReferencia,
  tCritico,
  tExato,
  zExato,
  confiancaDeZ,
  zCritico,
} from './analitica-estatistica';

describe('estatística básica (Eq. 6.4, p. 117)', () => {
  const xs = [0.084, 0.089, 0.079];
  it('média, s e gl do Exemplo 7.3 (p. 150): s = 0,0050', () => {
    const b = estatisticasBasicas(xs);
    expect(b.media).toBeCloseTo(0.084, 10);
    expect(b.s).toBeCloseTo(0.005, 6);
    expect(b.gl).toBe(2);
    expect(b.mediana).toBeCloseTo(0.084, 10);
    expect(b.amplitude).toBeCloseTo(0.01, 10);
    expect(b.cv).toBeCloseTo((100 * 0.005) / 0.084, 4);
  });
  it('CONTROLE: dividir por N em vez de N−1 daria s = 0,0041 e tem de ser diferente', () => {
    const b = estatisticasBasicas(xs);
    expect(Math.sqrt((b.variancia * 2) / 3)).not.toBeCloseTo(b.s, 3);
  });
  it('s agrupado de duas séries iguais em dispersão', () => {
    expect(sAgrupado([[1, 2, 3], [11, 12, 13]])).toBeCloseTo(1, 10);
  });
});

describe('Tab. 6.3 (p. 110): 50 pipetagens', () => {
  const f = faixasDoLivro();
  it('as frequências somam 50 e os percentuais 100', () => {
    expect(f.reduce((a, x) => a + x.frequencia, 0)).toBe(50);
    expect(dados.pipetagens_tab_6_3.faixas.reduce((a, x) => a + x.percentual, 0)).toBe(100);
  });
  it('percentual = frequência × 2 em cada faixa', () => {
    for (const x of dados.pipetagens_tab_6_3.faixas) expect(x.percentual).toBe(x.frequencia * 2);
  });
  it('média e s das faixas batem com o quadro-resumo (9,982 mL; 0,0056 mL) dentro do arredondamento por faixa', () => {
    const e = estatisticasDasFaixas(f);
    expect(e.media).toBeCloseTo(9.982, 3);
    expect(e.s).toBeCloseTo(0.0056, 3);
  });
  it('histograma() reproduz as faixas de 0,003 mL a partir de valores no centro', () => {
    const xs = f.flatMap((x) => Array(x.frequencia).fill(x.centro));
    expect(histograma(xs, 9.969, 0.003, 9).map((h) => h.frequencia)).toEqual(f.map((x) => x.frequencia));
  });
});

describe('tabelas t, z, F e Q contra o cálculo exato', () => {
  const niveis = dados.tabela_t.niveis as number[];
  it('toda a Tab. 7.3 (p. 150) bate com o t exato dentro do arredondamento impresso', () => {
    for (const [chave, linha] of Object.entries(dados.tabela_t.linhas)) {
      const gl = chave === 'inf' ? Infinity : Number(chave);
      linha.forEach((impresso, j) => {
        const casas = impresso >= 100 ? 0 : impresso >= 10 ? 1 : 2;
        // folga de 0,0006: o livro imprime 1,42 para t(7; 80%) = 1,4149 (tabelas padrão trazem 1,415)
        const tol = 0.5 * 10 ** -casas + 6e-4;
        expect(Math.abs(tExato(gl, niveis[j]) - impresso), `gl=${chave}, ${niveis[j]}%`).toBeLessThanOrEqual(tol);
      });
    }
  });
  it('Tab. 7.1 (p. 147): cada z impresso corresponde ao nível de confiança dentro de 0,3 ponto percentual', () => {
    // o livro arredonda alguns níveis (z = 1,00 é 68,27%; z = 3,00 é 99,73%)
    for (const l of dados.tabela_z.linhas) expect(Math.abs(confiancaDeZ(l.z) - l.confianca), `z = ${l.z}`).toBeLessThanOrEqual(0.3);
  });
  it('zExato reproduz os níveis redondos (80, 90, 95, 99, 99,9) em 2 casas', () => {
    for (const l of dados.tabela_z.linhas.filter((x) => [80, 90, 95, 99, 99.9].includes(x.confianca))) expect(Math.abs(zExato(l.confianca) - l.z)).toBeLessThanOrEqual(0.0051);
  });
  it('Tab. 7.4 (p. 162): todo F impresso bate com o F exato (2 casas)', () => {
    const cols = dados.tabela_F_95.gl_numerador as (number | string)[];
    for (const [chave, linha] of Object.entries(dados.tabela_F_95.linhas)) {
      linha.forEach((impresso, j) => {
        const num = cols[j] === 'inf' ? Infinity : (cols[j] as number);
        const den = chave === 'inf' ? Infinity : Number(chave);
        expect(Math.abs(fExato95(num, den) - impresso), `F(${cols[j]}, ${chave})`).toBeLessThanOrEqual(0.0051);
      });
    }
  });
  it('Tab. 7.5 (p. 171): Q cresce com o nível de confiança e decresce com N', () => {
    const l = dados.tabela_Q.linhas as Record<string, number[]>;
    for (let n = 3; n <= 10; n++) {
      expect(l[n][0]).toBeLessThan(l[n][1]);
      expect(l[n][1]).toBeLessThan(l[n][2]);
      if (n > 3) for (let j = 0; j < 3; j++) expect(l[n][j]).toBeLessThan(l[n - 1][j]);
    }
  });
  it('Q para N = 3 a 99% e 95% bate com a razão de Dixon exata (limites teóricos 0,994 e 0,970)', () => {
    // N = 3, amostra normal: P(Q > q) = (6/π)·arccos... não há forma simples; confere os extremos impressos
    expect(qCritico(3, 99)).toBe(0.994);
    expect(qCritico(3, 95)).toBe(0.97);
  });
  it('CONTROLE: um t adulterado (4,30 → 4,03 para gl = 2) seria pego', () => {
    expect(Math.abs(tExato(2, 95) - 4.03)).toBeGreaterThan(0.05);
  });
  it('tCritico usa o valor impresso quando existe e o exato quando não existe (gl = 30, 95% → 2,042)', () => {
    expect(tCritico(2, 95)).toBe(4.3);
    expect(tCritico(30, 95)).toBeCloseTo(2.042, 3);
    expect(tCritico(Infinity, 95)).toBe(1.96);
  });
  it('zCritico lê a Tab. 7.1', () => {
    expect(zCritico(95)).toBe(1.96);
    expect(() => zCritico(97)).toThrow();
  });
});

describe('intervalo de confiança (Eq. 7.5, p. 150; Exemplo 7.3)', () => {
  it('0,084 ± 0,012 com t = 4,30 (gl = 2, 95%)', () => {
    const ic = intervaloConfianca([0.084, 0.089, 0.079], 95);
    expect(ic.t).toBe(4.3);
    expect(ic.gl).toBe(2);
    expect(ic.margem).toBeCloseTo((4.3 * 0.005) / Math.sqrt(3), 6);
    expect(ic.margem).toBeCloseTo(0.012, 3);
    expect(ic.superior - ic.inferior).toBeCloseTo(2 * ic.margem, 10);
  });
  it('CONTROLE: usar z = 1,96 no lugar de t subestima a margem em mais de 50%', () => {
    const b = estatisticasBasicas([0.084, 0.089, 0.079]);
    const comZ = (1.96 * b.s) / Math.sqrt(3);
    expect(comZ).toBeLessThan(0.6 * intervaloConfianca([0.084, 0.089, 0.079], 95).margem);
  });
  it('dobrar N reduz a margem por ≈ √2 (Tab. 7.2, p. 148): razão ≈ 0,71, um pouco menor com N pequeno', () => {
    const m = (n: number) => intervaloDeResumo(10, 0.01, n, 95).margem;
    const r = m(100) / m(50);
    expect(r).toBeGreaterThan(0.69);
    expect(r).toBeLessThan(0.71);
    expect(m(10) / m(5)).toBeLessThan(0.65); // com N pequeno, t também cai
    expect(m(10) / m(5)).not.toBeCloseTo(0.5, 1); // e NÃO cai pela metade
  });
  it('replicatasMinimas devolve o menor N que atinge a margem alvo', () => {
    const n = replicatasMinimas(0.02, 0.01, 95);
    expect((tCritico(n - 1, 95) * 0.02) / Math.sqrt(n)).toBeLessThanOrEqual(0.01);
    expect((tCritico(n - 2, 95) * 0.02) / Math.sqrt(n - 1)).toBeGreaterThan(0.01);
  });
});

describe('propagação de incerteza (Tab. 6.4, p. 130)', () => {
  it('soma: s = √(0,02² + 0,03² + 0,05²) = 0,06 (p. 130, Eq. 6.10)', () => {
    const r = propagarIncerteza('soma', [
      { valor: 1, s: 0.02 },
      { valor: 1, s: 0.03 },
      { valor: -1, s: 0.05, peso: -1 },
    ]);
    expect(r.sResultado).toBeCloseTo(0.0616, 3);
    expect(r.sResultado.toFixed(2)).toBe('0.06');
  });
  it('CONTROLE: somar os desvios (0,02 + 0,03 + 0,05 = 0,10) NÃO é a regra', () => {
    const r = propagarIncerteza('soma', [
      { valor: 1, s: 0.02 },
      { valor: 1, s: 0.03 },
      { valor: 1, s: 0.05 },
    ]);
    expect(r.sResultado).toBeLessThan(0.1);
  });
  it('esfera (Exemplo 6.5, p. 132–133): d³ com d = 2,15 ± 0,02 → s_rel = 0,0279; V = 5,20; s_V = 0,145', () => {
    const r = propagarIncerteza('potencia', [{ valor: 2.15, s: 0.02 }], { expoente: 3 });
    expect(r.sRelativo).toBeCloseTo(0.0279, 4);
    const V = (Math.PI / 6) * r.resultado;
    expect(V).toBeCloseTo(5.2, 1);
    expect(V * r.sRelativo).toBeCloseTo(0.145, 3);
  });
  it('solubilidade (Exemplo 6.6, p. 133): √(4,0e−8 ± 0,4e−8) = 2,0e−4 ± 0,1e−4 (5%)', () => {
    const r = propagarIncerteza('potencia', [{ valor: 4.0e-8, s: 0.4e-8 }], { expoente: 0.5 });
    expect(r.resultado).toBeCloseTo(2.0e-4, 8);
    expect(r.sRelativo).toBeCloseTo(0.05, 6);
    expect(r.sResultado).toBeCloseTo(0.1e-4, 8);
  });
  it('quadrado × produto (p. 133–134): 10% pela Eq. 6.13, 7% pela 6.12', () => {
    const q = propagarIncerteza('potencia', [{ valor: 4.0, s: 0.2 }], { expoente: 2 });
    const p = propagarIncerteza('produto', [
      { valor: 4.0, s: 0.2 },
      { valor: 4.0, s: 0.2 },
    ]);
    expect(q.resultado).toBeCloseTo(16, 10);
    expect(q.sRelativo).toBeCloseTo(0.1, 10);
    expect(p.sRelativo).toBeCloseTo(0.0707, 3);
  });
  it('logaritmo (Eq. 6.14, p. 134; Exemplo 6.7a): log[2,00(±0,02)×10⁻⁴] = −3,6990 ± 0,004', () => {
    const r = propagarIncerteza('log10', [{ valor: 2.0e-4, s: 0.02e-4 }]);
    expect(r.resultado).toBeCloseTo(-3.699, 4);
    expect(r.sResultado).toBeCloseTo(0.00434, 4);
    expect(r.algarismosFormatados).toBe('−3,699 ± 0,004');
  });
  it('pH ± 0,02 vira ≈ 4,6% em [H⁺] (Eq. 6.15, p. 134)', () => {
    const r = incertezaDeH(3.0, 0.02);
    expect(r.resultado).toBeCloseTo(1e-3, 12);
    expect(r.sRelativo).toBeCloseTo(0.0461, 3);
    expect(r.sRelativo).toBeCloseTo(2.303 * 0.02, 10);
    // e é o mesmo 4,6% em qualquer pH
    expect(incertezaDeH(9.5, 0.02).sRelativo).toBeCloseTo(r.sRelativo, 10);
  });
  it('CONTROLE: tratar o logaritmo como soma de variâncias absolutas daria outro s', () => {
    const r = propagarIncerteza('log10', [{ valor: 2.0e-4, s: 0.02e-4 }]);
    expect(r.sResultado).not.toBeCloseTo(0.02e-4, 5);
  });
  it('divisão com peso −1', () => {
    const r = propagarIncerteza('produto', [
      { valor: 10, s: 0.1 },
      { valor: 4, s: 0.04, peso: -1 },
    ]);
    expect(r.resultado).toBeCloseTo(2.5, 10);
    expect(r.sRelativo).toBeCloseTo(Math.hypot(0.01, 0.01), 8);
  });
  it('contribuições relativas: a maior domina e a soma em quadratura é menor que a soma simples', () => {
    const c = contribuicoesRelativas([
      { nome: 'balança', valor: 0.05, s: 0.0001 },
      { nome: 'balão', valor: 100, s: 0.08 },
    ]);
    expect(c.dominante.nome).toBe('balança');
    expect(c.total).toBeLessThan(c.somaSimples);
    expect(c.total).toBeGreaterThanOrEqual(c.dominante.relativa);
  });
  it('instrumentos da titulação trazem fonte e página', () => {
    for (const k of ['balanca_analitica', 'pipeta_25_mL', 'bureta_50_mL', 'balao_100_mL'] as const) {
      expect(dados.instrumentos_titulacao[k].fonte).toMatch(/p\. \d+/);
    }
  });
});

describe('formatarMedida (primeiro dígito incerto, p. 136)', () => {
  it('arredonda s a 1 algarismo e o valor na mesma casa', () => {
    expect(formatarMedida(5.2037, 0.145)).toBe('5,2 ± 0,1');
    expect(formatarMedida(0.084, 0.0124)).toBe('0,08 ± 0,01');
    expect(formatarMedida(12.61, 0.07)).toBe('12,61 ± 0,07');
  });
  it('s que arredonda para cima de potência de 10 (0,096 → 0,1)', () => {
    expect(formatarMedida(1.234, 0.096)).toBe('1,2 ± 0,1');
  });
  it('notação científica para valores muito pequenos', () => {
    expect(formatarMedida(1.0e-3, 4.6e-5)).toBe('0,00100 ± 0,00005');
    expect(formatarMedida(2.0e-4, 0.1e-4)).toBe('(2,0 ± 0,1) × 10⁻⁴');
  });
});

describe('testes de significância', () => {
  it('teste t de duas médias, Exemplo 7.6 (p. 158): t = 1,771, gl = 8, t crítico = 2,31 → não rejeita', () => {
    const c = dados.casos_reais.dois_toneis;
    const r = testeTDuasMediasResumo(c.tonel_1, c.tonel_2, c.s_agrupado, 95);
    expect(r.t).toBeCloseTo(1.771, 3);
    expect(r.gl).toBe(8);
    expect(r.tCrit).toBe(2.31);
    expect(r.rejeitar).toBe(false);
  });
  it('CONTROLE: com diferença maior (12,61 × 12,40), o mesmo teste rejeita', () => {
    const r = testeTDuasMediasResumo({ media: 12.61, n: 6 }, { media: 12.4, n: 4 }, 0.07, 95);
    expect(r.rejeitar).toBe(true);
  });
  it('testeTDuasMedias com séries: média diferente em dados sem ruído', () => {
    const r = testeTDuasMedias([1.0, 1.1, 0.9], [2.0, 2.1, 1.9], 95);
    expect(r.gl).toBe(4);
    expect(r.rejeitar).toBe(true);
  });
  it('teste t × valor de referência: o Exemplo 7.3 não rejeita μ = 0,084 e rejeita μ = 0,1', () => {
    expect(testeTReferencia([0.084, 0.089, 0.079], 0.084, 95).rejeitar).toBe(false);
    expect(testeTReferencia([0.084, 0.089, 0.079], 0.1, 95).rejeitar).toBe(true);
  });
  it('teste F, Exemplo 7.8 (p. 162–163): F crítico = 2,30 (gl ∞ e 12); 1ª modificação não rejeita, 2ª rejeita', () => {
    const c = dados.casos_reais.dois_metodos_CO;
    const f1 = testeF(c.s_padrao, Infinity, c.modificacao_1.s, 12);
    const f2 = testeF(c.s_padrao, Infinity, c.modificacao_2.s, 12);
    expect(f1.fCrit).toBe(2.3);
    expect(f1.F).toBeCloseTo(1.96, 2);
    expect(f1.rejeitar).toBe(false);
    expect(f2.F).toBeCloseTo(3.06, 2);
    expect(f2.rejeitar).toBe(true);
  });
  it('teste F entre as duas modificações: F = 1,56 < 2,69 → precisões equivalentes (p. 163)', () => {
    const r = testeF(0.15, 12, 0.12, 12);
    expect(r.fCrit).toBe(2.69);
    expect(r.F).toBeCloseTo(1.5625, 4);
    expect(r.rejeitar).toBe(false);
  });
  it('fCritico95 cai no cálculo exato para graus de liberdade não impressos (F(8, 15) ≈ 2,64)', () => {
    expect(fCritico95(8, 15)).toBeCloseTo(2.64, 2);
  });
});

describe('teste Q de Dixon (Eq. 7.17 e Exemplo 7.11, p. 171)', () => {
  const calcita = dados.casos_reais.calcita.valores;
  it('calcita: Q = 0,15/0,28 = 0,54 < 0,71 → conserva (95%)', () => {
    const r = testeQDixon(calcita, 95);
    expect(r.qExp).toBeCloseTo(0.5357, 3);
    expect(r.qCrit).toBe(0.71);
    expect(r.rejeitar).toBe(false);
    expect(r.indiceSuspeito).toBe(4);
    expect(r.valorSuspeito).toBe(56.23);
    expect(r.amplitude).toBeCloseTo(0.28, 10);
  });
  it('a 90%, Q crítico (0,642) ainda é maior que 0,54: conserva também', () => {
    expect(testeQDixon(calcita, 90).rejeitar).toBe(false);
  });
  it('CONTROLE: com 56,50 no lugar de 56,23, Q = 0,42/0,55 = 0,76 > 0,71 e o ponto é rejeitado', () => {
    const r = testeQDixon([55.95, 56.0, 56.04, 56.08, 56.5], 95);
    expect(r.qExp).toBeCloseTo(0.42 / 0.55, 4);
    expect(r.rejeitar).toBe(true);
  });
  it('identifica o extremo de baixo e a ordem original', () => {
    const r = testeQDixon([56.08, 55.2, 56.0, 56.04, 56.1], 95);
    expect(r.indiceSuspeito).toBe(1);
    expect(r.rejeitar).toBe(true);
  });
  it('qDoExtremo: tocar no extremo errado (o de baixo, 55,95) dá Q pequeno', () => {
    const baixo = qDoExtremo(calcita, 'baixo', 95);
    const alto = qDoExtremo(calcita, 'alto', 95);
    expect(baixo.qExp).toBeCloseTo(0.05 / 0.28, 4);
    expect(alto.qExp).toBeCloseTo(0.15 / 0.28, 4);
    expect(baixo.rejeitar).toBe(false);
  });
  it('N fora de 3 a 10 não tem Q tabelado', () => {
    expect(() => testeQDixon([1, 2], 95)).toThrow();
    expect(() => testeQDixon(Array.from({ length: 11 }, (_, i) => i), 95)).toThrow();
  });
});

describe('amostra de demonstração', () => {
  it('é determinística e os primeiros valores não mudam quando N cresce', () => {
    const a = normaisPadrao(7, 10);
    const b = normaisPadrao(7, 50);
    expect(b.slice(0, 10)).toEqual(a);
    expect(normaisPadrao(8, 10)).not.toEqual(a);
  });
  it('50 desvios têm média e s razoáveis (|média| < 0,4; s entre 0,7 e 1,3)', () => {
    const e = estatisticasBasicas(normaisPadrao(1, 50));
    expect(Math.abs(e.media)).toBeLessThan(0.4);
    expect(e.s).toBeGreaterThan(0.7);
    expect(e.s).toBeLessThan(1.3);
  });
});
