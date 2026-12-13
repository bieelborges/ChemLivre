// ============================================================
// espectroscopia-e-magnetismo.ts — modelo puro do módulo 11 (espectroscopia eletrônica e magnetismo).
//
// Para que serve: toda a química do módulo fica AQUI, fora da tela. Os componentes de
// src/components/espectroscopia/ só leem estas funções; os testes (espectroscopia-e-magnetismo.test.ts)
// conferem que elas reproduzem os livros (páginas IMPRESSAS):
//   Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (pt-BR), 2014, cap. 10–11;
//   Housecroft e Sharpe, Inorganic Chemistry, 2ª ed., 2005, cap. 20.
// Dados com fonte em src/data/espectroscopia-e-magnetismo.json; momentos da Tab. 10.3 em campo-cristalino.json.
//
// O que está aqui:
//   1. microestados e termos de Russell–Saunders (Tab. 11.2–11.5) e o termo fundamental (Hund);
//   2. Tanabe–Sugano CALCULADO só para os estados de spin permitido de d² e d⁸ (matriz 2 × 2);
//      d³ a d⁷ ficam de fora: as matrizes completas não estão no acervo (ver o JSON, bloco matrizes_d3_a_d7);
//   3. ajuste de um espectro (ν₁, ν₂) → Δo/B, B e Δo (Exemplo 11.7 do Miessler);
//   4. cor de uma banda de absorção (CIE 1931, reaproveitando src/lab/modelos/cor.ts) × a tabela de complementares;
//   5. regras de seleção → faixa típica de ε;
//   6. magnetismo: μ só de spin, μ(S+L), lei de Curie; efeito nefelauxético.
//
// Analogia (Tanabe–Sugano): é como um prédio cujos andares sobem com o campo dos ligantes. O diagrama é
// desenhado "do ponto de vista de quem mora no térreo": o estado fundamental é sempre o chão (E = 0) e lemos a
// altura de cada andar acima dele. Uma banda do espectro é a viagem do térreo a um andar com o mesmo spin.
// ============================================================
import dados from '../data/espectroscopia-e-magnetismo.json';
import campo from '../data/campo-cristalino.json';
import { corDaSolucao, hex, type PontoEspectro } from '../lab/modelos/cor';

export const DADOS = dados;
/** Tabela 10.3 do Miessler (p. 353), guardada no JSON do módulo 10. */
export const MOMENTOS = campo.momentos;

// ============================================================
// 1. Microestados e termos
// ============================================================

/** Letras dos termos por L (S, P, D, F, G, H, I...; o J é pulado por convenção). */
const LETRAS = 'SPDFGHIKLMNOQ';
export const letraDoL = (L: number) => LETRAS[L] ?? `L=${L}`;
export const lDaLetra = (letra: string) => LETRAS.indexOf(letra);

/** Combinação simples C(i, j). */
export function combinacoes(i: number, j: number): number {
  if (j < 0 || j > i) return 0;
  let r = 1;
  for (let k = 1; k <= j; k++) r = (r * (i - j + k)) / k;
  return Math.round(r);
}

/** Número de microestados de n elétrons numa subcamada de número quântico l: C(2(2l+1), n) (Miessler p. 398, nota IV). */
export const microestados = (l: number, n: number) => combinacoes(2 * (2 * l + 1), n);

/** Chave da tabela de microestados: "ML|2MS" (2MS para ficar inteiro). */
const chave = (ML: number, MS2: number) => `${ML}|${MS2}`;

/**
 * Tabela de microestados: quantos microestados há em cada par (ML, MS).
 * Enumera todas as escolhas de n spin-orbitais distintos (Pauli: nenhum par repetido; ordem não importa).
 * Devolve um Map com chave "ML|2MS".
 */
export function tabelaDeMicroestados(l: number, n: number): Map<string, number> {
  const orbitais: { ml: number; ms2: number }[] = [];
  for (let ml = l; ml >= -l; ml--) for (const ms2 of [1, -1]) orbitais.push({ ml, ms2 });
  const t = new Map<string, number>();
  const escolher = (ini: number, falta: number, ML: number, MS2: number) => {
    if (falta === 0) {
      const k = chave(ML, MS2);
      t.set(k, (t.get(k) ?? 0) + 1);
      return;
    }
    for (let i = ini; i <= orbitais.length - falta; i++) escolher(i + 1, falta - 1, ML + orbitais[i].ml, MS2 + orbitais[i].ms2);
  };
  escolher(0, n, 0, 0);
  return t;
}

