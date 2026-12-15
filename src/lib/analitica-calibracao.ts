// ============================================================
// analitica-calibracao.ts — modelo puro do módulo 2 da Analítica (amostragem, calibração e validação).
// Sem tela: os componentes de src/components/analitica-calibracao/ só LEEM daqui.
// Fontes: Skoog et al., Fundamentos de Química Analítica, 8ª ed. (2005), cap. 8 (cópia em espanhol; páginas dos cabeçalhos)
// e Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed., cap. 1 (cópia em português). Números: src/data/analitica-calibracao.json.
// A estatística descritiva (média, s, CV) vem de analitica-estatistica.ts; aqui não se duplica.
// ============================================================
import dados from '../data/analitica-calibracao.json';
import { estatisticasBasicas } from './analitica-estatistica';

// ---------- regressão por mínimos quadrados (Eq. 8.10 a 8.17, p. 200–203) ----------
export interface ModeloLinear {
  n: number;
  m: number;
  b: number;
  xMedia: number;
  yMedia: number;
  sxx: number;
  syy: number;
  sxy: number;
  r2: number;
  ssResid: number;
  /** desvio-padrão da regressão s_r (livro) = √(SS_resid/(N−2)) */
  sy: number;
  /** desvio-padrão da inclinação */
  sm: number;
  /** desvio-padrão do intercepto */
  sb: number;
  residuos: number[];
}

export function regressaoLinearMQO(xs: number[], ys: number[]): ModeloLinear {
  const n = xs.length;
  if (n < 3 || ys.length !== n) throw new Error('regressaoLinearMQO: são precisos pelo menos 3 pares x, y');
  const xMedia = xs.reduce((a, v) => a + v, 0) / n;
  const yMedia = ys.reduce((a, v) => a + v, 0) / n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    sxx += (xs[i] - xMedia) ** 2;
    syy += (ys[i] - yMedia) ** 2;
    sxy += (xs[i] - xMedia) * (ys[i] - yMedia);
  }
  const m = sxy / sxx;
  const b = yMedia - m * xMedia;
  const residuos = xs.map((x, i) => ys[i] - (b + m * x));
  const ssResid = residuos.reduce((a, r) => a + r * r, 0);
  const sy = Math.sqrt(ssResid / (n - 2)); // N − 2 graus de liberdade (p. 201)
  const sm = sy / Math.sqrt(sxx); // Eq. 8.16
  const somaX = xs.reduce((a, v) => a + v, 0);
  const somaX2 = xs.reduce((a, v) => a + v * v, 0);
  const sb = sy * Math.sqrt(1 / (n - (somaX * somaX) / somaX2)); // Eq. 8.17
  return { n, m, b, xMedia, yMedia, sxx, syy, sxy, r2: syy > 0 ? 1 - ssResid / syy : 1, ssResid, sy, sm, sb, residuos };
}

/** Concentração de uma amostra pela curva e sua incerteza (Eq. 8.18, p. 201): média de M réplicas do sinal. */
export function interpolarConcentracao(modelo: ModeloLinear, yAmostra: number, mReplicatas = 1): { c: number; sc: number } {
  const { m, b, sy, n, yMedia, sxx } = modelo;
  const c = (yAmostra - b) / m;
  const sc = (sy / Math.abs(m)) * Math.sqrt(1 / mReplicatas + 1 / n + (yAmostra - yMedia) ** 2 / (m * m * sxx));
  return { c, sc };
}

// ---------- adição de padrão (p. 214–217) ----------
export interface ResultadoAdicao {
  /** concentração do analito na solução final: intercepto horizontal, em módulo */
  cx: number;
  /** incerteza por extrapolação: s_r/|m| · √(1/N + ȳ²/(m²·Sxx)) (Eq. 8.18 com y_c = 0 e sem 1/M) */
  scx: number;
  m: number;
  b: number;
  modelo: ModeloLinear;
}

/** Balões de mesmo volume final: sinal × concentração adicionada; a reta corta o eixo x em −cx. */
export function adicaoDePadraoVolumeFixo(csAdicionados: number[], sinais: number[]): ResultadoAdicao {
  const modelo = regressaoLinearMQO(csAdicionados, sinais);
  const { m, b, sy, n, yMedia, sxx } = modelo;
  const cx = b / m;
  const scx = (sy / Math.abs(m)) * Math.sqrt(1 / n + (yMedia * yMedia) / (m * m * sxx));
  return { cx, scx, m, b, modelo };
}

/** Adição de um ponto (Exemplo 8.8, p. 217): c_u = A1·cs·Vs / (A2·Vt − A1·Vu), com Vt = Vu + Vs. */
export function adicaoUmPonto(a1: number, a2: number, cs: number, vs: number, vu: number): number {
  const vt = vu + vs;
  return (a1 * cs * vs) / (a2 * vt - a1 * vu);
}

// ---------- padrão interno (p. 214) ----------
export interface ResultadoPadraoInterno {
  razoes: number[];
  /** reta da razão S_A/S_PI contra c_A/c_PI */
  modelo: ModeloLinear;
  /** converte (sinal do analito, sinal do PI) numa concentração de analito */
  concentracao: (sAmostra: number, sPIAmostra: number) => number;
}

