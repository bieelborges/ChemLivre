// ============================================================
// instrumental-condutimetria-coulometria.ts — modelo puro do M11 da Instrumental (condutimetria, eletrogravimetria e coulometria).
// Sem tela: os componentes de src/components/instrumental-condutimetria-coulometria/ só LEEM daqui.
// Fontes (páginas IMPRESSAS): Atkins-FQ8 (Eq. 21.27 e 21.30, p. 762–763; Tab. 21.5, p. 1019); Skoog-Inst5 Cap. 24 (Eq. 24-1 e 24-2, p. 552–553; Fig. 24-1, p. 554;
// Tab. 24-1 e 24-2, p. 563); Skoog-Fund8 (Eq. 22.7 e 22.8, p. 660; Karl Fischer, p. 589). Números: src/data/instrumental-condutimetria-coulometria.json.
// Química: κ = Σ λ°_i·c_i (independência dos íons, Kohlrausch). Na titulação, um íon veloz é trocado por outro lento (ou o inverso): a condutância,
// corrigida pela diluição G·(V₀+V)/V₀, vira duas semirretas. Na coulometria, Q = ∫ i dt e n = Q/(nF) (Lei de Faraday).
// ============================================================
import dados from '../data/instrumental-condutimetria-coulometria.json';
import { FARADAY, INCLINACAO_NERNST } from './redox';

export { fmt, cientifico } from './analitica-atividade';
export { FARADAY };

export const DADOS = dados;

// ---------- íons e condutividade ----------
export interface IonCond { id: string; rotulo: string; z: number; lambda0: number; grotthuss?: boolean; origem?: string }
export const IONS = dados.condutividades_ionicas_limite.itens as IonCond[];
export function ion(id: string): IonCond {
  const x = IONS.find((i) => i.id === id);
  if (!x) throw new Error(`íon desconhecido: ${id}`);
  return x;
}
export const lambda0 = (id: string): number => ion(id).lambda0;

/** Λ° de um eletrólito: soma das contribuições independentes (Atkins-FQ8, Eq. 21.30, p. 763). */
export const lambdaMolarLimite = (cations: { id: string; nu: number }[], anions: { id: string; nu: number }[]): number =>
  [...cations, ...anions].reduce((s, e) => s + e.nu * lambda0(e.id), 0);

export interface EspecieConc { cMolL: number; lambda0: number }
/** κ (mS/cm) = Σ λ°·c (λ em S cm²/mol, c em mol/L: o 1000 do litro cancela o mS); G = κ/K_cél (Atkins-FQ8, Eq. 21.27, p. 762: G = κA/l). */
export function condutividadeSolucao(especies: EspecieConc[], constanteCelulaCm_1 = 1): { kappa_mS_cm: number; G_mS: number } {
  const kappa = especies.reduce((s, e) => s + e.lambda0 * e.cMolL, 0);
  return { kappa_mS_cm: kappa, G_mS: kappa / constanteCelulaCm_1 };
}
/** Constante da célula K = l/A (cm⁻¹). */
export const constanteDeCelula = (lCm: number, aCm2: number): number => lCm / aCm2;
/** Correção de diluição: G·(V₀+V)/V₀ (V₀ = volume do analito, V = titulante já adicionado). */
export const corrigirDiluicao = (g: number, v0: number, v: number): number => (g * (v0 + v)) / v0;

// ---------- titulações condutimétricas ----------
const C = dados.constantes_titulacao;
const KW = C.kw;
export type IdSistema = 'hcl-naoh' | 'hac-naoh' | 'hcl-nh3' | 'agno3-nacl';
export interface SistemaCond { id: IdSistema; rotulo: string; tipo: string; analito: string; titulante: string; forma: string }
export const SISTEMAS = dados.titulacoes_condutimetricas.itens as SistemaCond[];
export const CONCENTRACOES = dados.titulacoes_condutimetricas.concentracoes_mol_l;
export const V_ANALITO_ML = dados.titulacoes_condutimetricas.v_analito_ml;
export function sistema(id: string): SistemaCond {
  const s = SISTEMAS.find((x) => x.id === id);
  if (!s) throw new Error(`sistema desconhecido: ${id}`);
  return s;
}

export interface Contribuicao { id: string; rotulo: string; cMolL: number; kappa_mS_cm: number }
export interface PontoCond {
  vMl: number; vTotalMl: number; contribuicoes: Contribuicao[];
  kappa: number; G: number; GCorrigida: number;
}

