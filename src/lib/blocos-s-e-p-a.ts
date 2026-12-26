// ============================================================
// blocos-s-e-p-a.ts — o MODELO PURO do módulo 8a (Blocos s e p, parte A: grupos 1, 2 e 13).
// Aqui mora a "química" das figuras; as telas (src/components/blocos-s-e-p/) só LEEM estas funções:
//   1. reacao(elemento, reagente): o que o livro diz de cada cruzamento da matriz (produto, equação, estado);
//   2. balanceada(equacao): confere se átomos e carga fecham dos dois lados (a "contabilidade" da equação);
//   3. tendenciaDoGrupo(grupo, propriedade): ordena SÓ os valores que existem; o que falta fica de fora (não inventa);
//   4. oxidoDoAlcalino(M): Li → óxido, Na → peróxido, K/Rb/Cs → superóxido (tabela da combustão no ar, Miessler p. 256);
//   5. opcoesDePrevisao: os botões do "prever antes de ver", cada um com o porquê (o erro também se ensina);
//   6. contagemDoDiborano: os 12 elétrons de valência do B₂H₆ repartidos entre ligações terminais e pontes.
// Sem DOM e sem Svelte. Dados em src/data/blocos-s-e-p-a.json (cada número com fonte e página).
//
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 8, p. 245–270
// (página impressa = PDF − 15).
//
// Analogia para o balanceamento: uma equação é um extrato bancário de átomos. Tudo o que entra do lado
// esquerdo (reagentes) tem de sair do lado direito (produtos), elemento por elemento, e a carga elétrica
// também; se sobra ou falta um único átomo, a conta não fecha e o teste reprova.
// ============================================================
import dados from '../data/blocos-s-e-p-a.json';
import { formulaUnicode } from './formula-unicode';

// ---------- tipos ----------
export type Grupo = 1 | 2 | 13;
export type IdReagente = 'O2' | 'H2O' | 'H2' | 'N2' | 'halogenios' | 'acidos' | 'NH3';
/** Três estados de uma célula: equação do livro (ou balanceada a partir do produto do livro), equação
 *  "generalizada" (o livro escreve para um elemento e afirma para o grupo) e "sem dado no livro" (NUNCA "não reage"). */
export type EstadoReacao = 'com_dado' | 'generalizado_do_exemplo' | 'sem_dado_no_livro';
export type PropriedadeTendencia = 'raio' | 'energia_ionizacao' | 'eletronegatividade' | 'ponto_fusao';

/** Uma espécie de uma equação: coeficiente, fórmula, carga e a contagem de átomos (do JSON). */
export interface EspecieEq {
  coef: number;
  formula: string;
  carga: number;
  atomos: Record<string, number>;
}
/** Uma equação "desmontada": reagentes e produtos. É isto que `balanceada` confere. */
export interface Equacao {
  reagentes: EspecieEq[];
  produtos: EspecieEq[];
}

export interface Reacao {
  elemento: string;
  reagente: IdReagente;
  estado: EstadoReacao;
  /** fórmula do produto, como no JSON ("Na2O2", "KOH + H2"); null quando sem dado */
  produto: string | null;
  /** equação em mhchem (para o MDX); null quando sem dado */
  equacao: string | null;
  especies: Equacao | null;
  /** produto menor e a sua equação (só na combustão no ar dos alcalinos, quando o livro cita) */
  produtoMenor: string | null;
  especiesMenor: Equacao | null;
  tipoOxido: string | null;
  condicao: string | null;
  observacao: string | null;
  /** true quando o livro dá só o PRODUTO e a equação foi balanceada por nós (óxidos dos alcalinos, p. 256):
   *  a tela mostra um selo, para a equação não parecer citada do livro */
  balanceadaPorNos: boolean;
  /** por que não há dado (só quando sem dado) */
  motivo: string | null;
  fonte: string;
}

interface ValorJson {
  valor: number | null;
  fonte: string;
  unidade?: string;
  aproximado?: boolean;
  ion?: string;
}
interface ElementoJson {
  simbolo: string;
  nome: string;
  grupo: number;
  energia_ionizacao_kJ_mol: ValorJson;
  eletronegatividade_allen: ValorJson;
  ponto_fusao_C: ValorJson;
  raio_cristal_pm_nc6: ValorJson;
  [k: string]: unknown;
}
interface ReacaoJson {
  elemento: string;
  reagente: string;
  estado: string;
  produto?: string;
  equacao?: string;
  especies?: Equacao;
  produto_menor?: string;
  especies_menor?: Equacao;
  tipo_oxido?: string;
  condicao?: string;
  observacao?: string;
  balanceada_por_nos?: boolean;
  /** motivo para a matriz NÃO mostrar a célula, embora haja equação generalizada (decisão registrada no próprio JSON) */
  fora_da_matriz?: string;
  generalizado_do_exemplo?: boolean;
  sem_dado_no_livro?: boolean;
  motivo?: string;
  fonte: string;
}

