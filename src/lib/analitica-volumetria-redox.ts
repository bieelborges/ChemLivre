// ============================================================
// analitica-volumetria-redox.ts — modelo puro do módulo 9 da Analítica (equilíbrio eletroquímico e volumetria redox).
// Sem tela: os componentes de src/components/analitica-volumetria-redox/ só LEEM daqui.
// Fonte: Skoog et al., Fundamentos de Química Analítica, 8ª ed., Cap. 18–20 e Apêndice 5 (cópia em espanhol; páginas dos cabeçalhos).
// Números: src/data/analitica-volumetria-redox.json. Tudo a 25 °C; atividade desprezada (usa-se o potencial formal onde o livro o dá).
// Química: o par de menor E°′ é o REDUTOR; o de maior, o OXIDANTE. A cada volume, o potencial E do sistema é a raiz do balanço de elétrons
//   n_r·m_r·(fração oxidada do redutor) = n_o·m_o·(fração reduzida do oxidante), com cada fração vinda da equação de Nernst do seu par.
//   Isto é exato para qualquer estequiometria (o livro só resolve o caso 1:1 com a "equação mestra", Recuadro 19.3, p. 555–558).
//   Nernst: E = E° − (K/n)·log([Red]^p / ([Ox]·[H⁺]^h)); o pH entra em E°′ = E° − K·h·pH/n.
// ============================================================
import dados from '../data/analitica-volumetria-redox.json';
import estrutura from '../data/estrutura-atomica.json';
import { INCLINACAO_NERNST } from './redox';

export { fmt, cientifico } from './analitica-atividade';

/** 2,303·R·T/F a 25 °C, em V (0,05916; o livro arredonda para 0,0592). */
export const K_NERNST = INCLINACAO_NERNST;

// ---------- dados ----------
export interface Semirreacao { id: string; ox: string; red: string; n: number; h: number; p: number; e0: number | null; formais: Record<string, number>; fonte: string }
export const SEMIRREACOES = dados.semirreacoes.itens as Semirreacao[];
export function semirreacao(id: string): Semirreacao {
  const s = SEMIRREACOES.find((x) => x.id === id);
  if (!s) throw new Error(`semirreação desconhecida: ${id}`);
  return s;
}
export const MEIOS = dados.meios.itens as { id: string; rotulo: string }[];
export const EXEMPLOS = dados.exemplos_do_livro;
export const INDICADORES = dados.indicadores_redox.itens as { id: string; nome: string; oxidado: string; reduzido: string; e_transicao: number; condicao: string }[];
export const INDICADORES_ESPECIFICOS = dados.indicadores_redox.especificos;
export const N_TIPICO_INDICADOR = dados.indicadores_redox.n_tipico;
export const REDUTORES = dados.redutores_tab_20_1;
export const OXIDANTES = dados.oxidantes_tab_20_3.itens;
export const SEGURANCA = dados.seguranca;
export const REFERENCIAS_ELETRODO = dados.eletrodos_de_referencia;

// ---------- potencial efetivo ----------
/** E°′ usado nas contas: o formal do meio, se o livro o dá (pares sem H⁺); senão o padrão corrigido pelo pH. null = sem dado. */
export function potencialEfetivo(id: string, ph = 0, meio?: string): number | null {
  const s = semirreacao(id);
  if (meio && s.formais[meio] !== undefined) return s.formais[meio];
  if (s.e0 === null) return null;
  return s.e0 - (K_NERNST * s.h * ph) / s.n;
}
export function origemDoPotencial(id: string, meio?: string): 'formal' | 'padrao' | null {
  const s = semirreacao(id);
  if (meio && s.formais[meio] !== undefined) return 'formal';
  return s.e0 === null ? null : 'padrao';
}
/** O par tem número no livro para este meio? (pares com H⁺ usam E° e valem em qualquer meio ácido forte) */
export const temDado = (id: string, meio?: string) => potencialEfetivo(id, 0, meio) !== null;

