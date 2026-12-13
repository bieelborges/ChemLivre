// ============================================================
// organometalica.ts — modelo puro dos módulos 14a (18 elétrons e ligantes) e 14b (catálise).
//
// Para que serve: toda a química do módulo fica AQUI, fora da tela. Os componentes de
// src/components/organometalica/ só leem estas funções; os testes (organometalica.test.ts)
// conferem que elas reproduzem o livro.
//
// Fonte principal: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (pt-BR), Pearson, 2014,
// cap. 13 e 14 (páginas IMPRESSAS). Dados em src/data/organometalica.json, cada bloco com `fonte`.
//
// Analogia: contar elétrons é como fechar o caixa de uma loja. Dá para contar o dinheiro em notas
// (método A, par doador: cada ligante "chega" como íon e o metal fica com o estado de oxidação) ou
// em moedas (método B, ligante neutro: tudo neutro e a carga do complexo entra no fim). O total do
// caixa é o mesmo; misturar notas de um método com moedas do outro dá o total errado.
// ============================================================
import dados from '../data/organometalica.json';

// ---------------------------------------------------------------- tipos

/** Método de contagem: A = par doador (iônico), B = ligante neutro (covalente). Miessler p. 472–474. */
export type Metodo = 'A' | 'B';

export interface Ligante {
  id: string;
  nome: string;
  /** elétrons doados no método A (com o ligante como íon) */
  A: number;
  /** carga formal do ligante no método A (null = o livro não escreve; caso do carbino) */
  carga_A: number | null;
  /** elétrons doados no método B (ligante neutro) */
  B: number;
  nota?: string;
}

/** Um complexo descrito pela composição: o que o ContadorDe18 monta e o que o JSON guarda. */
export interface Composicao {
  metal: string;
  /** carga total do complexo */
  carga: number;
  /** [id do ligante, quantidade] */
  ligantes: [string, number][];
  /** ligações simples M–M por átomo de metal (cada uma soma 1 e⁻ nos dois métodos, p. 473) */
  ligacoes_MM: number;
}

/** Complexo do livro (src/data/organometalica.json, bloco `complexos`). */
export interface ComplexoDoLivro extends Composicao {
  id: string;
  formula: string;
  ox: number;
  A: number;
  B: number;
  /** 'ambos' = o livro conta passo a passo nos dois métodos; 'total' = só o total; 'calculado' = feito aqui */
  no_livro: 'ambos' | 'total' | 'calculado';
  pagina: string;
  nota?: string;
}

/** Uma parcela da contagem (para a tela mostrar a "conta" linha a linha). */
export interface Parcela {
  rotulo: string;
  valor: number;
}

export interface Contagem {
  metodo: Metodo;
  total: number;
  parcelas: Parcela[];
  /** estado de oxidação (só no método A; no B fica null porque o método não o usa) */
  estadoDeOxidacao: number | null;
}

// ---------------------------------------------------------------- dados

export const FONTE_CONTAGEM = dados.convencao.fonte;
export const FONTE_LIGANTES = dados.ligantes.fonte;
export const LIGANTES: Ligante[] = dados.ligantes.itens as Ligante[];
export const COMPLEXOS: ComplexoDoLivro[] = dados.complexos.itens.map((c) => ({
  ...c,
  ligantes: c.ligantes.map(([id, n]) => [String(id), Number(n)] as [string, number]),
})) as ComplexoDoLivro[];
export const ELETRONS_DO_METAL: Record<string, number> = dados.eletrons_de_valencia_do_metal.itens;
export const METAIS = Object.keys(ELETRONS_DO_METAL);

export function ligante(id: string, tabela: Ligante[] = LIGANTES): Ligante {
  const l = tabela.find((x) => x.id === id);
  if (!l) throw new Error(`Ligante fora da Tab. 13.1: ${id}`);
  return l;
}
export function complexo(id: string): ComplexoDoLivro {
  const c = COMPLEXOS.find((x) => x.id === id);
  if (!c) throw new Error(`Complexo fora dos dados: ${id}`);
  return c;
}

/** m = elétrons de valência do metal neutro (número do grupo; p. 474 e p. 512). */
export function eletronsDoMetal(metal: string): number {
  const m = ELETRONS_DO_METAL[metal];
  if (m === undefined) throw new Error(`Metal sem m nos dados: ${metal}`);
  return m;
}

// ---------------------------------------------------------------- contagem de elétrons

/**
 * Estado de oxidação formal = carga do complexo − Σ cargas dos ligantes como íons (método A, p. 474).
 * Se algum ligante não tem carga formal no livro (carbino), não há como calcular: erro explícito.
 */
export function estadoDeOxidacao(c: Composicao, tabela: Ligante[] = LIGANTES): number {
  let soma = 0;
  for (const [id, n] of c.ligantes) {
    const l = ligante(id, tabela);
    if (l.carga_A === null) throw new Error(`O livro não dá a carga formal de ${l.nome} no método A`);
    soma += l.carga_A * n;
  }
  return c.carga - soma;
}

