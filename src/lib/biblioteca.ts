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
