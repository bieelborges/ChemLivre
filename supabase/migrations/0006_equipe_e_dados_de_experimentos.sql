-- Página /equipe e dados reais de experimentos enviados por estudantes. Rode depois da 0005, uma vez.

-- ---------- Dados reais ----------
-- Só números medidos, o experimento e o semestre. Nada aparece no site antes da conferência da equipe.
create table public.dados_experimentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  experimento text not null check (experimento ~ '^[a-z0-9-]{1,60}$'),
  valores jsonb not null check (jsonb_typeof(valores) = 'object' and length(valores::text) <= 500),
  semestre text not null check (semestre ~ '^20[0-9]{2}/[12]$'),
  credito text check (char_length(credito) <= 60),      -- nome público, só se a pessoa quiser
  consentimento boolean not null check (consentimento), -- aceitou publicar os números em CC BY 4.0
  situacao text not null default 'em-analise' check (situacao in ('em-analise', 'aprovado', 'recusado')),
  motivo text check (char_length(motivo) <= 300),
  enviado_em timestamptz not null default now(),
  conferido_em timestamptz
);
create index on public.dados_experimentos (user_id);
create index on public.dados_experimentos (situacao);

alter table public.dados_experimentos enable row level security;

-- Limite contra abuso: no máximo 20 envios à espera por pessoa.
create function public.envios_em_analise() returns bigint
language sql security definer set search_path = public stable
as $$ select count(*) from public.dados_experimentos where user_id = auth.uid() and situacao = 'em-analise' $$;
revoke all on function public.envios_em_analise() from public, anon;
grant execute on function public.envios_em_analise() to authenticated;

create policy "dados: enviar os próprios" on public.dados_experimentos for insert
  with check (user_id = auth.uid() and public.envios_em_analise() < 20);
create policy "dados: ler os próprios ou equipe" on public.dados_experimentos for select
  using (user_id = auth.uid() or public.eh_equipe());
create policy "dados: retirar os próprios" on public.dados_experimentos for delete
  using (user_id = auth.uid());
create policy "dados: equipe confere" on public.dados_experimentos for update
  using (public.eh_equipe()) with check (public.eh_equipe());

-- Por coluna: quem envia não escolhe a situação, e a equipe não muda os números.
revoke all on public.dados_experimentos from anon, authenticated;
grant select, delete on public.dados_experimentos to authenticated;
grant insert (experimento, valores, semestre, credito, consentimento) on public.dados_experimentos to authenticated;
grant update (situacao, motivo, conferido_em) on public.dados_experimentos to authenticated;

-- O que é público: só os aprovados, sem dizer de qual conta vieram. O site lê isto ao ser construído.
create function public.dados_publicos()
returns table (experimento text, valores jsonb, semestre text, credito text)
language sql security definer set search_path = public stable
as $$
  select experimento, valores, semestre, credito from public.dados_experimentos
  where situacao = 'aprovado' order by enviado_em
$$;
revoke all on function public.dados_publicos() from public;
grant execute on function public.dados_publicos() to anon, authenticated;

-- ---------- Fila de conferência da equipe ----------
create table public.conferencias (
  item text primary key check (char_length(item) <= 160),  -- ex.: 'laboratorio/ciclo-do-cobre'
  situacao text not null check (situacao in ('conferido', 'ajustar')),
  nota text check (char_length(nota) <= 1000),
  por uuid default auth.uid() references auth.users (id) on delete set null,
  em timestamptz not null default now()
);
alter table public.conferencias enable row level security;
create policy "conferências: só a equipe" on public.conferencias for all
  using (public.eh_equipe()) with check (public.eh_equipe());
revoke all on public.conferencias from anon;
grant select, insert, update, delete on public.conferencias to authenticated;
