// ============================================================
// equilibrio-complexos.ts — MODELO PURO do módulo 12 (Equilíbrio em complexos).
//
// Nenhum DOM aqui: só contas e leitura dos dados. As figuras (src/components/equilibrio-complexos/) apenas
// leem o que sai daqui; trocar a tela não mexe na química nem nos testes.
//
// Analogia: a formação por etapas é uma escada. Cada degrau (K₁, K₂, …) diz quanto custa subir UM ligante;
// a constante global βₙ é a altura total até o degrau n (o produto dos degraus).
//
// Convenção (decidida e declarada na tela): TUDO EM CONCENTRAÇÃO, não em atividade; as águas dos
// aquacomplexos ficam fora das expressões de K (Miessler 5ª ed., p. 349).
//
// Dados: src/data/equilibrio-complexos.json (Miessler 5ª ed., páginas impressas). Dois números de outras
// fontes, com página, moram aqui em FONTES_EXTRAS (o coordenador pode movê-los para o JSON):
//   · fator estatístico, Cotton & Wilkinson, 3ª ed., p. 649, Tab. 21-3;
//   · efeito macrocíclico, Housecroft & Sharpe, 2ª ed., p. 186 (log K₁ 23,9 × 28,0).
// ============================================================
import dados from '../data/equilibrio-complexos.json';

// ---------- constantes físicas (do JSON, com fonte) ----------
export const T_PADRAO = dados.convencao.T_K; // 298,15 K
export const R = dados.convencao.R_J_mol_K; // J mol⁻¹ K⁻¹ (CODATA)
export const CONVENCAO = dados.convencao.texto;

// ============================================================
// 1. CONSTANTES POR ETAPA (K) × GLOBAIS (β)
// ============================================================
/**
 * βₙ = K₁·K₂·…·Kₙ. Recebe [K₁, …, Kₙ] e devolve [β₁, …, βₙ] (β₀ = 1 fica implícito).
 * Ex.: Cu²⁺/NH₃ (p. 385): β₄ = 2×10⁴ · 4×10³ · 10³ · 200 = 1,6×10¹³.
 */
export function beta(Ks: number[]): number[] {
  const saida: number[] = [];
  let produto = 1;
  for (const k of Ks) {
    produto *= k;
    saida.push(produto);
  }
  return saida;
}

/** Ida e volta de `beta`: Kₙ = βₙ / βₙ₋₁. */
export function K(betas: number[]): number[] {
  return betas.map((b, i) => (i === 0 ? b : b / betas[i - 1]));
}

// ============================================================
// 2. DISTRIBUIÇÃO DE ESPÉCIES E FUNÇÃO DE FORMAÇÃO
// ============================================================
/**
 * Frações α₀…αₙ das espécies M, ML, …, MLₙ numa dada concentração de ligante LIVRE [L] (mol/L).
 * αᵢ = βᵢ[L]ⁱ / Σⱼ βⱼ[L]ʲ, com β₀ = 1. A soma é 1 por construção (testado).
 * As contas são feitas em logaritmo para não estourar com β ~ 10¹³ e [L] ~ 10⁻⁷.
 */
export function fracoes(betas: number[], L: number): number[] {
  const logL = Math.log10(L);
  const logs = [0, ...betas.map((b, i) => Math.log10(b) + (i + 1) * logL)];
  const maior = Math.max(...logs);
  const termos = logs.map((l) => 10 ** (l - maior));
  const soma = termos.reduce((a, b) => a + b, 0);
  return termos.map((t) => t / soma);
}

/** Função de formação n̄ = Σ i·αᵢ: quantos ligantes, em média, cada metal carrega. */
export function ligandoMedio(betas: number[], L: number): number {
  return fracoes(betas, L).reduce((s, a, i) => s + i * a, 0);
}

/** Conferência usada nos testes e na tela: as frações somam 1 (com tolerância numérica)? */
export const somaUm = (alfas: number[], tol = 1e-9) => Math.abs(alfas.reduce((a, b) => a + b, 0) - 1) <= tol;

/** Índice da espécie de maior fração em [L] (0 = metal sem ligante). */
export function especieDominante(betas: number[], L: number): number {
  const a = fracoes(betas, L);
  return a.indexOf(Math.max(...a));
}

/**
 * Faixa de log[L] em que a espécie n é a MAIS abundante (varredura fina, passo 0,01).
 * Devolve null se ela nunca domina na faixa (é o caso de uma etapa com K pequeno espremida entre vizinhas).
 */
