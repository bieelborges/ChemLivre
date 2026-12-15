// ============================================================
// instrumental-iv-raman.ts — modelo puro do M16 da Instrumental (infravermelho com transformada de Fourier e Raman).
// Sem tela: os componentes de src/components/instrumental-iv-raman/ só LEEM daqui.
// Fontes (páginas IMPRESSAS; Inst5 = Skoog, Holler e Nieman, 5ª ed., cópia em português com OCR): Lei de Hooke Eq. 16-14, p. 346, Ex. 16-1, p. 347;
// Michelson e resolução Eq. 7-24 e 7-33, Ex. 7-4, p. 177–180; Fellgett p. 174–175; transporte de energia e laser He–Ne p. 355–356;
// ATR p. 376–378; Raman p. 386–392; CRC-84 p. 9-75 e 9-76. Números: src/data/instrumental-iv-raman.json.
// Dedução NOSSA (o livro só descreve): FFT própria; dp do ATR (óptica geral); fator de Boltzmann anti-Stokes/Stokes; modelo geométrico
// dos modos (dipolo = soma de dipolos de ligação; polarizabilidade = soma de tensores de ligação).
// ============================================================
import dados from '../data/instrumental-iv-raman.json';
import { aleatorioComSemente, normaisPadrao } from './analitica-estatistica';

export { fmt, cientifico } from './analitica-atividade';
export { escala, marcas } from '../components/analitica-calibracao/escala';
export { aleatorioComSemente, normaisPadrao };

export const DADOS = dados;
const C = dados.constantes.c_cm_s;
const U = dados.constantes.u_kg;
const DOIS_PI = 2 * Math.PI;

// ---------- Lei de Hooke molecular (Eq. 16-14, p. 346) ----------
export const massaReduzidaU = (m1: number, m2: number): number => (m1 * m2) / (m1 + m2);
/** ν̃ (cm⁻¹) = (1/2πc)·√(k/μ), k em N/m, massas em u. */
export const numeroDeOndaHooke = (kNm: number, m1U: number, m2U: number): number =>
  Math.sqrt(kNm / (massaReduzidaU(m1U, m2U) * U)) / (DOIS_PI * C);

export type Isotopo = 'H' | 'D';
type ElementoId = 'C' | 'H' | 'D' | 'O';
export type LigacaoId = 'c-c' | 'c=c' | 'c≡c' | 'c-o' | 'c=o' | 'c-h' | 'o-h';
export const LIGACOES = dados.ligacoes_lei_hooke.itens as {
  id: LigacaoId; rotulo: string; a: ElementoId; b: ElementoId; ordem: number; k_N_m: number; fonte: string; tem_h?: boolean;
}[];
const massa = (e: ElementoId): number => dados.massas_u[e];
export const ligacaoPorId = (id: string) => {
  const l = LIGACOES.find((x) => x.id === id);
  if (!l) throw new Error(`ligação desconhecida: ${id}`);
  return l;
};
/** Massas dos dois átomos, trocando H por D se pedido (só vale para ligações com hidrogênio). */
export function massasDaLigacao(id: string, isotopo: Isotopo = 'H'): [number, number] {
  const l = ligacaoPorId(id);
  const troca = (e: ElementoId): ElementoId => (isotopo === 'D' && e === 'H' ? 'D' : e);
  return [massa(troca(l.a)), massa(troca(l.b))];
}
export function numeroDeOndaLigacao(id: string, isotopo: Isotopo = 'H'): number {
  const [m1, m2] = massasDaLigacao(id, isotopo);
  return numeroDeOndaHooke(ligacaoPorId(id).k_N_m, m1, m2);
}
/** ν̃(X–H)/ν̃(X–D) com o MESMO k: vale √(μD/μH) ≈ 1,36 para C–H/C–D. */
export const razaoIsotopica = (id: string): number => numeroDeOndaLigacao(id, 'H') / numeroDeOndaLigacao(id, 'D');
/** Massa reduzida em kg (Ex. 16-1, p. 347: C=O ≈ 1,1 × 10⁻²⁶ kg). */
export const massaReduzidaKg = (id: string, isotopo: Isotopo = 'H'): number => {
  const [m1, m2] = massasDaLigacao(id, isotopo);
  return massaReduzidaU(m1, m2) * U;
};

