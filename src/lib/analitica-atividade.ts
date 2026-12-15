// ============================================================
// analitica-atividade.ts — modelo puro do módulo 3 da Analítica (força iônica, atividade e equilíbrios simultâneos).
// Sem tela: os componentes de src/components/analitica-atividade/ só LEEM daqui.
// Fonte: Skoog et al., Fundamentos de Química Analítica, 8ª ed. (2005), cap. 10 e 11 (cópia em espanhol; páginas dos cabeçalhos).
// Números: src/data/analitica-atividade.json. Tudo a 25 °C; Debye–Hückel só vale até μ ≈ 0,1 M (p. 276–277).
// As frações α vêm de fracoes() de equilibrio-complexos.ts (L = [H⁺], β de protonação).
// ============================================================
import dados from '../data/analitica-atividade.json';
import { fracoes } from './equilibrio-complexos';

export const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
/** 1,57 × 10⁻⁹ (notação científica em Unicode, sem TeX). */
export function cientifico(x: number, casas = 2): string {
  if (x === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / 10 ** e;
  if (Number(m.toFixed(casas)) >= 10) { m /= 10; e += 1; }
  const exp = String(e).split('').map((c) => SUP[c] ?? c).join('');
  return `${fmt(m, casas)} × 10${exp}`;
}

// ---------- força iônica (Eq. 10.1, p. 273; Tab. 10.1, p. 274) ----------
export interface Especie { c: number; z: number }
export const forcaIonica = (especies: Especie[]): number => 0.5 * especies.reduce((s, e) => s + e.c * e.z * e.z, 0);

// ---------- coeficiente de atividade (Eq. 10.5, p. 277) ----------
const { A, B, mu_limite: MU_LIMITE } = dados.constantes_dh;
export interface ResultadoGamma { gamma: number; logGamma: number; acimaDoLimite: boolean }

/** −log γ = 0,51 Z² √μ / (1 + 3,3 α √μ); α em nm. */
export function gammaDebyeHuckel(z: number, alfaNm: number, mu: number): ResultadoGamma {
  const r = Math.sqrt(Math.max(0, mu));
  const logGamma = -(A * z * z * r) / (1 + B * alfaNm * r);
  return { gamma: 10 ** logGamma, logGamma, acimaDoLimite: mu > MU_LIMITE };
}
/** Lei limite: o denominador vale 1 (boa só abaixo de μ ≈ 0,01 M, p. 277). */
export function gammaLeiLimite(z: number, mu: number): ResultadoGamma {
  const logGamma = -A * z * z * Math.sqrt(Math.max(0, mu));
  return { gamma: 10 ** logGamma, logGamma, acimaDoLimite: mu > MU_LIMITE };
}

export interface Ion { id: string; rotulo: string; z: number; alfa_nm: number; gamma: number[] }
export const IONS = dados.ions as Ion[];
export const MU_TABELA = dados.mu_tabela;
export function ionPorId(id: string): Ion {
  const i = IONS.find((x) => x.id === id);
  if (!i) throw new Error(`íon desconhecido: ${id}`);
  return i;
}
export const gammaDoIon = (id: string, mu: number): ResultadoGamma => {
  const i = ionPorId(id);
  return gammaDebyeHuckel(i.z, i.alfa_nm, mu);
};
/** Valor impresso na Tab. 10.2 (só nos cinco μ da tabela). */
export function gammaDaTabela(id: string, mu: number): number | null {
  const k = MU_TABELA.findIndex((m) => Math.abs(m - mu) < 1e-12);
  return k < 0 ? null : ionPorId(id).gamma[k];
}

// ---------- solubilidade com atividade (Eq. 10.3 a 10.6, p. 275 e 279–280) ----------
export interface Sal {
  id: string; rotulo: string; tipo: string;
  cation: string; anion: string;
  m: number; n: number;
  ksp: number;
}
export const SAIS = dados.sais as Sal[];
export function salPorId(id: string): Sal {
  const s = SAIS.find((x) => x.id === id);
  if (!s) throw new Error(`sal desconhecido: ${id}`);
  return s;
}
export const ELETROLITOS = dados.eletrolitos_inertes;

/** Resolve (m·S + cM)^m · (n·S + cA)^n = K para S (função crescente: bisecção em escala log). */
function resolverS(K: number, m: number, n: number, cM = 0, cA = 0): number {
  const f = (s: number) => m * Math.log(m * s + cM) + n * Math.log(n * s + cA) - Math.log(K);
  let lo = -80; // ln S
  let hi = 5;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(Math.exp(mid)) > 0) hi = mid; else lo = mid;
  }
  return Math.exp((lo + hi) / 2);
}

