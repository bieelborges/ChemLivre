-- Conta, parte 2: respostas das questões, questões salvas e trilhas salvas. Rode depois da 0004, uma vez.
-- Cada pessoa só enxerga as próprias linhas; apagar a conta leva tudo junto (cascata).

-- Uma linha por resposta (vale a primeira tentativa de cada vez). A revisão espaçada é calculada daqui.
create table public.respostas (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  questao text not null check (char_length(questao) <= 120),
  em timestamptz not null,
  certa boolean not null,
  dicas smallint not null default 0 check (dicas between 0 and 50),
  primary key (user_id, questao, em)
);

-- `salva = false` guarda que a pessoa tirou a questão da lista, para valer nos outros aparelhos.
create table public.questoes_salvas (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  questao text not null check (char_length(questao) <= 120),
  salva boolean not null,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, questao)
);

-- trilhas_salvas existe desde a 0001. `apagada` faz o mesmo papel de `salva = false` (nome e mapa ficam vazios).
alter table public.trilhas_salvas
  add column atualizado_em timestamptz not null default now(),
  add column apagada boolean not null default false,
  add constraint trilha_tamanho check (char_length(nome) <= 120 and length(mapa::text) <= 20000);

alter table public.perfis
  add constraint nome_tamanho check (char_length(nome_exibicao) <= 40);

alter table public.respostas enable row level security;
alter table public.questoes_salvas enable row level security;

create policy "respostas: só o dono" on public.respostas for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "questões salvas: só o dono" on public.questoes_salvas for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.respostas, public.questoes_salvas from anon;
grant select, insert, update, delete on public.respostas, public.questoes_salvas to authenticated;
