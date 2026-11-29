// ============================================================
// diagrama-energia.ts — os TIPOS e as contas simples do componente
// genérico DiagramaEnergia.svelte (módulo 4, reaproveitado nos
// módulos 6, 10 e 11).
//
// Analogia: o diagrama é um prédio. Cada NÍVEL é um andar (energia),
// cada ORBITAL é um apartamento do andar (degenerescência = quantos
// apartamentos iguais o andar tem) e cada VAGA é uma cama: cabem
// dois elétrons por orbital, um ↑ e um ↓.
//
// Aqui NÃO há química de um módulo específico: quem decide se o
// preenchimento está certo é o modelo de cada módulo (ex.: tom.ts).
// O componente só desenha e avisa quando o aluno muda uma vaga.
// ============================================================

/** Valor de uma vaga: 0 = vazia, 1 = elétron ↑, −1 = elétron ↓. */
export type Vaga = 0 | 1 | -1;

/**
 * Um orbital = lista de vagas. Na tela são sempre 2 vagas, mas o tipo
 * aceita mais para que o modelo possa REPROVAR um caso impossível
 * (3 elétrons no mesmo orbital: controle plantado do teste de Pauli).
 */
export type Orbital = Vaga[];

/** Ocupação: para cada nível (pelo id), a lista dos seus orbitais. */
export type Ocupacao = Record<string, Orbital[]>;

/** Um nível do diagrama, como o componente genérico o recebe. */
export interface NivelDiagrama {
  /** identificador único (ex.: "π*2p") */
  id: string;
  /** o que aparece escrito ao lado do nível (ex.: "π*2p") */
  rotulo: string;
  /** texto curto extra, em letra menor (ex.: "não ligante") */
  nota?: string;
  /**
   * Posição vertical RELATIVA (maior = mais alto). Só importa a ordem e
   * o espaçamento qualitativo; quem usa decide se é ou não em escala.
   */
  energia: number;
  /** quantos orbitais de mesma energia (1 = σ, 2 = π, 3 = p atômico, 5 = d) */
  degenerescencia: number;
  /** coluna: 0 = esquerda, 1 = centro, 2 = direita (padrão: centro) */
  coluna?: 0 | 1 | 2;
  /** classe visual (ligante, antiligante, nao-ligante, atomico...); nunca é a única pista */
  classe?: string;
  /** se o aluno pode mexer nas vagas deste nível (padrão: sim) */
  editavel?: boolean;
  /** ids dos níveis com que este se liga por uma linha tracejada (correlação) */
  ligadoA?: string[];
}

/** Ocupação vazia (todas as vagas livres) para uma lista de níveis. */
export function ocupacaoVazia(niveis: { id: string; degenerescencia: number }[]): Ocupacao {
  const o: Ocupacao = {};
  for (const n of niveis) o[n.id] = Array.from({ length: n.degenerescencia }, () => [0, 0] as Orbital);
  return o;
}

/** Copia a ocupação (para não alterar a original sem querer). */
export function copiarOcupacao(o: Ocupacao): Ocupacao {
  const c: Ocupacao = {};
  for (const [k, orbs] of Object.entries(o)) c[k] = orbs.map((orb) => [...orb]);
  return c;
}

/** Quantos elétrons há num orbital (vagas diferentes de zero). */
export const eletronsNoOrbital = (orb: Orbital) => orb.filter((v) => v !== 0).length;

/** Quantos elétrons há num nível inteiro. */
export const eletronsNoNivel = (orbs: Orbital[] | undefined) => (orbs ?? []).reduce((t, o) => t + eletronsNoOrbital(o), 0);

/** Total de elétrons na ocupação. */
export const totalDeEletrons = (o: Ocupacao) => Object.values(o).reduce((t, orbs) => t + eletronsNoNivel(orbs), 0);

/** Elétrons desemparelhados: orbitais com exatamente um elétron. */
export const desemparelhados = (o: Ocupacao) =>
  Object.values(o).reduce((t, orbs) => t + orbs.filter((orb) => eletronsNoOrbital(orb) === 1).length, 0);

/** O clique numa vaga: vazia → ↑ → ↓ → vazia (igual ao Montador do VSEPR). */
export const proximaVaga = (v: Vaga): Vaga => (v === 0 ? 1 : v === 1 ? -1 : 0);