/** O método A pode ser usado com estes ligantes? (falso se houver carbino, cuja carga o livro não dá) */
export function metodoADisponivel(c: Composicao, tabela: Ligante[] = LIGANTES): boolean {
  return c.ligantes.every(([id]) => ligante(id, tabela).carga_A !== null);
}

/**
 * Conta os elétrons de valência do metal num dos dois métodos (Miessler p. 472–474, Tab. 13.1).
 *   A: (m − EO) + Σ doação dos ligantes como íons + ligações M–M
 *   B:  m + Σ doação dos ligantes neutros − carga do complexo + ligações M–M
 * `tabela` existe só para os testes plantarem uma tabela errada (controle).
 */
export function contarEletrons(c: Composicao, metodo: Metodo, tabela: Ligante[] = LIGANTES): Contagem {
  const m = eletronsDoMetal(c.metal);
  const parcelas: Parcela[] = [];
  let eo: number | null = null;
  if (metodo === 'A') {
    eo = estadoDeOxidacao(c, tabela);
    parcelas.push({ rotulo: `${c.metal}(${romano(eo)}): ${m} − (${sinal(eo)})`, valor: m - eo });
  } else {
    parcelas.push({ rotulo: `${c.metal} neutro`, valor: m });
  }
  for (const [id, n] of c.ligantes) {
    const l = ligante(id, tabela);
    const por = metodo === 'A' ? l.A : l.B;
    const nome = metodo === 'A' ? rotuloIonico(l) : rotuloLigante(id);
    parcelas.push({ rotulo: `${n} × ${nome}`, valor: n * por });
  }
  if (metodo === 'B' && c.carga !== 0) {
    // ânion soma elétrons, cátion subtrai (p. 474, Ex. 13.2)
    parcelas.push({ rotulo: `carga ${sinal(c.carga)}`, valor: -c.carga });
  }
  if (c.ligacoes_MM > 0) parcelas.push({ rotulo: `${c.ligacoes_MM} ligação M–M`, valor: c.ligacoes_MM });
  const total = parcelas.reduce((s, p) => s + p.valor, 0);
  return { metodo, total, parcelas, estadoDeOxidacao: eo };
}

/** Atalho: só o total. */
export function totalDeEletrons(c: Composicao, metodo: Metodo = 'B', tabela: Ligante[] = LIGANTES): number {
  return contarEletrons(c, metodo, tabela).total;
}

/** dⁿ do metal no complexo: n = m − EO (p. 512, Tab. 13.9: Fe(0) d⁸, Fe(II) d⁶...). */
export function configuracaoD(c: Composicao): number {
  return eletronsDoMetal(c.metal) - estadoDeOxidacao(c);
}

/** Onde a contagem fica em relação às 18. */
export type Comparacao18 = 'menos' | 'igual' | 'mais';
export function comparar18(total: number): Comparacao18 {
  return total < 18 ? 'menos' : total > 18 ? 'mais' : 'igual';
}

// ---------------------------------------------------------------- hapticidade, L/X e NC

/** Hapticidade (η): quantos átomos do ligante tocam o metal (p. 470–471). Ligantes de 1 átomo: 1. */
const HAPTICIDADE: Record<string, number> = { C2H4: 2, alil3: 3, butadieno: 4, Cp5: 5, C6H6: 6, C7H7: 7 };
export function hapticidade(id: string): number {
  return HAPTICIDADE[id] ?? 1;
}
/** Quantos átomos doadores DISTINTOS (quelatos): en e bipy doam por 2 N (Tab. 13.1, "2 por nitrogênio"). */
export function denticidade(id: string): number {
  return id === 'en' || id === 'bipy' ? 2 : 1;
}

/**
 * Função do ligante no método CLC (L, X), SÓ quando o livro a escreve (p. 511, Tab. 13.8 e o texto):
 * L: CO, PR3; L3: η⁶-C₆H₆; X: Cl, Br, I, H, R (alquila); LX: C₃H₅; L2X: ciclo-C₅H₅.
 * Para os demais devolve null (a tela diz que o livro não classifica ali).
 */
const FUNCAO_CLC: Record<string, string> = { CO: 'L', PR3: 'L', C6H6: 'L₃', Cl: 'X', H: 'X', CH3: 'X', alil3: 'LX', Cp5: 'L₂X' };
export function funcaoCLC(id: string): string | null {
  return FUNCAO_CLC[id] ?? null;
}
export const FONTE_CLC = 'Miessler 5ª ed., p. 511 (Tab. 13.8 e texto)';

