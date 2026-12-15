// ============================================================
// instrumental-sinais-optica.ts — modelo puro do M13 da Instrumental (sinais, ruído e instrumentação óptica).
// Sem tela: os componentes de src/components/instrumental-sinais-optica/ só LEEM daqui.
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 5 (S/N p. 100; Eq. 5-3 p. 101; Eq. 5-5 p. 102; média de conjunto Eq. 5-7 a 5-10 p. 107–108;
// Savitzky–Golay p. 110–111) e Cap. 7 (Eq. 7-6 p. 153; Ex. 7-1 p. 154; Eq. 7-10 p. 155; Tab. 7-1 p. 157; Eq. 7-17 e Ex. 7-2 p. 158; PMT p. 163).
// Números: src/data/instrumental-sinais-optica.json. Ruído aleatório SEMPRE com semente (aleatorioComSemente/normaisPadrao).
// Dedução NOSSA (não impressa nos livros): P ∝ w² (fendas iguais, fonte contínua), de P ∝ w_entrada · Δλ_ef = w² · D⁻¹.
// ============================================================
import dados from '../data/instrumental-sinais-optica.json';
import { normaisPadrao, densidadeNormal } from './analitica-estatistica';

export { fmt, cientifico } from './analitica-atividade';
export { normaisPadrao, densidadeNormal, aleatorioComSemente } from './analitica-estatistica';
export { regressaoLinearMQO } from './analitica-calibracao';

export const DADOS = dados;
const rad = (g: number) => (g * Math.PI) / 180;
const graus = (r: number) => (r * 180) / Math.PI;
const media = (xs: number[]) => xs.reduce((a, v) => a + v, 0) / xs.length;

// ---------- ruído instrumental e relação sinal-ruído ----------
/** Eq. 5-3 (p. 101): v_rms = √(4kTRΔf), em V (T em K, R em Ω, Δf em Hz). */
export const ruidoTermicoRms = (tK: number, rOhm: number, deltaFHz: number): number =>
  Math.sqrt(4 * dados.constantes.k_boltzmann * tK * rOhm * deltaFHz);
/** Eq. 5-5 (p. 102): i_rms = √(2·I·e·Δf), em A (I em A). */
export const ruidoShotRms = (iA: number, deltaFHz: number): number =>
  Math.sqrt(2 * iA * dados.constantes.carga_eletron * deltaFHz);
/** S/N = média / desvio-padrão (p. 100) = 1/RSD. */
export const razaoSinalRuido = (mediaDoSinal: number, desvioPadrao: number): number => mediaDoSinal / desvioPadrao;

/** Média de conjunto (Eq. 5-7 a 5-10, p. 107–108): S/R de N varreduras = (S/R)₁·√N. */
export function mediaDeConjuntoSR(sinalBase: number, ruidoUnitario: number, nVarreduras: number) {
  if (!Number.isInteger(nVarreduras) || nVarreduras < 1) throw new Error('N precisa ser um inteiro ≥ 1');
  const sr1 = sinalBase / ruidoUnitario;
  const ganho = Math.sqrt(nVarreduras);
  return { sr1, srN: sr1 * ganho, ganho, ruidoDaMedia: ruidoUnitario / ganho };
}
/** N de varreduras para multiplicar S/R por `ganho`: N = ganho². */
export const varreduraParaGanho = (ganho: number): number => Math.ceil(ganho * ganho - 1e-9);

export const rms = (a: number[], b: number[]): number => Math.sqrt(media(a.map((v, i) => (v - b[i]) ** 2)));
/** Conjunto de `nMax` varreduras = sinal limpo + ruído gaussiano de desvio `sigma`, cada uma com semente própria. */
export function conjuntoDeVarreduras(limpo: number[], sigma: number, semente: number, nMax: number): number[][] {
  return Array.from({ length: nMax }, (_, k) => {
    const z = normaisPadrao(semente * 1000 + k + 1, limpo.length);
    return limpo.map((v, i) => v + sigma * z[i]);
  });
}
/** Média ponto a ponto das n primeiras varreduras do conjunto. */
export function mediaDasPrimeiras(conjunto: number[][], n: number): number[] {
  const m = conjunto.slice(0, n);
  return m[0].map((_, i) => media(m.map((v) => v[i])));
}
/** S/R medida: altura do sinal limpo ÷ rms do ruído (desvio em relação ao sinal limpo). */
export const razaoSinalRuidoMedida = (limpo: number[], ruidoso: number[]): number => Math.max(...limpo) / rms(ruidoso, limpo);

// ---------- espectro de potência do ruído (forma esquemática; ver dados.ruido.espectro) ----------
export interface DensidadeRuido { branco: number; flicker: number; ambiental: number; total: number }
/** Densidade de potência do ruído relativa ao piso branco = 1: branco + flicker (fc/f) + pico ambiental lorentziano em 60 Hz. */
export function densidadeDeRuido(fHz: number): DensidadeRuido {
  const e = dados.ruido.espectro;
  const branco = e.piso_branco;
  const flicker = (e.piso_branco * e.f_flicker_Hz) / fHz;
  const g = e.largura_ambiental_Hz;
  const ambiental = (e.amplitude_ambiental * g * g) / ((fHz - e.f_rede_Hz) ** 2 + g * g);
  return { branco, flicker, ambiental, total: branco + flicker + ambiental };
}
/** S/R relativa de um sinal de amplitude 1 medido na frequência f numa banda de 1 Hz: 1/√(densidade). */
export const razaoSRNaFrequencia = (fHz: number): number => 1 / Math.sqrt(densidadeDeRuido(fHz).total);
/** Quantas vezes a S/R melhora ao modular o sinal de cc (f_cc efetiva) para f. */
export const ganhoDeModular = (fHz: number): number => razaoSRNaFrequencia(fHz) / razaoSRNaFrequencia(dados.ruido.espectro.f_cc_efetiva_Hz);

// ---------- rede de difração (Cap. 7) ----------
/** Espaçamento d entre ranhuras, em nm. */
export const espacamentoNm = (ranhurasPorMm: number): number => 1e6 / ranhurasPorMm;

/** Eq. 7-6 (p. 153): nλ = d (sen i + sen r), com i e r em graus; devolve λ em nm. */
export function equacaoRedeDifracao(ranhurasPorMm: number, incidenciaGraus: number, reflexaoGraus: number, ordem = 1): number {
  if (!Number.isInteger(ordem) || ordem < 1) throw new Error('a ordem de difração é um inteiro ≥ 1');
  return (espacamentoNm(ranhurasPorMm) * (Math.sin(rad(incidenciaGraus)) + Math.sin(rad(reflexaoGraus)))) / ordem;
}
/** Czerny–Turner com desvio fixo: girando a rede de φ (a partir da ordem zero), i = φ + K e r = φ − K; então λ = 2 d cos K sen φ / n. */
export const lambdaNaRotacao = (ranhurasPorMm: number, kGraus: number, phiGraus: number, ordem = 1): number =>
  equacaoRedeDifracao(ranhurasPorMm, phiGraus + kGraus, phiGraus - kGraus, ordem);
/** Rotação φ (graus) que põe λ na fenda de saída; null se a rede não alcança esse λ. */
export function rotacaoParaLambda(ranhurasPorMm: number, kGraus: number, lambdaNm: number, ordem = 1): number | null {
  const s = (ordem * lambdaNm) / (2 * espacamentoNm(ranhurasPorMm) * Math.cos(rad(kGraus)));
  return s > 1 || s < -1 ? null : graus(Math.asin(s));
}
export interface OrdemNoAngulo { ordem: number; lambdaNm: number; bloqueada: boolean }
/**
 * As ordens 1, 2, … que chegam à fenda de saída na MESMA rotação em que a 1ª ordem seleciona λ1 (p. 153: 900, 450 e 300 nm).
 * `corteNm`: filtro de corte (vidro, 350 nm, p. 153–154) bloqueia radiação abaixo dele; sem filtro, null.
 */
export function ordensNoMesmoAngulo(lambda1Nm: number, nMax = 3, corteNm: number | null = null): OrdemNoAngulo[] {
  return Array.from({ length: nMax }, (_, k) => {
    const lambdaNm = lambda1Nm / (k + 1);
    return { ordem: k + 1, lambdaNm, bloqueada: k > 0 && corteNm !== null && lambdaNm < corteNm };
  });
}
/** Dispersão linear recíproca D⁻¹ (nm/mm) = d cos r / (n F) (Eq. 7-10, p. 155); r em graus, F em mm. */
export const dispersaoReciproca = (ranhurasPorMm: number, focalMm: number, rGraus = 0, ordem = 1): number =>
  (espacamentoNm(ranhurasPorMm) * Math.cos(rad(rGraus))) / (ordem * focalMm);

/** Largura de banda efetiva Δλ_ef = w · D⁻¹ (Eq. 7-17, p. 158). */
export function larguraBandaEfetiva(ranhurasPorMm: number, focalMm: number, larguraFendaMm: number, rGraus = 0, ordem = 1) {
  const dReciproca_nm_mm = dispersaoReciproca(ranhurasPorMm, focalMm, rGraus, ordem);
  return { dReciproca_nm_mm, deltaLambda_nm: larguraFendaMm * dReciproca_nm_mm };
}
/** Resolução completa de duas linhas exige Δλ_ef ≤ Δλ/2 (p. 158, Fig. 7-23). */
export const resolveLinhas = (deltaLinhasNm: number, deltaEfNm: number): boolean => deltaEfNm <= deltaLinhasNm / 2 + 1e-12;
/** Fenda teórica (mm) que resolve linhas separadas de Δλ: w = (Δλ/2)/D⁻¹ (Exemplo 7-2, p. 158). */
export const fendaParaResolver = (deltaLinhasNm: number, dReciprocaNmMm: number): number => deltaLinhasNm / 2 / dReciprocaNmMm;

// ---------- o que a fenda faz com duas linhas vizinhas ----------
/** Função de fenda triangular: 1 no centro, 0 a ±Δλ_ef (Fig. 7-22; Fund8, p. 762, nota). */
export const trianguloDeFenda = (dLambdaNm: number, deltaEfNm: number): number => Math.max(0, 1 - Math.abs(dLambdaNm) / deltaEfNm);
export interface LinhaEspectral { lambda: number; intensidade: number }
/** Sinal na saída quando o monocromador está ajustado em λ0: soma das linhas, cada uma vista pela função de fenda. */
export const sinalDeLinhas = (linhas: LinhaEspectral[], lambda0Nm: number, deltaEfNm: number): number =>
  linhas.reduce((s, l) => s + l.intensidade * trianguloDeFenda(l.lambda - lambda0Nm, deltaEfNm), 0);
export function varrerLinhas(linhas: LinhaEspectral[], iniNm: number, fimNm: number, n: number, deltaEfNm: number) {
  return Array.from({ length: n }, (_, i) => {
    const lambda = iniNm + (i * (fimNm - iniNm)) / (n - 1);
    return { lambda, sinal: sinalDeLinhas(linhas, lambda, deltaEfNm) };
  });
}
/** Vale entre duas linhas iguais ÷ altura do pico: 1 = fundidas (nenhuma resolução), 0 = resolução completa. */
export function razaoValePico(deltaLinhasNm: number, deltaEfNm: number): number {
  const linhas = [{ lambda: 0, intensidade: 1 }, { lambda: deltaLinhasNm, intensidade: 1 }];
  return sinalDeLinhas(linhas, deltaLinhasNm / 2, deltaEfNm) / sinalDeLinhas(linhas, 0, deltaEfNm);
}

// ---------- compromisso resolução × potência × S/R ----------
/** DEDUÇÃO NOSSA: P/P_ref = (w/w_ref)² (fendas iguais, fonte contínua). */
export const potenciaRelativaDaFenda = (wMm: number, wRefMm: number): number => (wMm / wRefMm) ** 2;
/** Ruído do detector constante (p. 100): o ruído relativo ao sinal de uma varredura cresce como 1/P. */
export const ruidoRelativoPorVarredura = (wMm: number, wRefMm: number, sigmaRef: number): number =>
  sigmaRef / potenciaRelativaDaFenda(wMm, wRefMm);
/** Varreduras para recuperar a S/R da fenda de referência ao fechar a fenda: √N = P_ref/P, logo N = (w_ref/w)⁴. */
export const varreduraParaRecuperar = (wRefMm: number, wMm: number): number =>
  wMm >= wRefMm ? 1 : Math.ceil((wRefMm / wMm) ** 4 - 1e-9);

// ---------- fontes e janelas ----------
export const cmParaNm = (numeroDeOndaCm: number): number => 1e7 / numeroDeOndaCm;
const dentro = (f: number[] | null | undefined, l: number) => !!f && l >= f[0] && l <= f[1];
export const fontesQueCobrem = (lambdaNm: number) => dados.fontes_opticas.itens.filter((f) => dentro(f.faixa_nm, lambdaNm));
/** Janelas com faixa numérica; KBr e ZnSe (sem faixa conferida) ficam de fora. */
export const janelasQueTransmitem = (lambdaNm: number) => dados.materiais_janelas.itens.filter((j) => dentro(j.faixa_nm, lambdaNm));

// ---------- transdutores ----------
/** Ganho da cascata de dinodos: δ^n (p. 163: 10⁶ a 10⁷ após nove dinodos). */
export const ganhoDaPMT = (nDinodos: number, deltaPorDinodo: number): number => deltaPorDinodo ** nDinodos;
export const deltaParaGanho = (ganho: number, nDinodos = dados.transdutores.pmt.n_dinodos): number => ganho ** (1 / nDinodos);
/** Potencial do dinodo k em relação ao cátodo: k × 90 V (p. 162–163). */
export const potencialDoDinodo = (k: number): number => k * dados.transdutores.pmt.volts_por_dinodo;
/** Tempo para registrar um espectro: PMT sequencial (um λ por vez) × arranjo (todos juntos). */
export const tempoDeEspectro = (nPontos: number, tempoPorPontoS: number, modo: 'sequencial' | 'paralelo'): number =>
  modo === 'sequencial' ? nPontos * tempoPorPontoS : tempoPorPontoS;
/** DEDUÇÃO NOSSA (ruído de contagem ∝ √t, mesma sensibilidade por ponto, mesmo tempo total): o multicanal ganha √n. Na prática os arranjos são menos sensíveis (p. 165). */
export const ganhoSRMulticanal = (nPontos: number): number => Math.sqrt(nPontos);

// ---------- limpeza digital ----------
/** Média móvel sem pesos (Fig. 5-13, p. 110): janela ímpar; os (w−1)/2 pontos de cada ponta ficam sem alisar. */
export function suavizacaoMediaMovel(serie: number[], janela: number): number[] {
  if (janela % 2 === 0 || janela < 1) throw new Error('a janela precisa ser ímpar');
  const m = (janela - 1) / 2;
  return serie.map((v, i) => (i < m || i >= serie.length - m ? v : media(serie.slice(i - m, i + m + 1))));
}
/** Pesos do alisamento polinomial quadrático de Savitzky–Golay para janela de 2m+1 pontos; m = 2 dá (−3, 12, 17, 12, −3)/35 (Fig. 5-14a, p. 111). */
export function pesosSavitzkyGolay(janela: number): number[] {
  if (janela % 2 === 0 || janela < 5) throw new Error('a janela precisa ser ímpar e ≥ 5');
  const m = (janela - 1) / 2;
  const den = (2 * m - 1) * (2 * m + 1) * (2 * m + 3);
  return Array.from({ length: janela }, (_, k) => {
    const j = k - m;
    return (3 * (3 * m * m + 3 * m - 1 - 5 * j * j)) / den;
  });
}
export function suavizacaoSavitzkyGolay(serie: number[], janela: number): number[] {
  const w = pesosSavitzkyGolay(janela);
  const m = (janela - 1) / 2;
  return serie.map((v, i) => (i < m || i >= serie.length - m ? v : w.reduce((s, p, k) => s + p * serie[i - m + k], 0)));
}
/** Filtro passa-baixa digital por Fourier (Fig. 5-12, p. 110): zera as frequências acima de `fracaoCorte` da frequência de Nyquist. */
export function filtroPassaBaixaFFT(serie: number[], fracaoCorte: number): number[] {
  const n = serie.length;
  const kc = Math.floor(fracaoCorte * (n / 2));
  const cos = Array.from({ length: n }, (_, i) => Math.cos((2 * Math.PI * i) / n));
  const sen = Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * i) / n));
  const coef: { k: number; re: number; im: number; peso: number }[] = [];
  for (let k = 0; k <= Math.min(kc, Math.floor(n / 2)); k++) {
    let re = 0, im = 0;
    for (let t = 0; t < n; t++) { const idx = (k * t) % n; re += serie[t] * cos[idx]; im -= serie[t] * sen[idx]; }
    coef.push({ k, re, im, peso: k === 0 || (n % 2 === 0 && k === n / 2) ? 1 : 2 });
  }
  return serie.map((_, t) => coef.reduce((s, c) => { const idx = (c.k * t) % n; return s + c.peso * (c.re * cos[idx] - c.im * sen[idx]); }, 0) / n);
}
/** Quanto o pico baixou depois do filtro (0 = nada; o livro avisa que todo filtro distorce o sinal, p. 111). */
export const distorcaoDoPico = (limpo: number[], filtrado: number[]): number => 1 - Math.max(...filtrado) / Math.max(...limpo);

/** Espectro de exemplo (soma de picos gaussianos) em n pontos de 0 a 1; altura 1 = máximo do primeiro pico. */
export function espectroDeExemplo(n: number, picos: { centro: number; altura: number; largura: number }[]): number[] {
  return Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1);
    return picos.reduce((s, p) => s + p.altura * densidadeNormal(x, p.centro, p.largura) * p.largura * Math.sqrt(2 * Math.PI), 0);
  });
}
