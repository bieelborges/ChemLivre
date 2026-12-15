// ============================================================
// analitica-calibracao.test.ts — confere o modelo contra o LIVRO.
// Skoog et al., Fundamentos de Química Analítica, 8ª ed. (2005) [Fund8, cópia em espanhol, páginas dos cabeçalhos] e
// Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed. [Inst, cópia em português].
// Controles plantados (o teste precisa REPROVAR o caso errado): N em vez de N−2, curva externa com matriz,
// razão sem padrão interno, k = 3 trocado por k = 10, R² alto com resíduos em arco.
// ============================================================
import { describe, expect, it } from 'vitest';
import dados from '../data/analitica-calibracao.json';
import {
  AMOSTRAGEM,
  CENARIOS,
  CURVA_QUE_SATURA,
  ISOOCTANO,
  adicaoDePadraoVolumeFixo,
  adicaoUmPonto,
  classificarFaixa,
  cSatParaLOL,
  desvioDaMediaDeAmostras,
  figurasDeMerito,
  interpolarConcentracao,
  limiteDeLinearidade,
  padraoInterno,
  particulasNecessarias,
  regressaoLinearMQO,
  respostaSaturavel,
  simularAdicaoComRuido,
  simularEstrategia,
  simularInjecoes,
  varianciaAmostragem,
} from './analitica-calibracao';

const casas = (v: number, n: number) => Number(v.toFixed(n));

describe('dados do isooctano (Tab. 8.1, p. 202) batem com as somas impressas', () => {
  const { x_mol_pct: x, y_area: y, somas_impressas: s } = dados.isooctano_tab_8_1;
  it('Σx, Σy, Σx², Σxy', () => {
    expect(casas(x.reduce((a, v) => a + v, 0), 3)).toBe(s.sx);
    expect(casas(y.reduce((a, v) => a + v, 0), 2)).toBe(s.sy);
    expect(casas(x.reduce((a, v) => a + v * v, 0), 5)).toBe(s.sxx_bruto);
    expect(casas(x.reduce((a, v, i) => a + v * y[i], 0), 5)).toBe(s.sxy_bruto);
  });
});

describe('regressão do isooctano (Exemplos 8.4 a 8.6, p. 202–205)', () => {
  const r = regressaoLinearMQO(ISOOCTANO.x_mol_pct, ISOOCTANO.y_area);
  const L = ISOOCTANO.resultado_livro;
  it('Sxx, Syy, Sxy', () => {
    expect(casas(r.sxx, 5)).toBe(L.sxx);
    expect(casas(r.syy, 5)).toBe(L.syy);
    expect(casas(r.sxy, 5)).toBe(L.sxy);
  });
  it('m = 2,0925 e b = 0,2567', () => {
    expect(casas(r.m, 4)).toBe(L.m);
    expect(casas(r.b, 4)).toBe(L.b);
  });
  it('s_r = 0,14; s_m = 0,13; s_b = 0,16 (p. 203)', () => {
    expect(casas(r.sy, 4)).toBe(L.sr);
    expect(casas(r.sm, 2)).toBe(L.sm);
    expect(casas(r.sb, 2)).toBe(L.sb);
  });
  it('R² = 0,9877 e SS_resid = 0,0624 (p. 204)', () => {
    expect(casas(r.r2, 4)).toBe(L.r2);
    expect(casas(r.ssResid, 4)).toBe(L.ss_resid);
  });
  it('resíduos da Tab. 8.2 (p. 205): primeiro 0,0967 e soma ~ 0', () => {
    expect(casas(r.residuos[0], 3)).toBe(0.097);
    expect(Math.abs(r.residuos.reduce((a, v) => a + v, 0))).toBeLessThan(1e-12);
  });
  it('CONTROLE: dividir por N em vez de N − 2 NÃO reproduz s_r = 0,1442', () => {
    expect(casas(Math.sqrt(r.ssResid / r.n), 4)).not.toBe(L.sr);
  });
});