// ---------- interferômetro de Michelson (Inst5, p. 177–180) ----------
export interface LinhaEspectral { nuBar: number; intensidade: number }
/** Atraso óptico δ = 2(M − F) (cm), Cap. 7 Seção 7I-3. */
export const atrasoOptico = (mCm: number, fCm: number): number => 2 * (mCm - fCm);
/** Frequência de modulação f = 2·v_M·ν̃ (Eq. 7-24): vM em cm/s, ν̃ em cm⁻¹ → Hz. */
export const frequenciaModulada = (vMCmS: number, nuBar: number): number => 2 * vMCmS * nuBar;
/** Resolução Δν̃ = 1/δ_max (Eq. 7-33) e o inverso (Ex. 7-4: 0,1 cm⁻¹ exige δ = 10 cm). */
export const resolucaoEspectral = (deltaMaxCm: number): number => 1 / deltaMaxCm;
export const atrasoParaResolucao = (resolucaoCm1: number): number => 1 / resolucaoCm1;

/** I(δ) = Σ B(ν̃)·cos(2π·ν̃·δ) para linhas discretas (cos puro com uma linha; batimento com duas). */
export const interferogramaMichelson = (fontes: LinhaEspectral[], deltaCm: number): number =>
  fontes.reduce((s, f) => s + f.intensidade * Math.cos(DOIS_PI * f.nuBar * deltaCm), 0);

/** I(δ) de um espectro em grade (soma direta; a grade deve ser mais fina que 1/δ_max para não repetir). */
export function interferogramaDeEspectro(nu: number[], B: number[], deltas: number[]): number[] {
  return deltas.map((d) => {
    let s = 0;
    for (let k = 0; k < nu.length; k++) s += B[k] * Math.cos(DOIS_PI * nu[k] * d);
    return s;
  });
}