export function padraoInterno(cPadroes: number[], sAnalito: number[], sPI: number[], cPI: number): ResultadoPadraoInterno {
  const razoes = sAnalito.map((s, i) => s / sPI[i]);
  const modelo = regressaoLinearMQO(
    cPadroes.map((c) => c / cPI),
    razoes,
  );
  return {
    razoes,
    modelo,
    concentracao: (sA, sP) => ((sA / sP - modelo.b) / modelo.m) * cPI,
  };
}

// ---------- amostragem × medição (Eq. 8.1, p. 184; Eq. 8.2–8.4, p. 186) ----------
export type Gargalo = 'amostragem' | 'medicao' | 'ambos';

export function varianciaAmostragem(ss: number, sm: number): { so: number; fracaoAmostragem: number; gargalo: Gargalo } {
  const so = Math.sqrt(ss * ss + sm * sm); // so² = ss² + sm²
  const f = dados.amostragem.regra_youden_fator;
  const gargalo: Gargalo = sm < ss / f ? 'amostragem' : ss < sm / f ? 'medicao' : 'ambos';
  return { so, fracaoAmostragem: (ss * ss) / (so * so), gargalo };
}

/** Desvio-padrão da média de n amostras brutas, cada uma medida uma vez (cada amostra traz ss e sm). */
export const desvioDaMediaDeAmostras = (ss: number, sm: number, n: number) => Math.sqrt((ss * ss + sm * sm) / n);

/** Partículas necessárias para um desvio relativo σr numa mistura binária com fração p (Eq. 8.4): N = (1−p)/(p·σr²). */
export const particulasNecessarias = (p: number, sigmaR: number) => (1 - p) / (p * sigmaR * sigmaR);

// ---------- figuras de mérito (Skoog-Inst p. 26–28; Skoog-Fund8 p. 218–219) ----------
export interface FigurasDeMerito {
  lod: number;
  loq: number;
  /** γ = m/s_s (Mandel), em unidades de 1/concentração */
  sensibilidadeAnalitica: number;
}

export function figurasDeMerito(m: number, sBranco: number, sSinal: number): FigurasDeMerito {
  const { k_lod, k_loq } = dados.figuras_merito.criterios;
  return { lod: (k_lod * sBranco) / m, loq: (k_loq * sBranco) / m, sensibilidadeAnalitica: m / sSinal };
}

/** Resposta que perde inclinação: S = m·c/(1 + c/cSat). */
export const respostaSaturavel = (c: number, m: number, cSat: number) => (m * c) / (1 + c / cSat);

/** Constante cSat para que o desvio de linearidade chegue a `desvio` (5% no livro) exatamente em `lol`. */
export const cSatParaLOL = (lol: number, desvio = dados.figuras_merito.criterios.desvio_linearidade) => (lol * (1 - desvio)) / desvio;

/** Concentração em que a resposta saturável se afasta `desvio` da reta: c = d·cSat/(1−d). */
export const limiteDeLinearidade = (cSat: number, desvio = dados.figuras_merito.criterios.desvio_linearidade) => (desvio * cSat) / (1 - desvio);

export type Faixa = 'nao-detecta' | 'detecta' | 'quantifica' | 'satura';
export function classificarFaixa(c: number, lod: number, loq: number, lol: number): Faixa {
  if (c < lod) return 'nao-detecta';
  if (c < loq) return 'detecta';
  if (c <= lol) return 'quantifica';
  return 'satura';
}

// ---------- simulação do comparador de estratégias (exemplo didático, cenarios_matriz) ----------
export type Estrategia = 'externa' | 'adicao' | 'interno';
export interface Situacao {
  matriz: boolean;
  oscilacao: boolean;
}
export interface Simulacao {
  estrategia: Estrategia;
  /** pontos de calibração: x = concentração conhecida (ou adicionada), y = sinal (ou razão) */
  pontos: { x: number; y: number }[];
  modelo: ModeloLinear;
  cReal: number;
  cEstimado: number;
  erroPct: number;
  /** x onde a estimativa cai no gráfico (−cx na adição) e onde estaria o valor real */
  xEstimado: number;
  xReal: number;
  /** sinal (ou razão) da amostra, quando existe linha horizontal para ler */
  yAmostra: number | null;
  rotuloY: string;
}

const CEN = dados.cenarios_matriz;
const fatorI = (i: number, osc: boolean) => (osc ? CEN.fatores_injecao[i % CEN.fatores_injecao.length] : 1);

