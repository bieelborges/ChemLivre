// ============================================================
// analitica-volumetria-complexacao.ts — modelo puro do módulo 8 da Analítica (titulação com EDTA).
// Sem tela: os componentes de src/components/analitica-volumetria-complexacao/ só LEEM daqui.
// Fonte: Skoog et al., Fundamentos de Química Analítica, 8ª ed., Cap. 17 (cópia em espanhol; páginas dos cabeçalhos). Números: src/data/analitica-volumetria-complexacao.json.
// Química: balanço de massa EXATO com a constante condicional K'' = α4·αM·KMY (Eq. 17.25 e 17.31). Atividade desprezada, como no livro.
//   Com c_M = soma do metal não ligado ao EDTA e c_T = soma do EDTA não ligado: [MY] = n_M − c_M = n_Y − c_T e [MY] = K'' c_M c_T.
// ============================================================
import dados from '../data/analitica-volumetria-complexacao.json';
import estrutura from '../data/estrutura-atomica.json';
import { fracoes, beta } from './equilibrio-complexos';

export { fmt, cientifico } from './analitica-atividade';

// ---------- dados ----------
export const KA_EDTA: number[] = dados.edta.ka;
export const ALFA4_FIG_17_4 = dados.edta.alfa4_fig_17_4.pontos as [number, number][];
export const EXEMPLOS = dados.exemplos_do_livro;
export const ERIOCROMO = dados.indicadores_metalocromicos.eriocromo_t;
export const MASCARAMENTO = dados.mascaramento;
export const DUREZA = dados.dureza;
export const K_MIN = dados.criterio_didatico.kMin; // 10⁸ (critério didático nosso; ver _leia do JSON)
export const K_MIN_ALTERNATIVO = dados.criterio_didatico.kMinAlternativo; // 10⁶ (contrato)

export interface Cation { id: string; simbolo: string; carga: number; logK: number }
export const CATIONS = dados.constantes_kmy_tab_17_3.itens as Cation[];
export function cation(id: string): Cation {
  const c = CATIONS.find((x) => x.id === id);
  if (!c) throw new Error(`cátion desconhecido: ${id}`);
  return c;
}
export const kmy = (id: string) => 10 ** cation(id).logK;

// ---------- α do EDTA e do metal ----------
/** β de protonação do EDTA (Y⁴⁻ + i H⁺): β1 = 1/K4, β2 = 1/(K3K4), … */
export function betasProtonacaoEdta(ka: number[] = KA_EDTA): number[] {
  const inv = [...ka].reverse().map((k) => 1 / k); // 1/K4, 1/K3, 1/K2, 1/K1
  return beta(inv);
}
/** Frações [Y⁴⁻, HY³⁻, H₂Y²⁻, H₃Y⁻, H₄Y] em dado pH. */
export function alfasEdta(ph: number, ka: number[] = KA_EDTA): number[] {
  return fracoes(betasProtonacaoEdta(ka), 10 ** -ph);
}
/** α4 = [Y⁴⁻]/c_T (Eq. 17.23, 17.27). */
export const alfa4Edta = (ph: number, ka: number[] = KA_EDTA) => alfasEdta(ph, ka)[0];

export const BETAS_ZN_NH3 = beta(dados.zinco_amonia.logK.map((l) => 10 ** l));
/** αM = [M]/c_M para um ligante auxiliar livre (Eq. 17.30). */
export const alfaMetalComAuxiliar = (betasAuxiliar: number[], cLiganteLivre: number) => (cLiganteLivre <= 0 ? 1 : fracoes(betasAuxiliar, cLiganteLivre)[0]);
/** αM do cátion em tampão de NH₃: só o Zn²⁺ tem constantes no livro (Apêndice 4); os demais ficam 1. */
export const alfaMNh3 = (id: string, cNh3: number) => (id === 'Zn' ? alfaMetalComAuxiliar(BETAS_ZN_NH3, cNh3) : 1);

/** K'' = α4·αM·KMY (Eq. 17.25 e 17.31). */
export const constanteCondicional = (k: number, ph: number, alfaM = 1) => alfa4Edta(ph) * alfaM * k;

/** Menor pH em que K'' ≥ kMin (bisseção; α4 cresce com o pH). null se nem o pH 14 basta; 0 se já basta em pH 0. */
export function phMinimoSatisfatorio(k: number, kMin = K_MIN, alfaM = 1): number | null {
  const ok = (ph: number) => constanteCondicional(k, ph, alfaM) >= kMin;
  if (ok(0)) return 0;
  if (!ok(14)) return null;
  let lo = 0, hi = 14;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
  return hi;
}
/** Cátions da Tab. 17.3 que atingem K' ≥ kMin num pH (os que "reagem" nesse tampão). */
export const titulaveisEmPh = (ph: number, kMin = K_MIN) => CATIONS.filter((c) => constanteCondicional(10 ** c.logK, ph) >= kMin).map((c) => c.id);