/**
 * Sítios de coordenação ocupados por um ligante, para o NC.
 * Convenção do livro (p. 512): o NC acompanha o número de ligações do ligante (NLL = l + x) do CLC; cada
 * η⁵-C₅H₅ (L₂X) ocupa 3 sítios e o ferroceno é hexacoordenado. Para sistemas π o NLL é o número de pares
 * mais o elétron isolado do ligante neutro (l + x = ⌈B/2⌉): η²-alceno 1, η³-alila 2, η⁴-dieno 2, Cp 3,
 * η⁶-benzeno 3 (L₃, p. 511), η⁷-C₇H₇ 4 (mesma regra, derivado: o livro não classifica o C₇H₇).
 * Quelatos: 1 sítio por átomo doador (en, bipy: 2). Os demais ligantes ocupam 1 sítio.
 */
export function sitios(id: string): number {
  const eta = hapticidade(id);
  if (eta > 1) return Math.ceil(ligante(id).B / 2);
  return denticidade(id);
}
/** Ligante cujo número de sítios foi DERIVADO aqui (a tela marca). */
export function sitiosDerivado(id: string): boolean {
  return id === 'C7H7';
}

/** Número de coordenação pela convenção acima (p. 512). */
export function nc(c: Composicao): number {
  return c.ligantes.reduce((s, [id, n]) => s + n * sitios(id), 0);
}

// ---------------------------------------------------------------- rótulos (texto simples para a tela)

const ROTULO: Record<string, string> = {
  H: 'H',
  Cl: 'Cl',
  F: 'F',
  OH: 'OH',
  CN: 'CN',
  CH3: 'CH₃',
  NO_ang: 'NO angular',
  NO_lin: 'NO linear',
  CO: 'CO',
  PR3: 'PR₃',
  NH3: 'NH₃',
  carbeno: '=CR₂',
  C2H4: 'η²-C₂H₄',
  CNR: 'CNR',
  oxo: '=O',
  alil3: 'η³-C₃H₅',
  carbino: '≡CR',
  nitreto: '≡N',
  en: 'en',
  bipy: 'bipy',
  butadieno: 'η⁴-C₄H₆',
  Cp5: 'η⁵-C₅H₅',
  C6H6: 'η⁶-C₆H₆',
  C7H7: 'η⁷-C₇H₇',
};
/** Rótulo curto (ligante neutro). */
export function rotuloLigante(id: string): string {
  return ROTULO[id] ?? id;
}
/** Rótulo do ligante como íon (método A): Cl⁻, NO⁺, C₅H₅⁻, O²⁻... */
export function rotuloIonico(l: Ligante): string {
  const base = l.id === 'NO_ang' || l.id === 'NO_lin' ? 'NO' : l.id === 'oxo' ? 'O' : l.id === 'nitreto' ? 'N' : rotuloLigante(l.id);
  if (l.carga_A === null) return base;
  return base + cargaSobrescrita(l.carga_A);
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUB = '₀₁₂₃₄₅₆₇₈₉';
/** 2 → "²⁺", −1 → "⁻", 0 → "". */
export function cargaSobrescrita(q: number): string {
  if (q === 0) return '';
  const n = Math.abs(q) === 1 ? '' : String(Math.abs(q)).replace(/\d/g, (d) => SUP[+d]);
  return n + (q > 0 ? '⁺' : '⁻');
}
/** −2 → "−2", 3 → "+3", 0 → "0" (para o estado de oxidação e a carga escritos em linha). */
export function sinal(q: number): string {
  return q > 0 ? `+${q}` : q < 0 ? `−${Math.abs(q)}` : '0';
}
/** Algarismo romano do estado de oxidação, com sinal se negativo (−2 → "−II"; 0 → "0"). */
export function romano(q: number): string {
  if (q === 0) return '0';
  const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  return (q < 0 ? '−' : '') + (R[Math.abs(q)] ?? String(Math.abs(q)));
}

/**
 * Fórmula do JSON em texto legível: "(η5-C5H5)Fe(CO)2Cl" → "(η⁵-C₅H₅)Fe(CO)₂Cl"; "[Ti(CO)6]2−" → "[Ti(CO)₆]²⁻".
 * Primeiro o índice de η/μ (sobrescrito), depois a carga depois de "]" e por fim os subscritos.
 */
export function formulaLegivel(f: string): string {
  return f
    .replace(/([ημκ])(\d)/g, (_, l: string, d: string) => l + SUP[+d])
    .replace(/\](\d*)([+\-−])/g, (_, n: string, s: string) => ']' + n.replace(/\d/g, (d) => SUP[+d]) + (s === '+' ? '⁺' : '⁻'))
    .replace(/([A-Za-z)\]])(\d+)/g, (_, a: string, n: string) => a + n.replace(/\d/g, (d) => SUB[+d]));
}