export interface ResultadoSolubilidade {
  sIdeal: number; sReal: number; razaoAumento: number; iteracoes: number;
  mu: number; gammaCation: number; gammaAnion: number; kpsAparente: number; acimaDoLimite: boolean;
}
/**
 * Solubilidade molar de MmAn em um meio com eletrólito inerte (μ do eletrólito = muInerte).
 * sIdeal: K em concentração (γ = 1). sReal: K' = K⁰/(γM^m γA^n), com μ = muInerte + ½·S·(m Zc² + n Za²) auto-consistente.
 * Íon comum: informe cCationComum/cAnionComum (mol/L) e inclua a contribuição deles em muInerte.
 */
export function solubilidadeComAtividade(sal: Sal, muInerte: number, comum: { cCationComum?: number; cAnionComum?: number } = {}): ResultadoSolubilidade {
  const { m, n, ksp } = sal;
  const cM = comum.cCationComum ?? 0;
  const cA = comum.cAnionComum ?? 0;
  const zc = ionPorId(sal.cation).z;
  const za = ionPorId(sal.anion).z;
  const sIdeal = resolverS(ksp, m, n, cM, cA);
  let s = sIdeal;
  let mu = muInerte;
  let gM = 1;
  let gA = 1;
  let kAp = ksp;
  let it = 0;
  for (; it < 200; it++) {
    const muNovo = muInerte + 0.5 * s * (m * zc * zc + n * za * za);
    gM = gammaDoIon(sal.cation, muNovo).gamma;
    gA = gammaDoIon(sal.anion, muNovo).gamma;
    kAp = ksp / (gM ** m * gA ** n);
    const sNovo = resolverS(kAp, m, n, cM, cA);
    const convergiu = Math.abs(muNovo - mu) < 1e-13 && Math.abs(sNovo - s) < 1e-15 * Math.max(1, s * 1e15);
    mu = muNovo;
    s = sNovo;
    if (convergiu) { it++; break; }
  }
  return { sIdeal, sReal: s, razaoAumento: s / sIdeal, iteracoes: it, mu, gammaCation: gM, gammaAnion: gA, kpsAparente: kAp, acimaDoLimite: mu > MU_LIMITE };
}

// ---------- solubilidade acoplada ao pH (Seção 11B, p. 291–298) ----------
const KW = dados.agua.kw;
export const OXALATO = dados.oxalato_de_calcio;

/** Frações do ânion de um ácido fraco (α₀ = base totalmente desprotonada, α₁ = HA⁻, ...) no pH dado. kas = [Ka1, Ka2, ...]. */
export function fracoesDeProtonacao(kas: number[], ph: number): number[] {
  // β de protonação: β_j = 1/(Ka_{n−j+1}···Ka_n) — L = [H⁺]
  const betas: number[] = [];
  let acum = 1;
  for (let j = 1; j <= kas.length; j++) {
    acum *= 1 / kas[kas.length - j];
    betas.push(acum);
  }
  return fracoes(betas, 10 ** -ph);
}

