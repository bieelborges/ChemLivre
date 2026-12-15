// ============================================================
// analitica-estatistica.ts — modelo puro do módulo 1 da Analítica (erros, estatística e confiabilidade).
// Sem tela: os componentes de src/components/analitica-estatistica/ só LEEM daqui.
// Fonte: Skoog et al., Fundamentos de Química Analítica, 8ª ed. (2005), cap. 6 e 7; números em
// src/data/analitica-estatistica.json. As tabelas t, F e Q do livro são usadas como estão; fora delas
// (graus de liberdade que o livro não imprime) o valor é calculado de forma exata (função beta incompleta).
// ============================================================
import dados from '../data/analitica-estatistica.json';

export type Nivel = 90 | 95 | 99;
export const NIVEIS: Nivel[] = [90, 95, 99];

// ---------- estatística descritiva (Skoog, Eq. 6.4, p. 117; CV, Eq. 6.9, p. 123) ----------
export interface Basicas {
  n: number;
  media: number;
  mediana: number;
  s: number;
  variancia: number;
  /** coeficiente de variação, em % (100·s/média) */
  cv: number;
  amplitude: number;
  /** graus de liberdade ν = N − 1 */
  gl: number;
}

export function estatisticasBasicas(xs: number[]): Basicas {
  const n = xs.length;
  if (n < 2) throw new Error('estatisticasBasicas: são precisos pelo menos 2 valores');
  const media = xs.reduce((a, b) => a + b, 0) / n;
  const ord = [...xs].sort((a, b) => a - b);
  const mediana = n % 2 ? ord[(n - 1) / 2] : (ord[n / 2 - 1] + ord[n / 2]) / 2;
  const soma = xs.reduce((a, x) => a + (x - media) ** 2, 0);
  const variancia = soma / (n - 1); // N − 1: estimador não viesado (p. 117)
  const s = Math.sqrt(variancia);
  return { n, media, mediana, s, variancia, cv: (100 * s) / media, amplitude: ord[n - 1] - ord[0], gl: n - 1 };
}

/** Desvio-padrão agrupado de vários conjuntos (Skoog, Seção 6B, p. 126): √(Σ desvios² / (N − k)). */
export function sAgrupado(conjuntos: number[][]): number {
  let soma = 0;
  let n = 0;
  for (const c of conjuntos) {
    const m = c.reduce((a, b) => a + b, 0) / c.length;
    soma += c.reduce((a, x) => a + (x - m) ** 2, 0);
    n += c.length;
  }
  return Math.sqrt(soma / (n - conjuntos.length));
}

// ---------- cálculo exato (valida e completa as tabelas do livro) ----------
function lnGama(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (const cj of c) ser += cj / ++y;
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}

function fracaoContinua(a: number, b: number, x: number): number {
  const TINY = 1e-300;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < TINY) d = TINY;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 400; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c;
    if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d;
    if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c;
    if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-14) break;
  }
  return h;
}

/** Função beta incompleta regularizada I_x(a, b). */
export function betaIncompleta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const lnBt = lnGama(a + b) - lnGama(a) - lnGama(b) + a * Math.log(x) + b * Math.log(1 - x);
  const bt = Math.exp(lnBt);
  return x < (a + 1) / (a + b + 2) ? (bt * fracaoContinua(a, b, x)) / a : 1 - (bt * fracaoContinua(b, a, 1 - x)) / b;
}

/** P(|T| > t) para t de Student com ν graus de liberdade (duas caudas). */
export const caudaDuplaT = (t: number, nu: number) => betaIncompleta(nu / (nu + t * t), nu / 2, 0.5);

/** P(F > f) com ν1 (numerador) e ν2 (denominador) graus de liberdade. */
export const caudaDireitaF = (f: number, nu1: number, nu2: number) => betaIncompleta(nu2 / (nu2 + nu1 * f), nu2 / 2, nu1 / 2);

