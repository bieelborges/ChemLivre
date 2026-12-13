// ============================================================
// mecanismos.ts — MODELO PURO do módulo 13 (Mecanismos de reação em complexos).
//
// Nenhum DOM aqui: só regras e contas que leem src/data/mecanismos.json (Miessler 5ª ed., pt-BR,
// páginas IMPRESSAS). As figuras de src/components/mecanismos/ apenas leem o que sai daqui.
//
// Analogia: o efeito trans é como um cabo de guerra do outro lado da mesa. Num quadrado plano, cada
// ligante "puxa" a ligação do ligante que está à sua frente (trans). Quem puxa mais forte (Cl⁻ > NH₃,
// série de Chernyaev) faz o ligante da frente sair primeiro: por isso a ORDEM de adição decide o isômero.
//
// Convenções declaradas (decisões do Gabriel):
//  · efeito trans = CINÉTICO (σ + π, série de Chernyaev, p. 452) é o que dirige as sínteses;
//    influência trans = TERMODINÂMICA (só σ, p. 453) é só uma distinção mostrada na tela;
//  · labilidade: só a Tab. 12.1 (p. 432); limites "> k" do livro têm maior_que e NUNCA viram ponto exato;
//  · perfis de energia são ESQUEMAS qualitativos (sem número);
//  · Eigen–Wilkins: k_obs = k₂K₁[Y]/(1 + K₁[Y]) é DERIVADA aqui da lei do livro (p. 436); não está escrita
//    assim no Miessler.
// ============================================================
import dados from '../data/mecanismos.json';
import { chaveCanonica, ehTrans, type Arranjo } from './isomeria';

// ============================================================
// 0. TEXTO QUÍMICO (ASCII do JSON → Unicode para a tela)
// ============================================================
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };

/**
 * "[PtCl3(NH3)]-" → "[PtCl₃(NH₃)]⁻"; "[Ti(H2O)6]3+" → "[Ti(H₂O)₆]³⁺"; "Cl-" → "Cl⁻"; "NO2-" → "NO₂⁻".
 * Dígitos depois de letra ou ")" viram subscrito; a carga no fim (depois de "]" ou do símbolo) vira sobrescrito.
 */
