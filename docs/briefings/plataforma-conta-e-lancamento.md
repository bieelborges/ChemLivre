# Briefing: Conta, Sincronização e Lançamento (`/conta` e `/privacidade`)

> 26/12/2026. Foco no que falta para ligar `/conta` em produção sem promessas vazias, seguido do backlog de v1.1+.
> Base atual: `supabase/migrations/0001_conta_e_progresso.sql`, `0002_apagar_minha_conta.sql`, `src/components/trilha/ContaAluno.svelte`, `src/pages/conta.astro`, `src/pages/privacidade.astro`.

## Parte 1 — Obrigatório antes de ligar `/conta` em produção (v1)

1. **Migration `supabase/migrations/0003_dias_de_estudo.sql`:**
   Criar tabela de dias de estudo (para sustentar a sequência prometida em `/conta`), com RLS e cascata ao apagar conta:
   ```sql
   create table public.dias_estudo (
     user_id uuid not null references auth.users (id) on delete cascade,
     dia date not null,
     primary key (user_id, dia)
   );
   alter table public.dias_estudo enable row level security;
   create policy "dias_estudo: só o dono" on public.dias_estudo for all
     using (user_id = auth.uid()) with check (user_id = auth.uid());
   ```
2. **Sincronizar progresso e dias de estudo:**
   - Ao autenticar, mesclar `localStorage` com `public.progresso_modulos` e `public.dias_estudo` via `upsert`.
   - Ao concluir módulo/questão ou registrar atividade do dia, salvar localmente e (se autenticado) enviar ao Supabase.
   - Exibir em `/progresso` e `/conta` o estado sincronizado (incluindo a sequência real de dias).
3. **Código OTP de 6 dígitos junto do link (mobile-friendly):**
   - Em `ContaAluno.svelte`, após `signInWithOtp`, mostrar um campo numérico (`inputmode="numeric"`, `autocomplete="one-time-code"`, 6 dígitos) que chama `cli.auth.verifyOtp({ email, token, type: 'email' })`.
   - Evita falha no celular quando o app de e-mail abre o magic link em webview interno.
   - *(Ação do Gabriel no Supabase: adicionar `{{ .Token }}` no template de Magic Link em Authentication → Email Templates.)*
4. **Contato privado em `/privacidade`:**
   - Substituir o direcionamento de pedidos sobre dados pessoais de "Reportar erro" (issue pública) por um e-mail privado dedicado (`privacidade@chemlivre.com.br` ou o e-mail informado pelo Gabriel).
5. **Ligar no site publicado (só após itens 1–4 prontos):**
   - Adicionar `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY` como Secrets no GitHub Actions e passá-las em `env:` no passo de build do workflow de deploy.

## Parte 2 — Pós-lançamento (v1.1+, tabelas já existem em `0001`)
- Salvar trilhas personalizadas (`public.trilhas_salvas`) em `/trilha-por-ementa`.
- Revisão espaçada sincronizada (`public.revisoes`) e atalho "Continuar de onde parei".
- Nome de exibição editável (`public.perfis.nome_exibicao`), exportação dos próprios dados em JSON (LGPD) e login com Google (OAuth).
- Perfil de `professor` e painel da `equipe` (`public.perfis.papel` e `public.eh_equipe()`).

## Pronto quando (Parte 1)
Migration `0003` criada e aplicada, login funcionando por link e por código de 6 dígitos, progresso e dias de estudo persistindo entre navegadores, `/privacidade` com contato privado, testes + build passando e conferido em desktop e celular.