export function faixaDominante(betas: number[], n: number, logMin = -8, logMax = 1, passo = 0.01): { de: number; ate: number } | null {
  let de: number | null = null;
  let ate: number | null = null;
  for (let x = logMin; x <= logMax + 1e-9; x += passo) {
    if (especieDominante(betas, 10 ** x) === n) {
      if (de === null) de = x;
      ate = x;
    }
  }
  return de === null ? null : { de: arred(de, 2), ate: arred(ate!, 2) };
}

/** Curvas αᵢ(log[L]) para o gráfico: uma lista de pontos por espécie. */
export function curvas(betas: number[], logMin: number, logMax: number, passo = 0.05): { x: number; alfas: number[] }[] {
  const saida: { x: number; alfas: number[] }[] = [];
  const n = Math.round((logMax - logMin) / passo);
  for (let i = 0; i <= n; i++) {
    const x = logMin + i * passo;
    saida.push({ x, alfas: fracoes(betas, 10 ** x) });
  }
  return saida;
}

/**
 * Reparte `total` partículas do "béquer" entre as espécies na proporção das frações (método do maior resto):
 * a soma dá exatamente `total` e nenhuma espécie com fração > 0 some por arredondamento ruim.
 */
export function particulasNoBequer(alfas: number[], total: number): number[] {
  const brutos = alfas.map((a) => a * total);
  const inteiros = brutos.map(Math.floor);
  let falta = total - inteiros.reduce((a, b) => a + b, 0);
  const ordem = brutos.map((b, i) => ({ i, resto: b - Math.floor(b) })).sort((a, b) => b.resto - a.resto);
  for (const { i } of ordem) {
    if (falta <= 0) break;
    inteiros[i] += 1;
    falta -= 1;
  }
  return inteiros;
}

// ============================================================
// 3. TERMODINÂMICA: ΔG° = −RT ln K  e  ΔG = ΔH − TΔS
// ============================================================
/** ΔG° em kJ/mol a partir de K (adimensional, convenção em concentração). */
export function deltaG(Kval: number, T = T_PADRAO): number {
  return (-R * T * Math.log(Kval)) / 1000;
}

/** O caminho de volta: K a partir de ΔG° (kJ/mol). */
export function KdeDeltaG(dG_kJ: number, T = T_PADRAO): number {
  return Math.exp((-dG_kJ * 1000) / (R * T));
}

export interface Decomposicao {
  dH: number; // kJ/mol
  menosTdS: number; // kJ/mol (−TΔS: negativo quando ΔS > 0, isto é, a entropia AJUDA)
  dG: number; // kJ/mol
}
/** Decompõe ΔG = ΔH − TΔS (ΔH em kJ/mol, ΔS em J mol⁻¹ K⁻¹). É a leitura entálpica × entrópica do quelato. */
export function efeitoQuelato(dH_kJ: number, dS_J: number, T = T_PADRAO): Decomposicao {
  const menosTdS = (-T * dS_J) / 1000;
  return { dH: dH_kJ, menosTdS, dG: dH_kJ + menosTdS };
}

// ============================================================
// 4. FATOR ESTATÍSTICO (por que K₁ > K₂ > …, parte da explicação)
// ============================================================
/**
 * Razão estatística Kₙ₊₁/Kₙ para N posições equivalentes (Cotton & Wilkinson, 3ª ed., p. 649):
 * a probabilidade de ENTRAR mais um ligante em MLₙ é ∝ (N − n) e a de SAIR um de MLₙ₊₁ é ∝ (n + 1), logo
 * Kₙ₊₁/Kₙ = [(N − n)/(n + 1)] / [(N − n + 1)/n] = n(N − n) / [(n + 1)(N − n + 1)].
 * Para N = 6: K₂/K₁ = 0,417; K₃/K₂ = 0,533; K₄/K₃ = 0,5625 (Tab. 21-3, coluna "estatística").
 */
export function razaoEstatistica(n: number, N = 6): number {
  if (n < 1 || n >= N) throw new Error(`n deve estar entre 1 e N − 1 (recebido n = ${n}, N = ${N})`);
  return (n * (N - n)) / ((n + 1) * (N - n + 1));
}

/** Escada só estatística: parte de K₁ medido e aplica as razões. Serve para comparar com a escada medida. */
export function escadaEstatistica(K1: number, quantos: number, N = 6): number[] {
  const saida = [K1];
  for (let n = 1; n < quantos; n++) saida.push(saida[n - 1] * razaoEstatistica(n, N));
  return saida;
}

