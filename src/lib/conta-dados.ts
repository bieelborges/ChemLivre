// conta-dados.ts — cópia de tudo o que a conta guarda, para a pessoa baixar (direito de acesso da LGPD).
import type { SupabaseClient } from '@supabase/supabase-js';

/** Colunas pedidas por tabela; o id da conta não ajuda a pessoa e fica de fora. `ordem` mantém as páginas estáveis. */
const TABELAS = {
  perfis: { colunas: 'nome_exibicao, papel, criado_em', dono: 'id', ordem: 'criado_em' },
  progresso_modulos: { colunas: 'modulo, concluido, atualizado_em', dono: 'user_id', ordem: 'modulo' },
  dias_estudo: { colunas: 'dia', dono: 'user_id', ordem: 'dia' },
  respostas: { colunas: 'questao, em, certa, dicas', dono: 'user_id', ordem: 'em' },
  questoes_salvas: { colunas: 'questao, salva, atualizado_em', dono: 'user_id', ordem: 'questao' },
  trilhas_salvas: { colunas: 'nome, mapa, criado_em, atualizado_em, apagada', dono: 'user_id', ordem: 'criado_em' },
  dados_experimentos: { colunas: 'experimento, valores, semestre, credito, situacao, motivo, enviado_em, conferido_em', dono: 'user_id', ordem: 'enviado_em' },
} as const;
const LOTE = 1000;

/** Rejeita se alguma tabela falhar: uma cópia incompleta passaria por completa. */
export async function copiaDosDados(cli: SupabaseClient, uid: string, email: string, agora = new Date()): Promise<Record<string, unknown>> {
  const ler = async ([tabela, t]: [string, (typeof TABELAS)[keyof typeof TABELAS]]) => {
    const linhas: unknown[] = [];
    for (let i = 0; ; i += LOTE) {
      const { data, error } = await cli.from(tabela).select(t.colunas).eq(t.dono, uid).order(t.ordem).range(i, i + LOTE - 1);
      if (error) throw error;
      linhas.push(...data);
      if (data.length < LOTE) return [tabela, linhas] as const;
    }
  };
  const partes = await Promise.all(Object.entries(TABELAS).map(ler));
  return { site: 'chemlivre.com.br', gerado_em: agora.toISOString(), email, ...Object.fromEntries(partes) };
}

export function baixarJson(nome: string, dados: unknown): void {
  const href = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href, download: nome });
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