export interface Termo {
  L: number;
  /** spin total S (pode ser meio-inteiro) */
  S: number;
  /** multiplicidade 2S + 1 */
  mult: number;
  /** rótulo como "3F" */
  rotulo: string;
}

/**
 * Reduz a tabela de microestados aos termos de íon livre (o método da Tab. 11.4, p. 402):
 * pega o maior ML que ainda tem microestado; com ele, o maior MS; isso é um termo (L = ML, S = MS);
 * retira um microestado de cada casa com |ML| ≤ L e |MS| ≤ S; repete até a tabela esvaziar.
 * Devolve também os passos (o que o ContadorDeMicroestados mostra um a um).
 */
export function reduzirATermos(l: number, n: number): { termos: Termo[]; passos: Map<string, number>[] } {
  const t = tabelaDeMicroestados(l, n);
  const passos: Map<string, number>[] = [new Map(t)];
  const termos: Termo[] = [];
  for (let guarda = 0; guarda < 200; guarda++) {
    let L = -Infinity;
    for (const [k, v] of t) if (v > 0) L = Math.max(L, Number(k.split('|')[0]));
    if (L === -Infinity) break;
    let S2 = -Infinity;
    for (const [k, v] of t) if (v > 0 && Number(k.split('|')[0]) === L) S2 = Math.max(S2, Number(k.split('|')[1]));
    for (let ML = -L; ML <= L; ML++)
      for (let MS2 = -S2; MS2 <= S2; MS2 += 2) {
        const k = chave(ML, MS2);
        t.set(k, (t.get(k) ?? 0) - 1);
      }
    termos.push({ L, S: S2 / 2, mult: S2 + 1, rotulo: `${S2 + 1}${letraDoL(L)}` });
    passos.push(new Map(t));
  }
  return { termos, passos };
}

/** Só a lista de termos de íon livre (ex.: d² → 3F, 3P, 1G, 1D, 1S, na ordem em que saem da tabela). */
export const termos = (l: number, n: number) => reduzirATermos(l, n).termos;

/**
 * Termo fundamental pelas regras de Hund (íon livre): maior S; com ele, maior L.
 * Para subcamada dⁿ (l = 2), p (l = 1) etc.
 */
export function termoFundamental(l: number, n: number): Termo {
  const lista = termos(l, n);
  return [...lista].sort((a, b) => b.S - a.S || b.L - a.L)[0];
}

/**
 * Termo fundamental de dⁿ em Oh pelo método rápido do Miessler (p. 404–405):
 *  multiplicidade = desemparelhados + 1 (da configuração t2g/eg); tipo do termo = maior ML possível com
 *  esses spins sem violar Pauli. Serve para spin alto e baixo (Exemplo 11.5: d⁴ spin baixo → 3H).
 */
export function termoFundamentalOh(n: number, spin: 'alto' | 'baixo'): Termo {
  // ocupação octaédrica: spin baixo enche t2g (6) antes de eg; spin alto põe 1 em cada um dos 5 antes de emparelhar
  let desemparelhados: number;
  if (spin === 'alto' || n <= 3 || n >= 8) desemparelhados = n <= 5 ? n : 10 - n;
  else {
    // spin baixo, 4 ≤ n ≤ 7: t2g com até 6 elétrons e o resto em eg
    const t2g = Math.min(n, 6);
    const eg = n - t2g;
    desemparelhados = (t2g <= 3 ? t2g : 6 - t2g) + eg;
  }
  const S = desemparelhados / 2;
  const nAlfa = (n + desemparelhados) / 2; // elétrons com ms = +½
  const nBeta = n - nAlfa;
  const ml = [2, 1, 0, -1, -2];
  const soma = (k: number) => ml.slice(0, k).reduce((a, b) => a + b, 0);
  const L = soma(nAlfa) + soma(nBeta);
  const termo: Termo & { aviso?: string } = { L, S, mult: desemparelhados + 1, rotulo: `${desemparelhados + 1}${letraDoL(L)}` };
  // O atalho do livro dá o termo de MAIOR L com aquela multiplicidade. Para d⁷ spin baixo ele dá ²H, mas o
  // estado fundamental 2Eg do diagrama vem de ²G (Fig. 11.7, p. 412): o atalho não vale aí.
  if (spin === 'baixo' && n === 7) termo.aviso = 'Para d⁷ spin baixo o atalho não vale: o estado fundamental 2Eg vem de ²G (Fig. 11.7).';
  return termo;
}

/** Divisão de um termo de íon livre em Oh (Tab. 11.6, p. 408). */
export function divisaoOh(letra: string): string[] {
  return (dados.divisao_Oh.itens as Record<string, string[]>)[letra] ?? [];
}