// ---------- matemática estável ----------
const softplus = (x: number) => (x > 0 ? x + Math.log1p(Math.exp(-x)) : Math.log1p(Math.exp(x)));
const bisseccao = (f: (x: number) => number, lo: number, hi: number, it = 120) => {
  let a = lo, b = hi;
  for (let i = 0; i < it; i++) {
    const m = (a + b) / 2;
    if (f(m) > 0) b = m; else a = m; // f crescente
  }
  return (a + b) / 2;
};

/** Frações oxidada (y) e reduzida (z) de um par ao potencial E. c = concentração total em "unidades de oxidante" (só pesa se p > 1). */
export function fracoesDoPar(id: string, E: number, ph = 0, meio?: string, c = 1): { y: number; z: number } {
  const s = semirreacao(id);
  const e0 = potencialEfetivo(id, ph, meio);
  if (e0 === null) throw new Error(`sem potencial para ${id}${meio ? ` em ${meio}` : ''}`);
  const lnR = (Math.LN10 * s.n * (e0 - E)) / K_NERNST; // ln([Red]^p / [Ox]), com [H⁺]^h já dentro de E°′
  let t: number; // t = ln(y/z)
  if (s.p === 1) t = -lnR;
  else {
    const cc = Math.max(c, 1e-30);
    const const0 = s.p * Math.log(s.p) + (s.p - 1) * Math.log(cc) - lnR;
    // [Red] = p·c·z, [Ox] = c·y  ⇒  lnR = p ln p + (p−1) ln c + p ln z − ln y
    t = bisseccao((x) => -(const0 - s.p * softplus(x) + softplus(-x)), -800, 800);
  }
  return { y: Math.exp(-softplus(-t)), z: Math.exp(-softplus(t)) };
}

// ---------- titulação ----------
export interface EntradaTitulacao {
  analito: string; titulante: string;
  /** mol/L e mL; concentração da ESPÉCIE usada (Fe²⁺, UO₂²⁺…, MnO₄⁻, Cr₂O₇²⁻, S₂O₃²⁻) */
  cAnalito: number; vAnalito: number; cTitulante: number;
  ph?: number; meio?: string;
}
interface Papeis { r: Semirreacao; o: Semirreacao; er: number; eo: number; analitoEhRedutor: boolean }
function papeis(e: EntradaTitulacao): Papeis {
  const ph = e.ph ?? 0;
  const ea = potencialEfetivo(e.analito, ph, e.meio);
  const et = potencialEfetivo(e.titulante, ph, e.meio);
  if (ea === null || et === null) throw new Error('par sem potencial neste meio');
  const analitoEhRedutor = ea < et;
  const [pa, pt] = [semirreacao(e.analito), semirreacao(e.titulante)];
  return analitoEhRedutor ? { r: pa, o: pt, er: ea, eo: et, analitoEhRedutor } : { r: pt, o: pa, er: et, eo: ea, analitoEhRedutor };
}
/** mmol de "unidades de oxidante" (Ox-equivalentes) que o reagente fornece: forma reduzida divide por p. */
const unidades = (s: Semirreacao, ehRedutor: boolean, mmol: number) => (ehRedutor ? mmol / s.p : mmol);

/** Volume de equivalência (mL): n_r·m_r = n_o·m_o. */
export function vEquivalencia(e: EntradaTitulacao): number {
  const { r, o, analitoEhRedutor } = papeis(e);
  const mA = e.cAnalito * e.vAnalito;
  if (analitoEhRedutor) return (r.n * unidades(r, true, mA)) / (o.n * e.cTitulante);
  return (o.n * unidades(o, false, mA)) / (r.n * unidades(r, true, e.cTitulante));
}

