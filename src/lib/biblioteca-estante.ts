// biblioteca-estante.ts — funções puras da estante de /biblioteca: monta a lista de cada aba, busca sem acento, filtra, ordena e guarda o estado no endereço.
import {
  AREAS_QMC, PRATELEIRAS_TRILHA, anoNumerico, disciplinasDaEstante, estadoDeLeitura, estanteTrilha, modulosTrilha,
  obrasPorPeriodo, obrasQmc, periodos, referencia, type Obra, type ObraEstante, type ObraQmc,
} from './biblioteca';

export type Aba = 'classicos' | 'trilhas' | 'ufsc';
export type Vista = 'estante' | 'grade';
export type Ordem = 'indicados' | 'ano' | 'az';

export const ABAS: { id: Aba; nome: string; vista: Vista }[] = [
  { id: 'classicos', nome: 'Clássicos', vista: 'estante' },
  { id: 'trilhas', nome: 'Livros das Trilhas', vista: 'estante' },
  { id: 'ufsc', nome: 'Bibliografias UFSC (QMC)', vista: 'grade' },
];
export const ORDENS: { id: Ordem; nome: string }[] = [
  { id: 'indicados', nome: 'Mais indicados' },
  { id: 'ano', nome: 'Ano' },
  { id: 'az', nome: 'A–Z' },
];
export const IDIOMAS: Record<string, string> = { pt: 'Português', en: 'Inglês', es: 'Espanhol' };

