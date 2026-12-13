// ============================================================
// lantanideos.ts — modelo puro do módulo 15 (lantanídeos e actinídeos).
//
// Para que serve: toda a química do módulo fica AQUI, fora da tela. Os componentes de
// src/components/lantanideos/ só leem estas funções; os testes (lantanideos.test.ts) conferem
// que elas reproduzem o livro, com a página impressa citada.
//
// Fonte principal: Housecroft & Sharpe, Inorganic Chemistry, 2ª ed. (Pearson, 2005), cap. 24
// (páginas IMPRESSAS; impressa = PDF − 37). Dados em src/data/lantanideos.json, cada bloco com `fonte`.
//
// O que há aqui:
//   · raios de Ln³⁺ e a CONTRAÇÃO lantanídica (diferença La³⁺ − Lu³⁺), sempre com UM número de coordenação;
//   · leitura das configurações eletrônicas ("[Xe]4f7 6s2 5d1") e quantos elétrons f há;
//   · o TERMO fundamental de um íon fⁿ pelas regras de Hund (S máximo, L máximo, J conforme a subcamada);
//   · o momento magnético pela fórmula de Landé, μ = g_J √(J(J+1)), e o "spin-only", √(n(n+2));
//   · os sete orbitais f como harmônicos esféricos REAIS (forma angular exata) vezes a parte radial 4f
//     hidrogenoide (só para dar volume ao desenho).
//
// Analogia: a contração lantanídica é como uma fila de pessoas em que cada uma recebe um ímã a mais
// no bolso (+1 próton) e um casaco fino a mais (+1 elétron 4f). O casaco quase não protege, então a
// atração total aumenta e cada pessoa da fila fica um pouco mais "encolhida" que a anterior.
// ============================================================
import dados from '../data/lantanideos.json';
import { radial } from './funcoes-radiais';

// ---------------------------------------------------------------- tipos e leitura dos dados

export interface Lantanideo {
  simbolo: string;
  nome: string;
  Z: number;
  /** configuração do átomo neutro, texto simples (4f10 = 4f com 10 elétrons) */
  atomo: string;
  M2: string | null;
  M3: string;
  M4: string | null;
  /** elétrons 4f no íon M³⁺ */
  n4f: number;
  raioMetalicoPm: number;
}

export interface Actinideo {
  simbolo: string;
  nome: string;
  Z: number;
  atomo: string;
  M3: string;
  M4: string | null;
  /** raio de M³⁺ (pm, NC 6, Housecroft Tab. 24.1); null onde o livro não dá */
  raioM3Pm: number | null;
}

/** Lantanídeos La–Lu (Housecroft Tab. 24.1, p. 742). */
export const LANTANIDEOS: readonly Lantanideo[] = dados.lantanideos.itens.map((i) => ({
  simbolo: i.simbolo,
  nome: i.nome,
  Z: i.Z,
  atomo: i.atomo,
  M2: i['M2+'],
  M3: i['M3+'],
  M4: i['M4+'],
  n4f: i['n4f_M3+'],
  raioMetalicoPm: i.raio_metalico_pm,
}));

/** Actínio e actinídeos Ac–Lr (Housecroft Tab. 24.1, 2ª parte, p. 742). */
export const ACTINIDEOS: readonly Actinideo[] = dados.actinideos.itens.map((i) => ({
  simbolo: i.simbolo,
  nome: i.nome,
  Z: i.Z,
  atomo: i.atomo,
  M3: i['M3+'],
  M4: i['M4+'],
  raioM3Pm: i['raio_M3+_pm_NC6_housecroft'],
}));

