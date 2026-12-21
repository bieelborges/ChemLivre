// supabase.ts — cliente do Supabase. Sem as chaves, devolve null e o site segue 100% estático.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cliente: SupabaseClient | null | undefined;

/** Chaves públicas (anon) vêm do .env: PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_ANON_KEY. */
export function supabase(): SupabaseClient | null {
  if (cliente !== undefined) return cliente;
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const chave = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
  cliente = url && chave ? createClient(url, chave) : null;
  return cliente;
}

export const contaDisponivel = (): boolean => supabase() !== null;