/** Sem acento e em minúsculas. */
export const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Texto de busca: junta "QMC 5305" em "qmc5305" para o código valer com ou sem espaço. */
export const normalizar = (t: string) => semAcento(t).replace(/qmc[\s-]*(?=\d)/g, 'qmc').replace(/\s+/g, ' ').trim();
export const chaveDe = (t: string) => semAcento(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Toda palavra digitada precisa aparecer (em qualquer ordem). */
export function combina(alvo: string, q: string): boolean {
  return normalizar(q).split(' ').every((p) => alvo.includes(p));
}

interface Base {
  chave: string; titulo: string; autor: string; autorCurto: string; rotulo: string; tecido: number;
  /** largura, altura e espessura do volume na estante, em px */
  dim: [number, number, number];
  ano: number; busca: string; grupo: string; disciplinas: string[];
}
export interface ItemClassico extends Base { tipo: 'classico'; obra: Obra; temTexto: boolean; leitura: 'ler' | 'breve' | 'espera'; estado: string }
export interface ItemTrilha extends Base { tipo: 'trilha'; obra: ObraEstante; basica: boolean; areas: string[] }
export interface ItemQmc extends Base { tipo: 'qmc'; obra: ObraQmc; basica: boolean; areas: string[] }
export type Item = ItemClassico | ItemTrilha | ItemQmc;

// Clássicos: os de prioridade maior são os volumes mais altos e grossos.
const TAM_PRIORIDADE: Record<string, [number, number, number]> = { alta: [148, 222, 34], 'média': [136, 204, 28], baixa: [124, 186, 22] };
const TECIDO_AREA = [9, 1, 3, 6, 7, 4];
const capitalizar = (t: string) => t.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

/** Clássicos em ordem cronológica. `comTexto` = slugs que já têm texto publicado. */
export function itensClassicos(comTexto: ReadonlySet<string> = new Set()): ItemClassico[] {
  return obrasPorPeriodo().flatMap((g) => g.obras.map((o): ItemClassico => {
    const e = estadoDeLeitura(o, comTexto.has(o.slug));
    return {
      tipo: 'classico', obra: o, chave: o.slug, titulo: o.titulo, autor: o.autor, autorCurto: o.autor.split(',')[0],
      rotulo: `Nº ${o.n}`, tecido: periodos.indexOf(o.periodo), dim: TAM_PRIORIDADE[o.prioridade] ?? TAM_PRIORIDADE['média'],
      ano: anoNumerico(o.ano), grupo: o.periodo, disciplinas: [], temTexto: e.pronto,
      leitura: e.pronto ? 'ler' : o.dominioPublicoBR ? 'breve' : 'espera', estado: e.rotulo,
      busca: normalizar(`${o.titulo} ${o.autor} ${o.periodo} ${o.ano}`),
    };
  }));
}

function itemDaEstante(o: ObraEstante): ItemTrilha {
  const pi = PRATELEIRAS_TRILHA.findIndex((p) => p.id === o.prateleira);
  const disciplinas = disciplinasDaEstante(o);
  const ligadas = obrasQmc.filter((q) => q.estante === o.id);
  const modulos = o.modulos.map((m) => `módulo ${m} ${modulosTrilha.get(m) ?? ''}`).join(' ');
  return {
    tipo: 'trilha', obra: o, chave: `t-${o.id}`, titulo: o.titulo, autor: o.autores.join('; '),
    autorCurto: capitalizar(o.autores[0].split(',')[0]),
    rotulo: o.tipo === 'artigo' ? (o.revista ?? 'Artigo') : `${o.edicao ? `${o.edicao}ª ed. · ` : ''}${o.ano}`,
    tecido: 8 + pi,
    // Indicados em mais disciplinas = volumes maiores.
    dim: o.tipo === 'artigo' ? [118, 168, 12] : o.indicado_em >= 5 ? [146, 218, 36] : o.indicado_em >= 2 ? [134, 200, 28] : [124, 186, 22],
    ano: o.ano, grupo: PRATELEIRAS_TRILHA[pi]?.nome ?? '', disciplinas,
    basica: ligadas.some((q) => q.basica), areas: [...new Set(ligadas.map((q) => q.area))],
    busca: normalizar(`${o.titulo} ${o.subtitulo} ${o.autores.join(' ')} ${referencia(o)} ${modulos} ${disciplinas.join(' ')}`),
  };
}

export const itensTrilhas = (): ItemTrilha[] =>
  PRATELEIRAS_TRILHA.flatMap((p) => estanteTrilha.filter((o) => o.prateleira === p.id).map(itemDaEstante));

/** Catálogo dos programas. Obra que já está na estante da trilha entra uma vez só, com a ficha completa de lá. */
export function itensUfsc(): (ItemTrilha | ItemQmc)[] {
  const daEstante = itensTrilhas().filter((i) => i.areas.length > 0);
  const soQmc = obrasQmc.filter((o) => !o.estante).map((o): ItemQmc => {
    const titulo = o.titulo ?? o.como_consta ?? '';
    const autorCurto = capitalizar((o.autores ?? o.como_consta ?? '').split(/[,;.]/)[0]);
    return {
      tipo: 'qmc', obra: o, chave: o.id, titulo, autor: o.autores ?? autorCurto, autorCurto, rotulo: o.ano || 'QMC',
      tecido: TECIDO_AREA[AREAS_QMC.indexOf(o.area)] ?? 5,
      dim: o.disciplinas.length >= 5 ? [146, 218, 36] : o.disciplinas.length >= 2 ? [134, 200, 28] : [122, 182, 20],
      ano: Number(o.ano) || 0, grupo: o.area, areas: [o.area], basica: o.basica, disciplinas: o.disciplinas,
      busca: normalizar(`${titulo} ${o.autores ?? ''} ${o.como_consta ?? ''} ${o.disciplinas.join(' ')}`),
    };
  });
  return [...daEstante, ...soQmc];
}

// ---- Estado, filtros e endereço ----
export interface Estado {
  aba: Aba; q: string; vista: Vista; ordem: Ordem;
  periodo: string; texto: boolean; // clássicos
  prateleira: string; idioma: string; modulo: number; // trilhas
  area: string; basica: boolean; // UFSC
}
export const vistaPadrao = (aba: Aba): Vista => ABAS.find((a) => a.id === aba)!.vista;
export const estadoInicial = (aba: Aba = 'classicos', q = ''): Estado => ({
  aba, q, vista: vistaPadrao(aba), ordem: 'indicados', periodo: '', texto: false, prateleira: '', idioma: '', modulo: 0, area: '', basica: false,
});
export const temFiltro = (e: Estado) =>
  Boolean(e.q.trim() || e.periodo || e.texto || e.prateleira || e.idioma || e.modulo || e.area || e.basica);

/** Aplica busca, filtros da aba e, no catálogo da UFSC, a ordenação. */
export function filtrar(itens: Item[], e: Estado): Item[] {
  const saida = itens.filter((i) => {
    if (e.q.trim() && !combina(i.busca, e.q)) return false;
    if (e.aba === 'classicos' && i.tipo === 'classico') {
      return (!e.periodo || chaveDe(i.obra.periodo) === e.periodo) && (!e.texto || i.temTexto);
    }
    if (e.aba === 'trilhas' && i.tipo === 'trilha') {
      return (!e.prateleira || i.obra.prateleira === e.prateleira) && (!e.idioma || i.obra.idioma === e.idioma)
        && (!e.modulo || i.obra.modulos.includes(e.modulo));
    }
    if (e.aba === 'ufsc' && i.tipo !== 'classico') {
      return (!e.area || i.areas.some((a) => chaveDe(a) === e.area)) && (!e.basica || i.basica);
    }
    return false;
  });
  if (e.aba !== 'ufsc') return saida;
  const az = (a: Item, b: Item) => a.titulo.localeCompare(b.titulo, 'pt-BR');
  if (e.ordem === 'az') return saida.sort(az);
  if (e.ordem === 'ano') return saida.sort((a, b) => b.ano - a.ano || az(a, b)); // mais recentes primeiro; sem ano no fim
  return saida.sort((a, b) => b.disciplinas.length - a.disciplinas.length || az(a, b));
}

/** Lê o estado da query string; valor desconhecido é ignorado. */
export function lerEndereco(busca: string): Estado {
  const p = new URLSearchParams(busca);
  const um = <T extends string>(nome: string, validos: readonly T[]): T | undefined => validos.find((v) => v === p.get(nome));
  const modulo = modulosTrilha.has(Number(p.get('modulo'))) ? Number(p.get('modulo')) : 0;
  const aba = um('aba', ABAS.map((a) => a.id)) ?? (modulo ? 'trilhas' : 'classicos');
  const e = estadoInicial(aba, p.get('q') ?? '');
  e.vista = um('ver', ['estante', 'grade'] as const) ?? e.vista;
  if (aba === 'classicos') {
    e.periodo = um('periodo', periodos.map(chaveDe)) ?? '';
    e.texto = p.get('texto') === '1';
  } else if (aba === 'trilhas') {
    e.prateleira = um('prateleira', PRATELEIRAS_TRILHA.map((x) => x.id)) ?? '';
    e.idioma = um('idioma', Object.keys(IDIOMAS)) ?? '';
    e.modulo = modulo;
  } else {
    e.area = um('area', AREAS_QMC.map(chaveDe)) ?? '';
    e.basica = p.get('basica') === '1';
    e.ordem = um('ordem', ORDENS.map((o) => o.id)) ?? 'indicados';
  }
  return e;
}

/** Query string (com "?") só com o que difere do padrão; vazia na página limpa. */
export function escreverEndereco(e: Estado): string {
  const p = new URLSearchParams();
  if (e.aba !== 'classicos') p.set('aba', e.aba);
  if (e.q.trim()) p.set('q', e.q.trim());
  if (e.vista !== vistaPadrao(e.aba)) p.set('ver', e.vista);
  if (e.aba === 'classicos') {
    if (e.periodo) p.set('periodo', e.periodo);
    if (e.texto) p.set('texto', '1');
  } else if (e.aba === 'trilhas') {
    if (e.prateleira) p.set('prateleira', e.prateleira);
    if (e.idioma) p.set('idioma', e.idioma);
    if (e.modulo) p.set('modulo', String(e.modulo));
  } else {
    if (e.area) p.set('area', e.area);
    if (e.basica) p.set('basica', '1');
    if (e.ordem !== 'indicados') p.set('ordem', e.ordem);
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}