export const FONTE_CONFIGURACOES = dados.lantanideos.fonte;
export const FONTE_RAIOS = 'Housecroft & Sharpe, Inorganic Chemistry, 2ª ed., Tab. 24.1, p. 742 (NC 8); conferência: CRC Handbook, "Ionic Radii in Crystals" (Shannon, 1976), p. 12-14 e 12-15';
export const FONTE_ZR_HF = 'CRC Handbook, "Ionic Radii in Crystals" (Shannon, 1976), p. 12-14 a 12-16 (íons, NC 6); Housecroft & Sharpe, 2ª ed., Tab. 22.1, p. 650 (metal, NC 12)';
export const FONTE_MAGNETISMO = 'Housecroft & Sharpe, 2ª ed., Tab. 24.3, p. 745; fórmula de Landé: eq. 20.15, p. 582 (o exemplo 24.2, p. 746, a chama de "20.14"); spin-only: eq. 20.17, p. 582';
export const FONTE_ORBITAIS_F =
  'Formas angulares: harmônicos esféricos reais de ℓ = 3 (matemática padrão; fz³ ∝ z(5z² − 3r²)/r³ e fxyz ∝ xyz/r³ como em Miessler, 5ª ed., p. 42); parte radial 4f hidrogenoide (Z = 1) só para dar volume. Housecroft, 2ª ed., Fig. 24.1, p. 743, mostra o "conjunto cúbico", que partilha fz³, fxyz e fz(x²−y²) com este.';

// ---------------------------------------------------------------- raios e contração

/**
 * As séries de raio disponíveis, cada uma com UM número de coordenação (NC).
 * Misturar NC na mesma série inventa uma "contração" que é só troca de vizinhança.
 */
export type SerieRaio = 'ln3_NC8_housecroft' | 'ln3_NC8_crc' | 'ln3_NC6_crc' | 'an3_NC6_housecroft';

export interface PontoRaio {
  simbolo: string;
  Z: number;
  /** raio em pm; null onde a fonte não dá o valor */
  r: number | null;
}

/** Raios de uma série, em pm (os valores do CRC vêm em Å e são convertidos: 1 Å = 100 pm). */
export function raios(serie: SerieRaio = 'ln3_NC8_housecroft'): PontoRaio[] {
  if (serie === 'an3_NC6_housecroft') return ACTINIDEOS.map((a) => ({ simbolo: a.simbolo, Z: a.Z, r: a.raioM3Pm }));
  return dados.raios_ln3.itens.map((i) => {
    const v = serie === 'ln3_NC8_housecroft' ? i.r_pm_NC8_housecroft : serie === 'ln3_NC8_crc' ? i.r_A_NC8_crc : i.r_A_NC6_crc;
    // Å → pm; Math.round evita 0,97 × 100 = 96,99999999999999 do ponto flutuante
    const r = v === null ? null : serie === 'ln3_NC8_housecroft' ? v : Math.round(v * 100);
    return { simbolo: i.simbolo, Z: i.Z, r };
  });
}

/** Raio de um Ln³⁺ (ou An³⁺) numa série; null se a fonte não dá. */
export function raio(simbolo: string, serie: SerieRaio = 'ln3_NC8_housecroft'): number | null {
  const p = raios(serie).find((x) => x.simbolo === simbolo);
  if (!p) throw new Error(`${simbolo} não está na série ${serie}`);
  return p.r;
}

export interface Contracao {
  serie: SerieRaio;
  primeiro: PontoRaio;
  /** o último elemento da série COM valor (no actinídeo a tabela para no Cf) */
  ultimo: PontoRaio;
  /** primeiro − último, em pm */
  diferencaPm: number;
}

/**
 * Contração ao longo da série: raio do primeiro (La³⁺ ou Ac³⁺) menos o do último com valor.
 * Housecroft p. 743: o raio cai de forma contínua de La a Lu.
 */
export function contracao(serie: SerieRaio = 'ln3_NC8_housecroft'): Contracao {
  const com = raios(serie).filter((p) => p.r !== null);
  const primeiro = com[0];
  const ultimo = com[com.length - 1];
  return { serie, primeiro, ultimo, diferencaPm: (primeiro.r as number) - (ultimo.r as number) };
}

export interface ParZrHf {
  simbolo: 'Zr' | 'Hf';
  Z: number;
  /** M⁴⁺, NC 6, pm */
  ionPm: number;
  /** metal, NC 12, pm */
  metalPm: number;
}
/** Zr e Hf: a consequência da contração (Hf "do tamanho" do Zr). */
export const ZR_HF: readonly ParZrHf[] = dados.zr_hf.itens.map((i) => ({
  simbolo: i.simbolo as 'Zr' | 'Hf',
  Z: i.Z,
  ionPm: Math.round(i['r_ion_4+_A_NC6'] * 100),
  metalPm: i.r_metal_pm_NC12,
}));

// ---------------------------------------------------------------- configurações