/** Termos de dⁿ como o livro tabela (Tab. 11.5, p. 404), resolvendo as equivalências d⁶ = d⁴ etc. */
export function termosDoLivro(n: number): string[] {
  const it = dados.termos_dn.itens as Record<string, string[]>;
  const eq = dados.termos_dn.equivalencias as Record<string, string>;
  const k = `d${n}`;
  return it[k] ?? it[eq[k]] ?? [];
}

// ============================================================
// 2. Tanabe–Sugano de d² e d⁸ (estados de spin permitido)
// ============================================================
//
// Em campo fraco, o termo 3F se abre em 3A2g, 3T2g e 3T1g (Tab. 11.6) e o 3P vira um 3T1g.
// Os dois 3T1g têm a mesma simetria: se misturam e "se repelem" (não se cruzam, p. 408 e 417).
// Energias em relação ao baricentro de 3F, em unidades de B, com Dq = Δo/10:
//   d²: 3T2g = +2Dq, 3A2g = +12Dq; 3T1g: autovalores de | −6Dq  4Dq |
//                                                        |  4Dq  15B |
//   d⁸: mesmos números com o sinal de Dq trocado (formalismo de buracos, p. 420–421).
// Os elementos da matriz não estão impressos no acervo (ver o JSON, a_conferir): o teste confere o resultado
// numérico contra a Fig. 11.14 (p. 419) e os dois exemplos resolvidos (Miessler e Housecroft).

export type ConfigTS = 'd2' | 'd8';

export interface EstadoTS {
  id: string;
  /** rótulo com o termo de origem, ex.: "3T1g(P)" */
  rotulo: string;
  /** energia acima do estado fundamental, em unidades de B (E/B) */
  E: number;
  /** é o estado fundamental? */
  fundamental: boolean;
  /** configuração de campo forte com que o estado se correlaciona (Fig. 11.3) */
  campoForte: string;
}

/** Parâmetros do modelo; mudar estes valores é o "controle plantado" dos testes. */
export interface ParametrosTS {
  /** separação 3P − 3F em unidades de B (15 pelo Miessler p. 409) */
  separacaoP?: number;
  /** elemento fora da diagonal entre os dois 3T1g, em unidades de Dq (4 no modelo) */
  acoplamento?: number;
}

/** Autovalores (menor, maior) de uma matriz simétrica 2 × 2 [[a, b], [b, c]]. */
export function autovalores2x2(a: number, b: number, c: number): [number, number] {
  const meio = (a + c) / 2;
  const raio = Math.sqrt(((a - c) / 2) ** 2 + b * b);
  return [meio - raio, meio + raio];
}

/**
 * Estados de spin permitido (tripletos) de d² ou d⁸ em Oh, com E/B acima do fundamental.
 * x = Δo/B (eixo horizontal do diagrama de Tanabe–Sugano).
 */
export function estadosTS(config: ConfigTS, x: number, p: ParametrosTS = {}): EstadoTS[] {
  const P = p.separacaoP ?? 15;
  const k = p.acoplamento ?? 4;
  const dq = Math.max(0, x) / 10; // Dq/B
  const s = config === 'd2' ? 1 : -1; // d⁸: troca o sinal de Dq
  const [t1Baixo, t1Alto] = autovalores2x2(-6 * dq * s, k * dq, P);
  const t2 = 2 * dq * s;
  const a2 = 12 * dq * s;
  const brutos =
    config === 'd2'
      ? [
          { id: 'T1F', rotulo: '3T1g(F)', E: t1Baixo, campoForte: 't2g²' },
          { id: 'T2', rotulo: '3T2g', E: t2, campoForte: 't2g¹eg¹' },
          { id: 'T1P', rotulo: '3T1g(P)', E: t1Alto, campoForte: 't2g¹eg¹' },
          { id: 'A2', rotulo: '3A2g', E: a2, campoForte: 'eg²' },
        ]
      : [
          { id: 'A2', rotulo: '3A2g', E: a2, campoForte: 't2g⁶eg²' },
          { id: 'T2', rotulo: '3T2g', E: t2, campoForte: 't2g⁵eg³' },
          { id: 'T1F', rotulo: '3T1g(F)', E: t1Baixo, campoForte: 't2g⁵eg³' },
          { id: 'T1P', rotulo: '3T1g(P)', E: t1Alto, campoForte: 't2g⁴eg⁴' },
        ];
  const chao = Math.min(...brutos.map((b) => b.E));
  return brutos.map((b, i) => ({ ...b, E: b.E - chao, fundamental: i === 0 }));
}