const ELEMENTOS = dados.elementos as unknown as ElementoJson[];
const REACOES = dados.reacoes as unknown as ReacaoJson[];

/** Rótulos dos reagentes (do JSON), para a tela. */
export const REAGENTES: readonly { id: IdReagente; rotulo: string }[] = dados.reagentes as { id: IdReagente; rotulo: string }[];

/** Elementos de um grupo, de cima para baixo (a ordem do JSON é a da tabela periódica). */
export function elementosDoGrupo(grupo: Grupo): { simbolo: string; nome: string }[] {
  return ELEMENTOS.filter((e) => e.grupo === grupo).map((e) => ({ simbolo: e.simbolo, nome: e.nome }));
}
/** Grupo de um símbolo (ou null, se não está no módulo). */
export function grupoDe(simbolo: string): Grupo | null {
  const e = ELEMENTOS.find((x) => x.simbolo === simbolo);
  return e ? (e.grupo as Grupo) : null;
}
export function nomeDe(simbolo: string): string {
  return ELEMENTOS.find((x) => x.simbolo === simbolo)?.nome ?? simbolo;
}

// ============================================================
// 1. reacao(elemento, reagente)
// ============================================================
/** O cruzamento elemento × reagente, lido do JSON; null se o par nem existe no arquivo. */
export function reacao(elemento: string, reagente: IdReagente): Reacao | null {
  const r = REACOES.find((x) => x.elemento === elemento && x.reagente === reagente);
  if (!r) return null;
  const semDado = r.sem_dado_no_livro === true || r.estado === 'sem_dado_no_livro';
  const estado: EstadoReacao = semDado ? 'sem_dado_no_livro' : r.generalizado_do_exemplo ? 'generalizado_do_exemplo' : 'com_dado';
  return {
    elemento,
    reagente,
    estado,
    produto: semDado ? null : (r.produto ?? null),
    equacao: semDado ? null : (r.equacao ?? null),
    especies: semDado ? null : (r.especies ?? null),
    produtoMenor: r.produto_menor ?? null,
    especiesMenor: r.especies_menor ?? null,
    tipoOxido: r.tipo_oxido ?? null,
    condicao: r.condicao ?? null,
    observacao: r.observacao ?? null,
    balanceadaPorNos: !semDado && r.balanceada_por_nos === true,
    motivo: semDado ? (r.motivo ?? 'o livro não descreve esta reação; não afirmar "não reage".') : null,
    fonte: r.fonte,
  };
}

/** Todas as reações do JSON (para o teste que percorre todas as equações). */
export function todasAsReacoes(): Reacao[] {
  return REACOES.map((r) => reacao(r.elemento, r.reagente as IdReagente)!);
}

// ---------- a matriz da âncora ----------
/** Linhas da matriz: os elementos dos grupos 1 e 2 (o grupo 13 não tem nenhuma reação no livro). */
export const LINHAS_DA_MATRIZ = ['Li', 'Na', 'K', 'Rb', 'Cs', 'Be', 'Mg', 'Ca', 'Sr', 'Ba'] as const;
/** Colunas da matriz: as quatro do Miessler e, depois, H₂, N₂ e halogênios (Housecroft, p. 262 e 279). */
export const COLUNAS_DA_MATRIZ: readonly IdReagente[] = ['O2', 'H2O', 'acidos', 'NH3', 'H2', 'N2', 'halogenios'];

/**
 * Cruzamentos que a MATRIZ deixa de fora, mesmo havendo equação generalizada no JSON (decisão do contrato).
 * A decisão mora no PRÓPRIO JSON (campo `fora_da_matriz`, com o motivo e a página), para qualquer outra tela
 * que leia os dados saber dela. Hoje: Be + H⁺ (o livro diz que todos os alcalino-terrosos reagem com ácidos,
 * mas também que o Be é bem diferente dos demais, Miessler, p. 260). Fica tracejado, com o motivo.
 */
export const FORA_DA_MATRIZ: Readonly<Record<string, string>> = Object.fromEntries(
  REACOES.filter((r) => typeof r.fora_da_matriz === 'string').map((r) => [`${r.elemento}|${r.reagente}`, r.fora_da_matriz!]),
);

