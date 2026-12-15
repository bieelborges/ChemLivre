// ============================================================
// instrumental-potenciometria.ts — modelo puro do módulo M10 da Instrumental (potenciometria e eletrodos íon-seletivos).
// Sem tela: os componentes de src/components/instrumental-potenciometria/ só LEEM daqui.
// Fonte: Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed., Cap. 22–23 (cópia em português; páginas IMPRESSAS) e
//   Skoog et al., Fundamentos de Química Analítica, 8ª ed., Cap. 21 (cópia em espanhol). Números: src/data/instrumental-potenciometria.json.
// Química: a membrana não faz reação redox; o potencial de contorno vem de equilíbrios de troca nas duas faces. Um interferente B
//   compete pelos sítios e entra na atividade aparente do analito A: a(A,ap) = a_A + Σ k(A,B)·a_B^(z_A/z_B) (Eq. 23-15, p. 534; forma de Nikolsky–Eisenman).
// ============================================================
import dados from '../data/instrumental-potenciometria.json';
import { INCLINACAO_NERNST } from './redox';
import { gammaDebyeHuckel } from './analitica-atividade';

export { fmt, cientifico } from './analitica-atividade';

export const T_REF = dados.temperatura.T_K;
export const DADOS = dados;

// ---------- Nernst com a inclinação do JSON ----------
/** |2,303·R·T/(z·F)| em V por década, a tempK (0,05916/|z| a 25 °C; o livro arredonda para 0,0592, p. 534). */
export const inclinacaoPorDecada = (z: number, tempK = T_REF): number => (INCLINACAO_NERNST * (tempK / T_REF)) / Math.abs(z);
/** Mesma inclinação em mV, com o sinal de z (cátion: positiva; ânion: negativa, Eq. 23-16). */
export const inclinacaoMV = (z: number, tempK = T_REF): number => Math.sign(z) * 1000 * inclinacaoPorDecada(z, tempK);

// ---------- Nikolsky–Eisenman ----------
export interface Interferente { aB: number; zB: number; kAB: number }

/** a_A + Σ k·a_B^(zA/zB): a atividade que o eletrodo "pensa" medir. */
export function atividadeAparente(aAnalito: number, zA: number, interferentes: Interferente[]): number {
  return aAnalito + interferentes.reduce((s, i) => s + (i.aB > 0 ? i.kAB * i.aB ** (zA / i.zB) : 0), 0);
}

/** E = K + (RT/(zA·F))·ln(a_A + Σ k·a_B^(zA/zB)), em volts (Eq. 23-15 com a inclinação de Nernst a tempK). */
export function potencialNikolskyEisenman(constanteK: number, zA: number, aAnalito: number, interferentes: Interferente[], tempK = T_REF): number {
  const ap = atividadeAparente(aAnalito, zA, interferentes);
  return constanteK + (inclinacaoPorDecada(zA, tempK) * Math.sign(zA) * Math.log10(ap));
}

/** Erro percentual na atividade aparente por UM interferente: 100·k·a_B^(zA/zB)/a_A. */
export function erroRelativoInterferente(aA: number, zA: number, aB: number, zB: number, kAB: number): number {
  return aB > 0 ? (100 * kAB * aB ** (zA / zB)) / aA : 0;
}

/** Maior atividade de interferente que mantém o erro abaixo de erroPct (inverso do anterior). */
export function atividadeMaximaInterferente(aA: number, zA: number, zB: number, kAB: number, erroPct: number): number {
  return ((erroPct / 100) * aA / kAB) ** (zB / zA);
}

/** Menor atividade de analito medida com erro ≤ erroPct, dado um interferente fixo (início do patamar). */
export function atividadeMinimaDoAnalito(zA: number, aB: number, zB: number, kAB: number, erroPct = 5): number {
  return (100 * kAB * aB ** (zA / zB)) / erroPct;
}

/** pA aparente (−log da atividade aparente): para o vidro é o "pH lido". */
export const pAAparente = (aAnalito: number, zA: number, interferentes: Interferente[]): number => -Math.log10(atividadeAparente(aAnalito, zA, interferentes));