export interface Transicoes {
  /** ν₁, ν₂, ν₃ em unidades de B, na ordem do livro (ν₁ → 3T2g; ν₂ → 3T1g(P) em d², 3T1g(F) em d⁸; ν₃ o outro) */
  nu1: number;
  nu2: number;
  nu3: number;
}

/**
 * As três transições de spin permitido, com a numeração do livro:
 *  d² (Miessler Fig. 11.13, p. 418): ν₁ → 3T2g, ν₂ → 3T1g(P), ν₃ → 3A2g;
 *  d⁸ (Housecroft WE 20.4, p. 576): ν₁ → 3T2g, ν₂ → 3T1g(F), ν₃ → 3T1g(P).
 */
export function transicoes(config: ConfigTS, x: number, p: ParametrosTS = {}): Transicoes {
  const e = Object.fromEntries(estadosTS(config, x, p).map((s) => [s.id, s.E]));
  return config === 'd2' ? { nu1: e.T2, nu2: e.T1P, nu3: e.A2 } : { nu1: e.T2, nu2: e.T1F, nu3: e.T1P };
}

/** Faixa do eixo Δo/B em que o ajuste procura (a mesma do diagrama do livro, com folga). */
export const EIXO_TS: [number, number] = [0, 50];

export interface Ajuste {
  /** Δo/B que reproduz a razão ν₂/ν₁ */
  x: number;
  /** parâmetro de Racah B (cm⁻¹) e Δo (cm⁻¹) */
  B: number;
  delta: number;
  /** ν₃ previsto (cm⁻¹), para comparar com o espectro */
  nu3: number;
}

/**
 * Do espectro ao diagrama (Miessler Exemplo 11.7, p. 418–419): acha o Δo/B em que ν₂/ν₁ do modelo é igual ao
 * medido (busca por bissecção: a razão só diminui com Δo/B nas duas configurações), e daí B = ν₁/(ν₁/B) e Δo = x·B.
 * Devolve null se a razão estiver fora do que o modelo alcança.
 */
export function ajustarEspectro(config: ConfigTS, nu1cm: number, nu2cm: number, p: ParametrosTS = {}): Ajuste | null {
  const alvo = nu2cm / nu1cm;
  const razao = (x: number) => {
    const t = transicoes(config, x, p);
    return t.nu2 / t.nu1;
  };
  let a = 0.5;
  let b = 80;
  if (!(razao(a) >= alvo && razao(b) <= alvo)) return null;
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (razao(m) > alvo) a = m;
    else b = m;
  }
  const x = (a + b) / 2;
  const t = transicoes(config, x, p);
  const B = nu1cm / t.nu1;
  return { x, B, delta: x * B, nu3: t.nu3 * B };
}

/** Razão ν₂/ν₁ do modelo num Δo/B (o que o aluno compara com a do espectro). */
export function razaoNu2Nu1(config: ConfigTS, x: number): number {
  const t = transicoes(config, x);
  return t.nu1 > 0 ? t.nu2 / t.nu1 : Infinity;
}