// ============================================================
// 5. DADOS DO LIVRO, PRONTOS PARA AS FIGURAS
// ============================================================
/** Cu²⁺/NH₃, K₁…K₅ (Miessler p. 385). K₆ não tem número no livro: fica fora do modelo. */
const kCu = dados.cobre_amonia.K;
export const CU_NH3_K: number[] = [kCu.K1, kCu.K2, kCu.K3, kCu.K4, kCu.K5];
export const CU_NH3_BETA = beta(CU_NH3_K);
export const CU_NH3 = {
  K: CU_NH3_K,
  beta: CU_NH3_BETA,
  K6: kCu.K6, // texto do livro ("muito pequeno"), nunca número
  K6_nota: dados.cobre_amonia.K6_nota,
  betaDoJson: dados.cobre_amonia.beta_derivado,
  divergencias: dados.cobre_amonia.divergencias,
  fonte: dados.cobre_amonia.fonte,
  /** K₁ da Tab. 10.1 (p. 350), para a nota de divergência */
  K1_tab10_1: dados.tabela_10_1.valores['Cu2+'].NH3,
};

/** Fórmula de cada espécie do Cu²⁺/NH₃ (as águas omitidas, como no livro). */
export function formulaCuNH3(n: number): string {
  if (n === 0) return 'Cu²⁺';
  const sub = ['', '', '₂', '₃', '₄', '₅', '₆'][n];
  return n === 1 ? '[Cu(NH₃)]²⁺' : `[Cu(NH₃)${sub}]²⁺`;
}

/** β₄ da p. 349 (o livro o chama "K₄"). */
export const BETA4_P349 = dados.exemplos_p349[1];
export const EXEMPLOS_P349 = dados.exemplos_p349;

// ---- Tab. 10.1: mesmo ligante, metais diferentes ----
export const TAB_10_1 = dados.tabela_10_1;
export type Ligante101 = 'NH3' | 'F-' | 'Cl-' | 'Br-';
export const LIGANTES_10_1: Ligante101[] = ['NH3', 'F-', 'Cl-', 'Br-'];
/** razão K(Cu²⁺)/K(Ag⁺) para um ligante da Tab. 10.1 */
export const razaoCuAg = (l: Ligante101) => TAB_10_1.valores['Cu2+'][l] / TAB_10_1.valores['Ag+'][l];

// ---- Tab. 10.2: efeito quelato ----
export type Linha102 = (typeof dados.tabela_10_2.linhas)[number];
export const TAB_10_2 = dados.tabela_10_2;
export const linha102 = (id: string) => TAB_10_2.linhas.find((l) => l.id === id)!;
/** Os dois pares monodentado × quelato da tabela. */
export const PARES_QUELATO = [
  { id: 'cd', metal: 'Cd²⁺', mono: linha102('cd_metilamina'), quelato: linha102('cd_en'), nomeMono: 'metilamina' },
  { id: 'cu', metal: 'Cu²⁺', mono: linha102('cu_nh3'), quelato: linha102('cu_en'), nomeMono: 'amônia' },
];
/** Variação do número de partículas livres na reação (águas que saem − ligantes que entram). */
export const deltaParticulas = (l: Linha102) => l.ligantes_saem_agua - l.ligantes_entram;

/** Comparação de um par: diferença de ΔG, ΔH, −TΔS (quelato − mono) e razão de K. */
export function compararPar(mono: Linha102, quelato: Linha102, T = T_PADRAO) {
  const a = efeitoQuelato(mono.dH_kJ_mol, mono.dS_J_mol_K, T);
  const b = efeitoQuelato(quelato.dH_kJ_mol, quelato.dS_J_mol_K, T);
  return {
    mono: a,
    quelato: b,
    ddH: b.dH - a.dH,
    dmenosTdS: b.menosTdS - a.menosTdS,
    ddG: b.dG - a.dG,
    razaoK: quelato.K / mono.K,
  };
}

