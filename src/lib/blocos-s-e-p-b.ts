// ============================================================
// blocos-s-e-p-b.ts — a QUÍMICA do módulo 8b (grupos 14 a 18), fora da tela.
//
// Tudo aqui é função pura que lê src/data/blocos-s-e-p-b.json (Miessler, 5ª ed., cap. 8; Housecroft e Sharpe,
// 2ª ed., onde o Miessler não traz o dado). As figuras (src/components/blocos-s-e-p/) só leem este arquivo:
// trocar a tela não mexe na química nem nos testes.
//
// Regras que o código garante:
//  - "mais estável" só existe quando o livro AFIRMA (Pb +2, Bi +3, Ge +4 entre os haletos); nada é deduzido.
//  - estado de oxidação sem composto citado não aparece; elemento sem nenhum fica com lista vazia (nunca "não existe").
//  - a contagem AXₙEₘ dos fluoretos é CALCULADA aqui e conferida, no teste, contra as Tabelas 8.15 e 8.17 do livro.
//  - o balanço das equações reaproveita `balanceada` do módulo 8a (importada, não copiada).
// ============================================================
import dados from '../data/blocos-s-e-p-b.json';
import vsepr from '../data/vsepr.json';
import acidosEBases from '../data/acidos-e-bases.json';
import { arranjoVSEPR } from './montagem.svelte';
import { atomosDaFormula, balanceada, formulaComCarga, lerEquacaoMhchem, type Equacao } from './blocos-s-e-p-a';

export { balanceada, formulaComCarga };
export type { Equacao };

// ---------- tipos ----------
export type GrupoB = 14 | 15 | 16 | 17 | 18;
export const GRUPOS_B: readonly GrupoB[] = [14, 15, 16, 17, 18];
export const PERIODOS_B: readonly number[] = [2, 3, 4, 5, 6];

interface ValorJson {
  valor: number | null;
  fonte: string;
  aproximado?: boolean;
}
export interface EstadoCitado {
  /** estado de oxidação formal (pode ser fracionário: superóxido −½) */
  estado: number;
  /** composto ou íon citado na página */
  exemplo: string;
  fonte: string;
}
export interface MaisEstavel {
  estado: number;
  nota: string;
  fonte: string;
}
export interface ElementoB {
  simbolo: string;
  nome: string;
  grupo: GrupoB;
  periodo: number;
  energia_ionizacao_kJ_mol: ValorJson;
  eletronegatividade_allen: ValorJson;
  ponto_fusao_C: ValorJson;
  ponto_ebulicao_C: ValorJson;
  estados: EstadoCitado[];
  mais_estavel: MaisEstavel | null;
  nota?: string;
}
/** O "pacote" de dados que as funções leem. Os testes passam uma CÓPIA alterada (controle plantado). */
export interface DadosB {
  elementos: ElementoB[];
}
const PADRAO: DadosB = dados as unknown as DadosB;

export interface GrupoInfo {
  grupo: GrupoB;
  nome: string;
  estado_do_grupo: number;
  carater: string;
  fonte: string;
}
export const GRUPOS_INFO: readonly GrupoInfo[] = dados.grupos as GrupoInfo[];
export const FONTE_GERAL: string = dados.fonte;
export const CONVENCAO_EN: string = dados.convencoes.eletronegatividade;