export interface Subcamada {
  /** ex.: "4f" */
  nome: string;
  n: number;
  letra: string;
  eletrons: number;
}

/** Lê "[Xe]4f7 6s2 5d1" → caroço "Xe" e subcamadas [{4f,7},{6s,2},{5d,1}]. */
export function lerConfiguracao(texto: string): { caroco: string | null; subcamadas: Subcamada[] } {
  const m = texto.trim().match(/^\[(\w+)\]\s*(.*)$/);
  const caroco = m ? m[1] : null;
  const resto = m ? m[2] : texto;
  const subcamadas: Subcamada[] = [];
  for (const tok of resto.split(/\s+/).filter(Boolean)) {
    const t = tok.match(/^(\d)([spdf])(\d+)$/);
    if (!t) throw new Error(`"${tok}" não é uma subcamada (exemplo: 4f7)`);
    subcamadas.push({ nome: `${t[1]}${t[2]}`, n: Number(t[1]), letra: t[2], eletrons: Number(t[3]) });
  }
  return { caroco, subcamadas };
}

/** Quantos elétrons f há na configuração (0 se não houver subcamada f escrita). */
export function eletronsF(texto: string): number {
  return lerConfiguracao(texto).subcamadas.filter((s) => s.letra === 'f').reduce((a, s) => a + s.eletrons, 0);
}

/** A configuração tem um elétron d (o "desvio" de La, Ce, Gd, Lu e de vários actinídeos)? */
export function temD(texto: string): boolean {
  return lerConfiguracao(texto).subcamadas.some((s) => s.letra === 'd' && s.eletrons > 0);
}

const SOBRESCRITO = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sobrescrito = (k: number) => String(k).split('').map((d) => SOBRESCRITO[Number(d)]).join('');

/** "[Xe]4f7 6s2" → "[Xe] 4f⁷ 6s²" (para a tela). */
export function configuracaoLegivel(texto: string): string {
  const { caroco, subcamadas } = lerConfiguracao(texto);
  const corpo = subcamadas.map((s) => `${s.nome}${sobrescrito(s.eletrons)}`).join(' ');
  return caroco ? `[${caroco}] ${corpo}`.trim() : corpo;
}

/**
 * Configuração do átomo que a tela mostra. Para o Lr a decisão (13/12/2026) é mostrar a do CRC/NIST
 * (7s² 7p¹) com a nota de que o Housecroft (Tab. 24.1, p. 742) dá 6d¹.
 */
export function configuracaoExibida(simbolo: string): { config: string; nota: string | null } {
  const el = [...LANTANIDEOS, ...ACTINIDEOS].find((e) => e.simbolo === simbolo);
  if (!el) throw new Error(`${simbolo} não é lantanídeo nem actinídeo do JSON`);
  if (simbolo === 'Lr') {
    const d = dados.configuracao_lr_divergencia;
    return {
      config: d.crc,
      nota: `CRC Handbook (p. 1-20, dado do NIST, 2002): ${configuracaoLegivel(d.crc)}. O Housecroft (Tab. 24.1, p. 742) dá ${configuracaoLegivel(d.housecroft)}.`,
    };
  }
  return { config: el.atomo, nota: null };
}

/** Estados de oxidação de um actinídeo (Housecroft Tab. 24.2, p. 743) e os destacados como mais estáveis. */
export function estadosActinideo(simbolo: string): { estados: number[]; maisEstaveis: number[] } {
  const it = (dados.actinideos_estados_de_oxidacao.itens as Record<string, { estados: number[]; mais_estaveis: number[] }>)[simbolo];
  if (!it) throw new Error(`${simbolo} não está na Tab. 24.2`);
  return { estados: it.estados, maisEstaveis: it.mais_estaveis };
}
export const FONTE_ESTADOS_AN = dados.actinideos_estados_de_oxidacao.fonte;
export const NOTA_ESTADOS_AN = dados.actinideos_estados_de_oxidacao.nota;

// ---------------------------------------------------------------- termo fundamental (regras de Hund)

/** Letra do termo para cada L (não existe "J": depois de I vem K). */
const LETRAS_L = ['S', 'P', 'D', 'F', 'G', 'H', 'I', 'K', 'L', 'M', 'N'];