/** A célula da matriz: igual a `reacao`, exceto os cruzamentos de FORA_DA_MATRIZ, que viram "sem dado" com o motivo. */
export function celulaDaMatriz(elemento: string, reagente: IdReagente): Reacao | null {
  const r = reacao(elemento, reagente);
  const fora = FORA_DA_MATRIZ[`${elemento}|${reagente}`];
  if (!r || !fora) return r;
  return { ...r, estado: 'sem_dado_no_livro', produto: null, equacao: null, especies: null, balanceadaPorNos: false, motivo: fora };
}

/** Elementos do 2º período na matriz (contorno) e o que o livro diz deles (p. 249, 256, 260–261).
 *  ATENÇÃO: B < Be NÃO mora aqui; é exceção da EI no período (p. 248), ver `excecoesDaEiNoPeriodo`. */
export function anomaliaDo2oPeriodo(simbolo: string): { enunciado: string; fonte: string; nota?: string }[] {
  return (dados.anomalias_2o_periodo as { elemento?: string; enunciado: string; fonte: string; nota?: string }[])
    .filter((a) => a.elemento === simbolo)
    .map((a) => ({ enunciado: a.enunciado, fonte: a.fonte, nota: a.nota }));
}

/** Exceções da 1ª EI ao longo do período (Miessler, p. 248): três elementos do grupo 13 abaixo do grupo 2 anterior. */
export function excecoesDaEiNoPeriodo(): { enunciado: string; pares: { grupo13: string; grupo2: string }[]; fonte: string } {
  const x = dados.excecoes_da_ei_no_periodo;
  return { enunciado: x.enunciado, pares: x.pares, fonte: x.fonte };
}

// ============================================================
// 2. balanceada(equacao): átomos e carga
// ============================================================
export interface Balanco {
  ok: boolean;
  /** átomos de cada elemento: [esquerda, direita] */
  atomos: Record<string, [number, number]>;
  carga: [number, number];
  /** elementos que não fecham */
  desbalanceados: string[];
}

function somaLado(lado: readonly EspecieEq[]): { atomos: Record<string, number>; carga: number } {
  const atomos: Record<string, number> = {};
  let carga = 0;
  for (const e of lado) {
    for (const [el, n] of Object.entries(e.atomos)) atomos[el] = (atomos[el] ?? 0) + e.coef * n;
    carga += e.coef * e.carga;
  }
  return { atomos, carga };
}

/** Confere átomos (elemento por elemento) e carga total dos dois lados. */
export function balanceada(equacao: Equacao): Balanco {
  const esq = somaLado(equacao.reagentes);
  const dir = somaLado(equacao.produtos);
  const todos = new Set([...Object.keys(esq.atomos), ...Object.keys(dir.atomos)]);
  const atomos: Record<string, [number, number]> = {};
  const desbalanceados: string[] = [];
  for (const el of todos) {
    const par: [number, number] = [esq.atomos[el] ?? 0, dir.atomos[el] ?? 0];
    atomos[el] = par;
    if (par[0] !== par[1]) desbalanceados.push(el);
  }
  const ok = desbalanceados.length === 0 && esq.carga === dir.carga;
  return { ok, atomos, carga: [esq.carga, dir.carga], desbalanceados };
}

// ---------- leitura independente da fórmula (para conferir o JSON contra a própria fórmula) ----------
/**
 * Conta os átomos de uma fórmula simples: "Ca(OH)2" → { Ca: 1, O: 2, H: 2 }. Aceita parênteses aninhados.
 * Serve para o teste conferir que os `atomos` guardados no JSON batem com a fórmula escrita (dupla conferência).
 */
export function atomosDaFormula(formula: string): Record<string, number> {
  let i = 0;
  function grupo(): Record<string, number> {
    const conta: Record<string, number> = {};
    while (i < formula.length && formula[i] !== ')') {
      let parte: Record<string, number>;
      if (formula[i] === '(') {
        i++;
        parte = grupo();
        i++; // fecha ')'
      } else {
        const m = /^[A-Z][a-z]?/.exec(formula.slice(i));
        if (!m) throw new Error(`fórmula ilegível: ${formula}`);
        i += m[0].length;
        parte = { [m[0]]: 1 };
      }
      const n = /^\d+/.exec(formula.slice(i));
      const mult = n ? Number(n[0]) : 1;
      if (n) i += n[0].length;
      for (const [el, k] of Object.entries(parte)) conta[el] = (conta[el] ?? 0) + k * mult;
    }
    return conta;
  }
  return grupo();
}

