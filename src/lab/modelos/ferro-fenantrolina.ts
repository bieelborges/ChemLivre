// Modelo puro da bancada A-4: ferro(II) com 1,10-fenantrolina a 510 nm (curva externa × adição de padrão).
// Beer–Lambert, efeito de matriz na inclinação, luz espúria e as duas regressões. Os números vêm de
// src/data/lab/ferro-fenantrolina.json (escolhas didáticas marcadas lá); ε exato está sem fonte conferida.
import d from '../../data/lab/ferro-fenantrolina.json';
import { adicaoDePadraoVolumeFixo, interpolarConcentracao, regressaoLinearMQO } from '../../lib/analitica-calibracao';
import type { PontoEspectro } from './cor';

export const SIM = d.simulacao;
export const MM_FE = d.reagentes.massa_molar_fe_g_mol.valor;
export const EPSILON_MAX = d.reagentes.epsilon_510.valor;
export const LAMBDA_MAX = d.reagentes.lambda_max_nm.valor;
const BANDA = SIM.banda;
const W0 = 1e7 / BANDA.centro_nm;

/** ε(λ) do [Fe(phen)₃]²⁺ (L mol⁻¹ cm⁻¹): gaussiana em número de onda centrada em 510 nm (forma didática). */
export function epsilonFe(lambdaNm: number): number {
  const w = 1e7 / lambdaNm;
  return BANDA.base_epsilon + (EPSILON_MAX - BANDA.base_epsilon) * Math.exp(-((w - W0) ** 2) / (2 * BANDA.sigma_cm ** 2));
}

/** Pontos de log ε × número de onda, no formato de cor.ts, só para calcular a COR da solução. */
export function curvaDeCor(): PontoEspectro[] {
  const pts: PontoEspectro[] = [];
  for (let w = 12000; w <= 27000; w += 250) pts.push({ numero_de_onda_cm: w, log_epsilon: Math.log10(epsilonFe(1e7 / w)) });
  return pts;
}

export type Serie = 'ext' | 'adi';
/** mg/L de Fe → mol/L */
export const mgLParaMolL = (c: number) => c / 1000 / MM_FE;

/** Volumes de padrão (mL) de cada balão: externa 0, p, …, 5p (6 balões); adição 0, p, …, 4p (5 balões). */
export function volumesDaSerie(serie: Serie, passo: number): number[] {
  const n = serie === 'ext' ? SIM.n_baloes_externa : SIM.n_baloes_adicao;
  return Array.from({ length: n }, (_, k) => Math.round(k * passo * 1000) / 1000);
}

/** Fe adicionado do padrão no balão final (mg/L). */
export const cPadraoNoBalao = (vs_mL: number) => (vs_mL * SIM.estoque_padrao_mg_L) / SIM.volume_balao_mL;
/** Fe da amostra no balão final (mg/L), sem considerar quanto está reduzido. */
export const cAmostraNoBalao = () => (SIM.volume_amostra_mL * SIM.cx_verdadeiro_mg_L) / SIM.volume_balao_mL;

export interface OpcoesBalao {
  lambdaNm: number;
  /** o redutor foi adicionado? (sem ele, só Fe²⁺ da amostra reage) */
  redutor: boolean;
}

/** Fe(II) complexado no balão (mg/L): padrão (Fe²⁺) + parte reduzida da amostra. */
export function feComplexado(serie: Serie, vs_mL: number, redutor: boolean): number {
  const doPadrao = cPadraoNoBalao(vs_mL);
  if (serie === 'ext') return doPadrao;
  return doPadrao + cAmostraNoBalao() * (redutor ? 1 : SIM.fracao_fe2_amostra);
}

/**
 * Absorbância VERDADEIRA do balão contra água (inclui o traço de ferro dos reagentes).
 * Na série da adição a matriz apaga `fator_matriz` da resposta de tudo o que está no balão.
 */
export function aVerdadeiraBalao(serie: Serie, vs_mL: number, o: OpcoesBalao): number {
  const fator = serie === 'adi' ? SIM.fator_matriz : 1;
  const relLambda = epsilonFe(o.lambdaNm) / EPSILON_MAX;
  const aFe = fator * epsilonFe(o.lambdaNm) * 1 * mgLParaMolL(feComplexado(serie, vs_mL, o.redutor));
  return aFe + SIM.a_branco_reagentes * relLambda;
}
/** A do branco de reagentes (balão sem padrão e sem amostra), no λ dado. */
export const aBrancoReagentes = (lambdaNm: number) => SIM.a_branco_reagentes * (epsilonFe(lambdaNm) / EPSILON_MAX);

/** Absorbância aparente com luz espúria: −log(10^−A + fração). Nunca passa de −log(fração). */
export const aComEspuria = (a: number, espuria = SIM.luz_espuria) => -Math.log10(10 ** -a + espuria);

/** Faixa em que a leitura é confiável (Skoog-Inst5 cap. 13). */
export function janelaFotometrica(a: number): 'baixa' | 'boa' | 'alta' {
  return a < 0.1 ? 'baixa' : a > SIM.a_alerta_alta ? 'alta' : 'boa';
}

export interface PontoMedido { vs_mL: number; A: number }
export interface RetaResultado {
  m: number; // por mg/L no balão
  b: number;
  r2: number;
  /** teor da amostra original (mg/L) */
  cx: number;
  scx: number;
  erroPct: number;
}
export interface ResultadoFinal { ext: RetaResultado; adi: RetaResultado; cxFlaskExt: number; cxFlaskAdi: number }

const fatorDiluicao = SIM.volume_balao_mL / SIM.volume_amostra_mL;

/**
 * As duas retas, em mg/L de Fe no balão (mesmos eixos): externa = padrões em água; adição = doses sobre a amostra.
 * A leitura da amostra para a curva externa é o balão da adição SEM padrão (Vs = 0).
 */
export function resultadosDasRetas(ext: PontoMedido[], adi: PontoMedido[]): ResultadoFinal {
  const xe = ext.map((p) => cPadraoNoBalao(p.vs_mL));
  const re = regressaoLinearMQO(xe, ext.map((p) => p.A));
  const aAmostra = adi[0].A;
  const { c: cFlaskE, sc: scE } = interpolarConcentracao(re, aAmostra);
  const xa = adi.map((p) => cPadraoNoBalao(p.vs_mL));
  const ra = adicaoDePadraoVolumeFixo(xa, adi.map((p) => p.A));
  const erro = (cx: number) => (Math.abs(cx - SIM.cx_verdadeiro_mg_L) / SIM.cx_verdadeiro_mg_L) * 100;
  const cxE = cFlaskE * fatorDiluicao;
  const cxA = ra.cx * fatorDiluicao;
  return {
    ext: { m: re.m, b: re.b, r2: re.r2, cx: cxE, scx: scE * fatorDiluicao, erroPct: erro(cxE) },
    adi: { m: ra.m, b: ra.b, r2: ra.modelo.r2, cx: cxA, scx: ra.scx * fatorDiluicao, erroPct: erro(cxA) },
    cxFlaskExt: cFlaskE,
    cxFlaskAdi: ra.cx,
  };
}
