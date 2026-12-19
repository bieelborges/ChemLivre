// ============================================================
// instrumental-teoria-cromatografica.ts — modelo puro do M19 da Instrumental (preparo de amostras e teoria cromatográfica).
// Sem tela: src/components/instrumental-teoria-cromatografica/ só LEEM daqui. Números: src/data/instrumental-teoria-cromatografica.json.
// BASE DE M20 E M21: reutilize daqui os picos gaussianos, k, α, N, H e Rs (não recrie).
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 26 (k Eq. 26-8, α Eq. 26-10/26-11, N e H Eq. 26-12/26-17, van Deemter Eq. 26-19 e Tab. 26-3,
// Rs Eq. 26-20/26-21/26-22, Ex. 26-1 p. 611–612, problema geral p. 614) e Skoog-Fund8 Cap. 30 (extração múltipla Eq. 30.3 e Ejemplo 30.1, p. 923).
// Nomenclatura: o livro usa k' e C_E; aqui k e C_S (IUPAC 1993; Inst5, nota 6, p. 602).
// ============================================================
import dados from '../data/instrumental-teoria-cromatografica.json';
import { densidadeNormal, confiancaDeZ } from './analitica-estatistica';

export { fmt, cientifico } from './analitica-atividade';
export { escala, marcas } from '../components/analitica-calibracao/escala';
export { densidadeNormal, aleatorioComSemente, normaisPadrao } from './analitica-estatistica';

export const DADOS = dados;

// ---------- Extração líquido-líquido (Fund8, Eq. 30.3, p. 923) ----------
export interface ResultadoExtracao { qUnitario: number; fracaoRestante: number; percentualExtraido: number; vPorcao: number }
/** Fração de A que resta na água após n porções iguais: (Vaq / (Vorg·K + Vaq))ⁿ, com Vorg = vOrgTotal / n. */
export function fracaoRestanteExtracao(vAq: number, vOrgTotal: number, nExtracoes: number, coefDistribuicao: number): ResultadoExtracao {
  if (!(nExtracoes >= 1) || !Number.isInteger(nExtracoes)) throw new Error('nExtracoes deve ser inteiro ≥ 1');
  const vPorcao = vOrgTotal / nExtracoes;
  const qUnitario = vAq / (vPorcao * coefDistribuicao + vAq);
  const fracaoRestante = qUnitario ** nExtracoes;
  return { qUnitario, fracaoRestante, percentualExtraido: 100 * (1 - fracaoRestante), vPorcao };
}
/** Concentração restante (mesma unidade de c0) após n porções. */
export const concentracaoRestante = (c0: number, vAq: number, vOrgTotal: number, n: number, K: number): number => c0 * fracaoRestanteExtracao(vAq, vOrgTotal, n, K).fracaoRestante;
/** Menor número de porções (até nMax) que extrai pelo menos `alvoPct` %; null se nenhum chega lá. */
export function porcoesMinimas(vAq: number, vOrgTotal: number, K: number, alvoPct: number, nMax = 20): number | null {
  for (let n = 1; n <= nMax; n++) if (fracaoRestanteExtracao(vAq, vOrgTotal, n, K).percentualExtraido >= alvoPct) return n;
  return null;
}
/** Quantas vezes o solvente em n porções deixa menos soluto na água do que numa porção só. */
export const ganhoDeDividir = (vAq: number, vOrgTotal: number, n: number, K: number): number =>
  fracaoRestanteExtracao(vAq, vOrgTotal, 1, K).fracaoRestante / fracaoRestanteExtracao(vAq, vOrgTotal, n, K).fracaoRestante;
/** Fator de pré-concentração ideal da SPE: volume de amostra dividido pelo volume do eluato (recuperação de 100 %; exemplo nosso). */
export const fatorPreConcentracao = (vAmostra: number, vEluato: number): number => vAmostra / vEluato;

// ---------- Parâmetros do cromatograma (Inst5, Cap. 26) ----------
/** k = (tR − tM)/tM (Eq. 26-8). */
export const fatorDeRetencao = (tR: number, tM: number): number => (tR - tM) / tM;
/** tR = tM (1 + k). */
export const tempoDeRetencao = (tM: number, k: number): number => tM * (1 + k);
/** α = kB/kA (Eq. 26-10), B o mais retido. */
export const fatorDeSeparacao = (kA: number, kB: number): number => kB / kA;
/** α a partir dos tempos (Eq. 26-11). */
export const fatorDeSeparacaoDeTempos = (tRA: number, tRB: number, tM: number): number => (tRB - tM) / (tRA - tM);
/** N = 16 (tR/W)² (Eq. 26-17). */
export const numeroDePratos = (tR: number, W: number): number => 16 * (tR / W) ** 2;
/** N = 5,54 (tR/W½)² (Eq. 26-18; W½ = largura a meia altura). */
export const numeroDePratosMeiaAltura = (tR: number, wMeia: number): number => 5.54 * (tR / wMeia) ** 2;
/** H = L/N (Eq. 26-12). */
export const alturaDoPrato = (L: number, N: number): number => L / N;
/** Largura na base de um pico: W = 4 tR/√N (inversa da Eq. 26-17). */
export const larguraNaBase = (tR: number, N: number): number => (4 * tR) / Math.sqrt(N);
/** Desvio-padrão em tempo: σ = W/4 = tR/√N. */
export const sigmaDoPico = (tR: number, N: number): number => tR / Math.sqrt(N);

// ---------- Resolução (Inst5, Eq. 26-20 a 26-22) ----------
/** Rs = 2 (tR,B − tR,A)/(WA + WB) (Eq. 26-20). */
export const resolucaoDePicos = (tRA: number, tRB: number, WA: number, WB: number): number => (2 * (tRB - tRA)) / (WA + WB);
export interface Resolucao { Rs: number; termoEficiencia: number; termoSeletividade: number; termoRetencao: number }
/** Equação mestra (Eq. 26-21): Rs = (√N/4)·((α−1)/α)·(kB/(1+kB)); kB é o do soluto mais retido. */
export function resolucaoCromatografica(N: number, alfa: number, kB: number): Resolucao {
  const termoEficiencia = Math.sqrt(N) / 4;
  const termoSeletividade = (alfa - 1) / alfa;
  const termoRetencao = kB / (1 + kB);
  return { Rs: termoEficiencia * termoSeletividade * termoRetencao, termoEficiencia, termoSeletividade, termoRetencao };
}
/** N necessário para um Rs desejado (Eq. 26-22): N = 16 Rs² (α/(α−1))² ((1+kB)/kB)². Infinito se α = 1. */
export function pratosNecessarios(Rs: number, alfa: number, kB: number): number {
  if (alfa <= 1) return Infinity;
  return 16 * Rs ** 2 * (alfa / (alfa - 1)) ** 2 * ((1 + kB) / kB) ** 2;
}
/** Tempo de eluição relativo a uma condição de referência, com H e u fixos: tR,B ∝ N (1 + kB) (Eq. 26-25; Ex. 26-1, e). */
export const tempoRelativo = (N: number, kB: number, N0: number, kB0: number): number => (N * (1 + kB)) / (N0 * (1 + kB0));
/** Área comum de dois picos gaussianos iguais (mesma largura e área) separados por Rs: 2·Φ(−2 Rs) (cálculo nosso; livro: ≈ 4 % em 1,0 e ≈ 0,3 % em 1,5). */
export const sobreposicaoPct = (Rs: number): number => (Rs <= 0 ? 100 : 100 - confiancaDeZ(2 * Rs));
export type ClasseResolucao = 'coeluicao' | 'parcial' | 'quase' | 'linha-de-base';
/** Classe prática (Fig. 26-11, p. 610): ≥ 1,5 linha de base; 1,0 a 1,5 quase completa; 0,75 a 1,0 parcial; abaixo, sem separação útil. */
export function classeDeResolucao(Rs: number): ClasseResolucao {
  if (Rs >= 1.5) return 'linha-de-base';
  if (Rs >= 1.0) return 'quase';
  if (Rs >= 0.75) return 'parcial';
  return 'coeluicao';
}

// ---------- Picos gaussianos (base de M20 e M21) ----------
export interface PicoGauss { id: string; tR: number; sigma: number; area: number }
/** Pico de área `area` em tR, com N pratos: σ = tR/√N. */
export const picoPorPratos = (id: string, tR: number, N: number, area = 1): PicoGauss => ({ id, tR, sigma: sigmaDoPico(tR, N), area });
/** Altura do pico gaussiano no instante t. */
export const alturaDoPico = (p: PicoGauss, t: number): number => p.area * densidadeNormal(t, p.tR, p.sigma);
/** Cromatograma somado de vários picos. */
export const sinalTotal = (picos: PicoGauss[], t: number): number => picos.reduce((s, p) => s + alturaDoPico(p, t), 0);
/** Amostra da curva (t, y) de um ou mais picos entre t0 e t1. */
export function curvaDoCromatograma(picos: PicoGauss[], t0: number, t1: number, n = 240): { t: number; y: number }[] {
  return Array.from({ length: n + 1 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / n; return { t, y: sinalTotal(picos, t) }; });
}
export interface ParDePicos { A: PicoGauss; B: PicoGauss; kA: number; kB: number; tRA: number; tRB: number; WA: number; WB: number; RsEq2620: number; resolucao: Resolucao }
/** Dois solutos (A menos retido) em coluna de N pratos, tempo em unidades de tM (tM = 1 por padrão): picos, larguras e Rs pelas Eq. 26-20 e 26-21. */
export function parDePicos(N: number, alfa: number, kB: number, tM = 1): ParDePicos {
  const kA = kB / alfa;
  const tRA = tempoDeRetencao(tM, kA), tRB = tempoDeRetencao(tM, kB);
  const A = picoPorPratos('A', tRA, N), B = picoPorPratos('B', tRB, N);
  const WA = larguraNaBase(tRA, N), WB = larguraNaBase(tRB, N);
  return { A, B, kA, kB, tRA, tRB, WA, WB, RsEq2620: resolucaoDePicos(tRA, tRB, WA, WB), resolucao: resolucaoCromatografica(N, alfa, kB) };
}

// ---------- Equação de van Deemter (Inst5, Eq. 26-19 e Tab. 26-3, p. 606–607) ----------
export interface ResultadoVanDeemter { H: number; termoCaminhosMultiplos: number; termoDifusaoLongitudinal: number; termoTransferenciaMassa: number; uOtimo: number; hMinimo: number }
/** H = A + B/u + (C_S + C_M)·u; u ótimo = √(B/C) e H mínimo = A + 2√(B·C). */
export function vanDeemter(u: number, A: number, B: number, Cs: number, Cm: number): ResultadoVanDeemter {
  const C = Cs + Cm;
  const uOtimo = C > 0 ? Math.sqrt(B / C) : Infinity;
  return {
    H: A + B / u + C * u,
    termoCaminhosMultiplos: A,
    termoDifusaoLongitudinal: B / u,
    termoTransferenciaMassa: C * u,
    uOtimo,
    hMinimo: A + 2 * Math.sqrt(B * C),
  };
}
export type FaseMovel = (typeof dados.van_deemter.fases)[number];
export const faseMovel = (id: string): FaseMovel => {
  const f = dados.van_deemter.fases.find((x) => x.id === id);
  if (!f) throw new Error(`fase desconhecida: ${id}`);
  return f;
};
export interface CoeficientesVD { A: number; B: number; Cs: number; Cm: number }
/** Coeficientes de coluna EMPACOTADA (Tab. 26-3): A = 2λ·dp, B = 2γ·D_M, C_M = ω·dp²/D_M, C_S fixo. dpUm em µm; unidades mm e s. Parâmetros λ, ω, C_S: exemplo nosso. */
export function coeficientesEmpacotada(faseId: string, dpUm: number): CoeficientesVD {
  const c = dados.van_deemter.coeficientes_nossos;
  const dm = faseMovel(faseId).dm_mm2_s;
  const dp = dpUm / 1000; // mm
  return { A: 2 * c.lambda * dp, B: 2 * c.gamma * dm, Cs: c.cs_s, Cm: (c.omega_cm * dp * dp) / dm };
}
/** Coluna capilar aberta (sem recheio): A = 0 e γ = 1 (Inst5, p. 607; Fund8, Eq. 30.27, p. 944); o diâmetro do tubo entra no C_M, não modelado aqui (exemplo nosso). */
export function coeficientesCapilar(faseId: string, dpUm: number): CoeficientesVD {
  const e = coeficientesEmpacotada(faseId, dpUm);
  return { ...e, A: 0, B: 2 * 1 * faseMovel(faseId).dm_mm2_s };
}
/** Vazões (mm/s) igualmente espaçadas em escala log, de u_min a u_max da fase. */
export function vazoesDaFase(faseId: string, n = dados.van_deemter.passos_u): number[] {
  const f = faseMovel(faseId);
  return Array.from({ length: n }, (_, i) => f.u_min * (f.u_max / f.u_min) ** (i / (n - 1)));
}
/** N = L/H com L em mm. */
export const pratosDaColuna = (LMm: number, H: number): number => LMm / H;
/** Condições de van Deemter → cromatograma de dois solutos em unidades de tM. */
export function cromatogramaDaCondicao(faseId: string, dpUm: number, u: number) {
  const { A, B, Cs, Cm } = coeficientesEmpacotada(faseId, dpUm);
  const vd = vanDeemter(u, A, B, Cs, Cm);
  const cr = dados.van_deemter.cromatograma;
  const N = pratosDaColuna(cr.L_mm, vd.H);
  const kB = cr.k_a * cr.alfa;
  return { vd, N, par: parDePicos(N, cr.alfa, kB), tempoMortoS: cr.L_mm / u };
}

// ---------- O exemplo 26-1 (Inst5, p. 611–612) ----------
export const EX261 = dados.resolucao.exemplo_26_1;
export function exemplo261() {
  const e = EX261;
  const [tA, tB] = e.tR_min, [wA, wB] = e.W_min;
  const kA = fatorDeRetencao(tA, e.tM_min), kB = fatorDeRetencao(tB, e.tM_min);
  const NA = numeroDePratos(tA, wA), NB = numeroDePratos(tB, wB);
  const N = (NA + NB) / 2;
  const Rs = resolucaoDePicos(tA, tB, wA, wB);
  return { kA, kB, alfa: fatorDeSeparacao(kA, kB), NA, NB, N, H: alturaDoPrato(e.L_cm, N), Rs, RsEq2621: resolucaoCromatografica(N, kB / kA, kB).Rs };
}
/** Item (d)/(e)/(f) do exemplo: razões entre a condição nova e a original. */
export const pratosParaNovaResolucao = (N1: number, Rs1: number, Rs2: number): number => N1 * (Rs2 / Rs1) ** 2;

// ---------- Problema geral da eluição (Inst5, p. 614) ----------
export type CondicaoEluicao = (typeof dados.problema_geral.condicoes)[number];
export const condicaoPorId = (id: string): CondicaoEluicao => {
  const c = dados.problema_geral.condicoes.find((x) => x.id === id);
  if (!c) throw new Error(`condição desconhecida: ${id}`);
  return c;
};
/** k do componente numa condição fixa: k_base / divisor (exemplo nosso). */
export const kNaCondicao = (kBase: number, condId: string): number => kBase / condicaoPorId(condId).divisor;
export interface EtapaDePrograma { k: number; ateTm: number | null }
/**
 * Tempo de eluição (em tM) quando k muda durante a corrida: a fração percorrida da coluna cresce a 1/(1+k) por tM em cada etapa,
 * e o pico sai quando a fração chega a 1. Com uma etapa só, devolve 1 + k (Eq. 26-8). Também devolve o k do momento da saída.
 */
export function eluicaoComPrograma(etapas: EtapaDePrograma[]): { tR: number; kNaSaida: number } {
  let fracao = 0, t = 0;
  for (const e of etapas) {
    const taxa = 1 / (1 + e.k);
    const fim = e.ateTm;
    if (fim === null) return { tR: t + (1 - fracao) / taxa, kNaSaida: e.k };
    const ganho = (fim - t) * taxa;
    if (fracao + ganho >= 1) return { tR: t + (1 - fracao) / taxa, kNaSaida: e.k };
    fracao += ganho; t = fim;
  }
  throw new Error('o programa precisa terminar com etapa sem limite');
}
export interface PicoDaCorrida extends PicoGauss { k: number; kNaSaida: number; W: number }
/** Os seis picos numa condição fixa ('a', 'b' ou 'c') ou no gradiente ('gradiente'). σ = tM(1 + k na saída)/√N (aproximação nossa no gradiente). */
export function picosDaCorrida(modo: string): PicoDaCorrida[] {
  const P = dados.problema_geral;
  return P.componentes.map((c) => {
    let tR: number, kS: number;
    if (modo === 'gradiente') {
      const r = eluicaoComPrograma(P.gradiente.map((g) => ({ k: kNaCondicao(c.k_base, g.condicao), ateTm: g.ate_tm })));
      tR = r.tR; kS = r.kNaSaida;
    } else { kS = kNaCondicao(c.k_base, modo); tR = 1 + kS; }
    const sigma = (1 + kS) / Math.sqrt(P.n_pratos);
    return { id: String(c.id), tR, sigma, area: 1, k: kS, kNaSaida: kS, W: 4 * sigma };
  });
}
/** Resolução entre picos vizinhos (1–2, 2–3, ...), na ordem de saída. */
export function resolucoesVizinhas(picos: PicoDaCorrida[]): number[] {
  const o = [...picos].sort((a, b) => a.tR - b.tR);
  return o.slice(1).map((p, i) => resolucaoDePicos(o[i].tR, p.tR, o[i].W, p.W));
}
/** Tempo do último pico. */
export const tempoTotal = (picos: PicoDaCorrida[]): number => Math.max(...picos.map((p) => p.tR));