/** Potencial do sistema (V vs EPH) com v mL de titulante. null se v ≤ 0 (o livro: indefinido, p. 550). */
export function potencialEmVolume(e: EntradaTitulacao, v: number): number | null {
  if (v <= 0) return null;
  const { r, o, analitoEhRedutor } = papeis(e);
  const ph = e.ph ?? 0;
  const mA = e.cAnalito * e.vAnalito;
  const mT = e.cTitulante * v;
  const mr = analitoEhRedutor ? unidades(r, true, mA) : unidades(r, true, mT);
  const mo = analitoEhRedutor ? unidades(o, false, mT) : unidades(o, false, mA);
  const vTot = e.vAnalito + v;
  const f = (E: number) => {
    const yr = fracoesDoPar(r.id, E, ph, e.meio, mr / vTot).y;
    const zo = fracoesDoPar(o.id, E, ph, e.meio, mo / vTot).z;
    return r.n * mr * yr - o.n * mo * zo;
  };
  return bisseccao(f, -3, 4.5);
}

/** Volumes (mL) para desenhar: mais densos perto do ponto de equivalência. */
export function volumesDaCurva(vEq: number, passos = 70, ate = 2): number[] {
  const fr = new Set<number>();
  for (let i = 1; i <= passos; i++) fr.add((ate * i) / passos);
  for (const x of [0.5, 0.9, 0.95, 0.98, 0.99, 0.995, 0.998, 0.999, 0.9995, 1, 1.0005, 1.001, 1.002, 1.005, 1.01, 1.02, 1.05, 1.1]) fr.add(x);
  return [...fr].filter((x) => x > 0 && x <= ate).sort((a, b) => a - b).map((x) => x * vEq);
}
export interface PontoRedox { v: number; tau: number; E: number }
export function curvaTitulacaoRedox(e: EntradaTitulacao, volumes?: number[]): PontoRedox[] {
  const veq = vEquivalencia(e);
  return (volumes ?? volumesDaCurva(veq)).map((v) => ({ v, tau: v / veq, E: potencialEmVolume(e, v) as number }));
}
/** E_PE exato (balanço de elétrons) com a estequiometria da própria titulação. */
export const potencialEquivalencia = (e: EntradaTitulacao) => potencialEmVolume(e, vEquivalencia(e)) as number;

/**
 * E_PE em forma fechada, só quando nenhum dos pares tem p > 1: (n_r·E_r′ + n_o·E_o′)/(n_r + n_o) (Eq. 19.12, p. 548; Ex. 19.11, p. 549).
 * Já inclui o pH em E°′ (−K·h·pH/n de cada par). null se Cr₂O₇²⁻ (p = 2), I₃⁻ (p = 3) ou S₂O₃²⁻ (p = 2) participa: aí E_PE depende da concentração.
 */
export function potencialEquivalenciaSimetricoOuAssimetrico(analito: string, titulante: string, ph = 0, meio?: string): number | null {
  const { r, o, er, eo } = papeis({ analito, titulante, cAnalito: 1, vAnalito: 1, cTitulante: 1, ph, meio });
  if (r.p !== 1 || o.p !== 1) return null;
  return (r.n * er + o.n * eo) / (r.n + o.n);
}
/** Média simples dos dois E°′: o que o PE seria se n_r = n_o (comparação para mostrar o deslocamento). */
export function mediaSimples(analito: string, titulante: string, ph = 0, meio?: string): number {
  const { er, eo } = papeis({ analito, titulante, cAnalito: 1, vAnalito: 1, cTitulante: 1, ph, meio });
  return (er + eo) / 2;
}
/** A curva é simétrica quando analito e titulante reagem 1:1 (p. 552): n_r = n_o. */
export function ehSimetrica(analito: string, titulante: string): boolean {
  const { r, o } = papeis({ analito, titulante, cAnalito: 1, vAnalito: 1, cTitulante: 1, meio: 'H2SO4' });
  return r.n === o.n;
}
/** Quantos mol do redutor (forma que se pesa) reagem com 1 mol do oxidante: n_o/n_r (× p do redutor, que é contado em S₂O₃²⁻ etc.). */
export function razaoRedutorPorOxidante(redutor: string, oxidante: string): number {
  const [r, o] = [semirreacao(redutor), semirreacao(oxidante)];
  return (o.n / r.n) * r.p;
}

