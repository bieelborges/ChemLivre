# Supabase no Chem Livre

**Estado (21/12/2026):** cliente (`src/lib/supabase.ts`), esquemas (`supabase/migrations/0001_…` e `0002_apagar_minha_conta.sql`), `/conta` (link mágico, apagar conta) e `/privacidade` prontos; projeto ainda não criado. Sem chaves, `/conta` avisa que a conta não está ativa e o site segue estático.

## Passos do Gabriel
1. Criar o projeto em supabase.com (região São Paulo) e rodar, em ordem, os SQL de `supabase/migrations/` no SQL Editor.
2. Em Authentication → Providers, ligar e-mail (link mágico) e, se quiser, Google. Em URL Configuration, pôr `https://chemlivre.com.br` e `http://localhost:4321`.
3. Criar `.env` na raiz (já ignorado pelo Git) com `PUBLIC_SUPABASE_URL=…` e `PUBLIC_SUPABASE_ANON_KEY=…` (chave **anon**; nunca a `service_role`).
4. Para virar equipe: no Table Editor, `perfis` → mudar `papel` do seu usuário para `equipe`.

## Próximos passos de código
- Sincronizar `progresso.ts` (localStorage) com `progresso_modulos` quando houver sessão; revisão espaçada em `revisoes`.
- `/equipe` com `eh_equipe()` (fila de conferência), depois perfil de professor e fila de materiais.
