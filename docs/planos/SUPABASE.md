# Supabase no Chem Livre

**Estado (21/12/2026):** cliente (`src/lib/supabase.ts`) e esquema (`supabase/migrations/0001_conta_e_progresso.sql`) prontos; projeto ainda não criado. Sem chaves, o site continua estático.

## Passos do Gabriel
1. Criar o projeto em supabase.com (região São Paulo) e rodar o SQL de `supabase/migrations/0001_…` no SQL Editor.
2. Em Authentication → Providers, ligar e-mail (link mágico) e, se quiser, Google. Em URL Configuration, pôr `https://chemlivre.com.br` e `http://localhost:4321`.
3. Criar `.env` na raiz (já ignorado pelo Git) com `PUBLIC_SUPABASE_URL=…` e `PUBLIC_SUPABASE_ANON_KEY=…` (chave **anon**; nunca a `service_role`).
4. Para virar equipe: no Table Editor, `perfis` → mudar `papel` do seu usuário para `equipe`.

## Próximos passos de código
- Ilha de login (link mágico, sem senha nem formulário longo) → `/painel` lê `progresso_modulos` e `revisoes`.
- Trocar o stub de `src/lib/progresso.ts` (hoje não guarda nada) por `localStorage` + sincronização com a conta.
- Texto de privacidade/LGPD e botão "apagar minha conta" antes de abrir o login.