// ---------- FFT (radix-2, in-place) ----------
export function fft(re: number[], im: number[]): void {
  const n = re.length;
  if ((n & (n - 1)) !== 0) throw new Error('fft: o tamanho precisa ser potência de 2');
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-DOIS_PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = i + k + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti;
        re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

export interface EspectroFFT { nuBar: number[]; amplitude: number[] }
/**
 * Transformada cosseno do interferograma unilateral (amostrado de δ = 0 em passos dDeltaCm): estende em par, completa com zeros
 * (zero-filling) e aplica a FFT. amplitude[k] = dδ·Re X_k na frequência ν̃_k = k/(M·dδ), de 0 até Nyquist = 1/(2·dδ).
 * Sem apodização (caixa): a linha ganha largura ≈ 0,6/δ_max e os lóbulos laterais do sinc.
 */
export function fftInterferogramaParaEspectro(interferograma: number[], dDeltaCm: number, potenciaMinima = 14): EspectroFFT {
  const N = interferograma.length;
  let M = 2 ** potenciaMinima;
  while (M < 2 * N) M *= 2;
  const re = new Array<number>(M).fill(0), im = new Array<number>(M).fill(0);
  for (let n = 0; n < N; n++) { re[n] = interferograma[n]; if (n > 0) re[M - n] = interferograma[n]; }
  fft(re, im);
  const nuBar: number[] = [], amplitude: number[] = [];
  for (let k = 0; k <= M / 2; k++) { nuBar.push(k / (M * dDeltaCm)); amplitude.push(dDeltaCm * re[k]); }
  return { nuBar, amplitude };
}

/** Valor (por vizinho mais próximo) de um espectro FFT em n pontos de nuMin a nuMax. */
export function amostrarEspectro(e: EspectroFFT, nuMin: number, nuMax: number, n: number): { nu: number[]; y: number[] } {
  const dnu = e.nuBar[1] - e.nuBar[0];
  const nu: number[] = [], y: number[] = [];
  for (let i = 0; i < n; i++) {
    const v = nuMin + ((nuMax - nuMin) * i) / (n - 1);
    nu.push(v); y.push(e.amplitude[Math.min(e.amplitude.length - 1, Math.round(v / dnu))]);
  }
  return { nu, y };
}

// ---------- cenário do painel âncora ----------
export type FonteMichelson = 'uma' | 'duas' | 'globar';
const MI = dados.michelson;
export const DELTAS_MAX_CM = MI.delta_max_cm;
export const PASSO_DELTA_CM = MI.passo_delta_cm;
export const JANELA_CM1 = MI.janela_cm1 as [number, number];

export const emissaoGlobar = (nu: number): number => Math.exp(-0.5 * ((nu - MI.globar.centro_cm1) / MI.globar.sigma_cm1) ** 2);
/** Transmitância da amostra hipotética: 1 menos a soma de bandas lorentzianas (exemplo nosso). */
export function transmitanciaAmostra(nu: number): number {
  let a = 0;
  for (const b of MI.bandas_amostra) a += b.profundidade / (1 + ((nu - b.centro_cm1) / (b.largura_cm1 / 2)) ** 2);
  return Math.max(0, 1 - a);
}
export const linhasDaFonte = (f: Exclude<FonteMichelson, 'globar'>): LinhaEspectral[] =>
  f === 'uma' ? [{ nuBar: MI.linha_unica_cm1, intensidade: 1 }] : MI.duas_linhas_cm1.map((nuBar) => ({ nuBar, intensidade: 0.5 }));

export interface CenarioMichelson {
  fonte: FonteMichelson; deltaMaxCm: number; deltas: number[]; interferograma: number[]; fundo: number[] | null;
}
export function cenarioMichelson(fonte: FonteMichelson, deltaMaxCm: number): CenarioMichelson {
  const n = Math.round(deltaMaxCm / PASSO_DELTA_CM) + 1;
  const deltas = Array.from({ length: n }, (_, j) => j * PASSO_DELTA_CM);
  if (fonte !== 'globar') {
    const L = linhasDaFonte(fonte);
    return { fonte, deltaMaxCm, deltas, interferograma: deltas.map((d) => interferogramaMichelson(L, d)), fundo: null };
  }
  // grade de 1 cm⁻¹ (período 1 cm no atraso, maior que qualquer δ_max do painel)
  const nu = Array.from({ length: 4001 }, (_, i) => i);
  const B = nu.map(emissaoGlobar);
  const BT = nu.map((v) => emissaoGlobar(v) * transmitanciaAmostra(v));
  return { fonte, deltaMaxCm, deltas, interferograma: interferogramaDeEspectro(nu, BT, deltas), fundo: interferogramaDeEspectro(nu, B, deltas) };
}
/** Interferograma só até o índice k (espelho parado na posição k): quanto menos percurso, mais larga a linha. */
export function espectroDoCenario(c: CenarioMichelson, ate: number, nPontos = 360): { nu: number[]; y: number[]; tipo: 'intensidade' | 'transmitancia' } {
  const k = Math.max(2, Math.min(c.interferograma.length, ate));
  const a = amostrarEspectro(fftInterferogramaParaEspectro(c.interferograma.slice(0, k), PASSO_DELTA_CM), JANELA_CM1[0], JANELA_CM1[1], nPontos);
  if (!c.fundo) return { ...a, tipo: 'intensidade' };
  const b = amostrarEspectro(fftInterferogramaParaEspectro(c.fundo.slice(0, k), PASSO_DELTA_CM), JANELA_CM1[0], JANELA_CM1[1], nPontos);
  return { nu: a.nu, y: a.y.map((v, i) => (b.y[i] > 1e-3 ? v / b.y[i] : 0)), tipo: 'transmitancia' };
}
/** Envelope (mínimo e máximo por faixa) do interferograma, para desenhar o percurso inteiro sem centenas de oscilações. */
export function envelopeInterferograma(interf: number[], nFaixas: number): { min: number[]; max: number[] } {
  const min: number[] = [], max: number[] = [];
  const t = interf.length / nFaixas;
  for (let f = 0; f < nFaixas; f++) {
    const i0 = Math.floor(f * t), i1 = Math.max(i0 + 1, Math.floor((f + 1) * t));
    let lo = Infinity, hi = -Infinity;
    for (let i = i0; i < i1 && i < interf.length; i++) { lo = Math.min(lo, interf[i]); hi = Math.max(hi, interf[i]); }
    min.push(lo); max.push(hi);
  }
  return { min, max };
}
/** Largura a meia altura (cm⁻¹) do maior pico dentro de [nuMin, nuMax] de uma curva já amostrada. */
export function larguraAMeiaAltura(nu: number[], y: number[], nuMin: number, nuMax: number): number {
  let iMax = -1;
  for (let i = 0; i < nu.length; i++) if (nu[i] >= nuMin && nu[i] <= nuMax && (iMax < 0 || y[i] > y[iMax])) iMax = i;
  if (iMax < 0) return NaN;
  const meio = y[iMax] / 2;
  let a = iMax, b = iMax;
  while (a > 0 && y[a] > meio) a--;
  while (b < y.length - 1 && y[b] > meio) b++;
  return nu[b] - nu[a];
}

// ---------- vantagens do FTIR (Inst5, p. 174–175, 355–356) ----------
const V = dados.vantagens_ftir;
export const VANTAGENS = V;
/** Fellgett: medir M elementos ao mesmo tempo melhora S/N por √M (Eq. 7-20; 1500 elementos → ≈ 39, p. 174–175). */
export const ganhoFellgett = (nElementos: number): number => Math.sqrt(nElementos);
/** Dispersivo: o tempo T se reparte por M elementos, então cada um dura T/M. */
export const tempoPorElementoDispersivo = (tTotalS: number, nElementos: number): number => tTotalS / nElementos;
/** σ do espectro dispersivo no mesmo tempo total: σ_FT·√M (exemplo nosso para σ_FT). */
export const ruidoDispersivo = (sigmaFT: number, nElementos: number): number => sigmaFT * ganhoFellgett(nElementos);
/** Sinal didático (picos gaussianos em 0–1) em n pontos, mais ruído de desvio σ com semente fixa. */
export function espectroDidatico(n: number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1);
    return 0.9 * Math.exp(-0.5 * ((x - 0.25) / 0.025) ** 2) + 0.6 * Math.exp(-0.5 * ((x - 0.55) / 0.03) ** 2) + 0.75 * Math.exp(-0.5 * ((x - 0.8) / 0.02) ** 2);
  });
}
export function comRuido(sinal: number[], sigma: number, semente: number): number[] {
  const z = normaisPadrao(semente, sinal.length);
  return sinal.map((s, i) => s + sigma * z[i]);
}
/** Intervalo de amostragem pelo cruzamento por zero do cosseno do laser: λ/2 (dedução nossa; o livro diz que cada cruzamento marca um ponto, p. 355). */
export const intervaloAmostragemLaserNm = (lambdaNm: number): number => lambdaNm / 2;