// ============================================================
// 1. Elementos e estados de oxidação
// ============================================================
export function elementoB(simbolo: string, d: DadosB = PADRAO): ElementoB | null {
  return d.elementos.find((e) => e.simbolo === simbolo) ?? null;
}
/** Elementos de um grupo, de cima (período 2) para baixo (período 6). */
export function elementosDoGrupoB(grupo: GrupoB, d: DadosB = PADRAO): ElementoB[] {
  return d.elementos.filter((e) => e.grupo === grupo).sort((a, b) => a.periodo - b.periodo);
}
/** A casa (grupo, período) do mapa; null se não há elemento no JSON. */
export function celulaDoMapa(grupo: GrupoB, periodo: number, d: DadosB = PADRAO): ElementoB | null {
  return d.elementos.find((e) => e.grupo === grupo && e.periodo === periodo) ?? null;
}
export function infoDoGrupo(grupo: GrupoB): GrupoInfo {
  return GRUPOS_INFO.find((g) => g.grupo === grupo)!;
}
/** Estados citados, do mais alto para o mais baixo. Lista vazia = as fontes não citam composto (NÃO quer dizer "não existe"). */
export function estadosCitados(simbolo: string, d: DadosB = PADRAO): EstadoCitado[] {
  return [...(elementoB(simbolo, d)?.estados ?? [])].sort((a, b) => b.estado - a.estado);
}
/** O estado que o LIVRO diz ser o mais estável; null quando as fontes não afirmam (não é deduzido). */
export function estadoMaisEstavel(simbolo: string, d: DadosB = PADRAO): MaisEstavel | null {
  return elementoB(simbolo, d)?.mais_estavel ?? null;
}

/**
 * Efeito do par inerte num grupo, SÓ com dado: entre os elementos cujo estado mais estável o livro afirma,
 * pega o mais pesado e vê se ele fica DUAS unidades abaixo do estado do grupo (ns² fora das ligações).
 * `cai` = null quando nenhum elemento do grupo tem estado mais estável afirmado.
 */
export interface ParInerte {
  grupo: GrupoB;
  estadoDoGrupo: number;
  comDado: { simbolo: string; estado: number }[];
  pesado: { simbolo: string; estado: number } | null;
  cai: boolean | null;
}
export function parInerte(grupo: GrupoB, d: DadosB = PADRAO): ParInerte {
  const estadoDoGrupo = infoDoGrupo(grupo).estado_do_grupo;
  const comDado = elementosDoGrupoB(grupo, d)
    .filter((e) => e.mais_estavel)
    .map((e) => ({ simbolo: e.simbolo, estado: e.mais_estavel!.estado }));
  const pesado = comDado.length ? comDado[comDado.length - 1] : null;
  return { grupo, estadoDoGrupo, comDado, pesado, cai: pesado ? pesado.estado === estadoDoGrupo - 2 : null };
}

/** "+4", "−3", "+½", "−½", "0" (sinal de menos tipográfico). */
export function textoEstado(n: number): string {
  const abs = Math.abs(n);
  const corpo = abs === 0.5 ? '½' : Number.isInteger(abs) ? String(abs) : String(abs).replace('.', ',');
  return n === 0 ? '0' : `${n > 0 ? '+' : '−'}${corpo}`;
}

// ============================================================
// 2. A previsão da âncora ("preveja antes de ver")
// ============================================================
export interface Previsao {
  grupo: GrupoB;
  tipo: 'mais_estavel' | 'estado_maximo';
  /** casas do mapa que ficam escondidas até o aluno responder */
  alvos: string[];
  pergunta: string;
  opcoes: (number | string)[];
  resposta: number | string;
  explicacao: string;
  fonte: string;
}
const PREVISOES = dados.previsoes as Previsao[];
export function previsao(grupo: GrupoB): Previsao {
  return PREVISOES.find((p) => p.grupo === grupo)!;
}
export function conferirPalpite(grupo: GrupoB, palpite: number | string): boolean {
  return previsao(grupo).resposta === palpite;
}
/** Texto de uma opção: estado ("+2") ou símbolo ("I"). */
export function textoOpcao(o: number | string): string {
  return typeof o === 'number' ? textoEstado(o) : o;
}

