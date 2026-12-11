// ============================================================
// simetria-reducao.ts — REDUÇÃO de uma representação redutível (módulo 3, cena "Reduza a representação").
//
// A ideia, em uma frase: uma representação redutível Γ (uma linha de caracteres que NÃO está na tabela) é
// sempre uma SOMA de linhas da tabela (as irredutíveis). Quantas vezes cada irredutível entra na soma?
//
//   n(irredutível) = (1/h) · Σ  g · χ_red · χ_irr        (Miessler, 5ª ed., p. 102–103)
//                            classes
//
//   h = ordem do grupo; g = número de operações da classe (o "2" de 2C3, o "3" de 3σv);
//   χ_red = caractere de Γ na classe; χ_irr = caractere da irredutível na mesma classe.
//
// Analogia: é como achar quantas moedas de cada valor há num cofrinho pesando-o de jeitos diferentes; as
// linhas da tabela são "ortogonais" (cena anterior), então cada uma "mede" só a sua parte, sem confundir com as outras.
// O resultado TEM de ser inteiro: uma fração indica erro de conta (nota VIII, p. 102). O erro mais comum é
// esquecer o g (o livro avisa na p. 106); a função `reduzirSemPeso` faz esse erro DE PROPÓSITO, para a tela mostrar.
//
// Depois de reduzir, a coluna da direita da tabela classifica cada parte (p. 103 e 107–110):
//   - translação: as irredutíveis de x, y, z;  rotação: as de Rx, Ry, Rz;  vibração: o que sobra;
//   - ativa no infravermelho (IV): a irredutível tem x, y ou z (p. 107);
//   - ativa no Raman: a irredutível tem uma função de 2º grau (xy, xz, yz, x², y², z² ou combinação) (p. 110).
//
// Tudo aqui é puro (sem tela): a interface `ReducaoDeRepresentacao.svelte` só lê estas funções.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014). Página impressa = PDF − 15.
// ============================================================
import { tabelaDe, type TabelaDeCaracteres } from './simetria';
import { funcoesLineares, funcoesQuadraticas, gruposQuadraticos } from './simetria-visual';

/** O que a representação descreve: TODOS os movimentos (3N vetores x, y, z) ou só os estiramentos de ligação. */
export type BaseDaRepresentacao = 'todos-os-movimentos' | 'estiramentos';

/** Um exemplo trabalhado no livro: grupo, Γ (um caractere por classe, na ordem da tabela) e a resposta do livro. */
export interface ExemploDeReducao {
  id: string;
  /** nome curto para o botão */
  rotulo: string;
  /** fórmula em texto simples (para leitor de tela) */
  formula: string;
  grupo: string;
  base: BaseDaRepresentacao;
  /** o que são os vetores da base, em palavras */
  vetores: string;
  /** caracteres de Γ, um por classe, na ordem das colunas da tabela do grupo */
  gama: number[];
  /** a resposta impressa no livro, para conferência nos testes */
  respostaDoLivro: string;
  fonte: string;
  revisao: 'ia';
}

/**
 * Exemplos trabalhados do livro (cada Γ e cada resposta foi lida na página citada).
 * Ficam aqui, e não no JSON do bibliógrafo, por serem dados DO EXEMPLO (não da tabela); a tabela vem de simetria.json.
 */
