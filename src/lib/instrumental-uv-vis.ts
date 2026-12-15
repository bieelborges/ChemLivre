// ============================================================
// instrumental-uv-vis.ts — modelo puro do M14 da Instrumental (espectrometria de absorção molecular UV-Vis).
// Sem tela: os componentes de src/components/instrumental-uv-vis/ só LEEM daqui.
// Fontes (páginas IMPRESSAS): Skoog-Inst5 Cap. 13 (aditividade Eq. 13-9 p. 278; indicador HIn Ex. 13-1 p. 279–280; policromática
// Fig. 13-5 p. 280–281; luz espúria p. 281 e Fig. 13-6 p. 282; ruído Eq. 13-13 a 13-15, Tab. 13-3 e 13-4 p. 282–285; arquiteturas p. 288–290)
// e Cap. 14 (Tab. 14-6 p. 310; mistura Prob. 14-6 p. 320; titulação fotométrica Fig. 14-18 e correção (V+v)/V p. 315).
// Números: src/data/instrumental-uv-vis.json e src/data/co-acac3.json.
// Dedução NOSSA (o livro não a imprime): combinação de feixe policromático com luz espúria em uma só fórmula.
// ============================================================
import dados from '../data/instrumental-uv-vis.json';
import co from '../data/co-acac3.json';
import { absorbancia, transmitancia, absorbanciaDeTransmitancia, concentracaoPorBeer } from '../lab/modelos/espectro';
import { incertezaRelativa } from '../lab/modelos/instrumento';
import { epsilonEm, corDaSolucao, hex, type PontoEspectro } from '../lab/modelos/cor';
import { regressaoLinearMQO, interpolarConcentracao } from './analitica-calibracao';
import { trianguloDeFenda } from './instrumental-sinais-optica';

export { fmt, cientifico } from './analitica-atividade';
export { escala, marcas } from '../components/analitica-calibracao/escala';
export { absorbancia, transmitancia, absorbanciaDeTransmitancia, concentracaoPorBeer, regressaoLinearMQO, epsilonEm };
export { corDoComprimentoDeOnda } from '../lab/modelos/cor';

export const DADOS = dados;
const log10 = Math.log10;

// ---------- desvios instrumentais: radiação policromática e luz espúria ----------
export interface EntradaDesvios {
  /** mol/L */ c: number;
  /** cm */ b: number;
  eps1: number;
  eps2?: number;
  /** potências relativas dos dois comprimentos de onda; padrão 1 e 0 (monocromático) */
  p1?: number;
  p2?: number;
  /** Ps/P0 (Fig. 13-6, p. 282); padrão 0 */
  fracaoLuzEspuria?: number;
}
/**
 * A_aparente = −log[(P1·10^(−ε1bc) + P2·10^(−ε2bc) + Ps) / (P1 + P2 + Ps)], com Ps = fração·(P1 + P2).
 * Só policromático: dedução do livro (p. 280). Só espúria: A' = log[(P0+Ps)/(P+Ps)] (p. 281). A combinação é dedução NOSSA.
 */
export function absorbanciaComDesvios({ c, b, eps1, eps2 = eps1, p1 = 1, p2 = 0, fracaoLuzEspuria = 0 }: EntradaDesvios): number {
  const p0 = p1 + p2;
  const ps = fracaoLuzEspuria * p0;
  return -log10((p1 * 10 ** (-eps1 * b * c) + p2 * 10 ** (-eps2 * b * c) + ps) / (p0 + ps));
}
/** Teto de A com luz espúria (c → ∞, P → 0): log(1 + P0/Ps). 1% dá 2,004; 0,1% dá 3,000; 5% dá 1,322. */
export const tetoLuzEspuria = (fracao: number): number => log10(1 + 1 / fracao);

/** Feixe policromático de forma triangular (largura de banda efetiva Δλ_ef, como a fenda do M13) sobre uma banda ε(λ) qualquer. */
export function absorbanciaBandaLarga(epsDe: (lambdaNm: number) => number, lambda0Nm: number, deltaEfNm: number, c: number, b: number, fracaoLuzEspuria = 0): number {
  const n = 40;
  let soma = 0;
  let pesos = 0;
  for (let k = -n; k <= n; k++) {
    const l = lambda0Nm + (k * deltaEfNm) / n;
    const w = trianguloDeFenda(l - lambda0Nm, deltaEfNm);
    soma += w * 10 ** (-epsDe(l) * b * c);
    pesos += w;
  }
  const ps = fracaoLuzEspuria * pesos;
  return -log10((soma + ps) / (pesos + ps));
}

