// ============================================================
// estrutura-atomica-figuras.ts — as contas das FIGURAS do módulo 1 que não cabem no modelo da âncora.
//
// Tudo aqui só LÊ src/lib/estrutura-atomica.ts e os dados (nenhum número novo):
//  1. camadas()               agrupa os subníveis por n (as "nuvens" do AtomoComCarga);
//  2. blindagemPorSubnivel()  reparte a σ de Slater subnível a subnível (as "cortinas" da cena Z_ef = Z − σ);
//  3. seriePeriodo()          os pontos de uma propriedade ao longo de um período (gráfico de tendências);
//  4. quebrasDeTendencia()    onde a curva anda "na contramão" da tendência (B < Be, O < N na EI);
//  5. eiSucessivas()          EI₁, EI₂... de um elemento, com o subnível de onde sai cada elétron e o "salto" de camada.
// ============================================================
import ionizacao from '../data/ionizacao-sucessiva.json';
import {
  ELEMENTOS,
  PROPRIEDADES,
  blindagemSlater,
  gruposDeSlater,
  nomeSubnivel,
  porZ,
  subniveis,
  valorDe,
  type Alvo,
  type Elemento,
  type Propriedade,
  type Subnivel,
  type TipoDeRaio,
} from './estrutura-atomica';

// ---------------------------------------------------------------
// 1. CAMADAS: subníveis do mesmo n juntos
// ---------------------------------------------------------------
export interface Camada {
  n: number;
  subniveis: Subnivel[];
  eletrons: number;
}

export function camadas(Z: number): Camada[] {
  const subs = subniveis(porZ(Z)!.configuracao);
  const porN = new Map<number, Subnivel[]>();
  for (const s of subs) porN.set(s.n, [...(porN.get(s.n) ?? []), s]);
  return [...porN.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([n, lista]) => ({ n, subniveis: lista, eletrons: lista.reduce((t, s) => t + s.eletrons, 0) }));
}

// ---------------------------------------------------------------
// 2. BLINDAGEM SUBNÍVEL A SUBNÍVEL (para pintar as "cortinas" no átomo)
// ---------------------------------------------------------------
export interface BlindagemDoSubnivel {
  nome: string;
  n: number;
  /** elétrons que contam (no subnível do alvo, sem o próprio elétron estudado) */
  eletrons: number;
  /** fator de Slater do grupo onde o subnível está (0, 0,30, 0,35, 0,85 ou 1,00) */
  fator: number;
  total: number;
}

/**
 * A σ de Slater repartida por subnível: cada subnível herda o fator do seu grupo de Slater.
 * A soma dos `total` é a σ de blindagemSlater (o teste confere).
 */
export function blindagemPorSubnivel(Z: number, alvo: Alvo): { sigma: number; zef: number; partes: BlindagemDoSubnivel[] } {
  const subs = subniveis(porZ(Z)!.configuracao);
  const b = blindagemSlater(subs, alvo, Z);
  const grupos = gruposDeSlater(subs);
  const nomeAlvo = nomeSubnivel(alvo);
  const partes = subs.map((s) => {
    const nome = nomeSubnivel(s);
    const g = grupos.findIndex((x) => x.subniveis.some((y) => nomeSubnivel(y) === nome));
    const fator = b.contribuicoes[g].fator;
    const eletrons = nome === nomeAlvo ? s.eletrons - 1 : s.eletrons;
    return { nome, n: s.n, eletrons, fator, total: Math.round(eletrons * fator * 100) / 100 };
  });
  return { sigma: b.sigma, zef: b.zef, partes };
}

// ---------------------------------------------------------------
// 3. SÉRIE DE UM PERÍODO (blocos s e p, para os períodos se sobreporem no mesmo eixo)
// ---------------------------------------------------------------
/** Grupos dos blocos s e p, na ordem: a posição 1 a 8 no eixo x. */
export const GRUPOS_SP = [1, 2, 13, 14, 15, 16, 17, 18];

export interface PontoDoPeriodo {
  x: number;
  y: number | null;
  el: Elemento;
  estado: 'ok' | 'pendente' | 'sem_dado';
  nota?: string;
}

/** Elementos dos blocos s e p de um período (o bloco d fica de fora: o eixo é o mesmo para os períodos 2, 3 e 4). */
export function seriePeriodo(periodo: number, prop: Propriedade, raio: TipoDeRaio = 'covalente'): PontoDoPeriodo[] {
  return ELEMENTOS.filter((e) => e.periodo === periodo && e.grupo !== null && GRUPOS_SP.includes(e.grupo)).map((el) => {
    const v = valorDe(el, prop, raio);
    return { x: GRUPOS_SP.indexOf(el.grupo!) + 1, y: v.valor, el, estado: v.estado, nota: v.nota };
  });
}