export const EXEMPLOS_DE_REDUCAO: ExemploDeReducao[] = [
  {
    id: 'agua',
    rotulo: 'H₂O, todos os movimentos',
    formula: 'H2O',
    grupo: 'C2v',
    base: 'todos-os-movimentos',
    vetores: 'x, y e z em cada um dos 3 átomos (9 vetores)',
    gama: [9, -1, 3, 1],
    respostaDoLivro: '3A1 + A2 + 3B1 + 2B2',
    fonte: 'Miessler, Fischer e Tarr, 5ª ed., seção 4.4.2: Γ na p. 102; redução na p. 103; Tabela 4.11 (vibrações 2A1 + B1), p. 103.',
    revisao: 'ia',
  },
  {
    id: 'cis-dicarbonila',
    rotulo: 'cis-ML₂(CO)₂, estiramentos C–O',
    formula: 'cis-ML2(CO)2',
    grupo: 'C2v',
    base: 'estiramentos',
    vetores: 'uma seta em cada ligação C–O (2 vetores)',
    gama: [2, 0, 2, 0],
    respostaDoLivro: 'A1 + B1',
    fonte: 'Miessler, Fischer e Tarr, 5ª ed., seção 4.4.2, Figura 4.27 e texto, p. 108.',
    revisao: 'ia',
  },
  {
    id: 'fac-tricarbonila',
    rotulo: 'fac-Mo(CO)₃L₃, estiramentos C–O',
    formula: 'fac-Mo(CO)3(CH3CH2CN)3',
    grupo: 'C3v',
    base: 'estiramentos',
    vetores: 'uma seta em cada ligação C–O (3 vetores)',
    gama: [3, 0, 1],
    respostaDoLivro: 'A1 + E',
    fonte: 'Miessler, Fischer e Tarr, 5ª ed., Exemplo 4.6, p. 109.',
    revisao: 'ia',
  },
  {
    id: 'xeo4',
    rotulo: 'XeO₄, estiramentos Xe–O',
    formula: 'XeO4',
    grupo: 'Td',
    base: 'estiramentos',
    vetores: 'uma seta em cada ligação Xe–O (4 vetores)',
    gama: [4, 1, 0, 0, 2],
    respostaDoLivro: 'A1 + T2',
    fonte: 'Miessler, Fischer e Tarr, 5ª ed., Exemplo 4.7, p. 110.',
    revisao: 'ia',
  },
];
export const exemploDeReducao = (id: string) => EXEMPLOS_DE_REDUCAO.find((e) => e.id === id);

/** Os números de que a fórmula precisa, já conferidos (grupo finito, caracteres numéricos). */
function exigirFinita(t: TabelaDeCaracteres): { h: number; g: number[] } {
  if (t.ordem === null || !t.tamanho_das_classes) throw new Error(`${t.grupo}: grupo de ordem infinita, a fórmula de redução não se aplica assim`);
  return { h: t.ordem, g: t.tamanho_das_classes };
}

/** Uma linha da conta: classe, g, χ_red, χ_irr e o produto g·χ_red·χ_irr. */
export interface Parcela {
  classe: string;
  g: number;
  chiRed: number;
  chiIrr: number;
  produto: number;
}
/** A conta inteira para UMA irredutível: as parcelas, a soma, h e n = soma / h. */
export interface ContaDeReducao {
  irrep: string;
  parcelas: Parcela[];
  soma: number;
  h: number;
  n: number;
  /** n é inteiro? (se não for, houve erro: nota VIII, p. 102) */
  inteiro: boolean;
}

/**
 * A conta da fórmula de redução para a irredutível `irrep`, parcela por parcela (é o que a tela mostra passo a passo).
 * `comPeso = false` esquece o g de cada classe: o ERRO que o livro avisa na p. 106 (serve para a tela ensinar o erro).
 */
export function contaDaReducao(t: TabelaDeCaracteres, gama: number[], irrep: string, comPeso = true): ContaDeReducao {
  const { h, g } = exigirFinita(t);
  if (gama.length !== t.operacoes.length) throw new Error(`Γ tem ${gama.length} caracteres, mas o ${t.grupo} tem ${t.operacoes.length} classes`);
  const linha = t.irreps.find((r) => r.nome === irrep);
  if (!linha) throw new Error(`${irrep} não é uma linha do ${t.grupo}`);
  const parcelas = t.operacoes.map((classe, c) => {
    const chiIrr = linha.caracteres[c];
    if (typeof chiIrr !== 'number') throw new Error(`${t.grupo}: caractere não numérico`);
    const peso = comPeso ? g[c] : 1;
    return { classe, g: peso, chiRed: gama[c], chiIrr, produto: peso * gama[c] * chiIrr };
  });
  const soma = parcelas.reduce((s, p) => s + p.produto, 0);
  const n = soma / h;
  return { irrep, parcelas, soma, h, n, inteiro: Math.abs(n - Math.round(n)) < 1e-9 };
}

/** Quantas vezes cada irredutível aparece em Γ (na ordem da tabela). Lança erro se alguma conta der fração. */
export function reduzir(t: TabelaDeCaracteres, gama: number[]): { irrep: string; n: number }[] {
  return t.irreps.map((r) => {
    const c = contaDaReducao(t, gama, r.nome);
    if (!c.inteiro) throw new Error(`${r.nome}: n = ${c.n} não é inteiro; Γ não é uma representação do ${t.grupo} (ou a conta está errada)`);
    return { irrep: r.nome, n: Math.round(c.n) };
  });
}

/** O mesmo, com o erro de esquecer o tamanho das classes: devolve os n (podem sair fracionários ou errados). */
export function reduzirSemPeso(t: TabelaDeCaracteres, gama: number[]): { irrep: string; n: number }[] {
  return t.irreps.map((r) => ({ irrep: r.nome, n: contaDaReducao(t, gama, r.nome, false).n }));
}