/** Peso do interferente no sinal: Σ k·a_B^(zA/zB) / (a_A + Σ …), de 0 a 1. */
export function pesoDoInterferente(aAnalito: number, zA: number, interferentes: Interferente[]): number {
  const ap = atividadeAparente(aAnalito, zA, interferentes);
  return (ap - aAnalito) / ap;
}

/** k que reproduz uma leitura: k = (a_aparente − a_A)/a_B^(zA/zB). Usado para extrair o k do ponto da p. 534. */
export const coeficienteDeLeitura = (aAnalito: number, aAparente: number, aB: number, zA: number, zB: number): number => (aAparente - aAnalito) / aB ** (zA / zB);

// ---------- sistemas da âncora ----------
export interface SistemaAncora {
  id: string; rotulo: string; analito: string; interferente: string; z_a: number; z_b: number; k_ab: number; k_origem: string;
  eixo: string; p_min: number; p_max: number; interferente_m: number[]; fonte: string;
}
export const SISTEMAS = dados.sistemas_ancora.itens as SistemaAncora[];
export function sistema(id: string): SistemaAncora {
  const s = SISTEMAS.find((x) => x.id === id);
  if (!s) throw new Error(`sistema desconhecido: ${id}`);
  return s;
}

export interface PontoCurva { pA: number; eMV: number; eIdealMV: number; erroPct: number }
/** Curva E (mV, K = 0) contra pA, com e sem o interferente. n pontos de pMin a pMax. */
export function curvaDoSistema(s: SistemaAncora, aB: number, n = 29, tempK = T_REF): PontoCurva[] {
  const interf: Interferente[] = [{ aB, zB: s.z_b, kAB: s.k_ab }];
  return Array.from({ length: n }, (_, i) => {
    const pA = s.p_min + ((s.p_max - s.p_min) * i) / (n - 1);
    const aA = 10 ** -pA;
    return {
      pA,
      eMV: 1000 * potencialNikolskyEisenman(0, s.z_a, aA, interf, tempK),
      eIdealMV: 1000 * potencialNikolskyEisenman(0, s.z_a, aA, [], tempK),
      erroPct: erroRelativoInterferente(aA, s.z_a, aB, s.z_b, s.k_ab),
    };
  });
}
/** pA do início do patamar (erro 5%): acima dele (mais diluído) a leitura já não é confiável. null sem interferente. */
export function pALimite(s: SistemaAncora, aB: number, erroPct = 5): number | null {
  return aB > 0 ? -Math.log10(atividadeMinimaDoAnalito(s.z_a, aB, s.z_b, s.k_ab, erroPct)) : null;
}

// ---------- vidro: erro alcalino ----------
export const K_H_NA = dados.vidro_ph.k_h_na_derivado.valor;
export const PH_ALCALINO_LIVRO = dados.vidro_ph.alcalino;
/** pH que o vidro registra no pH verdadeiro, com Na⁺ de atividade aNa (k constante: aproximação). */
export const phLidoNoVidro = (phVerdadeiro: number, aNa: number, k = K_H_NA): number => pAAparente(10 ** -phVerdadeiro, 1, [{ aB: aNa, zB: 1, kAB: k }]);

// ---------- erro de carga do medidor ----------
export interface ErroDeCarga { correnteA: number; eLidoV: number; quedaNaCelulaV: number; erroPct: number; fracaoRecebida: number }
/** Divisor de tensão: a célula (R_s) em série com a entrada do medidor (R_M). Erro = −R_s/(R_M + R_s) (Exemplo 23-1, p. 542; Fund8, Recuadro 21.4). */
export function erroDeCargaMedidor(eCelula: number, rEletrodoVidroOhms: number, rEntradaMedidorOhms: number): ErroDeCarga {
  const total = rEletrodoVidroOhms + rEntradaMedidorOhms;
  const corrente = eCelula / total;
  const eLido = corrente * rEntradaMedidorOhms;
  return { correnteA: corrente, eLidoV: eLido, quedaNaCelulaV: corrente * rEletrodoVidroOhms, erroPct: (-100 * rEletrodoVidroOhms) / total, fracaoRecebida: rEntradaMedidorOhms / total };
}
/** Menor R_M para que o erro de carga não passe de erroPct: R_M = R_s·(100/erro − 1). */
export const entradaMinimaParaErro = (rEletrodoOhms: number, erroPct: number): number => rEletrodoOhms * (100 / erroPct - 1);
/** Erro % na concentração causado por um erro ΔE no potencial: 10^(z·ΔE/inclinação) − 1 (p. 543: 1 mV em H⁺ ≈ 4%). */
export const erroDeConcentracaoPorErroDePotencial = (dE_V: number, z: number, tempK = T_REF): number => (10 ** ((Math.abs(z) * dE_V) / (INCLINACAO_NERNST * (tempK / T_REF))) - 1) * 100;
export const ERROS_TAB_21R1 = dados.medidor.tab_21r1.linhas;
/** pH em ordens de grandeza: ΔpH que um erro de potencial causa no vidro (|z| = 1). */
export const erroDePhPorErroDePotencial = (dE_V: number, tempK = T_REF): number => dE_V / (INCLINACAO_NERNST * (tempK / T_REF));