// ---------- ATR (Inst5, p. 376–378; fórmula = óptica geral, [PENDENTE_FONTE] de livro) ----------
export const anguloCriticoGraus = (nCristal: number, nAmostra: number): number => (Math.asin(nAmostra / nCristal) * 180) / Math.PI;
/** dp = λ / (2π·√(n₁²·sen²θ − n₂²)) em µm, λ de vácuo; null se θ não passa do ângulo crítico (não há reflexão total). */
export function profundidadePenetracaoATR(lambdaUm: number, nCristal: number, nAmostra: number, tetaGraus: number): number | null {
  const s = Math.sin((tetaGraus * Math.PI) / 180);
  const q = nCristal * nCristal * s * s - nAmostra * nAmostra;
  return q <= 0 ? null : lambdaUm / (DOIS_PI * Math.sqrt(q));
}
export const lambdaUmDeNumeroDeOnda = (nuBar: number): number => 1e4 / nuBar;
/** Amplitude relativa do campo evanescente a uma profundidade z (µm): e^(−z/dp). */
export const campoEvanescente = (zUm: number, dpUm: number): number => Math.exp(-zUm / dpUm);

// ---------- Raman (Inst5, p. 386–392) ----------
const R = dados.raman;
export const RAMAN = R;
export const numeroDeOndaDeLambda = (nm: number): number => 1e7 / nm;
/** Número de onda absoluto (cm⁻¹) da linha Stokes (Δν̃ > 0) ou anti-Stokes (Δν̃ < 0) → comprimento de onda em nm. */
export const lambdaDaLinhaNm = (lambdaLaserNm: number, deslocamentoCm1: number): number => 1e7 / (numeroDeOndaDeLambda(lambdaLaserNm) - deslocamentoCm1);
/** Intensidade Raman ∝ ν⁴ da fonte (p. 390): razão entre dois lasers. */
export const intensidadeRamanRelativa = (lambdaNm: number, referenciaNm: number): number => (referenciaNm / lambdaNm) ** 4;
/** População relativa v=1 / v=0 (Boltzmann): exp(−hcν̃/kT); fator qualitativo do livro (anti-Stokes < Stokes, cresce com T). hc/k = 1,438777 cm·K. */
export const razaoPopulacaoAntiStokes = (deslocamentoCm1: number, tK: number): number => Math.exp((-1.438777 * deslocamentoCm1) / tK);
export const fluorescenciaDoLaser = (lambdaNm: number): 'forte' | 'reduzida' | 'ausente' =>
  (R.lasers_nm.find((l) => l.nm === lambdaNm)?.fluorescencia ?? 'forte') as 'forte' | 'reduzida' | 'ausente';