/** Salto: E com (1 − fr) e (1 + fr) do volume de equivalência (padrão ±0,1 %: critério nosso). */
export function saltoDePotencial(e: EntradaTitulacao, fr = 0.001): { antes: number; depois: number; largura: number } {
  const veq = vEquivalencia(e);
  const a = potencialEmVolume(e, (1 - fr) * veq) as number;
  const d = potencialEmVolume(e, (1 + fr) * veq) as number;
  return { antes: Math.min(a, d), depois: Math.max(a, d), largura: Math.abs(d - a) };
}

// ---------- constante de equilíbrio (Recuadro 19.2, Eq. 19.10, p. 544–545) ----------
export const mdc = (a: number, b: number): number => (b === 0 ? a : mdc(b, a % b));
export const mmc = (a: number, b: number) => (a * b) / mdc(a, b);
/** log K = nMMC·(E°_oxidante − E°_redutor)/0,05916, com nMMC = total de elétrons da reação balanceada. */
export const constanteEquilibrioRedox = (eOxidante: number, eRedutor: number, nMMC: number) => (nMMC * (eOxidante - eRedutor)) / K_NERNST;
/** log K entre dois pares da tabela (n total = mmc dos n), no meio e pH dados. */
export function logKDaReacao(redutor: string, oxidante: string, ph = 0, meio?: string): number {
  const er = potencialEfetivo(redutor, ph, meio), eo = potencialEfetivo(oxidante, ph, meio);
  if (er === null || eo === null) throw new Error('par sem potencial neste meio');
  return constanteEquilibrioRedox(eo, er, mmc(semirreacao(redutor).n, semirreacao(oxidante).n));
}

// ---------- indicadores (Seção 19E.1, p. 560–562) ----------
export type VereditoIndicador = 'dentro' | 'parcial' | 'fora';
/** Faixa de viragem E_In ± 0,0592/n (n = 2 típico, p. 561–562). */
export function faixaDoIndicador(eTransicao: number, n = N_TIPICO_INDICADOR): [number, number] {
  const d = K_NERNST / n;
  return [eTransicao - d, eTransicao + d];
}
/** 'dentro' = faixa inteira dentro do salto; 'parcial' = só parte; 'fora' = nenhuma. */
export function indicadorServe(eTransicao: number, salto: { antes: number; depois: number }, n = N_TIPICO_INDICADOR): VereditoIndicador {
  const [lo, hi] = faixaDoIndicador(eTransicao, n);
  if (lo >= salto.antes && hi <= salto.depois) return 'dentro';
  if (hi < salto.antes || lo > salto.depois) return 'fora';
  return 'parcial';
}
/** Erro relativo de volume (%) se a viragem ocorre em E = eFinal. Sinal + = passa do ponto de equivalência. */
export function erroDeViragem(e: EntradaTitulacao, eFinal: number): number {
  const veq = vEquivalencia(e);
  const ev = (x: number) => potencialEmVolume(e, x * veq) as number;
  const crescente = ev(1.5) > ev(0.5);
  const x = bisseccao((t) => (crescente ? ev(t) - eFinal : eFinal - ev(t)), 1e-6, 5, 80);
  return (x - 1) * 100;
}