describe('interpolação e a cintura de s_c (Exemplo 8.5, p. 203; Eq. 8.18, p. 201)', () => {
  const r = regressaoLinearMQO(ISOOCTANO.x_mol_pct, ISOOCTANO.y_area);
  const E = ISOOCTANO.exemplo_8_5;
  it('c = 1,144 % mol; s_c = 0,076 (1 medida) e 0,046 (média de 4)', () => {
    const a = interpolarConcentracao(r, E.y_amostra, 1);
    const b = interpolarConcentracao(r, E.y_amostra, 4);
    expect(casas(a.c, 3)).toBe(E.c);
    expect(casas(a.sc, 3)).toBe(E.sc_M1);
    expect(casas(b.sc, 3)).toBe(E.sc_M4);
  });
  it('o mínimo de s_c fica em ȳ e cresce para os dois lados', () => {
    const noCentro = interpolarConcentracao(r, r.yMedia).sc;
    expect(interpolarConcentracao(r, r.yMedia - 1.5).sc).toBeGreaterThan(noCentro);
    expect(interpolarConcentracao(r, r.yMedia + 1.5).sc).toBeGreaterThan(noCentro);
    expect(interpolarConcentracao(r, r.yMedia - 0.5).sc).toBeCloseTo(interpolarConcentracao(r, r.yMedia + 0.5).sc, 12);
  });
  it('mais réplicas da amostra diminuem s_c, mas nunca abaixo do piso da curva', () => {
    const piso = (r.sy / r.m) * Math.sqrt(1 / r.n);
    expect(interpolarConcentracao(r, r.yMedia, 1000).sc).toBeGreaterThan(piso);
    expect(interpolarConcentracao(r, r.yMedia, 1000).sc).toBeCloseTo(piso, 3);
  });
});

describe('R² alto não prova linearidade (curva que satura, exemplo nosso)', () => {
  const r = regressaoLinearMQO(CURVA_QUE_SATURA.x, CURVA_QUE_SATURA.y);
  it('R² = 0,996 e resíduos em arco (− − + + + + − −)', () => {
    expect(casas(r.r2, 3)).toBe(0.996);
    expect(r.residuos.map((v) => Math.sign(v))).toEqual([-1, -1, 1, 1, 1, 1, -1, -1]);
  });
  it('CONTROLE: dados realmente lineares (com ruído) NÃO têm resíduos em arco', () => {
    const xs = [1, 2, 3, 4, 5, 6, 7, 8];
    const ys = xs.map((x, i) => 10 * x + [0.2, -0.3, 0.1, -0.1, 0.3, -0.2, 0.1, -0.1][i]);
    const sinais = regressaoLinearMQO(xs, ys).residuos.map((v) => Math.sign(v));
    expect(sinais).not.toEqual([-1, -1, 1, 1, 1, 1, -1, -1]);
  });
});

describe('adição de padrão (p. 214–217)', () => {
  it('Exemplo 8.8: c = 0,00780 mg/mL (e 0,390 na urina, ×50)', () => {
    const e = dados.adicao_um_ponto_ex_8_8;
    const c = adicaoUmPonto(e.a1, e.a2, e.cs_mg_ml, e.vs_ml, e.vu_ml);
    expect(casas(c, 5)).toBe(e.resultado_mg_ml);
    expect(casas(c * 50, 3)).toBe(e.resultado_urina_mg_ml);
  });
  it('reta exata: intercepto horizontal em −cx', () => {
    const cs = [0, 2, 4, 6];
    const r = adicaoDePadraoVolumeFixo(cs, cs.map((c) => 0.06 * (7.5 + c)));
    expect(r.cx).toBeCloseTo(7.5, 10);
    expect(r.scx).toBeCloseTo(0, 10);
  });
  it('a incerteza por extrapolação é maior que a da interpolação no mesmo ajuste', () => {
    const cs = [0, 2, 4, 6, 8];
    const ys = cs.map((c, i) => 0.06 * (5 + c) + [0, 0.01, -0.01, 0.008, -0.006][i]);
    const r = adicaoDePadraoVolumeFixo(cs, ys);
    const naMedia = (r.modelo.sy / r.m) * Math.sqrt(1 / 5); // piso de s_c com M → ∞ em ȳ
    expect(r.scx).toBeGreaterThan(naMedia);
  });
});