/** Fórmula de uma composição montada pelo aluno: [Fe(η⁵-C₅H₅)(CO)₂Cl] e a carga. */
export function formulaDaComposicao(c: Composicao): string {
  const partes = c.ligantes
    .filter(([, n]) => n > 0)
    .map(([id, n]) => {
      const r = rotuloLigante(id);
      const simples = /^[A-Z][a-z]?$/.test(r);
      const nn = n > 1 ? String(n).replace(/\d/g, (d) => SUB[+d]) : '';
      return simples && n === 1 ? r : `(${r})${nn}`;
    })
    .join('');
  return `[${c.metal}${partes}]${cargaSobrescrita(c.carga)}`;
}

/** Duas composições são o mesmo complexo? (mesmo metal, carga, M–M e mesmos ligantes, em qualquer ordem) */
export function mesmaComposicao(a: Composicao, b: Composicao): boolean {
  if (a.metal !== b.metal || a.carga !== b.carga || a.ligacoes_MM !== b.ligacoes_MM) return false;
  const mapa = (c: Composicao) => {
    const m = new Map<string, number>();
    for (const [id, n] of c.ligantes) if (n > 0) m.set(id, (m.get(id) ?? 0) + n);
    return m;
  };
  const ma = mapa(a);
  const mb = mapa(b);
  if (ma.size !== mb.size) return false;
  for (const [k, v] of ma) if (mb.get(k) !== v) return false;
  return true;
}
/** O complexo montado é um dos do livro? */
export function complexoDoLivro(c: Composicao): ComplexoDoLivro | null {
  return COMPLEXOS.find((x) => mesmaComposicao(x, c)) ?? null;
}

// ---------------------------------------------------------------- ν(CO) e retrodoação

export const NU_CO = dados.nu_CO;
export const CO_LIVRE = dados.nu_CO.co_livre.nu; // 2143 cm⁻¹, p. 479
export const HEXACARBONILAS = dados.nu_CO.hexacarbonilas_isoeletronicas.itens;
export interface ModoDePonte {
  modo: string;
  faixa: [number | null, number];
  nota?: string;
}
export const MODOS_DE_PONTE: ModoDePonte[] = dados.nu_CO.modos_de_ponte.itens as ModoDePonte[];

/** Modos de ligação do CO cuja faixa (Tab. 13.2, p. 481) contém este ν. O CO livre (faixa de um ponto) fica de fora. */
export function modosCompativeis(nu: number): string[] {
  return MODOS_DE_PONTE.filter((m) => m.modo !== 'CO livre')
    // μ4 é "< 1700" no livro (faixa sem limite de baixo, estrita); as demais são intervalos fechados
    .filter((m) => (m.faixa[0] === null ? nu < m.faixa[1] : nu >= m.faixa[0] && nu <= m.faixa[1]))
    .map((m) => m.modo);
}

/**
 * Quanto o ν(CO) caiu em relação ao CO livre (cm⁻¹). Positivo = mais retrodoação (p. 480).
 * Negativo (caso do [Fe(CO)₆]²⁺) = quase sem retrodoação e o cátion polariza o CO.
 */
export function quedaDoNu(nu: number): number {
  return CO_LIVRE - nu;
}

// ---------------------------------------------------------------- etapas e ciclos (14b)

export interface TipoDeEtapa {
  tipo: string;
  nome: string;
  d_NC: number;
  d_EO: number;
  d_CE: number;
  fonte: string;
  nota?: string;
}
export const TIPOS_DE_ETAPA: TipoDeEtapa[] = dados.tipos_de_etapa.itens as TipoDeEtapa[];

/** Estado do metal num passo do ciclo. */
export interface Estado {
  NC: number;
  EO: number;
  CE: number;
}

export interface Passo {
  n: number;
  especie: string;
  NC: number | null;
  EO: number | null;
  CE: number | null;
  CE_no_esquema: boolean;
  tipo: string | null;
  rotulo_livro: string;
}
export interface Ciclo {
  id: string;
  nome: string;
  reacao_global: string;
  fonte: string;
  passos: Passo[];
  volta_para?: number;
  retorno?: { descricao: string; especie: string; NC: number; EO: number; CE: number; tipo: string; volta_para: number };
  [k: string]: unknown;
}
export const CICLOS: Ciclo[] = dados.ciclos.itens as unknown as Ciclo[];
export function ciclo(id: string): Ciclo {
  const c = CICLOS.find((x) => x.id === id);
  if (!c) throw new Error(`Ciclo fora dos dados: ${id}`);
  return c;
}

/** O tipo tem Δ no modelo? (substituição de ligante, ataque da água no Wacker, cicloadições: não) */
export function tipoVerificavel(tipo: string | null, tipos: TipoDeEtapa[] = TIPOS_DE_ETAPA): boolean {
  return tipo !== null && tipos.some((t) => t.tipo === tipo);
}
export function tipoDeEtapa(tipo: string, tipos: TipoDeEtapa[] = TIPOS_DE_ETAPA): TipoDeEtapa {
  const t = tipos.find((x) => x.tipo === tipo);
  if (!t) throw new Error(`Tipo de etapa sem Δ no modelo: ${tipo}`);
  return t;
}