export function simularEstrategia(estrategia: Estrategia, sit: Situacao): Simulacao {
  const m0 = CEN.inclinacao_agua;
  const mAmostra = sit.matriz ? m0 * (1 - CEN.supressao_matriz) : m0;
  const fAmostra = sit.oscilacao ? CEN.fator_injecao_amostra : 1;
  const cReal = CEN.c_real;
  let pontos: { x: number; y: number }[];
  let modelo: ModeloLinear;
  let cEstimado: number;
  let xEstimado: number;
  let xReal: number;
  let yAmostra: number | null = null;
  let rotuloY = 'sinal';

  if (estrategia === 'externa') {
    // padrões em água limpa; a amostra responde com a inclinação da sua matriz
    pontos = CEN.padroes_externos.map((c, i) => ({ x: c, y: m0 * c * fatorI(i, sit.oscilacao) }));
    modelo = regressaoLinearMQO(pontos.map((p) => p.x), pontos.map((p) => p.y));
    yAmostra = mAmostra * cReal * fAmostra;
    cEstimado = interpolarConcentracao(modelo, yAmostra).c;
    xEstimado = cEstimado;
    xReal = cReal;
  } else if (estrategia === 'adicao') {
    // alíquotas do padrão dentro da própria amostra: a matriz acompanha todas as soluções
    pontos = CEN.adicoes.map((a, i) => ({ x: a, y: mAmostra * (cReal + a) * fatorI(i, sit.oscilacao) }));
    const r = adicaoDePadraoVolumeFixo(pontos.map((p) => p.x), pontos.map((p) => p.y));
    modelo = r.modelo;
    cEstimado = r.cx;
    xEstimado = -r.cx;
    xReal = -cReal;
  } else {
    // padrão interno: analito e referência sofrem a MESMA flutuação de injeção; a matriz só suprime o analito (suposição do exemplo)
    const sA = CEN.padroes_externos.map((c, i) => m0 * c * fatorI(i, sit.oscilacao));
    const sPI = CEN.padroes_externos.map((_, i) => CEN.sinal_pi_base * fatorI(i, sit.oscilacao));
    const pi = padraoInterno(CEN.padroes_externos, sA, sPI, CEN.c_pi);
    modelo = pi.modelo;
    pontos = CEN.padroes_externos.map((c, i) => ({ x: c / CEN.c_pi, y: pi.razoes[i] }));
    const sAAmostra = mAmostra * cReal * fAmostra;
    const sPIAmostra = CEN.sinal_pi_base * fAmostra;
    cEstimado = pi.concentracao(sAAmostra, sPIAmostra);
    yAmostra = sAAmostra / sPIAmostra;
    xEstimado = cEstimado / CEN.c_pi;
    xReal = cReal / CEN.c_pi;
    rotuloY = 'razão S_A/S_PI';
  }
  return { estrategia, pontos, modelo, cReal, cEstimado, erroPct: (100 * (cEstimado - cReal)) / cReal, xEstimado, xReal, yAmostra, rotuloY };
}

/** Adição de padrão com leitura ruidosa (cena 4): n alíquotas (2 a 6); `matriz` liga a supressão do analito. */
export function simularAdicaoComRuido(nPontos: number, matriz: boolean) {
  const m = CEN.inclinacao_agua * (matriz ? 1 - CEN.supressao_matriz : 1);
  const adicoes = CEN.adicoes.concat([10]).slice(0, nPontos);
  const ys = adicoes.map((a, i) => m * (CEN.c_real + a) + CEN.ruido_leitura_adicao[i % CEN.ruido_leitura_adicao.length]);
  const r = adicaoDePadraoVolumeFixo(adicoes, ys);
  // a mesma amostra lida na curva externa de água (inclinação cheia): erro de inclinação
  const leituraNaCurvaDeAgua = (m * CEN.c_real) / CEN.inclinacao_agua;
  return { adicoes, ys, ...r, leituraNaCurvaDeAgua, inclinacaoAgua: CEN.inclinacao_agua, inclinacaoMatriz: m };
}

/** Cinco injeções de um mesmo padrão com flutuação de volume (cena 5): amplitude em fração (0,10 = ±10%). */
export function simularInjecoes(amplitude: number, piAcompanha: boolean) {
  const DESVIOS = [0, 0.1, -0.08, 0.06, -0.05]; // oscilação relativa do volume injetado, para amplitude = 0,10
  const PI_INDEPENDENTE = [0.03, -0.02, 0.04, -0.03, 0.01]; // se o PI NÃO sente a mesma oscilação
  const esc = amplitude / 0.1;
  const sA = DESVIOS.map((d) => 10 * (1 + d * esc));
  const sPI = DESVIOS.map((d, i) => CEN.sinal_pi_base * (1 + (piAcompanha ? d : PI_INDEPENDENTE[i]) * esc));
  const razoes = sA.map((s, i) => s / sPI[i]);
  return { sA, sPI, razoes, cvBruto: estatisticasBasicas(sA).cv, cvRazao: estatisticasBasicas(razoes).cv };
}

// ---------- dados prontos para a tela ----------
export const ISOOCTANO = dados.isooctano_tab_8_1;
export const CURVA_QUE_SATURA = dados.curva_que_satura;
export const CENARIOS = dados.cenarios_matriz;
export const MERITO = dados.figuras_merito;
export const AMOSTRAGEM = dados.amostragem;
export const ADICAO_EX_8_8 = dados.adicao_um_ponto_ex_8_8;

export const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