describe('padrão interno', () => {
  const c = [1, 2, 4, 6, 8, 10];
  const f = [1, 1.1, 0.92, 1.06, 0.95, 1.12]; // flutuação multiplicativa de injeção
  it('com a mesma flutuação em analito e PI, a razão cancela e acerta o valor', () => {
    const sA = c.map((v, i) => 2 * v * f[i]);
    const sPI = f.map((v) => 100 * v);
    const pi = padraoInterno(c, sA, sPI, 10);
    expect(pi.modelo.r2).toBeCloseTo(1, 12);
    expect(pi.concentracao(2 * 5 * 1.3, 100 * 1.3)).toBeCloseTo(5, 10);
  });
  it('CONTROLE: a curva externa (sinal bruto) com a mesma flutuação NÃO acerta', () => {
    const sA = c.map((v, i) => 2 * v * f[i]);
    const ext = regressaoLinearMQO(c, sA);
    expect(Math.abs(interpolarConcentracao(ext, 2 * 5 * 1.3).c - 5)).toBeGreaterThan(0.5);
    expect(ext.r2).toBeLessThan(0.999);
  });
});

describe('amostragem × medição (Eq. 8.1, p. 184; Eq. 8.2–8.4, p. 186)', () => {
  it('so² = ss² + sm²', () => {
    expect(varianciaAmostragem(3, 4).so).toBe(5);
  });
  it('regra de Youden: sm < ss/3 deixa o gargalo na amostragem; melhorar sm quase não muda so', () => {
    const a = varianciaAmostragem(3, 0.9);
    const b = varianciaAmostragem(3, 0.1);
    expect(a.gargalo).toBe('amostragem');
    expect((a.so - b.so) / a.so).toBeLessThan(0.05);
  });
  it('CONTROLE: sm = ss NÃO é gargalo da amostragem; reduzir sm ali muda so bastante', () => {
    expect(varianciaAmostragem(3, 3).gargalo).toBe('ambos');
    expect(varianciaAmostragem(3, 3).so - varianciaAmostragem(3, 0.3).so).toBeGreaterThan(1);
    expect(varianciaAmostragem(0.5, 3).gargalo).toBe('medicao');
  });
  it('analisar mais amostras reduz o desvio da média por √N (p. 185)', () => {
    expect(desvioDaMediaDeAmostras(3, 4, 4)).toBeCloseTo(2.5, 12);
  });
  it('partículas: p = 0,8 e σr = 1% → 2500; 0,1% → 250 000 (p. 186)', () => {
    expect(Math.round(particulasNecessarias(0.8, 0.01))).toBe(AMOSTRAGEM.exemplo_particulas.n_particulas);
    expect(Math.round(particulasNecessarias(0.8, 0.001))).toBe(AMOSTRAGEM.exemplo_particulas.n_particulas_sigma_r_0_001);
  });
});

describe('figuras de mérito (Inst p. 26–28, Exemplo 1-1; Fund8 p. 218–219)', () => {
  const e = dados.figuras_merito.exemplo_1_1;
  it('LOD = 0,022 ppm com m = 1,12 e s_br = 0,0082 (k = 3)', () => {
    expect(casas(figurasDeMerito(e.m, e.s_branco, e.s_sinal_10_ppm).lod, 3)).toBe(e.lod_ppm);
  });
  it('sinal mínimo distinguível S_m = 0,054 (Eq. 1-4)', () => {
    expect(casas(e.sinal_branco_medio + 3 * e.s_branco, 3)).toBe(e.sm_sinal_minimo);
  });
  it('sensibilidade analítica γ = 7,5 a 10 ppm e 45 a 1 ppm', () => {
    expect(casas(figurasDeMerito(e.m, e.s_branco, e.s_sinal_10_ppm).sensibilidadeAnalitica, 1)).toBe(e.gamma_10_ppm);
    expect(casas(figurasDeMerito(e.m, e.s_branco, e.s_sinal_1_ppm).sensibilidadeAnalitica, 0)).toBe(e.gamma_1_ppm);
  });
  it('LOQ = 10·s_br/m, 10/3 do LOD', () => {
    const f = figurasDeMerito(e.m, e.s_branco, e.s_sinal_1_ppm);
    expect(f.loq / f.lod).toBeCloseTo(10 / 3, 12);
  });
  it('CONTROLE: o LOD NÃO é 10·s_br/m (esse é o LOQ)', () => {
    const f = figurasDeMerito(e.m, e.s_branco, e.s_sinal_1_ppm);
    expect(casas(f.lod, 3)).not.toBe(casas((10 * e.s_branco) / e.m, 3));
  });
  it('maior inclinação nem sempre é maior sensibilidade analítica (γ = m/s_s)', () => {
    const A = figurasDeMerito(4, 0.1, 0.4).sensibilidadeAnalitica;
    const B = figurasDeMerito(2, 0.1, 0.1).sensibilidadeAnalitica;
    expect(A).toBe(10);
    expect(B).toBe(20);
  });
  it('limite de linearidade: desvio de 5% exatamente em cSat·0,05/0,95', () => {
    const cSat = cSatParaLOL(100);
    expect(limiteDeLinearidade(cSat)).toBeCloseTo(100, 10);
    const desvio = 1 - respostaSaturavel(100, 1, cSat) / 100;
    expect(desvio).toBeCloseTo(0.05, 12);
  });
  it('faixas: abaixo do LOD, entre LOD e LOQ, útil e saturada', () => {
    expect(classificarFaixa(0.01, 0.022, 0.073, 100)).toBe('nao-detecta');
    expect(classificarFaixa(0.05, 0.022, 0.073, 100)).toBe('detecta');
    expect(classificarFaixa(1, 0.022, 0.073, 100)).toBe('quantifica');
    expect(classificarFaixa(500, 0.022, 0.073, 100)).toBe('satura');
  });
});