export interface SistemaPh {
  id: string; rotulo: string; m: number; n: number; ksp: number;
  /** 'base' = ânion de ácido fraco (kas); 'hidroxido' = o ânion é OH⁻ e o pH fixa [OH⁻] */
  tipo: 'base' | 'hidroxido';
  kas?: number[];
}
export const SISTEMAS_PH: SistemaPh[] = [
  { id: 'CaC2O4', rotulo: 'CaC₂O₄', m: 1, n: 1, ksp: OXALATO.ksp, tipo: 'base', kas: [OXALATO.ka1, OXALATO.ka2] },
  ...dados.hidroxidos
    .filter((h) => h.id !== 'Ni(OH)2')
    .map((h) => ({ id: h.id, rotulo: h.rotulo, m: 1, n: h.n, ksp: h.ksp, tipo: 'hidroxido' as const })),
];
export const sistemaPh = (id: string): SistemaPh => {
  const s = SISTEMAS_PH.find((x) => x.id === id);
  if (!s) throw new Error(`sistema desconhecido: ${id}`);
  return s;
};

export interface ResultadoPh { s: number; logS: number; alfas: number[] | null }
/** Solubilidade molar S a pH fixo (tampão). Base: Ksp = (mS)^m (nS·α₀)^n. Hidróxido: [M] = Ksp/[OH⁻]^n, S = [M]/m. */
export function solubilidadeVsPh(sal: SistemaPh, ph: number): ResultadoPh {
  if (sal.tipo === 'hidroxido') {
    const oh = 10 ** (ph - 14);
    const s = sal.ksp / oh ** sal.n / sal.m;
    return { s, logS: Math.log10(s), alfas: null };
  }
  const alfas = fracoesDeProtonacao(sal.kas ?? [], ph);
  const { m, n } = sal;
  const s = (sal.ksp / (m ** m * n ** n * alfas[0] ** n)) ** (1 / (m + n));
  return { s, logS: Math.log10(s), alfas };
}

/** Solubilidade do CaC₂O₄ em água pura (Recuadro 11.1, p. 298: 6 incógnitas, 6 equações). Bisecção em pH sobre o balanço de carga. */
export interface SolucaoOxalato { s: number; ph: number; h: number; oh: number; c2o4: number; hc2o4: number; h2c2o4: number }
export function oxalatoEmAguaPura(): SolucaoOxalato {
  const kas = [OXALATO.ka1, OXALATO.ka2];
  const sistema = sistemaPh('CaC2O4');
  const residuo = (ph: number) => {
    const h = 10 ** -ph;
    const oh = KW / h;
    const { s, alfas } = solubilidadeVsPh(sistema, ph);
    const [a0, a1] = alfas as number[];
    // 2[Ca²⁺] + [H⁺] − (2[C₂O₄²⁻] + [HC₂O₄⁻] + [OH⁻])
    return 2 * s + h - (2 * s * a0 + s * a1 + oh);
  };
  let lo = 3;
  let hi = 12;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (residuo(mid) > 0) lo = mid; else hi = mid;
  }
  const ph = (lo + hi) / 2;
  const { s, alfas } = solubilidadeVsPh(sistema, ph);
  const a = alfas as number[];
  void kas;
  return { s, ph, h: 10 ** -ph, oh: KW / 10 ** -ph, c2o4: s * a[0], hc2o4: s * a[1], h2c2o4: s * a[2] };
}

// ---------- separação por precipitação (Seção 11C.1, p. 304–305) ----------
export interface Hidroxido { id: string; rotulo: string; cation: string; n: number; ksp: number }
export const HIDROXIDOS = dados.hidroxidos as Hidroxido[];
export const hidroxidoPorId = (id: string): Hidroxido => {
  const h = HIDROXIDOS.find((x) => x.id === id);
  if (!h) throw new Error(`hidróxido desconhecido: ${id}`);
  return h;
};
export const phDeOH = (oh: number): number => 14 + Math.log10(oh);
/** pH em que o produto iônico alcança o Kps para uma concentração c do cátion de M(OH)n. */
export const phDeInicio = (ksp: number, n: number, c: number): number => phDeOH((ksp / c) ** (1 / n));