/**
 * Aplica uma etapa elementar ao estado anterior (Miessler p. 535, 540, 544, 547):
 * adição oxidativa soma 2 ao NC, ao EO e à CE; eliminação redutiva subtrai 2 nas três;
 * inserção/migração não mudam o EO. `tipos` existe só para os testes plantarem um Δ errado.
 */
export function etapa(anterior: Estado, tipo: string, tipos: TipoDeEtapa[] = TIPOS_DE_ETAPA): Estado {
  const t = tipoDeEtapa(tipo, tipos);
  return { NC: anterior.NC + t.d_NC, EO: anterior.EO + t.d_EO, CE: anterior.CE + t.d_CE };
}

function estadoDo(p: { NC: number | null; EO: number | null; CE: number | null }): Estado | null {
  return p.NC === null || p.EO === null || p.CE === null ? null : { NC: p.NC, EO: p.EO, CE: p.CE };
}
const iguais = (a: Estado, b: Estado) => a.NC === b.NC && a.EO === b.EO && a.CE === b.CE;

export type SituacaoDoPasso = 'entrada' | 'confere' | 'nao_confere' | 'fora_do_modelo' | 'sem_numeros';
export interface ConferenciaDoPasso {
  n: number;
  situacao: SituacaoDoPasso;
  /** o que o modelo prevê a partir do passo anterior (quando dá para prever) */
  previsto: Estado | null;
}
export interface ConferenciaDoCiclo {
  passos: ConferenciaDoPasso[];
  /** o ciclo volta ao ponto de partida? null = não dá para conferir (tipos fora do modelo ou sem números) */
  fecha: boolean | null;
}

/**
 * Confere um ciclo do livro: cada passo deve ser o anterior + Δ do seu tipo; no fim, o ciclo deve voltar
 * ao passo indicado em `volta_para` (ou, no Wilkinson, passar pelo `retorno` e então voltar).
 */
export function conferirCiclo(c: Ciclo, tipos: TipoDeEtapa[] = TIPOS_DE_ETAPA): ConferenciaDoCiclo {
  const passos: ConferenciaDoPasso[] = [];
  let todosVerificaveis = true;
  c.passos.forEach((p, i) => {
    if (i === 0) {
      passos.push({ n: p.n, situacao: 'entrada', previsto: null });
      return;
    }
    const ant = estadoDo(c.passos[i - 1]);
    const agora = estadoDo(p);
    if (!tipoVerificavel(p.tipo, tipos)) {
      todosVerificaveis = false;
      passos.push({ n: p.n, situacao: 'fora_do_modelo', previsto: null });
    } else if (!ant || !agora) {
      todosVerificaveis = false;
      passos.push({ n: p.n, situacao: 'sem_numeros', previsto: null });
    } else {
      const prev = etapa(ant, p.tipo as string, tipos);
      passos.push({ n: p.n, situacao: iguais(prev, agora) ? 'confere' : 'nao_confere', previsto: prev });
    }
  });
  if (!todosVerificaveis) return { passos, fecha: null };

  const ultimo = estadoDo(c.passos[c.passos.length - 1]) as Estado;
  const fechaEm = (de: Estado, n: number): boolean => {
    const alvo = c.passos.find((p) => p.n === n);
    if (!alvo) return false;
    const e = estadoDo(alvo) as Estado;
    return alvo.tipo === null ? iguais(de, e) : iguais(etapa(de, alvo.tipo, tipos), e);
  };
  if (c.retorno) {
    const r = c.retorno;
    const okRetorno = iguais(etapa(ultimo, r.tipo, tipos), { NC: r.NC, EO: r.EO, CE: r.CE });
    return { passos, fecha: okRetorno && fechaEm({ NC: r.NC, EO: r.EO, CE: r.CE }, r.volta_para) };
  }
  if (c.volta_para === undefined) return { passos, fecha: null };
  return { passos, fecha: fechaEm(ultimo, c.volta_para) };
}

// ---------------------------------------------------------------- metalocenos, exceções e NO

export const METALOCENOS = dados.metalocenos;
export const FERROCENO_OM = dados.ferroceno_OM;
export const NO_GEOMETRIAS = dados.nu_CO.NO;
export const CLASSES_CLC = dados.classes_CLC;

// ---------------------------------------------------------------- percurso do ciclo para a tela (14b, acréscimo)
//
// O CicloCatalitico.svelte desenha o ciclo como um ANEL de espécies ligadas por setas de etapa. Esta parte
// decide, sem tocar na tela, quais espécies são "entrada" (ativação do precatalisador, fora do anel), quais formam
// o anel, qual seta fecha o anel e o que cada seta muda no metal. Analogia: é o mapa de uma linha de ônibus; a tela
// só pinta o mapa.