// ---------- dipolo × polarizabilidade (modelo geométrico NOSSO; seleção: Inst5, p. 343 e 387–388) ----------
export type MoleculaId = 'co2' | 'h2o';
export type ModoId = 'sim' | 'def' | 'assim';
export interface Vec { x: number; y: number }
export type Tensor = { xx: number; xy: number; yy: number };
const G = dados.modelo_geometrico;
export const MOLECULAS = dados.complementaridade_iv_raman.moleculas;

/** Vetores do átomo central a cada átomo terminal, no instante q (−1, 0 ou +1 = amplitude da vibração). */
export function ligacoesDoModo(mol: MoleculaId, modo: ModoId, q: number): Vec[] {
  const a = G.amplitude_estiramento, b = G.amplitude_dobra_rad;
  let dirs: Vec[]; let comp: [number, number] = [1, 1];
  if (mol === 'co2') {
    dirs = [{ x: -1, y: 0 }, { x: 1, y: 0 }];
    if (modo === 'def') { const f = b * q; dirs = [{ x: -Math.cos(f), y: Math.sin(f) }, { x: Math.cos(f), y: Math.sin(f) }]; }
  } else {
    let th = (G.angulo_h2o_graus * Math.PI) / 180;
    if (modo === 'def') th += b * q;
    dirs = [{ x: -Math.sin(th / 2), y: -Math.cos(th / 2) }, { x: Math.sin(th / 2), y: -Math.cos(th / 2) }];
  }
  if (modo === 'sim') comp = [1 + a * q, 1 + a * q];
  if (modo === 'assim') comp = [1 + a * q, 1 - a * q];
  return dirs.map((d, i) => ({ x: d.x * comp[i], y: d.y * comp[i] }));
}
/** Dipolo total = soma dos dipolos de ligação (apontam para o O; módulo ∝ comprimento). CO₂: de C para O; H₂O: de H para O. */
export function dipoloTotal(mol: MoleculaId, modo: ModoId, q: number): Vec {
  const s = mol === 'co2' ? 1 : -1;
  const v = ligacoesDoModo(mol, modo, q);
  return { x: s * v.reduce((t, w) => t + w.x, 0), y: s * v.reduce((t, w) => t + w.y, 0) };
}
/** Tensor de polarizabilidade no plano: cada ligação soma α⊥·I + (α∥·comprimento − α⊥)·u·uᵀ. */
export function tensorPolarizabilidade(mol: MoleculaId, modo: ModoId, q: number): Tensor {
  const ap = G.alfa_paralelo, aq = G.alfa_perpendicular;
  const t: Tensor = { xx: 0, xy: 0, yy: 0 };
  for (const w of ligacoesDoModo(mol, modo, q)) {
    const L = Math.hypot(w.x, w.y), ux = w.x / L, uy = w.y / L, c = ap * L - aq;
    t.xx += aq + c * ux * ux; t.xy += c * ux * uy; t.yy += aq + c * uy * uy;
  }
  return t;
}
/** Elipse do tensor: semieixos (autovalores) e ângulo do eixo maior em radianos. */
export function elipseDoTensor(t: Tensor): { maior: number; menor: number; angulo: number } {
  const m = (t.xx + t.yy) / 2, d = Math.hypot((t.xx - t.yy) / 2, t.xy);
  return { maior: m + d, menor: m - d, angulo: 0.5 * Math.atan2(2 * t.xy, t.xx - t.yy) };
}
const TOL = 1e-9;
/** Variação do dipolo (vetor) e do tensor entre as duas pontas da vibração: ≠ 0 → ativo (IV: Δμ ≠ 0; Raman: Δα ≠ 0). */
export function atividadeDoModo(mol: MoleculaId, modo: ModoId) {
  const m1 = dipoloTotal(mol, modo, 1), m2 = dipoloTotal(mol, modo, -1);
  const t1 = tensorPolarizabilidade(mol, modo, 1), t2 = tensorPolarizabilidade(mol, modo, -1);
  const dMu = Math.hypot(m1.x - m2.x, m1.y - m2.y);
  const dAlfa = Math.hypot(t1.xx - t2.xx, t1.yy - t2.yy, Math.SQRT2 * (t1.xy - t2.xy));
  return { dMu, dAlfa, ativoIV: dMu > TOL, ativoRaman: dAlfa > TOL };
}
export const modosDaMolecula = (mol: MoleculaId) => MOLECULAS.find((m) => m.id === mol)!.modos as {
  id: ModoId; rotulo: string; nu_cm1: number; ativo_iv: boolean; ativo_raman: boolean; fonte: string;
}[];