// ============================================================
// 3. Propriedades numéricas (cartões) e tendência num grupo, sem extrapolar
// ============================================================
export type PropriedadeB = 'energia_ionizacao' | 'eletronegatividade' | 'ponto_fusao' | 'ponto_ebulicao';
const CAMPO: Record<PropriedadeB, keyof ElementoB> = {
  energia_ionizacao: 'energia_ionizacao_kJ_mol',
  eletronegatividade: 'eletronegatividade_allen',
  ponto_fusao: 'ponto_fusao_C',
  ponto_ebulicao: 'ponto_ebulicao_C',
};
export const PROPRIEDADES_B: Readonly<Record<PropriedadeB, { nome: string; unidade: string; casas: number }>> = {
  energia_ionizacao: { nome: '1ª energia de ionização', unidade: 'kJ/mol', casas: 0 },
  eletronegatividade: { nome: 'eletronegatividade (Allen)', unidade: '', casas: 3 },
  ponto_fusao: { nome: 'ponto de fusão', unidade: '°C', casas: 1 },
  ponto_ebulicao: { nome: 'ponto de ebulição', unidade: '°C', casas: 1 },
};
export interface ValorB {
  simbolo: string;
  /** null = o livro não dá o número (sublima, sem valor...); NUNCA zero */
  valor: number | null;
  aproximado: boolean;
  fonte: string;
}
export function valorB(simbolo: string, prop: PropriedadeB, d: DadosB = PADRAO): ValorB | null {
  const e = elementoB(simbolo, d);
  if (!e) return null;
  const v = e[CAMPO[prop]] as ValorJson;
  const ok = v && typeof v.valor === 'number' && Number.isFinite(v.valor) && !v.fonte.includes('[PENDENTE_FONTE]');
  return { simbolo, valor: ok ? v.valor : null, aproximado: v?.aproximado === true, fonte: v?.fonte ?? '[PENDENTE_FONTE]' };
}
/** Valores do grupo de cima para baixo e a ordem crescente SÓ dos que têm número (o que falta não entra). */
export function tendenciaB(grupo: GrupoB, prop: PropriedadeB, d: DadosB = PADRAO): { porPosicao: ValorB[]; ordenados: ValorB[]; semDado: string[] } {
  const porPosicao = elementosDoGrupoB(grupo, d).map((e) => valorB(e.simbolo, prop, d)!);
  const ordenados = porPosicao.filter((v) => v.valor !== null).sort((a, b) => a.valor! - b.valor!);
  return { porPosicao, ordenados, semDado: porPosicao.filter((v) => v.valor === null).map((v) => v.simbolo) };
}
/** "1086 kJ/mol", "2,544", "≈ 2,01" (vírgula decimal). */
export function textoValor(v: ValorB | null, prop: PropriedadeB): string {
  if (!v || v.valor === null) return 'o livro não dá';
  const p = PROPRIEDADES_B[prop];
  const n = v.valor.toFixed(p.casas).replace('.', ',').replace('-', '−');
  return `${v.aproximado ? '≈ ' : ''}${n}${p.unidade ? ' ' + p.unidade : ''}`;
}

// ============================================================
// 4. Fluoretos: estado de oxidação e AXₙEₘ calculados e conferidos com as Tabelas 8.15 e 8.17
// ============================================================
/** Elétrons de valência do átomo central: halogênio 7, gás nobre 8. */
export const VALENCIA_CENTRAL: Readonly<Record<string, number>> = { Cl: 7, Br: 7, I: 7, Kr: 8, Xe: 8 };

export interface Contagem {
  /** átomos ligados ao central (domínios ligantes) */
  n: number;
  /** pares isolados no central */
  E: number;
  /** estado de oxidação formal do central */
  estado: number;
  /** "AX3E2" */
  axe: string;
}
/**
 * Conta como no VSEPR do módulo 2: cada ligante monovalente (F, Cl, Br, I: −1) usa 1 elétron do central,
 * cada O terminal usa 2; a carga do íon tira (+) ou põe (−) elétrons. O resto, em pares, são os isolados.
 *   E = (valência − simples − 2·oxo − carga) / 2      estado = simples + 2·oxo + carga
 */