// ---------- desvio químico: indicador HIn / In⁻ sem tampão (Ex. 13-1, p. 279–280) ----------
export interface ResultadoIndicador { hIn: number; in_: number; alfa: number; absorbancia: number; absorbanciaTamponada: number; lambdaNm?: number }
/**
 * HIn ⇌ H⁺ + In⁻, sem tampão: [H⁺] = [In⁻] = x, com x² + Ka·x − Ka·c = 0 (água desprezada, como no livro).
 * `absorbanciaTamponada`: NOSSA, em pH = pKa a fração de In⁻ é 0,5 e A fica proporcional a c.
 */
export function desvioQuimicoIndicador(cTotal: number, Ka: number, epsHIn: number, epsIn: number, b: number, lambdaNm?: number): ResultadoIndicador {
  const x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * cTotal)) / 2;
  const hIn = cTotal - x;
  return { hIn, in_: x, alfa: x / cTotal, absorbancia: b * (epsIn * x + epsHIn * hIn), absorbanciaTamponada: b * cTotal * (0.5 * epsIn + 0.5 * epsHIn), lambdaNm };
}
export const epsIndicador = (lambdaNm: 430 | 570) => dados.indicador_hin.epsilon[String(lambdaNm) as '430' | '570'];
export const absorbanciaIndicador = (cTotal: number, lambdaNm: 430 | 570, b = 1) => {
  const e = epsIndicador(lambdaNm);
  return desvioQuimicoIndicador(cTotal, dados.indicador_hin.Ka, e.HIn, e.In, b, lambdaNm);
};

// ---------- calibração que entorta ----------
/** Ajusta a reta nos padrões (curva de A de um modelo) e lê a amostra por ela; devolve o erro relativo na concentração. */
export function concentracaoLidaPorReta(absorbanciaDe: (c: number) => number, padroes: number[], cAmostra: number) {
  const reta = regressaoLinearMQO(padroes, padroes.map(absorbanciaDe));
  const { c } = interpolarConcentracao(reta, absorbanciaDe(cAmostra));
  return { cLida: c, erroRelativo: (c - cAmostra) / cAmostra, r2: reta.r2 };
}

// ---------- erro fotométrico relativo (Eq. 13-13 a 13-15, p. 282–285) ----------
export type CasoRuido = 'I' | 'II' | 'III';
/** σ_T de cada caso (Tab. 13-3, p. 283): I constante; II = k2·√(T²+T); III = k3·T. */
export function desvioDeTransmitancia(T: number, caso: CasoRuido): number {
  const r = dados.ruido_fotometrico;
  return caso === 'I' ? r.k1 : caso === 'II' ? r.k2 * Math.sqrt(T * T + T) : r.k3 * T;
}
/** σ_c/c (fração, não %) na absorbância A, para o caso de ruído; usa a Eq. 13-13 do M13 (`incertezaRelativa`). */
export function incertezaRelativaConcentracao(A: number, caso: CasoRuido): number {
  const T = transmitancia(A);
  return incertezaRelativa(T, desvioDeTransmitancia(T, caso));
}
const GRADE_A = Array.from({ length: 3500 }, (_, i) => 0.005 + i * 0.001);
/** Mínimo de σ_c/c numa grade fina de A (Caso III não tem mínimo: cai sempre, e o resultado cai na ponta da grade). */
export function minimoDoErro(caso: CasoRuido): { A: number; erro: number } {
  let melhor = { A: GRADE_A[0], erro: Infinity };
  for (const A of GRADE_A) {
    const e = incertezaRelativaConcentracao(A, caso);
    if (e < melhor.erro) melhor = { A, erro: e };
  }
  return melhor;
}
/** Maior intervalo contíguo de A, em torno do mínimo, em que σ_c/c ≤ limite (fração); null se nem o mínimo cabe. */
export function janelaDeErro(caso: CasoRuido, limite: number): { de: number; ate: number } | null {
  const m = minimoDoErro(caso);
  if (m.erro > limite) return null;
  const i0 = GRADE_A.indexOf(m.A);
  let i = i0;
  while (i > 0 && incertezaRelativaConcentracao(GRADE_A[i - 1], caso) <= limite) i--;
  let j = i0;
  while (j < GRADE_A.length - 1 && incertezaRelativaConcentracao(GRADE_A[j + 1], caso) <= limite) j++;
  return { de: GRADE_A[i], ate: GRADE_A[j] };
}
/** Fator de diluição que leva uma leitura A à absorbância-alvo (Beer linear: A cai na mesma proporção). */
export const fatorDeDiluicao = (A: number, alvo: number): number => A / alvo;
export const absorbanciaAposDiluicao = (A: number, fator: number): number => A / fator;