/** Uma espécie (nó) do desenho. */
export interface NoDoCiclo {
  /** identificador estável: o número do passo do livro, ou 'R' para o retorno do Wilkinson */
  chave: string;
  especie: string;
  estado: Estado | null;
  /** a caixa 16e⁻/18e⁻ está desenhada no livro? (false = CE calculada aqui) */
  CE_do_livro: boolean;
  rotulo_livro: string;
  /** está no anel (true) ou é etapa de ativação, antes do anel (false)? */
  noAnel: boolean;
  /** espécie só esquemática, sem números (passo 4 do Wacker: o livro diz que é mais complexo) */
  detalhe: boolean;
}
/** Uma seta (etapa) do desenho. */
export interface TransicaoDoCiclo {
  de: string;
  para: string;
  tipo: string | null;
  rotulo_livro: string;
  /** o modelo tem Δ para este tipo? (se não, a tela marca "não conferido pelo modelo") */
  verificavel: boolean;
  situacao: Exclude<SituacaoDoPasso, 'entrada'>;
  previsto: Estado | null;
  /** é a seta que fecha o anel? */
  fechamento: boolean;
  /** produto que sai nesta seta, quando a espécie de chegada é a mesma do começo (Monsanto: CH₃COI) */
  produto?: string;
}
export interface PercursoDoCiclo {
  nos: NoDoCiclo[];
  transicoes: TransicaoDoCiclo[];
}

function situacaoDe(ant: Estado | null, agora: Estado | null, tipo: string | null, tipos: TipoDeEtapa[]) {
  if (!tipoVerificavel(tipo, tipos)) return { situacao: 'fora_do_modelo' as const, previsto: null };
  if (!ant || !agora) return { situacao: 'sem_numeros' as const, previsto: null };
  const prev = etapa(ant, tipo as string, tipos);
  return { situacao: iguais(prev, agora) ? ('confere' as const) : ('nao_confere' as const), previsto: prev };
}

/**
 * Monta nós e setas de um ciclo dos dados:
 * - o anel começa no passo `volta_para` (ou `retorno.volta_para`); os passos anteriores são a ativação;
 * - Wilkinson: o `retorno` (+H₂ sobre RhCl(PPh₃)₂) vira o nó 'R' e o anel fecha no passo 3 (Fig. 14.22, p. 552);
 * - se o último passo é a MESMA espécie do começo (alvo sem tipo e mesmo estado, caso do Monsanto), ele não vira nó:
 *   a última seta chega ao começo e leva o produto (CH₃COI, Fig. 14.20, p. 550);
 * - sem tipo no alvo e sem números (Wacker, metátese), a seta de fechamento fica fora do modelo.
 */
export function percursoDoCiclo(c: Ciclo, tipos: TipoDeEtapa[] = TIPOS_DE_ETAPA): PercursoDoCiclo {
  const alvoN = c.retorno ? c.retorno.volta_para : (c.volta_para ?? 0);
  const iAlvo = Math.max(0, c.passos.findIndex((p) => p.n === alvoN));
  const alvo = c.passos[iAlvo];
  const ultimo = c.passos[c.passos.length - 1];
  const eAlvo = estadoDo(alvo);
  const eUlt = estadoDo(ultimo);
  // o último passo coincide com o começo do anel? (só quando o alvo não tem tipo: é o mesmo catalisador)
  const funde = !c.retorno && alvo.tipo === null && !!eAlvo && !!eUlt && iguais(eAlvo, eUlt) && c.passos.length > 1;

  const passosDesenhados = funde ? c.passos.slice(0, -1) : c.passos;
  const nos: NoDoCiclo[] = passosDesenhados.map((p, i) => ({
    chave: String(p.n),
    especie: p.especie,
    estado: estadoDo(p),
    CE_do_livro: p.CE_no_esquema,
    rotulo_livro: p.rotulo_livro,
    noAnel: i >= iAlvo,
    detalhe: p.NC === null && p.CE === null && p.EO !== null,
  }));
  if (c.retorno) {
    const r = c.retorno;
    nos.push({ chave: 'R', especie: r.especie, estado: { NC: r.NC, EO: r.EO, CE: r.CE }, CE_do_livro: false, rotulo_livro: r.descricao, noAnel: true, detalhe: false });
  }

  const transicoes: TransicaoDoCiclo[] = [];
  for (let i = 1; i < c.passos.length; i++) {
    const p = c.passos[i];
    const ant = c.passos[i - 1];
    const ultimaFundida = funde && i === c.passos.length - 1;
    const s = situacaoDe(estadoDo(ant), estadoDo(p), p.tipo, tipos);
    transicoes.push({
      de: String(ant.n),
      para: ultimaFundida ? String(alvo.n) : String(p.n),
      tipo: p.tipo,
      rotulo_livro: p.rotulo_livro,
      verificavel: tipoVerificavel(p.tipo, tipos),
      ...s,
      fechamento: ultimaFundida,
      produto: ultimaFundida ? p.especie.split(' + ').slice(1).join(' + ') : undefined,
    });
  }
  if (c.retorno) {
    const r = c.retorno;
    const eR = { NC: r.NC, EO: r.EO, CE: r.CE };
    transicoes.push({ de: String(ultimo.n), para: 'R', tipo: r.tipo, rotulo_livro: r.descricao, verificavel: tipoVerificavel(r.tipo, tipos), ...situacaoDe(eUlt, eR, r.tipo, tipos), fechamento: false });
    const tipoVolta = alvo.tipo;
    transicoes.push({ de: 'R', para: String(alvo.n), tipo: tipoVolta, rotulo_livro: alvo.rotulo_livro, verificavel: tipoVerificavel(tipoVolta, tipos), ...situacaoDe(eR, eAlvo, tipoVolta, tipos), fechamento: true });
  } else if (!funde) {
    // seta de volta ao começo do anel: a etapa é a do próprio passo-alvo (hidroformilação, deuteração, Z–N)
    transicoes.push({
      de: String(ultimo.n),
      para: String(alvo.n),
      tipo: alvo.tipo,
      rotulo_livro: alvo.tipo ? alvo.rotulo_livro : 'volta ao começo (o livro não detalha esta etapa)',
      verificavel: tipoVerificavel(alvo.tipo, tipos),
      ...situacaoDe(eUlt, eAlvo, alvo.tipo, tipos),
      fechamento: true,
    });
  }
  return { nos, transicoes };
}