describe('comparador de estratégias (exemplo didático)', () => {
  const lim = { matriz: false, oscilacao: false };
  it('sem problemas, as três estratégias acertam', () => {
    for (const e of ['externa', 'adicao', 'interno'] as const) expect(simularEstrategia(e, lim).cEstimado).toBeCloseTo(CENARIOS.c_real, 9);
  });
  it('matriz (−25%): a curva externa lê 3,75 (erro −25%); adição acerta; PI não ajuda (matriz só no analito)', () => {
    const s = { matriz: true, oscilacao: false };
    expect(simularEstrategia('externa', s).cEstimado).toBeCloseTo(3.75, 9);
    expect(simularEstrategia('externa', s).erroPct).toBeCloseTo(-25, 9);
    expect(simularEstrategia('adicao', s).cEstimado).toBeCloseTo(5, 9);
    expect(simularEstrategia('interno', s).erroPct).toBeCloseTo(-25, 9);
  });
  it('oscilação de injeção: o PI acerta; a curva externa erra mais de 5%', () => {
    const s = { matriz: false, oscilacao: true };
    expect(simularEstrategia('interno', s).cEstimado).toBeCloseTo(5, 9);
    expect(Math.abs(simularEstrategia('externa', s).erroPct)).toBeGreaterThan(5);
  });
  it('curva externa sem oscilação tem resíduos nulos mesmo errando (matriz): resíduo bom não garante exatidão', () => {
    const r = simularEstrategia('externa', { matriz: true, oscilacao: false });
    expect(Math.max(...r.modelo.residuos.map(Math.abs))).toBeLessThan(1e-12);
    expect(Math.abs(r.erroPct)).toBeGreaterThan(20);
  });
});

describe('adição com ruído de leitura e injeções (cenas 4 e 5)', () => {
  it('com matriz, a inclinação cai 25% e a leitura na curva de água subestima cx; a adição não', () => {
    const r = simularAdicaoComRuido(5, true);
    expect(r.inclinacaoMatriz / r.inclinacaoAgua).toBeCloseTo(0.75, 12);
    expect(r.leituraNaCurvaDeAgua).toBeCloseTo(3.75, 9);
    expect(Math.abs(r.cx - 5)).toBeLessThan(1.5);
  });
  it('mais alíquotas diminuem a incerteza da extrapolação', () => {
    expect(simularAdicaoComRuido(6, true).scx).toBeLessThan(simularAdicaoComRuido(3, true).scx);
  });
  it('PI que acompanha a oscilação zera o CV da razão; PI independente não', () => {
    const a = simularInjecoes(0.1, true);
    const b = simularInjecoes(0.1, false);
    expect(a.cvRazao).toBeLessThan(1e-9);
    expect(a.cvBruto).toBeGreaterThan(3);
    expect(b.cvRazao).toBeGreaterThan(1);
  });
});