// ---------- mistura de dois componentes (aditividade, Eq. 13-9, p. 278; Prob. 14-6, p. 320) ----------
/** matrizEps = [[εX(λ1), εY(λ1)], [εX(λ2), εY(λ2)]]; A(λ) = b·(εX·cX + εY·cY). */
export function resolverMisturaDoisComponentes(aLambda1: number, aLambda2: number, b: number, matrizEps: number[][]) {
  const [[ex1, ey1], [ex2, ey2]] = matrizEps;
  const det = ex1 * ey2 - ey1 * ex2;
  // condicionamento (norma 2) com as colunas normalizadas: mede só a SOBREPOSIÇÃO dos espectros, não a escala dos ε
  const nx = Math.hypot(ex1, ex2);
  const ny = Math.hypot(ey1, ey2);
  const cosTeta = Math.abs(ex1 * ey1 + ex2 * ey2) / (nx * ny);
  const condicionamento = cosTeta >= 1 - 1e-14 ? Infinity : Math.sqrt((1 + cosTeta) / (1 - cosTeta));
  if (Math.abs(det) < 1e-12 * nx * ny) return { cX: NaN, cY: NaN, condicionamento: Infinity };
  return { cX: (aLambda1 * ey2 - aLambda2 * ey1) / (b * det), cY: (ex1 * aLambda2 - ex2 * aLambda1) / (b * det), condicionamento };
}
export function absorbanciasDaMistura(cX: number, cY: number, b: number, matrizEps: number[][]): [number, number] {
  return [b * (matrizEps[0][0] * cX + matrizEps[0][1] * cY), b * (matrizEps[1][0] * cX + matrizEps[1][1] * cY)];
}
/** Mesma mistura com um erro de leitura de ±dA em sentidos opostos nos dois λ (pior caso simples); devolve o que se recupera e os erros relativos. */
export function misturaComErroDeLeitura(cX: number, cY: number, b: number, matrizEps: number[][], dA: number) {
  const [a1, a2] = absorbanciasDaMistura(cX, cY, b, matrizEps);
  const r = resolverMisturaDoisComponentes(a1 + dA, a2 - dA, b, matrizEps);
  return { ...r, erroX: (r.cX - cX) / cX, erroY: (r.cY - cY) / cY, a1, a2 };
}

// Espectro ESQUEMÁTICO nosso do par Co/Ni com 8-hidroxiquinolina: duas gaussianas (365 e 700 nm) com amplitudes que reproduzem os ε do livro.
const LARG: Record<'Co' | 'Ni', [number, number]> = { Co: [40, 50], Ni: [48, 50] };
const gauss = (l: number, c: number, w: number) => Math.exp(-((l - c) ** 2) / (2 * w * w));
function amplitudes(esp: 'Co' | 'Ni'): [number, number] {
  const [w1, w2] = LARG[esp];
  const e = dados.especies_modelo.par_co_ni_8hq.epsilon[esp];
  const a = gauss(365, 365, w1), bb = gauss(365, 700, w2), c = gauss(700, 365, w1), d = gauss(700, 700, w2);
  const det = a * d - bb * c;
  return [(e['365'] * d - bb * e['700']) / det, (a * e['700'] - c * e['365']) / det];
}
export function epsilonEsquematico(esp: 'Co' | 'Ni', lambdaNm: number): number {
  const [w1, w2] = LARG[esp];
  const [a1, a2] = amplitudes(esp);
  return a1 * gauss(lambdaNm, 365, w1) + a2 * gauss(lambdaNm, 700, w2);
}
export const matrizDoPar = (l1: number, l2: number): number[][] => [
  [epsilonEsquematico('Co', l1), epsilonEsquematico('Ni', l1)],
  [epsilonEsquematico('Co', l2), epsilonEsquematico('Ni', l2)],
];