/** Resolve [H⁺] por bissecção em log10: o balanço de cargas é crescente em [H⁺], então há uma só raiz. */
function resolverH(saldoFixo: number, acidoFraco?: { ct: number; ka: number }, baseFraca?: { ct: number; ka: number }): number {
  // saldoFixo = Σ cátions fortes − Σ ânions fortes; f(H) = saldoFixo + H − Kw/H [+ base: ct·H/(Ka+H)] [− ácido: ct·Ka/(Ka+H)]
  const f = (h: number) => saldoFixo + h - KW / h + (baseFraca ? (baseFraca.ct * h) / (baseFraca.ka + h) : 0) - (acidoFraco ? (acidoFraco.ct * acidoFraco.ka) / (acidoFraco.ka + h) : 0);
  let lo = -14.5, hi = 1;
  for (let k = 0; k < 90; k++) {
    const mid = (lo + hi) / 2;
    if (f(10 ** mid) > 0) hi = mid; else lo = mid;
  }
  return 10 ** ((lo + hi) / 2);
}

const contrib = (id: string, c: number): Contribuicao => ({ id, rotulo: ion(id).rotulo, cMolL: c, kappa_mS_cm: lambda0(id) * c });

/** Íons e concentrações (mol/L) no ponto V do titulante, com diluição. cA, cT em mol/L; vA, v em mL. */
export function especiesNoPonto(s: SistemaCond, cA: number, vA: number, cT: number, v: number): Contribuicao[] {
  const vt = vA + v;
  const nA = (cA * vA) / vt; // mol/L do analito já diluído
  const nT = (cT * v) / vt; // mol/L do titulante adicionado, diluído
  if (s.id === 'agno3-nacl') {
    // Ag⁺ + Cl⁻ → AgCl(s): x − y = d e x·y = Kps (x = [Ag⁺], y = [Cl⁻])
    const d = nA - nT;
    const x = (d + Math.sqrt(d * d + 4 * C.ksp_agcl)) / 2;
    const y = x - d;
    return [contrib('Ag', x), contrib('NO3', nA), contrib('Na', nT), contrib('Cl', y)];
  }
  if (s.id === 'hcl-naoh') {
    const h = resolverH(nT - nA);
    return [contrib('H', h), contrib('Cl', nA), contrib('Na', nT), contrib('OH', KW / h)];
  }
  if (s.id === 'hac-naoh') {
    const h = resolverH(nT, { ct: nA, ka: C.ka_acetico });
    return [contrib('H', h), contrib('Ac', (nA * C.ka_acetico) / (C.ka_acetico + h)), contrib('Na', nT), contrib('OH', KW / h)];
  }
  // hcl-nh3: titulante NH₃ (base fraca) entra no ácido forte
  const h = resolverH(-nA, undefined, { ct: nT, ka: C.ka_amonio });
  return [contrib('H', h), contrib('Cl', nA), contrib('NH4', (nT * h) / (C.ka_amonio + h)), contrib('OH', KW / h)];
}

/** Volume do ponto de equivalência (mL): n(analito) = n(titulante) (todos os sistemas são 1:1). */
export const vEquivalencia = (cA: number, vA: number, cT: number): number => (cA * vA) / cT;

/** Curva G × V com a decomposição por íon: do zero a 2×V_eq, com `passos` intervalos (inclui o PE). K_cél padrão 1 cm⁻¹ (G em mS = κ). */
export function curvaTitulacaoCondutimetrica(s: SistemaCond | IdSistema, cAnalito: number, vAnalito: number, cTitulante: number, passos = 40, constanteCelulaCm_1 = 1): PontoCond[] {
  const sis = typeof s === 'string' ? sistema(s) : s;
  const veq = vEquivalencia(cAnalito, vAnalito, cTitulante);
  return Array.from({ length: passos + 1 }, (_, k) => {
    const v = (2 * veq * k) / passos;
    const contribuicoes = especiesNoPonto(sis, cAnalito, vAnalito, cTitulante, v);
    const { kappa_mS_cm, G_mS } = condutividadeSolucao(contribuicoes.map((c) => ({ cMolL: c.cMolL, lambda0: lambda0(c.id) })), constanteCelulaCm_1);
    return { vMl: v, vTotalMl: vAnalito + v, contribuicoes, kappa: kappa_mS_cm, G: G_mS, GCorrigida: corrigirDiluicao(G_mS, vAnalito, v) };
  });
}