export interface Termo {
  /** elétrons f */
  n: number;
  /** spin total (pode ser meio-inteiro) */
  S: number;
  /** momento angular orbital total */
  L: number;
  /** momento angular total */
  J: number;
  /** "4I9/2" */
  simbolo: string;
  /** "⁴I₉/₂" para a tela */
  legivel: string;
  /** elétrons desemparelhados (= 2S) */
  desemparelhados: number;
}

/** Fração em texto: 4,5 → "9/2"; 4 → "4". */
export function fracao(x: number): string {
  return Number.isInteger(x) ? String(x) : `${Math.round(2 * x)}/2`;
}
const SUBSCRITO = '₀₁₂₃₄₅₆₇₈₉';
const subscrito = (t: string) => t.replace(/\d/g, (d) => SUBSCRITO[Number(d)]);

/**
 * Termo fundamental de fⁿ (0 ≤ n ≤ 14) pelas regras de Hund:
 *   1) S máximo: os elétrons ocupam os sete m_ℓ (3, 2, …, −3) com spin paralelo antes de emparelhar;
 *   2) L máximo: cada novo elétron vai no maior m_ℓ livre, e L = |Σ m_ℓ|;
 *   3) J = |L − S| se a subcamada tem menos da metade (n < 7) e J = L + S se tem mais (n > 7);
 *      na metade (n = 7) L = 0 e J = S.
 * Confere com os termos da Tab. 24.3 de Housecroft, p. 745.
 */
export function termoFundamental(n: number): Termo {
  if (!Number.isInteger(n) || n < 0 || n > 14) throw new Error(`fⁿ precisa de 0 ≤ n ≤ 14 (recebido ${n})`);
  const ML = [3, 2, 1, 0, -1, -2, -3];
  const acima = Math.min(n, 7); // spin "para cima": um por orbital
  const abaixo = n - acima; // os que sobram emparelham, de novo a partir de m_ℓ = 3
  const somaMl = ML.slice(0, acima).reduce((a, m) => a + m, 0) + ML.slice(0, abaixo).reduce((a, m) => a + m, 0);
  const S = (acima - abaixo) / 2;
  const L = Math.abs(somaMl);
  const J = n < 7 ? Math.abs(L - S) : L + S;
  const mult = 2 * S + 1;
  const simbolo = `${mult}${LETRAS_L[L]}${fracao(J)}`;
  const legivel = `${sobrescrito(mult)}${LETRAS_L[L]}${subscrito(fracao(J))}`;
  return { n, S, L, J, simbolo, legivel, desemparelhados: 2 * S };
}

// ---------------------------------------------------------------- momento magnético

/**
 * Fator de Landé g_J = 1 + [J(J+1) + S(S+1) − L(L+1)] / [2J(J+1)] (com g do elétron ≈ 2).
 * Housecroft eq. 20.15, p. 582. Para J = 0 o fator fica indefinido e o momento é zero: devolve null.
 */
export function gLande(t: Pick<Termo, 'S' | 'L' | 'J'>): number | null {
  const { S, L, J } = t;
  if (J === 0) return null;
  return 1 + (J * (J + 1) + S * (S + 1) - L * (L + 1)) / (2 * J * (J + 1));
}

/** μ_ef = g_J √(J(J+1)), em μ_B, para fⁿ (Housecroft eq. 20.15, p. 582). Zero quando J = 0. */
export function momentoJ(n: number): number {
  const t = termoFundamental(n);
  const g = gLande(t);
  return g === null ? 0 : g * Math.sqrt(t.J * (t.J + 1));
}

/** μ "só de spin" = √(n(n+2)) com n desemparelhados (Housecroft eq. 20.17, p. 582). */
export function momentoSpinOnly(desemparelhados: number): number {
  return Math.sqrt(desemparelhados * (desemparelhados + 2));
}

export interface LinhaMagnetismo {
  simbolo: string;
  n: number;
  termo: Termo;
  gJ: number | null;
  /** μ pela fórmula de Landé, calculado AQUI */
  landé: number;
  /** μ calculado impresso no livro (Tab. 24.3) */
  livro: number;
  /** μ só de spin, calculado aqui */
  spinOnly: number;
  /** faixa observada a 298 K (Tab. 24.3), [mín, máx] */
  observado: [number, number];
  cor: string;
}