export function contar(central: string, simples: number, oxo: number, carga: number): Contagem | null {
  const v = VALENCIA_CENTRAL[central];
  if (v === undefined) return null;
  const sobra = v - simples - 2 * oxo - carga;
  if (sobra < 0 || sobra % 2 !== 0) return null;
  const n = simples + oxo;
  const E = sobra / 2;
  return { n, E, estado: simples + 2 * oxo + carga, axe: axeTexto(n, E) };
}
export function axeTexto(n: number, E: number): string {
  return `AX${n === 1 ? '' : n}${E === 0 ? '' : E === 1 ? 'E' : 'E' + E}`;
}
/** Nome da geometria pelo VSEPR do módulo 2 (src/data/vsepr.json); null se a tabela do módulo 2 não cobre (ex.: AX6E, AX7). */
export function geometriaVSEPR(n: number, E: number): string | null {
  if (n === 1) return 'linear (diatômica)';
  const g = (vsepr.geometrias as { axe: string; geometria: string }[]).find((x) => x.axe === axeTexto(n, E));
  return g?.geometria ?? null;
}

interface InterJson {
  formula: string;
  central: string;
  ligantes: number | null;
  carga: number;
  estado_livro: number;
  pares_livro: number;
  nota?: string;
}
interface NobreJson {
  formula: string;
  central: string;
  fluor: number;
  oxo: number;
  carga: number;
  estado_livro: number;
  pares_livro: number;
  geometria_livro?: string;
  fonte_geometria?: string;
}
export interface Especie {
  formula: string;
  central: string;
  carga: number;
  neutra: boolean;
  /** linha da tabela do livro */
  estadoLivro: number;
  paresLivro: number;
  /** contagem feita aqui (null para quem está fora do modelo simples, ex.: I₂Cl₆) */
  contagem: Contagem | null;
  geometriaVSEPR: string | null;
  geometriaLivro: string | null;
  fonteGeometria: string | null;
  /** pode desenhar o arranjo com arranjoVSEPR (até 6 domínios) */
  desenhavel: boolean;
  nota: string | null;
  fonte: string;
}
const INTER = dados.inter_halogenios;
const NOBRES = dados.gases_nobres;

function montarEspecie(
  formula: string,
  central: string,
  carga: number,
  estadoLivro: number,
  paresLivro: number,
  contagem: Contagem | null,
  fonte: string,
  extra: { geometria_livro?: string; fonte_geometria?: string; nota?: string } = {},
): Especie {
  return {
    formula,
    central,
    carga,
    neutra: carga === 0,
    estadoLivro,
    paresLivro,
    contagem,
    geometriaVSEPR: contagem ? geometriaVSEPR(contagem.n, contagem.E) : null,
    geometriaLivro: extra.geometria_livro ?? null,
    fonteGeometria: extra.fonte_geometria ?? null,
    desenhavel: !!contagem && contagem.n + contagem.E <= 6 && arranjoVSEPR(contagem.n, contagem.E).ligantes.length === contagem.n,
    nota: extra.nota ?? null,
    fonte,
  };
}
export function interHalogenios(): Especie[] {
  return (INTER.especies as InterJson[]).map((x) =>
    montarEspecie(x.formula, x.central, x.carga, x.estado_livro, x.pares_livro, x.ligantes === null ? null : contar(x.central, x.ligantes, 0, x.carga), INTER.fonte, { nota: x.nota }),
  );
}
export function especiesDeGasNobre(): Especie[] {
  return (NOBRES.especies as NobreJson[]).map((x) =>
    montarEspecie(x.formula, x.central, x.carga, x.estado_livro, x.pares_livro, contar(x.central, x.fluor, x.oxo, x.carga), NOBRES.fonte, x),
  );
}
/** Geometria de um composto de Xe ou Kr: contagem VSEPR + o que o livro diz da estrutura real. */
export function geometriaXe(formula: string): Especie | null {
  return especiesDeGasNobre().find((e) => e.formula === formula) ?? null;
}
/** A contagem feita aqui bate com a linha da tabela do livro? (estado e pares isolados) */
export function bateComLivro(e: Especie): boolean | null {
  if (!e.contagem) return null;
  return e.contagem.estado === e.estadoLivro && e.contagem.E === e.paresLivro;
}
/** Tipos de átomo ligados ao central ("XeOF4" → ["O", "F"]; "I2Cl-" → ["I", "Cl"]). */
export function ligantesDe(e: Especie): string[] {
  const base = e.formula.replace(/(?:\^\d*)?[+-]$/, '');
  const conta = atomosDaFormula(base);
  conta[e.central] = (conta[e.central] ?? 0) - 1; // tira o próprio central
  return Object.entries(conta)
    .filter(([, k]) => k > 0)
    .map(([s]) => s);
}