export const unidadeDe = (p: Propriedade) => PROPRIEDADES[p].unidade;

// ---------------------------------------------------------------
// 4. QUEBRAS DE TENDÊNCIA: o ponto que anda na contramão
// ---------------------------------------------------------------
/**
 * Índices dos pontos que vão na direção CONTRÁRIA à tendência geral da série (do primeiro ao último valor).
 * Ex.: EI₁ do período 2 sobe de Li a Ne, mas cai de Be para B e de N para O → devolve os índices de B e O.
 * Pontos sem valor (null) são pulados: o vizinho é o último COM valor.
 */
export function quebrasDeTendencia(valores: (number | null)[]): number[] {
  const comValor = valores.map((v, i) => ({ v, i })).filter((p): p is { v: number; i: number } => typeof p.v === 'number');
  if (comValor.length < 3) return [];
  const sentido = Math.sign(comValor[comValor.length - 1].v - comValor[0].v);
  if (sentido === 0) return [];
  const quebras: number[] = [];
  for (let k = 1; k < comValor.length; k++) {
    if (Math.sign(comValor[k].v - comValor[k - 1].v) === -sentido) quebras.push(comValor[k].i);
  }
  return quebras;
}

// ---------------------------------------------------------------
// 5. ENERGIAS DE IONIZAÇÃO SUCESSIVAS (src/data/ionizacao-sucessiva.json; CRC 84ª ed., p. 10-178 e 10-180)
// ---------------------------------------------------------------
export const FONTE_EI_SUCESSIVAS = ionizacao.fonte;
const LISTA_EI = ionizacao.elementos as { Z: number; simbolo: string; ei_eV: (number | null)[] }[];
/** Z com EI sucessivas no arquivo (hoje: H a Ar). */
export const Z_COM_EI_SUCESSIVAS = LISTA_EI.map((e) => e.Z);

export interface Ionizacao {
  /** k = 1 para EI₁ (tira o 1º elétron), 2 para EI₂... */
  k: number;
  /** null = sem dado (nunca vira zero) */
  eV: number | null;
  /** subnível de onde sai o k-ésimo elétron (o mais externo que ainda resta) */
  subnivel: string;
  n: number;
  /** quantas vezes maior que a anterior (null na primeira ou sem dado) */
  razao: number | null;
}

/**
 * EI sucessivas de um elemento. De onde sai cada elétron: sempre do subnível mais externo que ainda tem elétron
 * (maior n; no mesmo n, maior ℓ). Para Z ≤ 18 isso é o inverso do preenchimento (não há caso d).
 */
export function eiSucessivas(Z: number): Ionizacao[] {
  const linha = LISTA_EI.find((e) => e.Z === Z);
  if (!linha) return [];
  // pilha de elétrons, do mais interno ao mais externo; tira-se do fim
  const pilha = subniveis(porZ(Z)!.configuracao).flatMap((s) => Array.from({ length: s.eletrons }, () => ({ nome: nomeSubnivel(s), n: s.n })));
  return linha.ei_eV.map((eV, i) => {
    const e = pilha[pilha.length - 1 - i];
    const ant = i > 0 ? linha.ei_eV[i - 1] : null;
    return { k: i + 1, eV, subnivel: e.nome, n: e.n, razao: eV !== null && ant !== null && ant !== undefined ? eV / ant : null };
  });
}

/**
 * O "salto": a primeira ionização que tira um elétron de uma camada MAIS INTERNA (n menor que o da EI₁).
 * Devolve o k desse elétron e quantas vezes a energia aumentou; null para H e He (uma camada só).
 */
export function saltoDeCamada(Z: number): { k: number; razao: number | null; nValencia: number; nCaroco: number } | null {
  const lista = eiSucessivas(Z);
  if (!lista.length) return null;
  const nValencia = lista[0].n;
  const primeiro = lista.find((x) => x.n < nValencia);
  return primeiro ? { k: primeiro.k, razao: primeiro.razao, nValencia, nCaroco: primeiro.n } : null;
}

/** Todos os pontos em que a ionização passa para uma camada mais interna (Al: k = 4, de n = 3 para 2, e k = 12, de 2 para 1). */
export function saltosDeCamada(Z: number): number[] {
  const l = eiSucessivas(Z);
  return l.filter((x, i) => i > 0 && x.n < l[i - 1].n).map((x) => x.k);
}