/**
 * Lê a equação mhchem do JSON ("\ce{Mg + 2 H+ -> Mg^2+ + H2}") e devolve coeficiente, fórmula e carga de cada espécie.
 * Só entende o que este módulo usa (sem estados físicos nem setas duplas). Assim o teste confere que o TEXTO
 * da equação (que o MDX mostra) diz o mesmo que as `especies` (que o balanço confere).
 */
export function lerEquacaoMhchem(ce: string): { reagentes: { coef: number; formula: string; carga: number }[]; produtos: { coef: number; formula: string; carga: number }[] } {
  const m = /^\\ce\{(.+)\}$/.exec(ce.trim());
  if (!m) throw new Error(`não é \\ce{...}: ${ce}`);
  const [esq, dir] = m[1].split('->');
  const lado = (t: string) =>
    t
      .split(' + ')
      .map((s) => s.trim())
      .map((s) => {
        const c = /^(\d+)\s+(.+)$/.exec(s);
        const coef = c ? Number(c[1]) : 1;
        let f = c ? c[2] : s;
        let carga = 0;
        const q = /\^?(\d*)([+-])$/.exec(f);
        if (q) {
          carga = (q[2] === '+' ? 1 : -1) * (q[1] ? Number(q[1]) : 1);
          f = f.slice(0, q.index);
        }
        return { coef, formula: f, carga };
      });
  return { reagentes: lado(esq), produtos: lado(dir) };
}

// ---------- escrita na tela ----------
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** "Mg" + carga 2 → "Mg²⁺"; "H2O" → "H₂O" (sem KaTeX no navegador). */
export function formulaComCarga(formula: string, carga = 0): string {
  const base = formulaUnicode(formula);
  if (!carga) return base;
  const n = Math.abs(carga) === 1 ? '' : String(Math.abs(carga)).replace(/\d/g, (d) => SUP[Number(d)]);
  return base + n + (carga > 0 ? '⁺' : '⁻');
}
/** A equação em texto para a tela: "2 Na + 2 H₂O → 2 NaOH + H₂". */
export function equacaoEmTexto(eq: Equacao): string {
  const lado = (l: EspecieEq[]) => l.map((e) => `${e.coef === 1 ? '' : e.coef + ' '}${formulaComCarga(e.formula, e.carga)}`).join(' + ');
  return `${lado(eq.reagentes)} → ${lado(eq.produtos)}`;
}
/** Produto do JSON ("KOH + H2", "Be2+ + H2") para a tela. */
export function produtoEmTexto(produto: string): string {
  return produto
    .split(' + ')
    .map((p) => {
      const q = /^(.*?)(\d*)([+-])$/.exec(p);
      if (q && q[1]) return formulaComCarga(q[1], (q[3] === '+' ? 1 : -1) * (q[2] ? Number(q[2]) : 1));
      return formulaUnicode(p);
    })
    .join(' + ');
}

// ============================================================
// 3. tendenciaDoGrupo(grupo, propriedade)
// ============================================================
const CAMPO: Record<PropriedadeTendencia, keyof ElementoJson> = {
  raio: 'raio_cristal_pm_nc6',
  energia_ionizacao: 'energia_ionizacao_kJ_mol',
  eletronegatividade: 'eletronegatividade_allen',
  ponto_fusao: 'ponto_fusao_C',
};
/** Nome, unidade e casas de cada propriedade, para a tela. A eletronegatividade é a de ALLEN (a do livro), não a de Pauling. */
export const PROPRIEDADES: Readonly<Record<PropriedadeTendencia, { nome: string; curto: string; unidade: string; casas: number }>> = {
  raio: { nome: 'raio do íon (cristal, NC 6)', curto: 'raio do íon', unidade: 'pm', casas: 0 },
  energia_ionizacao: { nome: '1ª energia de ionização', curto: '1ª EI', unidade: 'kJ/mol', casas: 0 },
  eletronegatividade: { nome: 'eletronegatividade (Allen)', curto: 'eletroneg. (Allen)', unidade: '', casas: 3 },
  ponto_fusao: { nome: 'ponto de fusão', curto: 'fusão', unidade: '°C', casas: 1 },
};