/** Q = αM·c·[OH⁻]ⁿ passa do Kps? (Apêndice 2). Devolve a razão Q/Kps (>1: o hidróxido tende a precipitar), ou null sem dado. */
export function razaoHidroxido(id: string, ph: number, cMetal: number, alfaM = 1): number | null {
  const h = dados.hidroxidos.itens.find((x) => x.id === id);
  if (!h) return null;
  return (alfaM * cMetal * (10 ** (ph - 14)) ** h.n) / h.kps;
}

// ---------- curva exata ----------
/** Volume de equivalência (mL), estequiometria 1:1. */
export const vEquivalencia = (cMetal: number, vMetal: number, cEdta: number) => (cMetal * vMetal) / cEdta;

/** c_M (metal não ligado ao EDTA) em mol/L, para o metal diluído nM e o EDTA total nY (mol/L já diluídos) e K''. */
function cMetalLivre(nM: number, nY: number, k: number): number {
  const b = k * (nY - nM) + 1;
  const disc = Math.sqrt(b * b + 4 * k * nM);
  return b >= 0 ? (2 * nM) / (b + disc) : (-b + disc) / (2 * k);
}
/** pM = −log([M]) = −log(αM·c_M) com v mL de EDTA. kCond já inclui α4·αM. */
export function pMEmVolume(cMetal: number, vMetal: number, cEdta: number, kCond: number, v: number, alfaM = 1): number {
  const vt = vMetal + v;
  const nM = (cMetal * vMetal) / vt;
  const nY = (cEdta * v) / vt;
  return -Math.log10(alfaM * cMetalLivre(nM, nY, kCond));
}
/** Volumes da curva: grade uniforme mais pontos densos em torno do PE. */
export function volumesDaCurva(vEq: number, vMax = 1.6 * vEq, n = 80): number[] {
  const vs = new Set<number>();
  for (let i = 0; i <= n; i++) vs.add((vMax * i) / n);
  for (const f of [0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05]) { vs.add(vEq * (1 - f)); vs.add(vEq * (1 + f)); }
  vs.add(vEq);
  return [...vs].filter((v) => v >= 0 && v <= vMax).sort((a, b) => a - b);
}
export interface PontoPM { v: number; pM: number }
export function curvaTitulacaoEdta(cMetal: number, vMetal: number, cEdta: number, kCondicional: number, alfaM = 1, vMax?: number): PontoPM[] {
  const vEq = vEquivalencia(cMetal, vMetal, cEdta);
  return volumesDaCurva(vEq, vMax ?? 1.6 * vEq).map((v) => ({ v, pM: pMEmVolume(cMetal, vMetal, cEdta, kCondicional, v, alfaM) }));
}
/** Salto de pM entre 99,9 % e 100,1 % da equivalência (critério usual de nitidez; os limiares abaixo (1,5 e 0,3 unidades de pM) são NOSSOS). */
export function saltoDePM(cMetal: number, vMetal: number, cEdta: number, kCond: number, alfaM = 1, f = 0.001): number {
  const vEq = vEquivalencia(cMetal, vMetal, cEdta);
  return pMEmVolume(cMetal, vMetal, cEdta, kCond, vEq * (1 + f), alfaM) - pMEmVolume(cMetal, vMetal, cEdta, kCond, vEq * (1 - f), alfaM);
}
export type Nitidez = 'nitido' | 'marginal' | 'ausente';
export const nitidezDoSalto = (salto: number): Nitidez => (salto >= 1.5 ? 'nitido' : salto >= 0.3 ? 'marginal' : 'ausente');

// ---------- vários metais (indicador, MgY²⁻ no titulante) ----------
export interface MetalMisto { c: number; k: number }
/** c_T livre (mol/L) quando vários metais disputam o EDTA total yTot: cT + Σ cᵢ kᵢ cT/(1+kᵢ cT) = yTot. */
export function cTLivreMisto(metais: MetalMisto[], yTot: number): number {
  if (yTot <= 0) return 0;
  const g = (cT: number) => cT + metais.reduce((s, m) => s + (m.c * m.k * cT) / (1 + m.k * cT), 0) - yTot;
  let lo = -40, hi = Math.log10(yTot);
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(10 ** m) > 0) hi = m; else lo = m; }
  return 10 ** ((lo + hi) / 2);
}
/** Concentrações livres dos metais (mol/L) com v mL de titulante (EDTA cEdta + MgY⁻ xMgY opcional). */
export function metaisLivresNaMistura(metais: { id: string; c: number; k: number }[], vMetal: number, v: number, cEdta: number, extraMg?: { x: number; k: number }): Record<string, number> {
  const vt = vMetal + v;
  const lista = metais.map((m) => ({ c: (m.c * vMetal) / vt, k: m.k }));
  let yTot = (cEdta * v) / vt;
  const ids = metais.map((m) => m.id);
  if (extraMg) { lista.push({ c: (extraMg.x * v) / vt, k: extraMg.k }); ids.push('MgExtra'); yTot += (extraMg.x * v) / vt; }
  const cT = cTLivreMisto(lista, yTot);
  const out: Record<string, number> = {};
  lista.forEach((m, i) => { out[ids[i]] = m.c / (1 + m.k * cT); });
  return out;
}