function erfc(x: number): number {
  // Numerical Recipes (erfcc), erro relativo < 1,2e-7
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r =
    t *
    Math.exp(
      -z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? r : 2 - r;
}

function bissecao(f: (x: number) => number, alvo: number, lo: number, hi: number): number {
  // f decrescente: acha x com f(x) = alvo
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > alvo) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** z bicaudal para um nível de confiança (%). */
export const zExato = (nivel: number) => bissecao((z) => erfc(z / Math.SQRT2), 1 - nivel / 100, 0, 12);

/** Nível de confiança (%) bicaudal de um z. */
export const confiancaDeZ = (z: number) => 100 * (1 - erfc(z / Math.SQRT2));

/** t bicaudal exato (ν finito ou Infinity). */
export function tExato(gl: number, nivel: number): number {
  if (!Number.isFinite(gl)) return zExato(nivel);
  return bissecao((t) => caudaDuplaT(t, gl), 1 - nivel / 100, 0, 1e6);
}

/** F crítico exato a 5% numa cauda (ν = Infinity usa um valor muito grande). */
export function fExato95(nuNum: number, nuDen: number): number {
  const n1 = Number.isFinite(nuNum) ? nuNum : 1e7;
  const n2 = Number.isFinite(nuDen) ? nuDen : 1e7;
  return bissecao((f) => caudaDireitaF(f, n1, n2), 0.05, 0, 1e5);
}

// ---------- tabelas do livro ----------
const colunaT = (nivel: number) => (dados.tabela_t.niveis as number[]).indexOf(nivel);
const chaveGl = (gl: number) => (Number.isFinite(gl) ? String(gl) : 'inf');

/** O livro imprime este grau de liberdade (e este nível) na Tab. 7.3? */
export const tEstaImpresso = (gl: number, nivel: number) => chaveGl(gl) in dados.tabela_t.linhas && colunaT(nivel) >= 0;

/** t crítico (bicaudal): o valor impresso na Tab. 7.3 (p. 150) quando existe; senão o valor exato. */
export function tCritico(gl: number, nivel: number): number {
  if (gl < 1) throw new Error('tCritico: gl precisa ser ≥ 1');
  if (tEstaImpresso(gl, nivel)) return (dados.tabela_t.linhas as Record<string, number[]>)[chaveGl(gl)][colunaT(nivel)];
  return tExato(gl, nivel);
}

/** z da Tab. 7.1 (p. 147), por nível de confiança impresso. */
export function zCritico(nivel: number): number {
  const linha = dados.tabela_z.linhas.find((l) => l.confianca === nivel);
  if (!linha) throw new Error(`zCritico: a Tab. 7.1 não traz ${nivel}%`);
  return linha.z;
}

const colunaF = (gl: number) => (dados.tabela_F_95.gl_numerador as (number | string)[]).indexOf(Number.isFinite(gl) ? gl : 'inf');

/** F crítico a 95% (Tab. 7.4, p. 162) se ambos os graus de liberdade estão impressos; senão o valor exato. */
export function fCritico95(glNumerador: number, glDenominador: number): number {
  const linha = (dados.tabela_F_95.linhas as Record<string, number[]>)[chaveGl(glDenominador)];
  const col = colunaF(glNumerador);
  if (linha && col >= 0) return linha[col];
  return fExato95(glNumerador, glDenominador);
}

/** Q crítico de Dixon (Tab. 7.5, p. 171) para N = 3 a 10. */
export function qCritico(n: number, nivel: Nivel): number {
  const linha = (dados.tabela_Q.linhas as Record<string, number[]>)[String(n)];
  const col = (dados.tabela_Q.niveis as number[]).indexOf(nivel);
  if (!linha || col < 0) throw new Error(`qCritico: a Tab. 7.5 só traz N de 3 a 10 e níveis 90, 95 e 99 (N = ${n}, ${nivel}%)`);
  return linha[col];
}

// ---------- intervalo de confiança (Eq. 7.5, p. 150) ----------
export interface IntervaloDeConfianca {
  media: number;
  margem: number;
  inferior: number;
  superior: number;
  t: number;
  gl: number;
}

export function intervaloDeResumo(media: number, s: number, n: number, nivel: Nivel): IntervaloDeConfianca {
  const gl = n - 1;
  const t = tCritico(gl, nivel);
  const margem = (t * s) / Math.sqrt(n);
  return { media, margem, inferior: media - margem, superior: media + margem, t, gl };
}

export function intervaloConfianca(xs: number[], nivel: Nivel): IntervaloDeConfianca {
  const b = estatisticasBasicas(xs);
  return intervaloDeResumo(b.media, b.s, b.n, nivel);
}

/** Quantas replicatas, no mínimo, para a margem ficar ≤ alvo, dado s (resolve iterando, porque t depende de N). */
export function replicatasMinimas(s: number, margemAlvo: number, nivel: Nivel, nMax = 1000): number {
  for (let n = 2; n <= nMax; n++) if ((tCritico(n - 1, nivel) * s) / Math.sqrt(n) <= margemAlvo) return n;
  return nMax;
}

// ---------- propagação de incerteza (Tab. 6.4, p. 130) ----------
export interface Medida {
  valor: number;
  s: number;
  /** soma: +1 ou −1 (sinal do termo). produto: +1 (multiplica) ou −1 (divide). */
  peso?: number;
}
export type OperacaoPropagacao = 'soma' | 'produto' | 'potencia' | 'log10' | 'antilog10';

export interface ResultadoPropagacao {
  resultado: number;
  sResultado: number;
  sRelativo: number;
  algarismosFormatados: string;
}

export function propagarIncerteza(operacao: OperacaoPropagacao, valores: Medida[], opcoes: { expoente?: number } = {}): ResultadoPropagacao {
  if (valores.length === 0) throw new Error('propagarIncerteza: faltam valores');
  let resultado: number;
  let sResultado: number;
  switch (operacao) {
    case 'soma': {
      // s_y = √Σ s_i² (Eq. 6.10): somam-se as variâncias ABSOLUTAS
      resultado = valores.reduce((a, v) => a + (v.peso ?? 1) * v.valor, 0);
      sResultado = Math.sqrt(valores.reduce((a, v) => a + v.s ** 2, 0));
      break;
    }
    case 'produto': {
      // (s_y/y)² = Σ (s_i/x_i)² (Eq. 6.12): somam-se as variâncias RELATIVAS
      resultado = valores.reduce((a, v) => a * (v.peso === -1 ? 1 / v.valor : v.valor), 1);
      const rel = Math.sqrt(valores.reduce((a, v) => a + (v.s / v.valor) ** 2, 0));
      sResultado = Math.abs(resultado) * rel;
      break;
    }
    case 'potencia': {
      const x = opcoes.expoente;
      if (x === undefined) throw new Error('propagarIncerteza: potência precisa de opcoes.expoente');
      const v = valores[0];
      resultado = v.valor ** x; // Eq. 6.13: s_y/y = |x|·s_a/a
      sResultado = Math.abs(resultado) * Math.abs(x) * (v.s / v.valor);
      break;
    }
    case 'log10': {
      const v = valores[0];
      resultado = Math.log10(v.valor);
      sResultado = 0.434 * (v.s / v.valor); // Eq. 6.14 (0,434 = log10 e)
      break;
    }
    case 'antilog10': {
      const v = valores[0];
      resultado = 10 ** v.valor;
      sResultado = Math.abs(resultado) * 2.303 * v.s; // Eq. 6.15 (2,303 = ln 10)
      break;
    }
  }
  const sRelativo = resultado === 0 ? Infinity : Math.abs(sResultado / resultado);
  return { resultado, sResultado, sRelativo, algarismosFormatados: formatarMedida(resultado, sResultado) };
}

/** [H⁺] = 10^(−pH) e sua incerteza relativa (≈ 2,303·s_pH; Eq. 6.15). */
export function incertezaDeH(pH: number, sPH: number): ResultadoPropagacao {
  return propagarIncerteza('antilog10', [{ valor: -pH, s: sPH }]);
}

/** Contribuições relativas de cada medida num produto/quociente e o total (soma em quadratura). */
export function contribuicoesRelativas(medidas: { nome: string; valor: number; s: number }[]) {
  const itens = medidas.map((m) => ({ nome: m.nome, relativa: m.s / m.valor }));
  const total = Math.sqrt(itens.reduce((a, i) => a + i.relativa ** 2, 0));
  const dominante = itens.reduce((a, i) => (i.relativa > a.relativa ? i : a), itens[0]);
  return { itens, total, dominante, somaSimples: itens.reduce((a, i) => a + i.relativa, 0) };
}

// ---------- algarismos significativos (regra do primeiro dígito incerto, p. 136) ----------
const SUPERESCRITOS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sobrescrito = (n: number) =>
  String(Math.abs(n))
    .split('')
    .map((d) => SUPERESCRITOS[Number(d)])
    .join('');
const virgula = (x: string) => x.replace('.', ',').replace('-', '−');

/**
 * Escreve "valor ± s" com s arredondado a 1 algarismo significativo e o valor arredondado na mesma casa decimal
 * (o primeiro dígito incerto de s manda no arredondamento; convenção deste módulo, a partir de Skoog p. 136).
 */
export function formatarMedida(valor: number, s: number): string {
  if (!(s > 0) || !Number.isFinite(valor)) return virgula(String(valor));
  let pos = Math.floor(Math.log10(s));
  let sArr = Math.round(s / 10 ** pos) * 10 ** pos;
  if (Math.floor(Math.log10(sArr)) > pos) pos += 1; // 0,096 → 0,10
  sArr = Math.round(s / 10 ** pos) * 10 ** pos;
  const v = Math.round(valor / 10 ** pos) * 10 ** pos;
  const absV = Math.abs(v);
  if (absV === 0 || (absV >= 1e-3 && absV < 1e5)) {
    const casas = Math.max(0, -pos);
    return `${virgula(v.toFixed(casas))} ± ${virgula(sArr.toFixed(casas))}`;
  }
  const e = Math.floor(Math.log10(absV));
  const casas = Math.max(0, e - pos);
  const m = (x: number) => virgula((x / 10 ** e).toFixed(casas));
  return `(${m(v)} ± ${m(sArr)}) × 10${e < 0 ? '⁻' : ''}${sobrescrito(e)}`;
}

// ---------- testes de significância ----------
export interface ResultadoTeste {
  estatistica: number;
  critico: number;
  gl: number;
  rejeitar: boolean;
}

/** Média experimental × valor de referência (Skoog, Seção 7B.1, p. 155–156). Duas caudas. */
export function testeTReferencia(xs: number[], mu0: number, nivel: Nivel) {
  const b = estatisticasBasicas(xs);
  const t = (b.media - mu0) / (b.s / Math.sqrt(b.n));
  const tCrit = tCritico(b.gl, nivel);
  return { t, tCrit, gl: b.gl, rejeitar: Math.abs(t) > tCrit, vies: b.media - mu0 };
}

/** Duas médias, com desvio-padrão agrupado (Eq. 7.7, p. 158). Pressupõe s semelhantes (confira com o teste F). */
export function testeTDuasMediasResumo(m1: { media: number; n: number }, m2: { media: number; n: number }, sComb: number, nivel: Nivel) {
  const gl = m1.n + m2.n - 2;
  const t = (m1.media - m2.media) / (sComb * Math.sqrt((m1.n + m2.n) / (m1.n * m2.n)));
  const tCrit = tCritico(gl, nivel);
  return { t, tCrit, gl, rejeitar: Math.abs(t) > tCrit, sAgrupado: sComb };
}

export function testeTDuasMedias(xs1: number[], xs2: number[], nivel: Nivel) {
  const sComb = sAgrupado([xs1, xs2]);
  const m = (xs: number[]) => ({ media: xs.reduce((a, b) => a + b, 0) / xs.length, n: xs.length });
  return testeTDuasMediasResumo(m(xs1), m(xs2), sComb, nivel);
}

/** Teste F de uma cauda a 95% (Seção 7C, p. 162): F = s1²/s2², com s1 no numerador. Rejeita H0 se F > F crítico. */
export function testeF(s1: number, gl1: number, s2: number, gl2: number) {
  const F = (s1 * s1) / (s2 * s2);
  const fCrit = fCritico95(gl1, gl2);
  return { F, fCrit, rejeitar: F > fCrit };
}

/** Teste Q de Dixon (Eq. 7.17, p. 171): Q = |x_suspeito − vizinho| / amplitude; rejeita se Q > Q crítico. */
export function testeQDixon(xs: number[], nivel: Nivel) {
  const n = xs.length;
  const qCrit = qCritico(n, nivel);
  const ord = xs.map((valor, indice) => ({ valor, indice })).sort((a, b) => a.valor - b.valor);
  const amplitude = ord[n - 1].valor - ord[0].valor;
  const lacunaBaixa = ord[1].valor - ord[0].valor;
  const lacunaAlta = ord[n - 1].valor - ord[n - 2].valor;
  const suspeitoAlto = lacunaAlta >= lacunaBaixa; // empate: o extremo de cima
  const suspeito = suspeitoAlto ? ord[n - 1] : ord[0];
  const vizinho = suspeitoAlto ? ord[n - 2] : ord[1];
  const lacuna = Math.abs(suspeito.valor - vizinho.valor);
  const qExp = amplitude === 0 ? 0 : lacuna / amplitude;
  return { qExp, qCrit, rejeitar: qExp > qCrit, indiceSuspeito: suspeito.indice, valorSuspeito: suspeito.valor, vizinho: vizinho.valor, lacuna, amplitude };
}

/** Q de um ponto escolhido pelo aluno (o extremo tocado): "alto" ou "baixo". */
export function qDoExtremo(xs: number[], lado: 'alto' | 'baixo', nivel: Nivel) {
  const ord = [...xs].sort((a, b) => a - b);
  const n = ord.length;
  const amplitude = ord[n - 1] - ord[0];
  const lacuna = lado === 'alto' ? ord[n - 1] - ord[n - 2] : ord[1] - ord[0];
  const qExp = amplitude === 0 ? 0 : lacuna / amplitude;
  const qCrit = qCritico(n, nivel);
  return { qExp, qCrit, rejeitar: qExp > qCrit, lacuna, amplitude, valor: lado === 'alto' ? ord[n - 1] : ord[0], vizinho: lado === 'alto' ? ord[n - 2] : ord[1] };
}

// ---------- apoio às figuras (histograma, curva normal, amostra de demonstração) ----------
export const densidadeNormal = (x: number, mu: number, s: number) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

/** Gerador pseudoaleatório com semente (mulberry32): a mesma semente dá sempre a mesma amostra. */
export function aleatorioComSemente(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `n` desvios padrão-normais (Box–Muller) determinados pela semente; os primeiros k não mudam se n crescer. */
export function normaisPadrao(semente: number, n: number): number[] {
  const r = aleatorioComSemente(semente);
  const out: number[] = [];
  while (out.length < n) {
    const u1 = Math.max(r(), 1e-12);
    const u2 = r();
    const raio = Math.sqrt(-2 * Math.log(u1));
    out.push(raio * Math.cos(2 * Math.PI * u2));
    if (out.length < n) out.push(raio * Math.sin(2 * Math.PI * u2));
  }
  return out;
}

export interface FaixaHistograma {
  de: number;
  ate: number;
  frequencia: number;
}

/** Conta quantos valores caem em cada faixa [de, de+largura). */
export function histograma(xs: number[], inicio: number, largura: number, nFaixas: number): FaixaHistograma[] {
  const faixas: FaixaHistograma[] = Array.from({ length: nFaixas }, (_, i) => ({ de: inicio + i * largura, ate: inicio + (i + 1) * largura, frequencia: 0 }));
  for (const x of xs) {
    const i = Math.floor((x - inicio) / largura + 1e-9);
    if (i >= 0 && i < nFaixas) faixas[i].frequencia += 1;
  }
  return faixas;
}

/** As 9 faixas impressas na Tab. 6.3 (p. 110) como pontos centrais com frequência. */
export function faixasDoLivro() {
  return dados.pipetagens_tab_6_3.faixas.map((f) => ({ centro: (f.de + f.ate) / 2, de: f.de, ate: f.ate, frequencia: f.frequencia }));
}

/** Média e s calculados a partir das faixas (valor central de cada faixa): aproximação para comparar com o resumo impresso. */
export function estatisticasDasFaixas(faixas: { centro: number; frequencia: number }[]) {
  const n = faixas.reduce((a, f) => a + f.frequencia, 0);
  const media = faixas.reduce((a, f) => a + f.centro * f.frequencia, 0) / n;
  const s = Math.sqrt(faixas.reduce((a, f) => a + f.frequencia * (f.centro - media) ** 2, 0) / (n - 1));
  return { n, media, s };
}

export const RESUMO_PIPETAGENS = dados.pipetagens_tab_6_3.resumo_impresso;
export const INSTRUMENTOS = dados.instrumentos_titulacao;
export const CASOS = dados.casos_reais;
export const TABELAS = { t: dados.tabela_t, F95: dados.tabela_F_95, Q: dados.tabela_Q, z: dados.tabela_z };

/** Número com vírgula decimal e sinal de menos tipográfico (para as figuras). */
export const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');

/** Valor de referência (volume nominal) da pipeta de 10 mL usada na âncora, em mL. */
export const REFERENCIA_PIPETA = 10.0;