/** Lê a faixa "2.3–2.5" (ou "0") do JSON. */
function faixa(t: string): [number, number] {
  const p = t.split('–').map(Number);
  return [p[0], p[p.length - 1]];
}

/** A Tab. 24.3 de Housecroft (p. 745), com Landé e spin-only recalculados pelo modelo. */
export const MAGNETISMO: readonly LinhaMagnetismo[] = dados.magnetismo_ln3.itens.map((i) => {
  const termo = termoFundamental(i.n_eletrons_f);
  return {
    simbolo: i.simbolo,
    n: i.n_eletrons_f,
    termo,
    gJ: gLande(termo),
    landé: momentoJ(i.n_eletrons_f),
    livro: i.mu_calculado_no_livro_muB,
    spinOnly: momentoSpinOnly(termo.desemparelhados),
    observado: faixa(i.mu_observado_298K_muB_faixa),
    cor: i.cor_aquo_pt,
  };
});
export const NOTA_EU_SM = dados.obs_magnetismo.eu3;

/** O valor observado cai dentro da faixa com uma folga `tol` (μ_B)? */
export function dentroDaFaixa(mu: number, faixaObs: [number, number], tol = 0.3): boolean {
  return mu >= faixaObs[0] - tol && mu <= faixaObs[1] + tol;
}

// ---------------------------------------------------------------- orbitais f (forma angular exata)

export type Funcao3D = (x: number, y: number, z: number) => number;

export interface OrbitalF {
  m: number;
  /** id sem acento, para chave: "z3", "xz2"… */
  id: string;
  /** rótulo para a tela: "f z³" */
  rotulo: string;
  /** parte angular real Y (adimensional, normalizada na esfera unitária), em função de um ponto (x, y, z) ≠ 0 */
  angular: Funcao3D;
  /** ψ = R₄f(r) · Y: a função usada no desenho (hidrogenoide, Z = 1, r em a₀) */
  psi: Funcao3D;
  /** como olhar o corte da versão leve: o plano tem o eixo horizontal u e o vertical v */
  corte: { u: string; v: string; vista: string; mapa: (u: number, v: number) => [number, number, number] };
  /** nós angulares, em palavras próprias */
  nos: string;
}

const PI = Math.PI;
// constantes de normalização dos harmônicos reais de ℓ = 3 (cada uma tal que ∫|Y|² dΩ = 1; o teste confere)
const C0 = Math.sqrt(7 / PI) / 4;
const C1 = Math.sqrt(21 / (2 * PI)) / 4;
const C2a = Math.sqrt(105 / PI) / 4;
const C2b = Math.sqrt(105 / PI) / 2;
const C3 = Math.sqrt(35 / (2 * PI)) / 4;

/** Os polinômios angulares (divididos por r³ ficam adimensionais). */
const POLI: Record<number, Funcao3D> = {
  0: (x, y, z) => C0 * z * (5 * z * z - 3 * (x * x + y * y + z * z)),
  1: (x, y, z) => C1 * x * (5 * z * z - (x * x + y * y + z * z)),
  [-1]: (x, y, z) => C1 * y * (5 * z * z - (x * x + y * y + z * z)),
  2: (x, y, z) => C2a * z * (x * x - y * y),
  [-2]: (x, y, z) => C2b * x * y * z,
  3: (x, y, z) => C3 * x * (x * x - 3 * y * y),
  [-3]: (x, y, z) => C3 * y * (3 * x * x - y * y),
};