// ---- Fig. 8.7: criptandos ----
export const CRIPTANDOS = dados.criptandos;
export type Criptando = keyof typeof dados.criptandos.logKc;
export type CationAlcalino = keyof typeof dados.criptandos.raios_ion_pm;
export const NOMES_CRIPTANDOS = Object.keys(CRIPTANDOS.logKc) as Criptando[];
export const CATIONS = Object.keys(CRIPTANDOS.raios_ion_pm) as CationAlcalino[];
/** log K_c numérico, ou null quando o livro dá só um limite ("<2,0"): nunca vira número inventado. */
export function logKc(c: Criptando, ion: CationAlcalino): number | null {
  const v = CRIPTANDOS.logKc[c][ion] as number | string;
  return typeof v === 'number' ? v : null;
}
/** texto do livro para o valor (o limite "<2,0" aparece como está) */
export const logKcTexto = (c: Criptando, ion: CationAlcalino) => {
  const v = CRIPTANDOS.logKc[c][ion] as number | string;
  return typeof v === 'number' ? v.toFixed(2).replace('.', ',') : v;
};
/** Cátion de maior log K_c para um criptando (só valores numéricos). */
export function melhorCation(c: Criptando): CationAlcalino {
  let melhor = CATIONS[0];
  let max = -Infinity;
  for (const ion of CATIONS) {
    const v = logKc(c, ion);
    if (v !== null && v > max) {
      max = v;
      melhor = ion;
    }
  }
  return melhor;
}
/** Rótulo do criptando no estilo do livro: C222 → [2.2.2] */
export const rotuloCriptando = (c: Criptando) => `[${c.slice(1).split('').join('.')}]`;

// ---- Estável × lábil (só texto do livro) ----
export const LABIL_INERTE = dados.labil_inerte;
export const QUELATO_CINETICO = dados.quelato_cinetico;

/**
 * Os dois exemplos da p. 432 no quadro 2 × 2 (termodinâmica × cinética). O texto vem do JSON; aqui só se diz
 * em que casa cada um cai, conforme o próprio texto ("estável e lábil"; "instável… mas inerte").
 */
export type Termo = 'estavel' | 'instavel';
export type Cinetica = 'labil' | 'inerte';
export const EXEMPLOS_LABIL: { especie: string; texto: string; termo: Termo; cinetica: Cinetica }[] = (
  [
    ['estavel', 'labil'],
    ['instavel', 'inerte'],
  ] as const
).map(([termo, cinetica], i) => {
  const t = LABIL_INERTE.exemplos_do_livro[i];
  const corte = t.indexOf(':');
  return { especie: t.slice(0, corte), texto: t.slice(corte + 1).trim(), termo, cinetica };
});
export const REGRAS_QUELATO = dados.efeito_quelato_regras;

// ============================================================
// 6. NÚMEROS DE OUTRAS FONTES (com página; revisao "ia")
// ============================================================
export const FONTES_EXTRAS = {
  estatistico: {
    descricao: 'Razão estatística Kₙ₊₁/Kₙ para N posições equivalentes; o livro compara com Ni²⁺/NH₃ (N = 6) e nota que as razões medidas são menores que as estatísticas.',
    N: 6,
    fonte: 'Cotton e Wilkinson, Advanced Inorganic Chemistry, 3ª ed., Wiley, 1972, p. 649 (seção "Classical complexes", Tab. 21-3; coluna "estatística" reproduzida pela fórmula)',
    revisao: 'ia' as const,
  },
  macrociclico: {
    descricao: 'Cu²⁺ com uma tetramina de cadeia aberta (complexo 6.22 do livro) × o macrociclo de quatro N correspondente (6.23): log K₁ 23,9 × 28,0.',
    aberto: { rotulo: 'cadeia aberta (6.22)', logK1: 23.9 },
    macrociclo: { rotulo: 'macrociclo (6.23)', logK1: 28.0 },
    nota: 'Segundo o livro, a entropia costuma favorecer o macrociclo; a entalpia nem sempre, mas o ΔG° sempre favorece.',
    fonte: 'Housecroft e Sharpe, Inorganic Chemistry, 2ª ed., Pearson, 2005, p. 186 (seção 6.12)',
    revisao: 'ia' as const,
  },
};

// ============================================================
// 7. FORMATAÇÃO (vírgula decimal, sinal de menos tipográfico)
// ============================================================
export function arred(v: number, casas: number): number {
  const f = 10 ** casas;
  return Math.round(v * f) / f;
}
export const num = (v: number, casas = 1) => v.toFixed(casas).replace('.', ',').replace('-', '−');

/** 1,6 × 10¹³ ; números pequenos ficam como estão (20 000; 0,3) */
export function cientifico(v: number, casas = 1): string {
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -1 && e < 5) return v.toLocaleString('pt-BR', { maximumFractionDigits: 2 }).replace('-', '−');
  const m = v / 10 ** e;
  const sup = String(e)
    .split('')
    .map((c) => ({ '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' })[c])
    .join('');
  const mt = Math.abs(m - 1) < 1e-9 ? '' : `${num(m, casas)} × `;
  return `${mt}10${sup}`;
}