export interface ValorDoElemento {
  simbolo: string;
  nome: string;
  /** null = sem fonte ([PENDENTE_FONTE]); NUNCA zero */
  valor: number | null;
  fonte: string;
  aproximado: boolean;
  /** íon a que o raio se refere (Li⁺, Mg²⁺...), quando a propriedade é o raio */
  ion?: string;
}
export type Sentido = 'cresce' | 'decresce' | 'nao_monotona' | 'insuficiente';
export interface Tendencia {
  grupo: Grupo;
  propriedade: PropriedadeTendencia;
  /** todos os elementos do grupo, de cima para baixo, com valor ou null */
  porPosicao: ValorDoElemento[];
  /** SÓ os que têm valor, do menor para o maior (o que falta não entra: nada de extrapolar) */
  ordenados: ValorDoElemento[];
  /** os que não têm valor com fonte */
  semDado: string[];
  /** como o valor muda DESCENDO o grupo, olhando só os vizinhos com dado; "insuficiente" com menos de 3 valores */
  sentido: Sentido;
}

export function valorDe(simbolo: string, propriedade: PropriedadeTendencia): ValorDoElemento | null {
  const e = ELEMENTOS.find((x) => x.simbolo === simbolo);
  if (!e) return null;
  const v = e[CAMPO[propriedade]] as ValorJson | undefined;
  const valor = v && typeof v.valor === 'number' && Number.isFinite(v.valor) && !String(v.fonte).includes('[PENDENTE_FONTE]') ? v.valor : null;
  return { simbolo: e.simbolo, nome: e.nome, valor, fonte: v?.fonte ?? '[PENDENTE_FONTE]', aproximado: v?.aproximado === true, ion: v?.ion };
}

export function tendenciaDoGrupo(grupo: Grupo, propriedade: PropriedadeTendencia): Tendencia {
  const porPosicao = ELEMENTOS.filter((e) => e.grupo === grupo).map((e) => valorDe(e.simbolo, propriedade)!);
  const comValor = porPosicao.filter((v) => v.valor !== null);
  const ordenados = [...comValor].sort((a, b) => a.valor! - b.valor!);
  const semDado = porPosicao.filter((v) => v.valor === null).map((v) => v.simbolo);
  let sentido: Sentido = 'insuficiente';
  if (comValor.length >= 3) {
    const passos = comValor.slice(1).map((v, k) => Math.sign(v.valor! - comValor[k].valor!));
    sentido = passos.every((s) => s > 0) ? 'cresce' : passos.every((s) => s < 0) ? 'decresce' : 'nao_monotona';
  }
  return { grupo, propriedade, porPosicao, ordenados, semDado, sentido };
}

/** Fração 0,2–1 para o TAMANHO de um cartão (regra do Gabriel: 20% a 100% da casa); null fica null. */
export function fracaoDeTamanho(valores: readonly (number | null)[]): (number | null)[] {
  const v = valores.filter((x): x is number => typeof x === 'number' && Number.isFinite(x));
  if (!v.length) return valores.map(() => null);
  const min = Math.min(...v);
  const max = Math.max(...v);
  return valores.map((x) => (x === null || !Number.isFinite(x) ? null : max === min ? 1 : 0.2 + (0.8 * (x - min)) / (max - min)));
}

// ============================================================
// 4. oxidoDoAlcalino(M)
// ============================================================
export type TipoOxido = 'óxido' | 'peróxido' | 'superóxido';
export interface OxidoAlcalino {
  elemento: string;
  principal: string;
  tipo: TipoOxido;
  menor: string | null;
  fonte: string;
}
/** O que cada alcalino forma ao queimar NO AR (Miessler, p. 256); null se não é alcalino do módulo. */
export function oxidoDoAlcalino(M: string): OxidoAlcalino | null {
  if (grupoDe(M) !== 1) return null;
  const r = reacao(M, 'O2');
  if (!r || r.estado === 'sem_dado_no_livro' || !r.produto) return null;
  return { elemento: M, principal: r.produto, tipo: r.tipoOxido as TipoOxido, menor: r.produtoMenor, fonte: r.fonte };
}

// ============================================================
// 5. opcoesDePrevisao: os botões do "prever antes de ver"
// ============================================================
export interface OpcaoDePrevisao {
  id: string;
  /** o que o botão mostra ("peróxido, Na₂O₂") */
  rotulo: string;
  correta: boolean;
  /** por que está certa ou errada, com o que o livro diz (o erro também se ensina) */
  porque: string;
}

const PAG_O2 = 'Miessler, p. 256';