/** "XeF8^2-" → "XeF₈²⁻"; "IF6+" → "IF₆⁺" (o número da carga só vale depois de "^"). */
export function formulaNaTela(formula: string): string {
  const m = /^(.*?)(?:\^(\d*))?([+-])$/.exec(formula);
  if (!m) return formulaComCarga(formula, 0);
  return formulaComCarga(m[1], (m[3] === '+' ? 1 : -1) * (m[2] ? Number(m[2]) : 1));
}

/** Grade larga dos inter-halogênios NEUTROS: linhas = estado (+7 … +1), colunas = halogênio central. */
export const CENTRAIS_HALOGENIO = ['Cl', 'Br', 'I'] as const;
export const ESTADOS_INTER = [7, 5, 3, 1] as const;
export function gradeInterHalogenios(): { estado: number; pares: number; celulas: { central: string; especies: Especie[] }[] }[] {
  const todas = interHalogenios().filter((e) => e.neutra);
  return ESTADOS_INTER.map((estado) => ({
    estado,
    pares: (INTER.especies as InterJson[]).find((x) => x.estado_livro === estado)!.pares_livro,
    celulas: CENTRAIS_HALOGENIO.map((central) => ({ central, especies: todas.filter((e) => e.central === central && e.estadoLivro === estado) })),
  }));
}
/** Grade dos gases nobres: linhas = estado (+2 … +8); colunas = Kr, Xe neutros, Xe íons. */
export const ESTADOS_NOBRES = [2, 4, 6, 8] as const;
export const COLUNAS_NOBRES = ['Kr', 'Xe', 'Xe-ions'] as const;
export function gradeGasesNobres(): { estado: number; pares: number; celulas: { coluna: (typeof COLUNAS_NOBRES)[number]; especies: Especie[] }[] }[] {
  const todas = especiesDeGasNobre();
  return ESTADOS_NOBRES.map((estado) => ({
    estado,
    pares: (NOBRES.especies as NobreJson[]).find((x) => x.estado_livro === estado)!.pares_livro,
    celulas: COLUNAS_NOBRES.map((coluna) => ({
      coluna,
      especies: todas.filter(
        (e) => e.estadoLivro === estado && (coluna === 'Kr' ? e.central === 'Kr' : e.central === 'Xe' && (coluna === 'Xe' ? e.neutra : !e.neutra)),
      ),
    })),
  }));
}

