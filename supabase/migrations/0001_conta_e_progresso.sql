-- Chem Livre — conta e progresso (Supabase). Rode no SQL Editor ou com `supabase db push`.
-- Princípio: guardar o mínimo; cada aluno só enxerga as próprias linhas (RLS).

create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome_exibicao text,
  papel text not null default 'aluno' check (papel in ('aluno', 'professor', 'equipe')),
  criado_em timestamptz not null default now()
);

create table public.progresso_modulos (
  user_id uuid not null references auth.users (id) on delete cascade,
  modulo text not null,           -- ex.: 'organica/organica-01-estrutura-e-ressonancia'
  concluido boolean not null default false,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, modulo)
);

create table public.revisoes (
  user_id uuid not null references auth.users (id) on delete cascade,
  item text not null,             -- módulo ou questão
  proxima_em date not null,
  intervalo_dias int not null default 1 check (intervalo_dias > 0),
  primary key (user_id, item)
);

-- Mapa de trilha (tópico -> módulo). Só o mapa; o documento do aluno nunca sobe.
create table public.trilhas_salvas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  mapa jsonb not null,
  criado_em timestamptz not null default now()
);

alter table public.perfis enable row level security;
alter table public.progresso_modulos enable row level security;
alter table public.revisoes enable row level security;
alter table public.trilhas_salvas enable row level security;

create function public.eh_equipe() returns boolean
language sql security definer set search_path = public stable
as $$ select exists (select 1 from public.perfis where id = auth.uid() and papel = 'equipe') $$;

create policy "perfil: ler o próprio ou equipe" on public.perfis for select
  using (id = auth.uid() or public.eh_equipe());
create policy "perfil: editar o próprio" on public.perfis for update
  using (id = auth.uid()) with check (id = auth.uid());
-- O aluno só pode mudar o nome; o papel só muda pelo painel do Supabase.
revoke update on public.perfis from authenticated;
grant update (nome_exibicao) on public.perfis to authenticated;

create policy "progresso: só o dono" on public.progresso_modulos for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "revisões: só o dono" on public.revisoes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "trilhas: só o dono" on public.trilhas_salvas for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Cria o perfil quando a conta nasce.
create function public.novo_perfil() returns trigger
language plpgsql security definer set search_path = public
as $$ begin insert into public.perfis (id) values (new.id); return new; end $$;
create trigger ao_criar_conta after insert on auth.users
  for each row execute function public.novo_perfil();
-- "Apagar minha conta": excluir o usuário em auth.users apaga tudo em cascata.