// ---------- ajuste prévio do estado de oxidação (Tab. 20.1, p. 570–571) ----------
export type Reagente = 'walden' | 'jones';
interface ItemReducao { produto: string | null; e: number | null; mistura?: boolean }
export interface EspecieReduzivel { id: string; rotulo: string; simbolo: string; e0_par: number | null; walden: ItemReducao; jones: ItemReducao }
export const ESPECIES_REDUZIVEIS = REDUTORES.itens as EspecieReduzivel[];
export const especieReduzivel = (id: string) => ESPECIES_REDUZIVEIS.find((x) => x.id === id)!;
/** Quais das espécies o reagente reduz (produto ≠ null). */
export const reduzidas = (ids: string[], reagente: Reagente) => ids.filter((i) => especieReduzivel(i)[reagente].produto !== null);
/** Elétrons que o oxidante titulante retira ao final, por mmol de cada espécie escolhida (Cu(s) não conta: e = null). */
export function eletronsParaTitular(ids: string[], reagente: Reagente, mmolCada = 1): number {
  return ids.reduce((s, i) => s + (especieReduzivel(i)[reagente].e ?? 0) * mmolCada, 0);
}
/** mmol de MnO₄⁻ (5 e⁻) para titular o que a coluna deixou. */
export const mmolPermanganato = (ids: string[], reagente: Reagente, mmolCada = 1) => eletronsParaTitular(ids, reagente, mmolCada) / 5;

// ---------- estequiometria dos exemplos do livro ----------
const massa = (s: string) => (estrutura.elementos as { simbolo: string; massa_atomica: number }[]).find((e) => e.simbolo === s)!.massa_atomica;
export const MM_O2 = 2 * massa('O');

/** Ex. 20.1 (p. 574): 1 IO₃⁻ = 3 I₂ = 6 S₂O₃²⁻. Molaridade do tiossulfato. */
export const molaridadeTiossulfatoPorIodato = (massaG: number, mmIodato: number, vTioMl: number) => ((massaG / mmIodato) * 1000 * 6) / vTioMl;
/** Ex. 20.4 (p. 580): 2 MnO₄⁻ = 5 C₂O₄²⁻. Molaridade do permanganato. */
export const molaridadePermanganatoPorOxalato = (massaG: number, mmOxalato: number, vMl: number) => ((massaG / mmOxalato) * 1000 * (2 / 5)) / vMl;
/** Ex. 20.6 (p. 583–584): 3 C₂H₅OH + 2 Cr₂O₇²⁻; retrotitulação com Fe²⁺ (1 Cr₂O₇²⁻ = 6 Fe²⁺). Resultado em % (p/v). */
export function etanolPorDicromato(p: { vBrandy: number; diluicao: number; alicota: number; vDic: number; cDic: number; vFe: number; cFe: number; vRetorno: number; mmEtanol: number }): number {
  const total = (p.vDic + p.vRetorno) * p.cDic;
  const comFe = (p.vFe * p.cFe) / 6;
  const gEtanol = (((total - comFe) * 3) / 2) * p.mmEtanol / 1000;
  const mlAmostra = (p.vBrandy * p.alicota) / p.diluicao;
  return (gEtanol / mlAmostra) * 100;
}
/** Seção 20B.2 (p. 572): 1 ClO⁻ = 1 I₂ = 2 S₂O₃²⁻. mol/L de hipoclorito. */
export const hipocloritoPorTiossulfato = (cTio: number, vTioMl: number, vAmostraMl: number) => (cTio * vTioMl) / 2 / vAmostraMl;
/** Tab. 20.2 (p. 574), soma nossa: 1 O₂ = 4 Mn(III) = 2 I₂ = 4 S₂O₃²⁻. mol/L de O₂. */
export const oxigenioPorTiossulfato = (cTio: number, vTioMl: number, vAmostraMl: number) => (cTio * vTioMl) / 4 / vAmostraMl;
/** Tab. 20.6 (p. 585): C₆H₈O₆ + I₃⁻ → C₆H₆O₆ + 3I⁻ + 2H⁺ (1:1). mmol de ácido ascórbico. */
export const ascorbicoPorIodo = (cI3: number, vMl: number) => cI3 * vMl;

// ---------- referência do eletrodo ----------
/** Potencial medido frente a um eletrodo de referência a 25 °C = E(EPH) − E_ref. */
export const emOutraReferencia = (eEph: number, ref: 'ecs' | 'agagcl') => eEph - (ref === 'ecs' ? REFERENCIAS_ELETRODO.ecs_saturado : REFERENCIAS_ELETRODO.ag_agcl_saturado);