/**
 * Recontagem de uma espécie dos ciclos pela Tab. 13.1 (p. 473–474), método A, para o cartão mostrar a conta
 * linha a linha. Só entram as espécies feitas de ligantes da tabela; as aproximações vão escritas (o I⁻ entra
 * como haleto, linha "cloreto (e Br, I)"; o D como H; a 2-hidroxietila e a alquila do alceno inserido como alquila).
 * Acila e fenila não estão na Tab. 13.1: essas espécies ficam só com o Δ da etapa (retorna null).
 */
interface Recontagem {
  comp: Composicao;
  /** rótulos para trocar na conta (id do ligante → como escrever), ex.: Cl → I⁻ */
  rotulos?: Record<string, string>;
  aproximacao?: string;
}
const RECONTAGENS: Record<string, Recontagem> = {
  'hidroformilacao_Co:0': { comp: { metal: 'Co', carga: 0, ligantes: [['H', 1], ['CO', 4]], ligacoes_MM: 0 } },
  'hidroformilacao_Co:1': { comp: { metal: 'Co', carga: 0, ligantes: [['H', 1], ['CO', 3]], ligacoes_MM: 0 } },
  'hidroformilacao_Co:2': { comp: { metal: 'Co', carga: 0, ligantes: [['H', 1], ['CO', 3], ['C2H4', 1]], ligacoes_MM: 0 }, rotulos: { C2H4: 'alceno' }, aproximacao: 'alceno R₂C=CH₂ contado como o etileno da tabela' },
  'hidroformilacao_Co:3': { comp: { metal: 'Co', carga: 0, ligantes: [['CH3', 1], ['CO', 3]], ligacoes_MM: 0 }, rotulos: { CH3: 'alquila⁻' }, aproximacao: 'R₂CH–CH₂ contada como alquila' },
  'hidroformilacao_Co:4': { comp: { metal: 'Co', carga: 0, ligantes: [['CH3', 1], ['CO', 4]], ligacoes_MM: 0 }, rotulos: { CH3: 'alquila⁻' }, aproximacao: 'R₂CH–CH₂ contada como alquila' },
  'hidroformilacao_Co:7': { comp: { metal: 'Co', carga: 0, ligantes: [['H', 1], ['CO', 3]], ligacoes_MM: 0 } },
  'monsanto_Rh:0': { comp: { metal: 'Rh', carga: -1, ligantes: [['CO', 2], ['Cl', 2]], ligacoes_MM: 0 }, rotulos: { Cl: 'I⁻' }, aproximacao: 'iodeto contado pela linha "cloreto (e Br, I)" da tabela' },
  'monsanto_Rh:2': { comp: { metal: 'Rh', carga: -1, ligantes: [['CH3', 1], ['CO', 2], ['Cl', 3]], ligacoes_MM: 0 }, rotulos: { Cl: 'I⁻' }, aproximacao: 'iodeto contado pela linha "cloreto (e Br, I)" da tabela' },
  'wilkinson_Rh:0': { comp: { metal: 'Rh', carga: 0, ligantes: [['Cl', 1], ['PR3', 3]], ligacoes_MM: 0 }, rotulos: { PR3: 'PPh₃' } },
  'wilkinson_Rh:1': { comp: { metal: 'Rh', carga: 0, ligantes: [['Cl', 1], ['H', 2], ['PR3', 3]], ligacoes_MM: 0 }, rotulos: { PR3: 'PPh₃' } },
  'wilkinson_Rh:2': { comp: { metal: 'Rh', carga: 0, ligantes: [['Cl', 1], ['H', 2], ['PR3', 2]], ligacoes_MM: 0 }, rotulos: { PR3: 'PPh₃' } },
  'wilkinson_Rh:3': { comp: { metal: 'Rh', carga: 0, ligantes: [['Cl', 1], ['H', 2], ['PR3', 2], ['C2H4', 1]], ligacoes_MM: 0 }, rotulos: { PR3: 'PPh₃', C2H4: 'alceno' }, aproximacao: 'alceno contado como o etileno da tabela' },
  'wilkinson_Rh:4': { comp: { metal: 'Rh', carga: 0, ligantes: [['Cl', 1], ['H', 1], ['CH3', 1], ['PR3', 2]], ligacoes_MM: 0 }, rotulos: { PR3: 'PPh₃', CH3: 'alquila⁻' }, aproximacao: 'alceno inserido contado como alquila' },
  'wilkinson_Rh:5': { comp: { metal: 'Rh', carga: 0, ligantes: [['Cl', 1], ['PR3', 2]], ligacoes_MM: 0 }, rotulos: { PR3: 'PPh₃' } },
  'wilkinson_Rh:R': { comp: { metal: 'Rh', carga: 0, ligantes: [['Cl', 1], ['H', 2], ['PR3', 2]], ligacoes_MM: 0 }, rotulos: { PR3: 'PPh₃' } },
  'deuteracao_Ta:0': { comp: { metal: 'Ta', carga: 0, ligantes: [['Cp5', 2], ['H', 3]], ligacoes_MM: 0 } },
  'deuteracao_Ta:1': { comp: { metal: 'Ta', carga: 0, ligantes: [['Cp5', 2], ['H', 1]], ligacoes_MM: 0 } },
  'deuteracao_Ta:5': { comp: { metal: 'Ta', carga: 0, ligantes: [['Cp5', 2], ['H', 1]], ligacoes_MM: 0 }, rotulos: { H: 'D⁻' }, aproximacao: 'deutereto contado como hidreto' },
  'wacker_Pd:0': { comp: { metal: 'Pd', carga: -2, ligantes: [['Cl', 4]], ligacoes_MM: 0 } },
  'wacker_Pd:1': { comp: { metal: 'Pd', carga: -1, ligantes: [['Cl', 3], ['C2H4', 1]], ligacoes_MM: 0 } },
  'wacker_Pd:2': { comp: { metal: 'Pd', carga: 0, ligantes: [['Cl', 2], ['NH3', 1], ['C2H4', 1]], ligacoes_MM: 0 }, rotulos: { NH3: 'H₂O' }, aproximacao: 'água pela linha "amônia/água" da tabela' },
  'wacker_Pd:3': { comp: { metal: 'Pd', carga: -1, ligantes: [['Cl', 2], ['NH3', 1], ['CH3', 1]], ligacoes_MM: 0 }, rotulos: { NH3: 'H₂O', CH3: 'CH₂CH₂OH⁻' }, aproximacao: 'água pela linha "amônia/água"; a 2-hidroxietila contada como alquila' },
};