/** Fórmulas genéricas de cada tipo, com o símbolo do metal no lugar de M. */
function opcoesBrutas(M: string, g: Grupo, reagente: IdReagente): { id: string; produto: string; rotulo: string }[] {
  const f = (s: string) => produtoEmTexto(s);
  if (reagente === 'O2' && g === 1)
    return [
      { id: 'oxido', produto: `${M}2O`, rotulo: `óxido, ${f(`${M}2O`)}` },
      { id: 'peroxido', produto: `${M}2O2`, rotulo: `peróxido, ${f(`${M}2O2`)}` },
      { id: 'superoxido', produto: `${M}O2`, rotulo: `superóxido, ${f(`${M}O2`)}` },
    ];
  if (reagente === 'O2' && g === 2)
    return [
      { id: 'oxido', produto: `${M}O`, rotulo: `óxido, ${f(`${M}O`)}` },
      { id: 'peroxido', produto: `${M}O2`, rotulo: `peróxido, ${f(`${M}O2`)}` },
    ];
  if (reagente === 'H2' || reagente === 'halogenios') {
    const [a, nome] = reagente === 'H2' ? ['H', 'hidreto'] : ['X', 'haleto'];
    return [
      { id: 'um', produto: `${M}${a}`, rotulo: `${nome}, ${f(`${M}${a}`)}` },
      { id: 'dois', produto: `${M}${a}2`, rotulo: `${nome}, ${f(`${M}${a}2`)}` },
    ];
  }
  if (reagente === 'N2')
    return [
      { id: 'nitreto', produto: g === 1 ? `${M}3N` : `${M}3N2`, rotulo: `nitreto, ${f(g === 1 ? `${M}3N` : `${M}3N2`)}` },
      { id: 'um-a-um', produto: `${M}N`, rotulo: `nitreto, ${f(`${M}N`)}` },
    ];
  if (reagente === 'H2O' && g === 1)
    return [
      { id: 'hidroxido', produto: `${M}OH + H2`, rotulo: `hidróxido + H₂, ${f(`${M}OH + H2`)}` },
      { id: 'oxido', produto: `${M}2O + H2`, rotulo: `óxido + H₂, ${f(`${M}2O + H2`)}` },
    ];
  if (reagente === 'H2O' && g === 2)
    return [
      { id: 'hidroxido', produto: `${M}(OH)2 + H2`, rotulo: `hidróxido + H₂, ${f(`${M}(OH)2 + H2`)}` },
      { id: 'hidroxido1', produto: `${M}OH + H2`, rotulo: `${f(`${M}OH + H2`)}` },
    ];
  if (reagente === 'acidos' && g === 2)
    return [
      { id: 'ion2', produto: `${M}2+ + H2`, rotulo: `íon 2+ e H₂, ${f(`${M}2+ + H2`)}` },
      { id: 'ion1', produto: `${M}+ + H2`, rotulo: `íon 1+ e H₂, ${f(`${M}+ + H2`)}` },
    ];
  if (reagente === 'NH3' && g === 1)
    return [
      { id: 'amida', produto: `${M}NH2 + H2`, rotulo: `amida + H₂, ${f(`${M}NH2 + H2`)}` },
      { id: 'hidroxido', produto: `${M}OH + H2`, rotulo: `hidróxido + H₂, ${f(`${M}OH + H2`)}` },
    ];
  return [];
}