// ---------- titulação fotométrica (Fig. 14-18 e correção (V + v)/V, p. 315) ----------
export type PerfilTitulacao = (typeof dados.titulacao_fotometrica.perfis)[number];
const EX = dados.titulacao_fotometrica.exemplo;
/** Volume de equivalência (mL) do exemplo nosso, titulação 1:1. */
export const volumeDeEquivalencia = (): number => (EX.c_analito_mol_L * EX.V0_mL) / EX.c_titulante_mol_L;
/** Absorbância observada e corrigida pela diluição (× (V+v)/V) após v mL de titulante; S = analito, P = produto, T = titulante em excesso. */
export function titulacaoFotometrica(eps: { S: number; P: number; T: number }, vMl: number, b = 1) {
  const V0 = EX.V0_mL;
  const nS0 = EX.c_analito_mol_L * V0; // mmol
  const nT = EX.c_titulante_mol_L * vMl;
  const nS = Math.max(0, nS0 - nT), nP = Math.min(nS0, nT), nTlivre = Math.max(0, nT - nS0);
  const Vtot = V0 + vMl;
  const observada = (b * (eps.S * nS + eps.P * nP + eps.T * nTlivre)) / Vtot;
  return { observada, corrigida: (observada * Vtot) / V0 };
}
/** Ponto final por extrapolação: reta nos pontos de antes (v ≤ 0,8·Veq) e de depois (v ≥ 1,2·Veq); cruzamento em mL. */
export function pontoFinalPorExtrapolacao(eps: { S: number; P: number; T: number }, usarCorrigida = true): number {
  const veq = volumeDeEquivalencia();
  const pega = (v: number) => {
    const r = titulacaoFotometrica(eps, v);
    return usarCorrigida ? r.corrigida : r.observada;
  };
  const antes = [0.2, 0.4, 0.6, 0.8].map((f) => f * veq);
  const depois = [1.2, 1.4, 1.6, 1.8].map((f) => f * veq);
  const r1 = regressaoLinearMQO(antes, antes.map(pega));
  const r2 = regressaoLinearMQO(depois, depois.map(pega));
  return (r2.b - r1.b) / (r1.m - r2.m);
}

// ---------- arquitetura: deriva da lâmpada entre o branco e a amostra ----------
export type Arquitetura = 'simples' | 'duplo' | 'pda';
/**
 * A lâmpada perde `deriva` (fração) entre a leitura do branco e a da amostra. Feixe simples e arranjo de diodos (também de feixe simples,
 * com branco guardado) leem A + (−log(1−d)); o feixe duplo compara os dois caminhos ao mesmo tempo e compensa (Inst5, p. 290).
 */
export function erroDeDeriva(A: number, deriva: number, arq: Arquitetura): { aLida: number; erroA: number; erroRelativoC: number } {
  const dA = arq === 'duplo' ? 0 : -log10(1 - deriva);
  return { aLida: A + dA, erroA: dA, erroRelativoC: dA / A };
}

// ---------- espécies reais (Co(acac)₃ da Bancada 1) ----------
export const CO_ACAC3 = {
  lambdaMaxNm: co.escolha_bancada.lambda_nm,
  epsilon: co.escolha_bancada.epsilon_L_mol_cm,
  curva: co.curva_visivel_etanol.pontos as PontoEspectro[],
};
/** ε(λ) do [Co(acac)₃] em etanol pela curva lida (qualitativa); no máximo vale o ε da Tab. 2 de Barnum. */
export const epsilonCoAcac3 = (lambdaNm: number): number => epsilonEm(lambdaNm, CO_ACAC3.curva) * (CO_ACAC3.epsilon / epsilonEm(CO_ACAC3.lambdaMaxNm, CO_ACAC3.curva));
export const corCoAcac3 = (cMolL: number, bCm: number): string => hex(corDaSolucao(CO_ACAC3.curva, cMolL, bCm));