/** Conta do método A de uma espécie do ciclo (null se a espécie tem ligante fora da Tab. 13.1). */
export function contaDoPasso(cicloId: string, chave: string, tabela: Ligante[] = LIGANTES): (Contagem & { aproximacao?: string; nc: number }) | null {
  const r = RECONTAGENS[`${cicloId}:${chave}`];
  if (!r) return null;
  const cont = contarEletrons(r.comp, 'A', tabela);
  const parcelas = cont.parcelas.map((p, i) => {
    if (i === 0 || !r.rotulos) return p;
    const [id] = r.comp.ligantes[i - 1] ?? [];
    const novo = id ? r.rotulos[id] : undefined;
    if (!novo) return p;
    return { ...p, rotulo: p.rotulo.replace(/× .*$/, `× ${novo}`) };
  });
  return { ...cont, parcelas, aproximacao: r.aproximacao, nc: nc(r.comp) };
}
/** Chaves com recontagem (para os testes conferirem todas). */
export const CHAVES_RECONTADAS = Object.keys(RECONTAGENS);

/** Siglas curtas dos tipos para o rótulo da seta (o nome inteiro vai no cartão). Rótulos nossos. */
export const SIGLA_DO_TIPO: Record<string, string> = {
  adicao_oxidativa: 'AO',
  eliminacao_redutiva: 'ER',
  coordenacao_L: '+L',
  dissociacao_L: '−L',
  insercao_1_2: 'I 1,2',
  migracao_alquila: 'MA',
  eliminacao_beta: 'Eβ',
};