// ---------- Negro de Eriocromo T ----------
export interface CoresIndicador { vermelho: number; azul: number; laranja: number }
/** Frações (soma 1): vermelho = MIn⁻ + H₂In⁻, azul = HIn²⁻, laranja = In³⁻. mg e ca = [Mg²⁺] e [Ca²⁺] livres. */
export function coresEriocromo(ph: number, mg: number, ca: number): CoresIndicador {
  const h = 10 ** -ph;
  const { K1, K2, kfMg, kfCa } = ERIOCROMO;
  const mIn = (K2 / h) * (kfMg * mg + kfCa * ca); // [MIn⁻]/[HIn²⁻]
  const h2 = h / K1;
  const in3 = K2 / h;
  const soma = 1 + mIn + h2 + in3;
  return { vermelho: (mIn + h2) / soma, azul: 1 / soma, laranja: in3 / soma };
}
/** Faixa de transição [pM−1, pM+1] do Ex. 17.5: R = [MIn⁻]/[HIn²⁻] = K2·Kf·[M]/[H⁺] varia de 10 a 0,1. */
export function pMCentroDaFaixa(kf: number, ph: number): number {
  return Math.log10((ERIOCROMO.K2 * kf) / 10 ** -ph);
}

// ---------- monodentado × multidentado (Fig. 17.1) ----------
/** pM com ligante total cL e metal total cM (mol/L): resolve [L] livre em escala log. betas = [β1…βn]. */
export function pMEtapas(betas: number[], cM: number, cL: number): number {
  const D = (L: number) => 1 + betas.reduce((s, b, i) => s + b * L ** (i + 1), 0);
  if (cL <= 0) return -Math.log10(cM);
  const g = (L: number) => L + cM * (betas.reduce((s, b, i) => s + (i + 1) * b * L ** (i + 1), 0) / D(L)) - cL;
  let lo = -40, hi = Math.log10(cL);
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(10 ** m) > 0) hi = m; else lo = m; }
  const L = 10 ** ((lo + hi) / 2);
  return -Math.log10(cM / D(L));
}
export interface CasoEtapas { betas: number[]; cL: number }
/** pM × volume de ligante para o metal (cM, vM) e o ligante do caso (n = nº de ligantes por metal = betas.length). */
export function curvaEtapas(caso: CasoEtapas, cM: number, vM: number, vMax: number, n = 90): PontoPM[] {
  const vEq = (cM * vM * caso.betas.length) / caso.cL;
  return volumesDaCurva(vEq, vMax, n).map((v) => {
    const vt = vM + v;
    return { v, pM: pMEtapas(caso.betas, (cM * vM) / vt, (caso.cL * v) / vt) };
  });
}
export const vEquivalenciaEtapas = (caso: CasoEtapas, cM: number, vM: number) => (cM * vM * caso.betas.length) / caso.cL;

// ---------- aplicações ----------
const massa = (s: string) => (estrutura.elementos as { simbolo: string; massa_atomica: number }[]).find((e) => e.simbolo === s)!.massa_atomica;
/** g/mol do CaCO₃ pelas massas atômicas do CRC (src/data/estrutura-atomica.json). */
export const MM_CACO3 = massa('Ca') + massa('C') + 3 * massa('O');
/** Dureza total em mg/L de CaCO₃: EDTA 1:1 com Ca²⁺ e Mg²⁺ (Seção 17D.9, p. 489–490). */
export const durezaMgCaCO3PorLitro = (vEdtaMl: number, cEdta: number, vAmostraMl: number, mm = MM_CACO3) => (vEdtaMl * cEdta * mm * 1000) / vAmostraMl;

export interface ResultadoSequencial { mmolPbMg: number; mmolPb: number; mmolMg: number; mmolZn: number; percent: { Pb: number; Mg: number; Zn: number } }
/** Recuadro 17.6 (p. 488–489): Pb, Mg e Zn em três titulações (CN⁻ mascara o Zn; BAL libera Y do PbY; HCHO desmascara o Zn). */
export function mascaramentoSequencial(r = MASCARAMENTO.recuadro_17_6): ResultadoSequencial {
  const m = r.massas_molares_do_exemplo;
  const mmolPbMg = r.titulacao1.vEdta_mL * r.titulacao1.cEdta;
  const mmolPb = r.titulacao2.vMg_mL * r.titulacao2.cMg;
  const mmolMg = mmolPbMg - mmolPb;
  const mmolZn = r.titulacao3.vEdta_mL * r.titulacao3.cEdta;
  const p = (mmol: number, mm: number) => ((mmol * mm) / 1000 / r.massa_amostra_g) * 100;
  return { mmolPbMg, mmolPb, mmolMg, mmolZn, percent: { Pb: p(mmolPb, m.Pb), Mg: p(mmolMg, m.Mg), Zn: p(mmolZn, m.Zn) } };
}