/** Δo/B em que 3A2g e 3T1g(P) de d² se cruzam (o livro avisa desse cruzamento, p. 418). */
export function cruzamentoD2(): number {
  let a = 0.1;
  let b = 50;
  const f = (x: number) => {
    const t = transicoes('d2', x);
    return t.nu3 - t.nu2;
  };
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (f(a) * f(m) <= 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
}

/** cm⁻¹ ↔ nm */
export const nmParaCm = (nm: number) => 1e7 / nm;
export const cmParaNm = (cm: number) => 1e7 / cm;

// ============================================================
// 3. Cor de uma banda de absorção
// ============================================================

/** Faixa da Tab. 11.1 (p. 396) que contém λ; null fora do visível. */
export function corPelaTabela(lambdaNm: number): { cor: string; complementar: string } | null {
  const f = dados.cores_complementares.itens.find((c) => lambdaNm >= c.faixa_nm[0] && lambdaNm < c.faixa_nm[1]);
  return f ? { cor: f.cor, complementar: f.complementar } : null;
}

/**
 * Uma banda gaussiana em número de onda (forma ILUSTRATIVA, não medida): ε(ν) = εmax·exp(−½((ν−ν₀)/σ)²),
 * com σ tirado da largura a meia altura. Devolve a curva no formato de src/lab/modelos/cor.ts.
 */
export function curvaDeBanda(lambdaMaxNm: number, larguraMeiaAlturaCm: number, epsMax = 10): PontoEspectro[] {
  const nu0 = nmParaCm(lambdaMaxNm);
  const sigma = larguraMeiaAlturaCm / 2.3548;
  const pts: PontoEspectro[] = [];
  for (let nu = 10000; nu <= 30000; nu += 100) {
    const eps = epsMax * Math.exp(-0.5 * ((nu - nu0) / sigma) ** 2);
    pts.push({ numero_de_onda_cm: nu, log_epsilon: Math.log10(Math.max(eps, 1e-6)) });
  }
  return pts;
}

/**
 * Cor (#rrggbb) que se vê através de uma solução com uma banda em λmax: Beer–Lambert em cada λ e funções de cor
 * CIE 1931 (src/lab/modelos/cor.ts). Absorbância no máximo = epsMax·c·b = 10 × 0,1 × 1 = 1 (90% absorvido no pico).
 */
export function corDaBanda(lambdaMaxNm: number, larguraMeiaAlturaCm: number): string {
  return hex(corDaSolucao(curvaDeBanda(lambdaMaxNm, larguraMeiaAlturaCm), 0.1, 1));
}

// ============================================================
// 4. Regras de seleção
// ============================================================

export interface Transicao {
  tipo: 'dd' | 'tc';
  /** a multiplicidade de spin muda? */
  mudaSpin: boolean;
  /** o complexo tem centro de inversão (ex.: octaédrico)? */
  centrossimetrico: boolean;
}

/** Faixa típica de ε (L mol⁻¹ cm⁻¹) da Tab. 20.4 do Housecroft (p. 571) para um tipo de transição. */
export function faixaDeEpsilon(t: Transicao) {
  const f = dados.regras_de_selecao.faixas_epsilon;
  const id =
    t.tipo === 'tc' ? 'transferencia_de_carga' : t.mudaSpin ? 'spin_proibida' : t.centrossimetrico ? 'dd_centrossimetrico' : 'dd_nao_centrossimetrico';
  return f.find((x) => x.id === id)!;
}

// ============================================================
// 5. Magnetismo
// ============================================================

const arred = (v: number, casas = 2) => Number(v.toFixed(casas));

/** μ só de spin, em μB: √(n(n+2)) (Miessler p. 352). */
export function muSpinOnly(n: number): number {
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.sqrt(n * (n + 2));
}

/** μ com spin e órbita somados, g = 2: √(4S(S+1) + L(L+1)) (Miessler p. 352). */
export function muSmaisL(S: number, L: number): number {
  return Math.sqrt(4 * S * (S + 1) + L * (L + 1));
}

/** Constante de μ = 2,828 √(χT) (Miessler p. 351). */
export const CONSTANTE_CURIE = dados.magnetismo.constante;

/** Suscetibilidade molar (cm³ mol⁻¹) de um paramagneto de Curie ideal com momento μ (μB) à temperatura T (K). */
export function chiCurie(mu: number, T: number): number {
  return (mu / CONSTANTE_CURIE) ** 2 / T;
}

/** O inverso: μ (μB) a partir de χ (cm³ mol⁻¹) e T (K). */
export function muDeChi(chi: number, T: number): number {
  return CONSTANTE_CURIE * Math.sqrt(chi * T);
}

/** Lê "1,7–2,2" ou "~3,8" da Tab. 10.3 como [mín, máx]. */
export function faixaObservada(txt: string): [number, number] {
  const nums = txt.replace(/~/g, '').split(/[–-]/).map((s) => Number(s.trim().replace(',', '.')));
  return [nums[0], nums[nums.length - 1]];
}

export interface Momento {
  ion: string;
  n: number;
  S: number;
  L: number;
  muS: number;
  muSL: number;
  observado: [number, number];
  textoObservado: string;
}

/** A Tab. 10.3 recalculada (μS e μS+L saem das fórmulas; o observado vem do livro). */
export function momentosDaTabela(): Momento[] {
  return MOMENTOS.itens.map((m) => ({
    ion: m.ion,
    n: m.n_desemparelhados,
    S: m.S,
    L: m.L,
    muS: arred(muSpinOnly(m.n_desemparelhados)),
    muSL: arred(muSmaisL(m.S, m.L)),
    observado: faixaObservada(m.mu_observado),
    textoObservado: m.mu_observado,
  }));
}

// ============================================================
// 6. Efeito nefelauxético
// ============================================================

/** Redução relativa da repulsão intereletrônica (B₀ − B)/B₀ ≈ h·k (Housecroft eq. 20.9, p. 578). */
export function reducaoNefelauxetica(ligantes: string, metal: string): number | null {
  const h = (dados.nefelauxetico.h_ligantes as Record<string, number>)[ligantes];
  const k = (dados.nefelauxetico.k_metal as Record<string, number>)[metal];
  return h === undefined || k === undefined ? null : h * k;
}