export interface JanelaSeparacao {
  phInicio1: number; phCompleto1: number; phInicio2: number;
  ohCompleto1: number; ohInicio2: number;
  separacaoViavel: boolean;
  /** largura da janela em unidades de pH (negativa se não há janela) */
  largura: number;
}
/**
 * ion1 precipita primeiro (menor Kps·); critério: restar `criterioRestante` (fração, ex.: 1e-3) de ion1.
 * cInicial: concentração inicial de cada cátion (mol/L); efeitos de atividade desprezados, como no Exemplo 11.10.
 */
export function janelaSeparacaoPrecipitacao(
  ion1: { ksp: number; n: number },
  ion2: { ksp: number; n: number },
  cInicial: number | { c1: number; c2: number },
  criterioRestante = 1e-3,
): JanelaSeparacao {
  const c1 = typeof cInicial === 'number' ? cInicial : cInicial.c1;
  const c2 = typeof cInicial === 'number' ? cInicial : cInicial.c2;
  const phInicio1 = phDeInicio(ion1.ksp, ion1.n, c1);
  const phCompleto1 = phDeInicio(ion1.ksp, ion1.n, c1 * criterioRestante);
  const phInicio2 = phDeInicio(ion2.ksp, ion2.n, c2);
  return {
    phInicio1, phCompleto1, phInicio2,
    ohCompleto1: 10 ** (phCompleto1 - 14),
    ohInicio2: 10 ** (phInicio2 - 14),
    separacaoViavel: phCompleto1 < phInicio2,
    largura: phInicio2 - phCompleto1,
  };
}
/** log10 da concentração do cátion que sobra em solução, em função do pH (limitada a c0 antes de precipitar). */
export const logConcentracaoRestante = (h: { ksp: number; n: number }, c0: number, ph: number): number =>
  Math.min(Math.log10(c0), Math.log10(h.ksp) - h.n * (ph - 14));

export interface ParSeparacao { id: string; primeiro: string; segundo: string; c0: number }
export const PARES = dados.pares_separacao.pares as ParSeparacao[];
export const CRITERIOS = dados.pares_separacao.criterios;

// ---------- balanço de massa e de carga (Seção 11A, p. 286–290) ----------
export interface EspecieBalanca { id: string; rotulo: string; z: number; c: number }
/** Σ z₊[C] contra Σ |z₋|[A]; neutras (z = 0) não entram. */
export function balancoDeCarga(especies: EspecieBalanca[], usarCarga = true) {
  let pos = 0;
  let neg = 0;
  for (const e of especies) {
    const peso = usarCarga ? Math.abs(e.z) * e.c : (e.z === 0 ? 0 : e.c);
    if (e.z > 0) pos += peso;
    else if (e.z < 0) neg += peso;
  }
  const diferenca = pos - neg;
  return { positivas: pos, negativas: neg, diferenca, neutro: Math.abs(diferenca) <= 1e-9 * Math.max(pos, neg, 1e-300) };
}

export interface SolucaoBalanca {
  id: string; titulo: string; descricao: string;
  especies: EspecieBalanca[];
  massa: { rotulo: string; total: number; partes: string[]; totalTexto: string };
  incognitas: number; equacoes: string[];
}