/** Explicação de uma opção errada: o que o livro diz, sem afirmar nada além dele. */
function porqueErrada(r: Reacao, id: string, g: Grupo): string {
  const certo = produtoEmTexto(r.produto!);
  if (r.reagente === 'O2' && g === 2)
    return `Aquecido em O₂, o metal do grupo 2 perde 2 elétrons para o O²⁻ e forma ${certo} (Housecroft, p. 279). Peróxidos MO₂ existem para Mg, Ca, Sr e Ba, mas o livro não os dá como produto desta reação.`;
  if (r.reagente === 'H2' || r.reagente === 'halogenios' || r.reagente === 'N2') {
    const ion = r.reagente === 'H2' ? 'hidreto, H⁻' : r.reagente === 'N2' ? 'nitreto, N³⁻' : 'haleto, X⁻';
    return `Conte as cargas: o metal do grupo ${g} vira ${g === 1 ? 'M⁺' : 'M²⁺'} e o ânion é o ${ion}. A fórmula neutra é ${certo} (Housecroft, p. ${g === 1 ? 262 : 279}).`;
  }
  if (r.reagente === 'O2') {
    if (r.produtoMenor && produtoEmTexto(r.produtoMenor) === produtoEmTexto(opcaoProduto(r.elemento, g, 'O2', id)))
      return `Quase: ${produtoEmTexto(r.produtoMenor)} aparece, mas só como produto menor. No ar, o principal é ${certo} (${PAG_O2}).`;
    return `No ar, o ${nomeDe(r.elemento)} forma ${certo} (${r.tipoOxido}), segundo a tabela da combustão (${PAG_O2}).`;
  }
  if (r.reagente === 'H2O' && g === 1) return `O livro escreve a reação do sódio com água dando NaOH e H₂ (Miessler, p. 255): o metal termina como hidróxido, ${certo}.`;
  if (r.elemento === 'Mg' && r.reagente === 'H2O') return `O Mg perde 2 elétrons e vira Mg²⁺: são precisos dois OH⁻ para cada íon, ${certo} (Housecroft, p. 279).`;
  if (r.reagente === 'H2O' && g === 2)
    return `O metal do grupo 2 perde 2 elétrons e vira M²⁺: são precisos dois OH⁻ para cada íon, ${certo} (equação do Ca no Miessler, p. 260).`;
  if (r.reagente === 'acidos') return `Os metais do grupo 2 perdem os dois elétrons s e formam íons 2+; a equação do Mg no livro dá Mg²⁺ e H₂ (Miessler, p. 260).`;
  if (r.reagente === 'NH3')
    return `Na amônia líquida não há água para dar hidróxido: a solução se decompõe devagar e forma a amida, ${certo} (Miessler, p. 256). O NH₃ faz o papel da H₂O e perde um H.`;
  return `O livro dá ${certo}.`;
}
function opcaoProduto(M: string, g: Grupo, reagente: IdReagente, id: string): string {
  return opcoesBrutas(M, g, reagente).find((o) => o.id === id)?.produto ?? '';
}

/**
 * Os botões para o aluno prever o produto de uma célula COM dado. A certa é a que bate com o produto do JSON
 * (o teste garante que sempre há exatamente uma). Célula sem dado: lista vazia (não há o que prever).
 */
export function opcoesDePrevisao(elemento: string, reagente: IdReagente): OpcaoDePrevisao[] {
  const r = celulaDaMatriz(elemento, reagente);
  const g = grupoDe(elemento);
  if (!r || !g || r.estado === 'sem_dado_no_livro' || !r.produto) return [];
  const alvo = produtoEmTexto(r.produto);
  return opcoesBrutas(elemento, g, reagente).map((o) => {
    const correta = produtoEmTexto(o.produto) === alvo;
    return {
      id: o.id,
      rotulo: o.rotulo,
      correta,
      porque: correta ? `Isso: ${alvo}.` : porqueErrada(r, o.id, g),
    };
  });
}

// ============================================================
// 6. contagem de elétrons do diborano (ligação de três centros e dois elétrons)
// ============================================================
/** Elétrons de valência de cada átomo: o boro (grupo 13) tem 3 (2s² 2p¹); o hidrogênio, 1. */
export const VALENCIA = { B: 3, H: 1 } as const;
export interface ContagemDiborano {
  total: number;
  /** ligações B–H terminais (comuns, dois centros e dois elétrons) */
  terminais: number;
  eletronsTerminais: number;
  pontes: number;
  eletronsNasPontes: number;
  eletronsPorPonte: number;
  fonte: string;
}
/** A conta do Miessler (p. 261): 12 elétrons de valência; 8 nas 4 ligações terminais; 4 sobram para 2 pontes B–H–B. */
export function contagemDoDiborano(): ContagemDiborano {
  const b = dados.boranos.B2H6;
  const total = 2 * VALENCIA.B + 6 * VALENCIA.H;
  const terminais = 4;
  const eletronsTerminais = 2 * terminais;
  const eletronsNasPontes = total - eletronsTerminais;
  return {
    total,
    terminais,
    eletronsTerminais,
    pontes: b.pontes,
    eletronsNasPontes,
    eletronsPorPonte: eletronsNasPontes / b.pontes,
    fonte: b.fonte,
  };
}

