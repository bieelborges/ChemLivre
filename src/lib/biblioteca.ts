// biblioteca.ts — acervo de clássicos (dados em src/data/biblioteca.json, gerados da planilha).
import dados from '../data/biblioteca.json';

export interface Obra {
  n: number; slug: string; titulo: string; autor: string; ano: string; idioma: string; periodo: string;
  prioridade: string; status: string; dominioPublicoBR: boolean; dominioNota: string;
  pergunta: string; ondeProcurar: string; observacoes: string;
}

export const obras = dados.obras as Obra[];
export const periodos = dados.periodos;

/** Ano aproximado para ordenar (séc. IV a.C. → -350; "1774–86" → 1774). */
export function anoNumerico(ano: string): number {
  const sec = ano.match(/séc\.\s*([IVXLC]+)/i);
  if (sec) {
    const r: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };
    const romano = sec[1].toUpperCase().split('').reduce((t, c, i, a) => (r[c] < (r[a[i + 1]] ?? 0) ? t - r[c] : t + r[c]), 0);
    const meio = romano * 100 - 50;
    return /a\.\s*C/i.test(ano) ? -meio : meio;
  }
  const m = ano.match(/\d{3,4}/);
  return m ? Number(m[0]) : 0;
}

export function obrasPorPeriodo(): { periodo: string; obras: Obra[] }[] {
  return periodos.map((periodo) => ({
    periodo,
    obras: obras.filter((o) => o.periodo === periodo).sort((a, b) => anoNumerico(a.ano) - anoNumerico(b.ano)),
  }));
}

/** Rótulo do estado de leitura: com texto publicado ou ainda em preparo. */
export function estadoDeLeitura(o: Obra, temTexto: boolean): { rotulo: string; pronto: boolean } {
  if (temTexto) return { rotulo: 'Para ler', pronto: true };
  if (!o.dominioPublicoBR) return { rotulo: 'Aguarda domínio público', pronto: false };
  return { rotulo: /localizar/i.test(o.status) ? 'Em breve' : o.status, pronto: false };
}

// ---- Estante da trilha de Inorgânica (livros-texto e artigos indicados; não são de domínio público: só ficha e onde encontrar) ----
import estanteDados from '../data/estante-inorganica.json';

export interface ObraEstante {
  id: string; tipo: string; autores: string[]; titulo: string; subtitulo: string; edicao: string; ano: number;
  editora: string; local: string; idioma: string; prateleira: string; modulos: number[]; resumo: string;
  conferir: string[]; indicado_em: number; disciplinas: string[]; revista?: string; volume?: number; numero?: number; paginas?: string; doi?: string;
}
export const PRATELEIRAS_TRILHA = [
  { id: 'basica', nome: 'Inorgânica · bibliografia básica' },
  { id: 'complementar', nome: 'Inorgânica · complementar' },
  { id: 'artigo', nome: 'Inorgânica · artigos' },
  { id: 'laboratorio', nome: 'Inorgânica · laboratório' },
  { id: 'base', nome: 'Química Geral' },
];
export const estanteTrilha = estanteDados.obras as unknown as ObraEstante[];
export const modulosTrilha = new Map(estanteDados.modulos.map((m) => [m.numero, m.titulo]));
export function estantePorPrateleira() {
  return PRATELEIRAS_TRILHA.map((p) => ({ ...p, obras: estanteTrilha.filter((o) => o.prateleira === p.id) }));
}
/** Referência curta, no estilo ABNT simplificado. */
export function referencia(o: ObraEstante): string {
  const aut = o.autores.length > 3 ? `${o.autores[0]} et al.` : o.autores.join('; ');
  if (o.tipo === 'artigo') return `${aut} ${o.titulo}. ${o.revista}, v. ${o.volume}, n. ${o.numero}, p. ${o.paginas}, ${o.ano}.`;
  return `${aut} ${o.titulo}${o.subtitulo ? `: ${o.subtitulo}` : ''}. ${o.edicao ? `${o.edicao}. ed. ` : ''}${o.local ? `${o.local}: ` : ''}${o.editora}${o.editora ? ', ' : ''}${o.ano}.`;
}

// ---- Bibliografias dos programas do Departamento de Química da UFSC (todas as disciplinas QMC) ----
import qmcDados from '../data/bibliografias-qmc.json';

export interface ObraQmc {
  id: string; area: string; disciplinas: string[]; basica: boolean; ano: string;
  autores?: string; titulo?: string; estante?: string; como_consta?: string; a_conferir?: string;
}
export const AREAS_QMC = ['Química Geral e Inorgânica', 'Química Orgânica', 'Química Analítica', 'Físico-Química', 'Química Aplicada e Ambiental', 'Ensino de Química'];
export const nomesDisciplinas = qmcDados.disciplinas as Record<string, string>;
export const obrasQmc = qmcDados.obras as ObraQmc[];

/** Obras dos programas que ainda não estão na estante da trilha, uma prateleira por área. */
export function qmcPorArea() {
  return AREAS_QMC.map((area) => ({ area, obras: obrasQmc.filter((o) => o.area === area && !o.estante) }));
}
/** Disciplinas QMC de cada obra da estante, somando as que vêm dos programas. */
export function disciplinasDaEstante(o: ObraEstante): string[] {
  const extra = obrasQmc.filter((q) => q.estante === o.id).flatMap((q) => q.disciplinas);
  return [...new Set([...o.disciplinas, ...extra])].sort();
}
export const nomeDisciplina = (c: string) => nomesDisciplinas[c.replace('QMC ', '')] ?? '';