function bisseccao(f: (x: number) => number, lo: number, hi: number): number {
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Ácido acético (ca) com acetato de sódio (cs): [H⁺] pelo balanço de carga [Na⁺] + [H⁺] = [A⁻] + [OH⁻]. */
export function tampaoAcetico(ca: number, cs: number) {
  const ka = dados.acido_acetico.ka;
  const ct = ca + cs;
  const residuo = (ph: number) => {
    const h = 10 ** -ph;
    return cs + h - ct * ka / (ka + h) - KW / h;
  };
  const ph = bisseccao(residuo, 0, 14);
  const h = 10 ** -ph;
  const a = ct * ka / (ka + h);
  return { ph, h, oh: KW / h, acetato: a, acido: ct - a, na: cs };
}

export function solucoesDaBalanca(): SolucaoBalanca[] {
  const c = dados.balanca.mgcl2_c;
  const t = tampaoAcetico(dados.balanca.tampao_acetico.c_acido, dados.balanca.tampao_acetico.c_acetato_sodio);
  const ox = oxalatoEmAguaPura();
  const ct = dados.balanca.tampao_acetico.c_acido + dados.balanca.tampao_acetico.c_acetato_sodio;
  return [
    {
      id: 'mgcl2', titulo: 'MgCl₂ 0,010 M',
      descricao: 'Sal que se dissocia por inteiro: o Mg²⁺ tem carga 2, o Cl⁻ só 1.',
      especies: [
        { id: 'mg', rotulo: 'Mg²⁺', z: 2, c },
        { id: 'cl', rotulo: 'Cl⁻', z: -1, c: 2 * c },
        { id: 'h', rotulo: 'H₃O⁺', z: 1, c: 1e-7 },
        { id: 'oh', rotulo: 'OH⁻', z: -1, c: 1e-7 },
      ],
      massa: { rotulo: '[Cl⁻] = 2 [Mg²⁺]', total: 2 * c, partes: ['cl'], totalTexto: 'duas vezes o Mg²⁺' },
      incognitas: 4, equacoes: ['Kw', '[Cl⁻] = 2 [Mg²⁺]', 'balanço de carga', '[Mg²⁺] = c'],
    },
    {
      id: 'tampao', titulo: 'Ácido acético 0,100 M + acetato de sódio 0,050 M',
      descricao: 'Ácido fraco e sua base conjugada: a massa se reparte entre HA e A⁻.',
      especies: [
        { id: 'na', rotulo: 'Na⁺', z: 1, c: t.na },
        { id: 'h', rotulo: 'H₃O⁺', z: 1, c: t.h },
        { id: 'a', rotulo: 'CH₃COO⁻', z: -1, c: t.acetato },
        { id: 'oh', rotulo: 'OH⁻', z: -1, c: t.oh },
        { id: 'ha', rotulo: 'CH₃COOH', z: 0, c: t.acido },
      ],
      massa: { rotulo: 'c(acetato total) = [HA] + [A⁻]', total: ct, partes: ['a', 'ha'], totalTexto: fmt(ct, 3) + ' M' },
      incognitas: 5, equacoes: ['Ka', 'Kw', 'balanço de massa do acetato', '[Na⁺] = 0,050', 'balanço de carga'],
    },
    {
      id: 'oxalato', titulo: 'CaC₂O₄ dissolvido em água pura',
      descricao: 'Recuadro 11.1 do livro: seis incógnitas, seis equações (Kps, Ka1, Ka2, Kw, massa e carga).',
      especies: [
        { id: 'ca', rotulo: 'Ca²⁺', z: 2, c: ox.s },
        { id: 'h', rotulo: 'H₃O⁺', z: 1, c: ox.h },
        { id: 'c2o4', rotulo: 'C₂O₄²⁻', z: -2, c: ox.c2o4 },
        { id: 'hc2o4', rotulo: 'HC₂O₄⁻', z: -1, c: ox.hc2o4 },
        { id: 'oh', rotulo: 'OH⁻', z: -1, c: ox.oh },
        { id: 'h2c2o4', rotulo: 'H₂C₂O₄', z: 0, c: ox.h2c2o4 },
      ],
      massa: { rotulo: '[Ca²⁺] = [C₂O₄²⁻] + [HC₂O₄⁻] + [H₂C₂O₄]', total: ox.s, partes: ['c2o4', 'hc2o4', 'h2c2o4'], totalTexto: '[Ca²⁺]' },
      incognitas: 6, equacoes: ['Kps', 'Ka1', 'Ka2', 'Kw', 'balanço de massa', 'balanço de carga'],
    },
  ];
}
