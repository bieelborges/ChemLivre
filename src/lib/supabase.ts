// supabase.ts — cliente do Supabase. Sem as chaves, devolve null e o site segue 100% estático.
// A biblioteca só é baixada quando alguém entra ou já tem sessão (import dinâmico).
import type { SupabaseClient } from '@supabase/supabase-js';

/** Onde a sessão fica no navegador. Nome próprio para saber se há sessão sem baixar a biblioteca. */
export const CHAVE_SESSAO = 'chemlivre:sessao';

/** Chaves públicas (anon) vêm do .env: PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_ANON_KEY. */
const url = import.meta.env.PUBLIC_SUPABASE_URL;
const chave = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

export const contaDisponivel = (): boolean => Boolean(url && chave);

export function temSessaoGuardada(): boolean {
  try {
    return contaDisponivel() && localStorage.getItem(CHAVE_SESSAO) !== null;
  } catch {
    return false;
  }
}

let cliente: Promise<SupabaseClient> | undefined;

/** Rejeita se a biblioteca não puder ser baixada (sem rede); a próxima chamada tenta de novo. */
export async function supabase(): Promise<SupabaseClient | null> {
  if (!contaDisponivel()) return null;
  cliente ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, chave, { auth: { storageKey: CHAVE_SESSAO } }),
  );
  try {
    return await cliente;
  } catch (e) {
    cliente = undefined;
    throw e;
  }
}