// ============================================================
// 5. Oxoácidos: O terminais × força (a regra é do módulo 5; aqui só os ácidos dos grupos 15–17)
// ============================================================
export interface Oxoacido {
  formula: string;
  central: string;
  estado: number;
  o_terminais: number;
  pKa: number | null;
  pKa_estimado?: boolean;
  pKa_texto?: string;
  forca: string | null;
  fonte: string;
}
export const OXOACIDOS: readonly Oxoacido[] = dados.oxoacidos.itens as Oxoacido[];
export const FONTE_OXOACIDOS: string = dados.oxoacidos.fonte;
export const CENTRAIS_OXO = ['N', 'P', 'S', 'Cl'] as const;
export function gradeOxoacidos(): { o: number; celulas: { central: string; acidos: Oxoacido[] }[] }[] {
  return [0, 1, 2, 3].map((o) => ({
    o,
    celulas: CENTRAIS_OXO.map((central) => ({ central, acidos: OXOACIDOS.filter((a) => a.central === central && a.o_terminais === o) })),
  }));
}
/** "pKa 7,2", "pKa (−10)" (estimado), "pKa < 0", ou a frase de força do livro. */
export function textoPKa(a: Oxoacido): string {
  if (a.pKa !== null) {
    const n = String(a.pKa).replace('.', ',').replace('-', '−');
    return `pKa ${a.pKa_estimado ? `(${n})` : n}`;
  }
  if (a.pKa_texto) return `pKa ${a.pKa_texto}`;
  return a.forca ?? 'o livro não dá';
}

// ============================================================
// 6. Ligantes de N, P, O, S (e CO): classe HSAB conferida com o módulo 5
// ============================================================
export interface LiganteB {
  id: string;
  formula: string;
  doador: string;
  hsab: 'duro' | 'mole' | null;
  nota: string;
  fonte: string;
}
export const LIGANTES_B: readonly LiganteB[] = dados.ligantes.itens as LiganteB[];
/** Classe HSAB que o módulo 5 guarda para a mesma espécie (para o teste conferir que os dois módulos concordam). */
export function hsabNoModulo5(id: string): string | null {
  const e = (acidosEBases.especies as { id: string; classe_hsab?: string }[]).find((x) => x.id === id);
  return e?.classe_hsab ?? null;
}

// ============================================================
// 7. Alótropos
// ============================================================
export interface Propriedade {
  rotulo: string;
  valor: string;
  fonte: string;
}
export interface FormaAlotropica {
  id: string;
  nome: string;
  desenho: string;
  resumo: string;
  propriedades: Propriedade[];
  nota_contagem?: string;
  fonte: string;
}
export interface GrupoAlotropos {
  elemento: string;
  nome: string;
  formas: FormaAlotropica[];
  fonte: string;
}
export const ALOTROPOS: readonly GrupoAlotropos[] = dados.alotropos as GrupoAlotropos[];
export function alotroposDe(elemento: string): FormaAlotropica[] {
  return ALOTROPOS.find((a) => a.elemento === elemento)?.formas ?? [];
}
/** Um valor numérico de uma propriedade de alótropo ("116,8°" → 116.8), para as figuras e os testes usarem o MESMO número. */
export function numeroDe(forma: string, rotulo: string): number | null {
  const p = ALOTROPOS.flatMap((a) => a.formas).find((f) => f.id === forma)?.propriedades.find((x) => x.rotulo === rotulo);
  const m = p ? /-?\d+(?:,\d+)?/.exec(p.valor) : null;
  return m ? Number(m[0].replace(',', '.')) : null;
}

// ============================================================
// 8. Equações (todas do livro): espécies montadas a partir do texto mhchem
// ============================================================
export interface EquacaoB {
  id: string;
  ce: string;
  contexto: string;
  balanceada_por_nos: boolean;
  fonte: string;
}
export const EQUACOES: readonly EquacaoB[] = dados.equacoes as EquacaoB[];
/** Desmonta "\ce{...}" em espécies com átomos e carga (os átomos vêm da própria fórmula). */
export function especiesDe(ce: string): Equacao {
  const l = lerEquacaoMhchem(ce);
  const conv = (x: { coef: number; formula: string; carga: number }) => ({ ...x, atomos: atomosDaFormula(x.formula) });
  return { reagentes: l.reagentes.map(conv), produtos: l.produtos.map(conv) };
}
export function equacaoBalanceada(ce: string): boolean {
  return balanceada(especiesDe(ce)).ok;
}