/** Inclinações (mS/mL) da curva corrigida antes e depois do PE, por ajuste dos dois pontos extremos de cada ramo (afastados do PE). */
export function inclinacoesDosRamos(curva: PontoCond[]): { antes: number; depois: number } {
  const n = curva.length - 1, meio = n / 2;
  const a0 = curva[Math.round(meio * 0.2)], a1 = curva[Math.round(meio * 0.8)];
  const d0 = curva[Math.round(meio * 1.2)], d1 = curva[Math.round(meio * 1.8)];
  return { antes: (a1.GCorrigida - a0.GCorrigida) / (a1.vMl - a0.vMl), depois: (d1.GCorrigida - d0.GCorrigida) / (d1.vMl - d0.vMl) };
}
/** Índice do mínimo de G corrigida (sistemas em "V"). */
export const indiceDoMinimo = (curva: PontoCond[]): number => curva.reduce((m, p, k, a) => (p.GCorrigida < a[m].GCorrigida ? k : m), 0);
/** Maior desvio de uma série em relação à reta pelos extremos, em % da amplitude (0 = reta perfeita). */
export function desvioDeReta(pontos: { x: number; y: number }[]): number {
  const p0 = pontos[0], p1 = pontos[pontos.length - 1];
  const amp = Math.max(...pontos.map((p) => p.y)) - Math.min(...pontos.map((p) => p.y)) || 1;
  const desvio = Math.max(...pontos.map((p) => Math.abs(p.y - (p0.y + ((p.x - p0.x) / (p1.x - p0.x)) * (p1.y - p0.y)))));
  return (100 * desvio) / amp;
}

/** Grau de dissociação do ácido fraco (Atkins-FQ8, eq. 21.33/21.35, p. 764): α = Λm/Λ°. */
export const grauDeDissociacao = (lambdaM: number, lambdaLimite: number): number => lambdaM / lambdaLimite;

// ---------- Lei de Faraday e coulometria ----------
/** Lei de Faraday (Fund8, Eq. 22.8, p. 660): mol = Q/(n·F); massa = mol·MM. Q em coulombs. */
export function massaOuMolsFaraday(cargaCoulombs: number, nEletrons: number, massaMolar?: number): { mols: number; massa_g: number | null } {
  const mols = cargaCoulombs / (nEletrons * FARADAY);
  return { mols, massa_g: massaMolar === undefined ? null : mols * massaMolar };
}
/** Carga (C) para converter `mols` com n elétrons por mol. */
export const cargaParaMols = (mols: number, nEletrons: number): number => mols * nEletrons * FARADAY;
/** Tempo (s) com corrente constante i (A): Q = i·t. */
export const tempoAmperostatico = (cargaC: number, iA: number): number => cargaC / iA;

/** Potenciostática: i(t) = i₀·e^(−kt) (Inst5, p. 553; k e t na mesma unidade de tempo). */
export const decaimentoCorrentePotenciostatica = (i0: number, k: number, t: number): number => i0 * Math.exp(-k * t);
/** Q(t) = ∫₀ᵗ i dt = (i₀/k)(1 − e^(−kt)); Q(∞) = i₀/k. */
export const cargaPotenciostatica = (i0: number, k: number, t: number): number => (i0 / k) * (1 - Math.exp(-k * t));
export const cargaTotalPotenciostatica = (i0: number, k: number): number => i0 / k;
/** k da eletrólise de Lingane (Inst5, p. 553): k = 25,8·D·A/(V·δ) em min⁻¹, D em cm²/s, A em cm², V em cm³, δ em cm. */
export const constanteLingane = (dCm2s: number, aCm2: number, vCm3: number, deltaCm: number): number => (dados.eletrolise_cobre.constante_lingane * dCm2s * aCm2) / (vCm3 * deltaCm);

// ---------- eletrogravimetria do cobre (Inst5, p. 552–554) ----------
const E = dados.eletrolise_cobre;
export const K_LINGANE_MIN = constanteLingane(E.difusao_cm2_s, E.area_cm2, E.volume_ml, E.delta_cm);
/** Potencial reversível do cátodo de cobre: E° + (0,05916/2)·log10[Cu²⁺]. */
export const potencialCobre = (c: number): number => E.e0_cu_v + (INCLINACAO_NERNST / 2) * Math.log10(c);
/** Potencial aplicado inicial pela Eq. 24-2: E_c − E_a + η_a(O₂) − iR (η_con = 0 no início). */
export const potencialAplicadoInicial = (): number => potencialCobre(E.c0_mol_l) - E.e0_o2_v + E.eta_o2_v - E.i0_a * E.resistencia_ohm;