/** Escreve a soma como no livro: [{A1,3},{A2,1},{B1,0}] → "3A1 + A2". Coeficiente 1 não se escreve. */
export function textoDaSoma(partes: { irrep: string; n: number }[]): string {
  const t = partes.filter((p) => p.n > 0).map((p) => `${p.n === 1 ? '' : p.n}${p.irrep}`);
  return t.length ? t.join(' + ') : '0';
}

/** Dimensão de cada irredutível (o caractere sob E): A, B = 1; E = 2; T = 3. */
export function dimensao(t: TabelaDeCaracteres, irrep: string): number {
  const v = t.irreps.find((r) => r.nome === irrep)?.caracteres[0];
  if (typeof v !== 'number') throw new Error(`${irrep} não é uma linha do ${t.grupo}`);
  return v;
}

/** Conferência de bolso: Σ n · dimensão = χ(E) (o número de vetores da base). */
export const somaDasDimensoes = (t: TabelaDeCaracteres, partes: { irrep: string; n: number }[]) =>
  partes.reduce((s, p) => s + p.n * dimensao(t, p.irrep), 0);

/** Quantas translações (x, y, z) e rotações (Rx, Ry, Rz) a coluna da direita põe nesta irredutível. */
function contarFuncoes(funcoes: string | undefined): { translacao: number; rotacao: number } {
  const fs = funcoesLineares(funcoes);
  return { translacao: fs.filter((f) => !f.giro).length, rotacao: fs.filter((f) => f.giro).length };
}

/**
 * Separa a soma de TODOS os movimentos em translação, rotação e vibração (Miessler, Tabela 4.11, p. 103).
 * Translação e rotação vêm da coluna da direita (x, y, z; Rx, Ry, Rz); vibração é o resto.
 * Se a base for só de estiramentos, tudo já é vibração.
 */
export function classificarMovimentos(
  t: TabelaDeCaracteres,
  partes: { irrep: string; n: number }[],
  base: BaseDaRepresentacao,
): { translacao: { irrep: string; n: number }[]; rotacao: { irrep: string; n: number }[]; vibracao: { irrep: string; n: number }[] } {
  if (base === 'estiramentos') return { translacao: [], rotacao: [], vibracao: partes.map((p) => ({ ...p })) };
  const translacao = partes.map((p) => ({ irrep: p.irrep, n: contarFuncoes(t.irreps.find((r) => r.nome === p.irrep)?.funcoes).translacao }));
  const rotacao = partes.map((p) => ({ irrep: p.irrep, n: contarFuncoes(t.irreps.find((r) => r.nome === p.irrep)?.funcoes).rotacao }));
  const vibracao = partes.map((p, i) => ({ irrep: p.irrep, n: p.n - translacao[i].n - rotacao[i].n }));
  if (vibracao.some((v) => v.n < 0)) throw new Error('Sobrou número negativo de vibrações: Γ não descreve todos os movimentos');
  return { translacao, rotacao, vibracao };
}

/** Atividade espectroscópica de uma irredutível pelas funções da tabela (IV: p. 107; Raman: p. 110). */
export interface Atividade {
  /** ativa no infravermelho: tem x, y ou z */
  iv: boolean;
  /** as funções que tornam ativa no IV (ex.: ["z"]) */
  funcoesIV: string[];
  /** ativa no Raman: tem função de 2º grau */
  raman: boolean;
  /** as funções que tornam ativa no Raman (ex.: ["x²", "y²", "z²"]) */
  funcoesRaman: string[];
}
export function atividade(t: TabelaDeCaracteres, irrep: string): Atividade {
  const f = t.irreps.find((r) => r.nome === irrep)?.funcoes;
  const funcoesIV = funcoesLineares(f).filter((x) => !x.giro).map((x) => x.nome);
  const funcoesRaman = [...funcoesQuadraticas(f), ...gruposQuadraticos(f).map((g) => `(${g.join(', ')})`)];
  return { iv: funcoesIV.length > 0, funcoesIV, raman: funcoesRaman.length > 0, funcoesRaman };
}

/** Atalho para a tela: a tabela do exemplo (ou erro, se o grupo não estiver no JSON). */
export function tabelaDoExemplo(e: ExemploDeReducao): TabelaDeCaracteres {
  const t = tabelaDe(e.grupo);
  if (!t) throw new Error(`Tabela do ${e.grupo} não está em simetria.json`);
  return t;
}