// ---------- pH operacional ----------
/** pH_D = pH_S + (E_S − E_D)/inclinação (Eq. 23-30, p. 548, vidro: E cai com o pH). */
export const phOperacional = (phPadrao: number, eDesconhecidoV: number, ePadraoV: number, tempK = T_REF): number => phPadrao + (ePadraoV - eDesconhecidoV) / (INCLINACAO_NERNST * (tempK / T_REF));

// ---------- referência ----------
export const REFERENCIAS = dados.eletrodos_referencia;
export interface ItemReferencia { id: string; rotulo: string; v: number[] }
export function potencialDaReferencia(id: string, tempC: number): number {
  const i = (REFERENCIAS.itens as ItemReferencia[]).find((x) => x.id === id);
  const j = REFERENCIAS.temperaturas_c.indexOf(tempC);
  if (!i || j < 0) throw new Error(`referência ou temperatura sem dado: ${id}, ${tempC} °C`);
  return i.v[j];
}
/** Potencial vs EPH → vs outra referência (subtrai o potencial da referência na mesma temperatura). */
export const emOutraReferencia = (eVsEph: number, idRef: string, tempC: number): number => eVsEph - potencialDaReferencia(idRef, tempC);

// ---------- TISAB ----------
export type EstadoDoPh = 'hf' | 'janela' | 'oh';
/** Fluoreto: abaixo de pH 5 forma-se HF; acima de 8 o OH⁻ interfere (p. 536). */
export function estadoDoPhFluoreto(ph: number): EstadoDoPh {
  const j = dados.tisab.janela_ph;
  return ph < j.hf_abaixo_de ? 'hf' : ph > j.oh_interfere_acima_de ? 'oh' : 'janela';
}
export const ILUSTRACAO_TISAB = dados.tisab.ilustracao;
const gammaF = (mu: number) => gammaDebyeHuckel(-1, ILUSTRACAO_TISAB.alfa_f_nm, mu).gamma;
/**
 * Erro % na concentração lida quando os padrões estão em μ_padrão e a amostra em μ_amostra:
 * a calibração mapeia E em a = γ_padrão·c, mas a amostra dá a = γ_amostra·c, logo c_lido/c_real = γ_amostra/γ_padrão.
 * Com TISAB (1:1), os dois recebem μ = (μ + μ_diluente)/2.
 */
export function erroPorForcaIonica(muPadrao: number, muAmostra: number, muDiluente?: number): { gammaPadrao: number; gammaAmostra: number; erroPct: number } {
  const mp = muDiluente === undefined ? muPadrao : (muPadrao + muDiluente) / 2;
  const ma = muDiluente === undefined ? muAmostra : (muAmostra + muDiluente) / 2;
  const gp = gammaF(mp);
  const ga = gammaF(ma);
  return { gammaPadrao: gp, gammaAmostra: ga, erroPct: (ga / gp - 1) * 100 };
}

// ---------- vitrine das membranas ----------
export interface Membrana { id: string; rotulo: string; alvo: string; mecanismo: string; faixa: string; interferencia: string; fonte: string }
export const MEMBRANAS = dados.membranas.itens as Membrana[];