export interface EstadoEletrolise { tMin: number; cMolL: number; iA: number; iR_V: number; eCu_V: number; eCatodoTotal_V: number; etaCon_V: number; eApl_V: number }
/** Modo 1: potencial de célula constante em E_apl(0). O ânodo fica fixo (excesso de água); c e i caem juntos, e^(−kt). η(O₂) mantido (simplificação nossa: o livro diz que fica menos negativo). */
export function eletrolisePotencialConstante(tMin: number): EstadoEletrolise {
  const fator = Math.exp(-K_LINGANE_MIN * tMin);
  const c = E.c0_mol_l * fator, i = E.i0_a * fator, iR = i * E.resistencia_ohm;
  const eApl = potencialAplicadoInicial();
  const eCatodoTotal = eApl + E.e0_o2_v - E.eta_o2_v + iR; // inverso da Eq. 24-2
  const eCu = potencialCobre(c);
  return { tMin, cMolL: c, iA: i, iR_V: iR, eCu_V: eCu, eCatodoTotal_V: eCatodoTotal, etaCon_V: eCatodoTotal - eCu, eApl_V: eApl };
}
/** Modo 3: potencial do cátodo controlado em `eSetV` (potenciostato com eletrodo de referência); E_apl se ajusta. A corrente segue o mesmo decaimento (ilustração nossa). */
export function eletrolisePotencialControlado(tMin: number, eSetV: number): EstadoEletrolise {
  const fator = Math.exp(-K_LINGANE_MIN * tMin);
  const c = E.c0_mol_l * fator, i = E.i0_a * fator, iR = i * E.resistencia_ohm;
  return { tMin, cMolL: c, iA: i, iR_V: iR, eCu_V: potencialCobre(c), eCatodoTotal_V: eSetV, etaCon_V: eSetV - potencialCobre(c), eApl_V: eSetV - E.e0_o2_v + E.eta_o2_v - iR };
}
/** Modo 2: corrente constante iTotal (A). Cu²⁺ cai linearmente até o limite de transporte i_lim = 2F·V·k·c e depois decai e^(−kt); o resto da corrente vira H₂ (o livro mostra o patamar, Fig. 24-2, p. 555). */
export function eletroliseCorrenteConstante(tMin: number, iTotal = E.corrente_constante_nosso_a): { tMin: number; cMolL: number; iCu_A: number; iH2_A: number; t1Min: number } {
  const vL = E.volume_ml / 1000, kS = K_LINGANE_MIN / 60, q = 2 * FARADAY * vL;
  const cStar = Math.min(E.c0_mol_l, iTotal / (q * kS));
  const t1 = ((E.c0_mol_l - cStar) * q) / iTotal; // s
  const t = tMin * 60;
  if (t <= t1) return { tMin, cMolL: E.c0_mol_l - (iTotal * t) / q, iCu_A: iTotal, iH2_A: 0, t1Min: t1 / 60 };
  const c = cStar * Math.exp(-kS * (t - t1));
  const iCu = q * kS * c;
  return { tMin, cMolL: c, iCu_A: iCu, iH2_A: iTotal - iCu, t1Min: t1 / 60 };
}

// ---------- reagentes gerados e Karl Fischer ----------
export interface SistemaCoulometrico { id: string; reagente: string; semirreacao: string; e_por_mol: number; tabela: string; analitos: string }
export const SISTEMAS_COULOMETRICOS = dados.sistemas_coulometricos.itens as SistemaCoulometrico[];
export const KARL_FISCHER = dados.sistemas_coulometricos.karl_fischer;
/** Água (µg) a partir de i (mA) e t (s): 2 e⁻ ≡ 1 H₂O (1 I₂ : 1 H₂O, Fund8 p. 589). */
export function aguaKarlFischerMicrogramas(iMiliA: number, tS: number): number {
  const q = (iMiliA / 1000) * tS;
  return massaOuMolsFaraday(q, KARL_FISCHER.e_por_h2o, KARL_FISCHER.massa_molar_h2o).massa_g! * 1e6;
}
/** Mols de reagente gerados com 100% de eficiência de corrente: i·t/(n·F). */
export const molsDeReagente = (iMiliA: number, tS: number, eporMol: number): number => massaOuMolsFaraday((iMiliA / 1000) * tS, eporMol).mols;
