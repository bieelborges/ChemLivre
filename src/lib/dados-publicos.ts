// dados-publicos.ts — na construção do site, busca os dados reais já aprovados. O visitante nunca consulta o servidor.
import type { DadoPublico } from './dados-reais';

let pedido: Promise<DadoPublico[]> | undefined;

async function buscar(): Promise<DadoPublico[]> {
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const chave = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) return [];
  try {
    const r = await fetch(`${url}/rest/v1/rpc/dados_publicos`, {
      method: 'POST', headers: { apikey: chave, 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) throw new Error(`resposta ${r.status}`);
    const dados = await r.json();
    return Array.isArray(dados) ? dados : [];
  } catch (e) {
    // O site é construído mesmo assim; os dados voltam na próxima publicação.
    console.warn('[dados reais] sem os dados aprovados nesta construção:', e instanceof Error ? e.message : e);
    return [];
  }
}

/** Uma busca só, mesmo com várias páginas usando. */
export const dadosPublicos = (): Promise<DadoPublico[]> => (pedido ??= buscar());