const S2 = Math.SQRT1_2;
const DADOS_F: Record<number, Omit<OrbitalF, 'm' | 'angular' | 'psi'>> = {
  0: { id: 'z3', rotulo: 'f z³', corte: { u: 'x', v: 'z', vista: 'corte no plano xz', mapa: (u, v) => [u, 0, v] }, nos: 'Um plano nodal (xy) e dois cones nodais em torno de z: dois lóbulos grandes no eixo z e dois anéis.' },
  1: { id: 'xz2', rotulo: 'f xz²', corte: { u: 'x', v: 'z', vista: 'corte no plano xz', mapa: (u, v) => [u, 0, v] }, nos: 'Um plano nodal (yz) e dois cones nodais em torno de z: seis lóbulos no plano xz.' },
  [-1]: { id: 'yz2', rotulo: 'f yz²', corte: { u: 'y', v: 'z', vista: 'corte no plano yz', mapa: (u, v) => [0, u, v] }, nos: 'Um plano nodal (xz) e dois cones nodais em torno de z: seis lóbulos no plano yz.' },
  2: { id: 'z(x2-y2)', rotulo: 'f z(x²−y²)', corte: { u: 'x', v: 'z', vista: 'corte no plano xz (corta 4 dos 8 lóbulos)', mapa: (u, v) => [u, 0, v] }, nos: 'Três planos nodais: xy e os dois planos diagonais x = ±y. Oito lóbulos.' },
  [-2]: { id: 'xyz', rotulo: 'f xyz', corte: { u: 'diagonal x = y', v: 'z', vista: 'corte no plano diagonal que contém z e a reta x = y', mapa: (u, v) => [u * S2, u * S2, v] }, nos: 'Três planos nodais: xy, xz e yz. Oito lóbulos, apontando para os vértices de um cubo.' },
  3: { id: 'x(x2-3y2)', rotulo: 'f x(x²−3y²)', corte: { u: 'x', v: 'y', vista: 'vista de cima: plano xy, z sai da tela', mapa: (u, v) => [u, v, 0] }, nos: 'Três planos nodais verticais (todos contêm z), a 60° um do outro: seis lóbulos em volta de z.' },
  [-3]: { id: 'y(3x2-y2)', rotulo: 'f y(3x²−y²)', corte: { u: 'x', v: 'y', vista: 'vista de cima: plano xy, z sai da tela', mapa: (u, v) => [u, v, 0] }, nos: 'Três planos nodais verticais (todos contêm z), a 60° um do outro: seis lóbulos, girados 30° em relação ao f x(x²−3y²).' },
};

/** Ordem de exibição dos sete orbitais f (m = 0, ±1, ±2, ±3). */
export const MS_F = [0, 1, -1, 2, -2, 3, -3] as const;

/**
 * Orbital f de número m (−3 ≤ m ≤ 3): harmônico esférico REAL de ℓ = 3 e a função ψ do desenho.
 * Cada orbital tem ℓ = 3 nós angulares (planos ou cones) e, no 4f, nenhum nó radial (n − ℓ − 1 = 0).
 */
export function orbitalF(m: number): OrbitalF {
  const poli = POLI[m];
  if (!poli || !DADOS_F[m]) throw new Error(`m = ${m} não existe para ℓ = 3 (vai de −3 a 3)`);
  const angular: Funcao3D = (x, y, z) => {
    const r = Math.hypot(x, y, z);
    return r === 0 ? 0 : poli(x, y, z) / (r * r * r);
  };
  // ψ = R₄f(r)·Y. Como R₄f ∝ r³ e^(−r/4), ψ = R₄f(r)/r³ · polinômio: liso até no núcleo.
  const psi: Funcao3D = (x, y, z) => {
    const r = Math.hypot(x, y, z);
    if (r === 0) return 0;
    return (radial(4, 3, 1, r) / (r * r * r)) * poli(x, y, z);
  };
  return { m, angular, psi, ...DADOS_F[m] };
}

/** ∫|Y|² dΩ numérica (regra do ponto médio em θ e φ): deve dar 1 para Y normalizado. */
export function integralNaEsfera(f: (x: number, y: number, z: number) => number, n = 180): number {
  const dT = PI / n;
  const dF = (2 * PI) / (2 * n);
  let soma = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * dT;
    const st = Math.sin(t);
    const ct = Math.cos(t);
    for (let j = 0; j < 2 * n; j++) {
      const p = (j + 0.5) * dF;
      soma += f(st * Math.cos(p), st * Math.sin(p), ct) * st;
    }
  }
  return soma * dT * dF;
}

// ---------------------------------------------------------------- blindagem do 4f (só qualitativo)

/** Declaração da figura de blindagem: NÃO há função radial tabelada no acervo. */
export const DECLARACAO_RADIAIS = dados.radiais_qualitativo.declaracao;
export const FONTE_RADIAIS = dados.radiais_qualitativo.fonte;

// ---------------------------------------------------------------- luminescência e textos curtos

export const LUMINESCENCIA = dados.luminescencia.itens;
export const FONTE_LUMINESCENCIA = dados.luminescencia.fonte;