// ---------- geometria do esquema do diborano (desenho plano, FORA DE ESCALA) ----------
// Mora aqui, e não no componente, para o teste conferir a regra conceitual do desenho: a faixa de cada ponte
// tem de ENVOLVER o H em ponte (B–H–B, três centros), e não passar entre os boros deixando o H de fora
// (isso pareceria uma ligação B–B curva). Unidades do viewBox do SVG.
export const ESQUEMA_DIBORANO = {
  B: [
    { x: 150, y: 120 },
    { x: 270, y: 120 },
  ],
  /** H em ponte: [0] em cima, [1] embaixo */
  HP: [
    { x: 210, y: 58 },
    { x: 210, y: 182 },
  ],
  HT: [
    { x: 74, y: 66, b: 0 },
    { x: 74, y: 174, b: 0 },
    { x: 346, y: 66, b: 1 },
    { x: 346, y: 174, b: 1 },
  ],
  raioH: 14,
  raioB: 20,
  /** folga entre a borda do círculo do H e a borda externa da faixa */
  folgaExterna: 6,
  /** folga entre a borda do círculo do H e a borda interna da faixa (do lado do eixo B–B) */
  folgaInterna: 16,
} as const;

export interface FaixaDaPonte {
  /** caminho SVG: duas curvas quadráticas de B a B (externa e interna) */
  d: string;
  /** pontos de controle das duas curvas */
  controleExterno: { x: number; y: number };
  controleInterno: { x: number; y: number };
  /** altura (y) das duas bordas da faixa na vertical do H (t = 0,5 da curva) */
  yExterno: number;
  yInterno: number;
}

/**
 * A faixa da ponte k (0 = de cima, 1 = de baixo): uma região de B a B que passa POR CIMA do H (ponte de cima)
 * ou POR BAIXO dele (ponte de baixo), envolvendo o círculo inteiro. Numa quadrática simétrica de B a B, o ponto
 * do meio (t = 0,5) fica em y = (yB + yControle) / 2; por isso o controle = 2 · (altura desejada) − yB.
 */
export function faixaDaPonte(k: 0 | 1): FaixaDaPonte {
  const { B: [b1, b2], HP, raioH, folgaExterna, folgaInterna } = ESQUEMA_DIBORANO;
  const h = HP[k];
  const s = k === 0 ? -1 : 1; // −1: a ponte de cima cresce para cima (y menor); +1: a de baixo, para baixo
  const yExterno = h.y + s * (raioH + folgaExterna);
  const yInterno = h.y - s * (raioH + folgaInterna);
  const controleExterno = { x: h.x, y: 2 * yExterno - b1.y };
  const controleInterno = { x: h.x, y: 2 * yInterno - b1.y };
  const d = `M ${b1.x} ${b1.y} Q ${controleExterno.x} ${controleExterno.y} ${b2.x} ${b2.y} Q ${controleInterno.x} ${controleInterno.y} ${b1.x} ${b1.y} Z`;
  return { d, controleExterno, controleInterno, yExterno, yInterno };
}

/** Ponto (x, y) de uma quadrática de P0 a P2 com controle C, no parâmetro t (para o teste medir a faixa). */
export function pontoQuadratica(p0: { x: number; y: number }, c: { x: number; y: number }, p2: { x: number; y: number }, t: number): { x: number; y: number } {
  const u = 1 - t;
  return { x: u * u * p0.x + 2 * u * t * c.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * p2.y };
}

// ============================================================
// 7. relações diagonais (para os cartões)
// ============================================================
export interface ParDiagonal {
  par: [string, string];
  propriedade: string;
  fonte: string;
  numeros: { grandeza: string; valores: [ValorDoElemento, ValorDoElemento] }[];
}
export function paresDiagonais(): ParDiagonal[] {
  type ParJson = { par: [string, string]; propriedade_do_livro: string; fonte: string; numeros: Record<string, unknown>[] };
  return (dados.relacoes_diagonais.pares as unknown as ParJson[]).map((p) => ({
    par: p.par,
    propriedade: p.propriedade_do_livro,
    fonte: p.fonte,
    numeros: p.numeros.map((n) => ({
      grandeza: n.grandeza as string,
      valores: p.par.map((s) => {
        const v = n[s] as ValorJson;
        return { simbolo: s, nome: nomeDe(s), valor: typeof v?.valor === 'number' ? v.valor : null, fonte: v?.fonte ?? '[PENDENTE_FONTE]', aproximado: false };
      }) as [ValorDoElemento, ValorDoElemento],
    })),
  }));
}
export const REGRA_DIAGONAL: string = dados.relacoes_diagonais._regra;

/** Número com vírgula e sinal de menos tipográfico. */
export function formatar(v: number, casas: number): string {
  return v.toFixed(casas).replace('.', ',').replace('-', '−');
}
/** Fonte para a tela: o marcador técnico vira "pendente". */
export function textoFonte(t: string): string {
  return t.replace(/\[PENDENTE_FONTE\]/g, 'fonte pendente');
}