export function quimico(s: string): string {
  return s
    .split(' ')
    .map((tok) => {
      let corpo = tok;
      let carga = '';
      // carga com número só depois de "]" ([PtCl4]2-); depois de símbolo, só o sinal (NO2- = NO₂⁻, não NO²⁻)
      const m = tok.match(/^(.*\])(\d?[+-])$/) ?? tok.match(/^(.*[A-Za-z0-9])([+-])$/);
      if (m) {
        corpo = m[1];
        carga = m[2].split('').map((c) => SUP[c]).join('');
      }
      corpo = corpo.replace(/([A-Za-z)\]])(\d+)/g, (_, a: string, d: string) => a + d.split('').map((c) => SUB[c]).join(''));
      return corpo + carga;
    })
    .join(' ');
}
/** "t2g^3 eg^1" → "t₂g³ eg¹" (configuração do JSON para a tela). */
export function configuracao(s: string): string {
  return s.replace(/t2g/g, 't₂g').replace(/\^(\d+)/g, (_, d: string) => d.split('').map((c) => SUP[c]).join(''));
}
/** número com vírgula decimal */
export const num = (v: number, casas = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
/** 4.4e9 → "4,4 × 10⁹"; 1e8 → "1 × 10⁸" */
export function cientifico(v: number, casas = 1): string {
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  const m = v / 10 ** e;
  const mTxt = Math.abs(m - Math.round(m)) < 1e-9 ? String(Math.round(m)) : num(m, casas);
  const eTxt = String(e).split('').map((c) => (c === '-' ? '⁻' : SUP[c])).join('');
  return `${mTxt} × 10${eTxt}`;
}

// ============================================================
// 1. EFEITO TRANS E SÍNTESE NO QUADRADO PLANO (Miessler p. 451–452, Fig. 12.13)
// ============================================================
/** Série de Chernyaev como o livro dá (p. 452): níveis do mais forte ao mais fraco; '~' = mesmo nível. */
export const SERIE_TRANS: readonly (readonly string[])[] = dados.efeito_trans.serie_efeito_trans.niveis;
export const SERIE_TRANS_TEXTO = dados.efeito_trans.serie_efeito_trans.como_no_livro;
export const FONTE_SERIE = dados.efeito_trans.serie_efeito_trans.fonte;
/** Influência trans (termodinâmica, só σ, p. 453): só para MOSTRAR a distinção; não entra na síntese. */
export const INFLUENCIA_TRANS = dados.efeito_trans.influencia_trans;
export const ACEITACAO_PI = dados.efeito_trans.aceitacao_pi;
export const CONVENCAO = dados.convencao;
export const SINTESES = dados.sinteses_de_platina;

/**
 * Força do efeito trans de um ligante na série dada: maior número = mais forte.
 * Ligante fora da série → erro (o modelo não inventa posição para ele).
 */
export function forcaTrans(ligante: string, serie: readonly (readonly string[])[] = SERIE_TRANS): number {
  const i = serie.findIndex((nivel) => nivel.includes(ligante));
  if (i < 0) throw new Error(`Ligante "${ligante}" não está na série do efeito trans`);
  return serie.length - i;
}

/**
 * Quadrado plano: 4 sítios em ordem CÍCLICA (0, 1, 2, 3 ao redor da Pt). Trans = sítios opostos: 0–2 e 1–3.
 * Para conferir com isomeria.ts (octaedro, módulo 9), o quadrado vira o plano xy de um octaedro com os dois
 * sítios z vazios: 0 → +x, 1 → +y, 2 → −x, 3 → −y.
 */
export type Plano = [string, string, string, string];
export const transDe = (i: number) => (i + 2) % 4;
const PARA_OCTAEDRO = [0, 2, 1, 3] as const; // sítio do quadrado → sítio do octaedro de isomeria.ts
export const VAZIO = '·';

/** O quadrado como arranjo octaédrico (z vazio) de isomeria.ts. */
export function comoArranjo(p: Plano): Arranjo {
  const rotulos = new Array<string>(6).fill(VAZIO);
  p.forEach((l, i) => (rotulos[PARA_OCTAEDRO[i]] = l));
  return { rotulos, pontes: [] };
}
/** Os sítios i e j estão em trans? Conferido pela geometria do octaedro de isomeria.ts. */
export const emTrans = (i: number, j: number) => ehTrans(PARA_OCTAEDRO[i], PARA_OCTAEDRO[j]);

/**
 * cis ou trans para [MA₂B₂] (o único caso com isômeros no quadrado plano com dois tipos de ligante).
 * Usa isomeria.ts (ehTrans no octaedro). Outras composições → null (só um isômero).
 */
export function isomeroDoPlano(p: Plano): 'cis' | 'trans' | null {
  const cont = new Map<string, number[]>();
  p.forEach((l, i) => cont.set(l, [...(cont.get(l) ?? []), i]));
  if (cont.size !== 2) return null;
  const pares = [...cont.values()];
  if (!pares.every((v) => v.length === 2)) return null;
  const [a, b] = pares[0];
  return emTrans(a, b) ? 'trans' : 'cis';
}

/** Carga de um ligante pela notação do JSON ("Cl-" = −1, "NH3" = 0). */
const cargaDe = (l: string) => (l.endsWith('-') ? -1 : l.endsWith('+') ? 1 : 0);
/** como cada ligante aparece dentro dos colchetes */
const NA_FORMULA: Record<string, string> = { 'Cl-': 'Cl', 'Br-': 'Br', 'I-': 'I', 'OH-': '(OH)', NH3: '(NH3)', py: '(py)', H2O: '(H2O)' };
const pedaco = (l: string) => NA_FORMULA[l] ?? `(${l.replace(/[+-]$/, '')})`;

/**
 * Fórmula ASCII no estilo do JSON: "[PtCl3(NH3)]-", "cis-[PtCl2(NH3)2]", "[Pt(NH3)4]2+".
 * Pt(II): carga = +2 + soma das cargas dos ligantes. Ânions primeiro, depois neutros (como o livro escreve).
 */
export function formula(p: Plano, metal = 'Pt', ox = 2): string {
  const ordem = [...new Set(p)].sort((a, b) => cargaDe(a) - cargaDe(b) || a.localeCompare(b));
  const corpo = ordem
    .map((l) => {
      const n = p.filter((x) => x === l).length;
      return pedaco(l) + (n > 1 ? String(n) : '');
    })
    .join('');
  const z = ox + p.reduce((s, l) => s + cargaDe(l), 0);
  const carga = z === 0 ? '' : `${Math.abs(z) === 1 ? '' : Math.abs(z)}${z > 0 ? '+' : '-'}`;
  const iso = isomeroDoPlano(p);
  return `${iso ? iso + '-' : ''}[${metal}${corpo}]${carga}`;
}

/** Lê as partidas do livro: "[PtCl4]2-" e "[Pt(NH3)4]2+" (ou recebe o quadrado pronto). */
export function lerPartida(partida: string | Plano): Plano {
  if (Array.isArray(partida)) return [...partida] as Plano;
  if (/^\[PtCl4\]2-$/.test(partida)) return ['Cl-', 'Cl-', 'Cl-', 'Cl-'];
  if (/^\[Pt\(NH3\)4\]2\+$/.test(partida)) return ['NH3', 'NH3', 'NH3', 'NH3'];
  throw new Error(`Partida não reconhecida: ${partida}`);
}

export interface Passo {
  antes: Plano;
  entra: string;
  /** sítio do ligante que sai (o que entra ocupa o mesmo sítio: retenção da configuração, p. 448–449) */
  sai: number;
  ligSai: string;
  depois: Plano;
  /** sítios que PODIAM sair (ligantes diferentes do que entra) */
  candidatos: number[];
  /** sítios escolhidos pela regra (empate = equivalentes por simetria ou não) */
  vencedores: number[];
  /** true quando o efeito trans decidiu (os candidatos tinham vizinhos trans de forças diferentes) */
  dirigido: boolean;
  /** ligante trans ao que sai: quem "dirigiu" a saída */
  diretor: string;
  /** empate entre sítios que levam a produtos DIFERENTES: a regra não decide sozinha */
  ambiguo: boolean;
  formulaAntes: string;
  formulaDepois: string;
}

/**
 * Uma substituição no quadrado plano. Regra do livro (p. 451–452): sai o ligante que está TRANS ao ligante de
 * MAIOR efeito trans; a primeira substituição em [PtX₄] pode ocorrer em qualquer posição (equivalentes).
 * `podemSair` restringe quem pode sair (ex.: só Cl⁻, a "maior labilidade do cloreto" das partes g–h da Fig. 12.13);
 * por padrão, sai qualquer ligante diferente do que entra.
 * Devolve null se não há o que substituir (ex.: Cl⁻ em [PtCl₄]²⁻).
 */
export function passo(
  antes: Plano,
  entra: string,
  serie: readonly (readonly string[])[] = SERIE_TRANS,
  podemSair?: readonly string[],
): Passo | null {
  forcaTrans(entra, serie); // confere que o ligante está na série
  const candidatos = [0, 1, 2, 3].filter((i) => antes[i] !== entra && (!podemSair || podemSair.includes(antes[i])));
  if (candidatos.length === 0) return null;
  const forcaDoVizinho = (i: number) => forcaTrans(antes[transDe(i)], serie);
  const max = Math.max(...candidatos.map(forcaDoVizinho));
  const vencedores = candidatos.filter((i) => forcaDoVizinho(i) === max);
  const dirigido = new Set(candidatos.map(forcaDoVizinho)).size > 1;
  const produtoDe = (i: number): Plano => antes.map((l, k) => (k === i ? entra : l)) as Plano;
  const chaves = new Set(vencedores.map((i) => chaveCanonica(comoArranjo(produtoDe(i)))));
  const sai = vencedores[0];
  const depois = produtoDe(sai);
  return {
    antes: [...antes] as Plano,
    entra,
    sai,
    ligSai: antes[sai],
    depois,
    candidatos,
    vencedores,
    dirigido,
    diretor: antes[transDe(sai)],
    ambiguo: chaves.size > 1,
    formulaAntes: formula(antes),
    formulaDepois: formula(depois),
  };
}

/** Dois quadrados são o mesmo isômero? (conferido pelas rotações do octaedro de isomeria.ts) */
export const mesmoIsomero = (a: Plano, b: Plano) => chaveCanonica(comoArranjo(a)) === chaveCanonica(comoArranjo(b));

export interface Sintese {
  partida: Plano;
  passos: Passo[];
  produto: Plano;
  formula: string;
  isomero: 'cis' | 'trans' | null;
}

/** Aplica a sequência de adições (ex.: ['NH3', 'NH3']) a partir de uma partida, passo a passo pelo efeito trans. */
export function sintese(partida: string | Plano, sequencia: readonly string[], serie: readonly (readonly string[])[] = SERIE_TRANS): Sintese {
  let atual = lerPartida(partida);
  const p0 = [...atual] as Plano;
  const passos: Passo[] = [];
  for (const entra of sequencia) {
    const ps = passo(atual, entra, serie);
    if (!ps) continue; // nada a trocar: a adição não muda o complexo
    passos.push(ps);
    atual = ps.depois;
  }
  return { partida: p0, passos, produto: atual, formula: formula(atual), isomero: isomeroDoPlano(atual) };
}

/**
 * Confere as duas sínteses da Fig. 12.13 (p. 452) com a série dada. Serve ao teste e ao CONTROLE PLANTADO:
 * com a série invertida, a cisplatina e a transplatina saem trocadas e a conferência reprova.
 */
export function conferirSinteses(serie: readonly (readonly string[])[] = SERIE_TRANS) {
  return (['cisplatina', 'transplatina'] as const).map((nome) => {
    const s = SINTESES[nome];
    const seq = s.passos.map((p) => p.entra);
    const r = sintese(s.partida, seq, serie);
    const intermediariosOk = r.passos.every((p, k) => p.formulaDepois === s.passos[k].para);
    return { nome, esperado: s.produto, obtido: r.formula, ok: r.formula === s.produto && intermediariosOk, fonte: s.fonte };
  });
}

// ============================================================
// 2. LÁBIL × INERTE (Miessler p. 432–433, Tab. 12.1)
// ============================================================
export interface TrocaDeAgua {
  complexo: string;
  metal: string;
  ox: number;
  k: number;
  maior_que: boolean;
  d: number;
  configuracao: string;
}
export const TROCA_DE_AGUA: readonly TrocaDeAgua[] = dados.troca_de_agua.itens as TrocaDeAgua[];
export const FONTE_TROCA = dados.troca_de_agua.fonte;
export const CRITERIO_TAUBE = dados.labilidade.criterio;
export const GRADE = dados.labilidade.grade_por_configuracao;

/**
 * Fronteira de Taube (p. 432): lábil se t½ ≤ 1 min. Para uma troca de 1ª ordem, t½ = ln 2 / k, então a
 * fronteira em k é ln 2 / 60 s ≈ 1,16 × 10⁻² s⁻¹. (A conversão t½ → k é DERIVADA aqui, cinética de 1ª ordem.)
 */
export const T_MEIA_FRONTEIRA_S = dados.labilidade.t_meia_lábil_max_min * 60;
export const K_FRONTEIRA = Math.LN2 / T_MEIA_FRONTEIRA_S;

export interface Labilidade {
  classe: 'labil' | 'inerte';
  /** t½ = ln 2 / k, em segundos (derivado) */
  tMeia_s: number;
  /** para k "maior que", o t½ é só um LIMITE SUPERIOR */
  tMeiaEhLimite: boolean;
}
/** Classifica pela fronteira do livro. `maiorQue`: o k é um limite inferior (> k), como Cr²⁺ e Zn²⁺. */
export function labilidade(k: number, maiorQue = false): Labilidade {
  if (!(k > 0)) throw new Error('k precisa ser positivo');
  const tMeia_s = Math.LN2 / k;
  // k > limite ≥ fronteira já basta para "lábil"; se o limite ficasse abaixo da fronteira, não daria para afirmar
  if (maiorQue && k < K_FRONTEIRA) throw new Error('Limite inferior abaixo da fronteira: classificação indeterminada');
  return { classe: k >= K_FRONTEIRA ? 'labil' : 'inerte', tMeia_s, tMeiaEhLimite: maiorQue };
}

/** Texto do valor como o livro dá: "> 1 × 10⁸" para os limites; nunca vira número exato. */
export const valorDaTabela = (t: TrocaDeAgua) => `${t.maior_que ? '> ' : ''}${cientifico(t.k)}`;

/** t½ legível: s, min, h ou dias. */
export function tempoLegivel(s: number): string {
  if (s < 1e-3) return `${cientifico(s)} s`;
  if (s < 60) return `${num(s, s < 1 ? 3 : 1)} s`;
  if (s < 3600) return `${num(s / 60, 1)} min`;
  if (s < 86400 * 2) return `${num(s / 3600, 1)} h`;
  return `${num(s / 86400, 1)} dias`;
}

/**
 * Grade do livro (p. 433): velocidade de substituição pela configuração dⁿ.
 * spinBaixo vale para d⁴–d⁶; campoForte para d⁸ (campo forte → quadrado-planar inerte).
 */
export function classeDaGrade(d: number, opcoes: { spinBaixo?: boolean; campoForte?: boolean } = {}): 'lenta' | 'moderada' | 'rapida' {
  if (d < 0 || d > 10 || !Number.isInteger(d)) throw new Error('dⁿ inválido');
  if (d === 3) return 'lenta';
  if (d >= 4 && d <= 6) return opcoes.spinBaixo ? 'lenta' : 'rapida';
  if (d === 8) return opcoes.campoForte ? 'lenta' : 'moderada';
  return 'rapida'; // d⁰ não está na grade; d¹, d², d⁷, d⁹, d¹⁰
}
/** Os aquaíons da Tab. 12.1 são de spin alto (as configurações do livro têm elétrons em eg para d⁴–d⁶). */
export const spinBaixoDaConfiguracao = (t: TrocaDeAgua) => t.d >= 4 && t.d <= 6 && !t.configuracao.includes('eg');

/**
 * Distribui valores (já em px) em faixas para os rótulos não se sobreporem: cada um vai para a primeira
 * faixa onde fica a pelo menos `distancia` do último daquela faixa. Devolve o índice da faixa de cada valor.
 */
export function faixasSemSobreposicao(valores: readonly number[], distancia: number): number[] {
  const ordem = valores.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ultimos: number[] = [];
  const faixa = new Array<number>(valores.length);
  for (const { v, i } of ordem) {
    let f = ultimos.findIndex((u) => v - u >= distancia);
    if (f < 0) {
      f = ultimos.length;
      ultimos.push(v);
    } else ultimos[f] = v;
    faixa[i] = f;
  }
  return faixa;
}

// ============================================================
// 3. VIAS D, I, A, EIGEN–WILKINS E QUADRADO-PLANAR: LEIS DE VELOCIDADE (p. 434–436, 448–449)
// ============================================================
export type Via = 'D' | 'I' | 'A' | 'Eigen–Wilkins' | 'Quadrado-planar';
const VIAS = dados.mecanismos.vias;
export const CLASSIFICACAO = dados.mecanismos.classificacao;

/** chave curta → nome da via no JSON */
const NOME_NO_JSON: Record<Via, string> = {
  D: 'D',
  I: 'I',
  A: 'A',
  'Eigen–Wilkins': 'Eigen–Wilkins (pré-associação)',
  'Quadrado-planar': 'Quadrado-planar',
};
/** A ficha da via como o livro dá: lei, etapas, limites, intermediário e fonte. */
export function leiDeVelocidade(via: Via) {
  const v = VIAS.find((x) => x.via === NOME_NO_JSON[via]);
  if (!v) throw new Error(`Via desconhecida: ${via}`);
  return v as (typeof VIAS)[number] & { limites?: { condicao: string; lei: string }[] };
}

/**
 * Ordem aparente em [Y] (o ligante que entra), lida das leis do livro:
 *  · D: 1ª ordem em [Y] baixo; ordem zero em [Y] alto (saturação, p. 434);
 *  · I e A: 1ª ordem sempre (sem saturação; p. 435–436);
 *  · Eigen–Wilkins: 1ª em [Y] baixo; zero em [Y] alto (p. 436);
 *  · Quadrado-planar: k₁ + k₂[Y] → ordem entre 0 e 1 (dois termos, p. 448–449): devolvemos 1 em [Y] alto
 *    (domina k₂[Y]) e 0 em [Y] baixo (domina k₁, via do solvente).
 */
export function ordemEmY(via: Via, regime: 'baixo' | 'alto'): 0 | 1 {
  switch (via) {
    case 'D':
    case 'Eigen–Wilkins':
      return regime === 'baixo' ? 1 : 0;
    case 'I':
    case 'A':
      return 1;
    case 'Quadrado-planar':
      return regime === 'baixo' ? 0 : 1;
  }
}

// ---------- Eigen–Wilkins (DERIVADO) ----------
/**
 * k_obs = k₂K₁[Y] / (1 + K₁[Y]). DERIVADA aqui: a lei do livro (p. 436) dividida por [M]₀; o Miessler não a
 * escreve assim (a mesma forma está no Housecroft, 2ª ed., p. 772–773, Eq. 25.29).
 * `K1Y` é o produto adimensional K₁[Y]: o livro não dá K₁ do Problema 12.7, então a figura usa K₁[Y] no eixo x
 * e não inventa K₁.
 */
export function eigenWilkins(k2: number, K1Y: number): number {
  if (K1Y < 0) throw new Error('K₁[Y] não pode ser negativo');
  return (k2 * K1Y) / (1 + K1Y);
}
/** A curva-modelo em pontos (x = K₁[Y]); é MODELO, não medida. */
export const curvaEigenWilkins = (k2: number, xs: readonly number[]) => xs.map((x) => ({ x, k: eigenWilkins(k2, x) }));
/** Regime: 2ª ordem (K₁[Y] ≪ 1), transição, ou saturação (K₁[Y] ≫ 1). Fronteiras 0,1 e 10: convenção da figura. */
export const regimeEigenWilkins = (K1Y: number) => (K1Y < 0.1 ? 'segunda-ordem' : K1Y > 10 ? 'saturacao' : 'transicao');

/**
 * Constantes do Problema 12.7 (Miessler 5ª ed., p. 463): [Co(en)₂(NO₂)(DMSO)]²⁺ + X⁻ → [Co(en)₂(NO₂)X]⁺ + DMSO.
 * Limites de k_obs a [X⁻] alto (o k₂ da forma derivada) e a troca de DMSO. O JSON as traz em texto
 * (`exercicio_do_livro`); o teste confere que os números daqui batem com ele.
 */
export const PROBLEMA_12_7 = {
  complexo: '[Co(en)2(NO2)(DMSO)]2+',
  trocaDMSO: 30e-5,
  limites: [
    { X: 'NO2-', k2: 12.0e-5, aproximado: false },
    { X: 'Cl-', k2: 5.0e-5, aproximado: false },
    { X: 'SCN-', k2: 1e-5, aproximado: true },
  ],
  fonte: 'Miessler 5ª ed., p. 463, Problema 12.7',
  texto: leiDeVelocidade('Eigen–Wilkins').exercicio_do_livro as string,
} as const;

// ============================================================
// 4. PERFIS DE ENERGIA — ESQUEMA QUALITATIVO (Miessler p. 430, Fig. 12.1; p. 433, Fig. 12.3)
// ============================================================
export type ViaPerfil = 'D' | 'Id' | 'Ia' | 'A';
export interface PontoPerfil {
  /** coordenada de reação (0 a 1) */
  x: number;
  /** energia em unidades ARBITRÁRIAS (esquema) */
  E: number;
  tipo: 'reagentes' | 'estado-de-transicao' | 'intermediario' | 'produtos';
  rotulo: string;
  /** número de coordenação da espécie */
  nc: number;
}
export interface Perfil {
  via: ViaPerfil;
  /** sempre true: as alturas NÃO são medidas */
  esquema: true;
  pontos: PontoPerfil[];
  nota: string;
}
/**
 * Perfil qualitativo de ML₅X + Y → ML₅Y + X. D e A têm um intermediário (NC 5 e NC 7) entre dois estados de
 * transição; Id e Ia (troca) têm um estado de transição só. As alturas são iguais de propósito: o livro diz que
 * os perfis D e A se parecem e são difíceis de distinguir (p. 433).
 */
export function perfilDeEnergia(via: ViaPerfil): Perfil {
  const R: PontoPerfil = { x: 0, E: 0, tipo: 'reagentes', rotulo: 'ML₅X + Y', nc: 6 };
  const P: PontoPerfil = { x: 1, E: -0.15, tipo: 'produtos', rotulo: 'ML₅Y + X', nc: 6 };
  if (via === 'D' || via === 'A') {
    const D = via === 'D';
    return {
      via,
      esquema: true,
      pontos: [
        R,
        { x: 0.25, E: 1, tipo: 'estado-de-transicao', rotulo: D ? 'M···X rompendo' : 'M···Y formando', nc: 6 },
        { x: 0.5, E: 0.6, tipo: 'intermediario', rotulo: D ? 'ML₅ (+ X saiu)' : 'ML₅XY', nc: D ? 5 : 7 },
        { x: 0.75, E: 0.95, tipo: 'estado-de-transicao', rotulo: D ? 'M···Y formando' : 'M···X rompendo', nc: D ? 5 : 7 },
        P,
      ],
      nota: D
        ? 'Dissociativa: X sai primeiro; o intermediário tem NC 5 (Miessler, p. 433–434).'
        : 'Associativa: Y entra primeiro; o intermediário tem NC 7 (Miessler, p. 433, 435).',
    };
  }
  const Id = via === 'Id';
  return {
    via,
    esquema: true,
    pontos: [
      R,
      { x: 0.5, E: 1, tipo: 'estado-de-transicao', rotulo: Id ? 'Y···M···X (M–X quase rompida)' : 'Y···M···X (M–Y já forte)', nc: 6 },
      P,
    ],
    nota: Id
      ? 'Troca dissociativa: sem intermediário; no estado de transição pesa mais a ligação M–X que se rompe (p. 435).'
      : 'Troca associativa: sem intermediário; no estado de transição pesa mais a ligação M–Y que se forma (p. 435).',
  };
}

/**
 * Curva suave pelos pontos estacionários: entre dois pontos vizinhos, meia-onda de cosseno. Assim cada ponto do
 * perfil é exatamente um máximo ou um mínimo da curva (nenhum pico falso no meio). `n` amostras por trecho.
 */
export function curvaDoPerfil(pontos: readonly PontoPerfil[], n = 24): { x: number; E: number }[] {
  const out: { x: number; E: number }[] = [];
  for (let k = 0; k < pontos.length - 1; k++) {
    const a = pontos[k];
    const b = pontos[k + 1];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const s = (1 - Math.cos(Math.PI * t)) / 2;
      out.push({ x: a.x + (b.x - a.x) * t, E: a.E + (b.E - a.E) * s });
    }
  }
  const ult = pontos[pontos.length - 1];
  out.push({ x: ult.x, E: ult.E });
  return out;
}

// ============================================================
// 5. ESFERA INTERNA × EXTERNA (Taube; Miessler p. 454–455)
// ============================================================
export const TAUBE = dados.taube;
/** As três etapas do exemplo de esfera interna, com os estados de oxidação em cada uma (para a figura). */
export function etapasDeTaube() {
  const e = TAUBE.exemplo_esfera_interna.etapas;
  // estado de oxidação de Co e Cr e onde está o Cl⁻ em cada quadro (0 = reagentes separados)
  const quadros = [
    { co: 3, cr: 2, cl: 'Co' as const, ponte: false, reacao: e[0].reacao.split('→')[0].trim(), descricao: 'reagentes: Co(III) oxidante com Cl⁻; Cr(II) redutor, lábil' },
    { co: 3, cr: 2, cl: 'ponte' as const, ponte: true, reacao: e[0].reacao, descricao: e[0].descricao },
    { co: 2, cr: 3, cl: 'ponte' as const, ponte: true, reacao: e[1].reacao, descricao: e[1].descricao },
    { co: 2, cr: 3, cl: 'Cr' as const, ponte: false, reacao: e[2].reacao, descricao: e[2].descricao },
  ];
  return quadros;
}
