-- Dias de estudo: sustentam a sequência de dias em /progresso e /conta. Rode depois da 0001 e da 0002.
-- Só a data (no fuso do aluno), sem hora nem o que foi estudado.
create table public.dias_estudo (
  user_id uuid not null references auth.users (id) on delete cascade,
  dia date not null,              -- ex.: '2026-12-28'
  primary key (user_id, dia)
);

alter table public.dias_estudo enable row level security;

create policy "dias_estudo: só o dono" on public.dias_estudo for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Desde 30/10/2026 o Supabase pode não expor tabelas novas à API sem permissão explícita
-- (supabase.com/changelog/45329). A 0001 é anterior; aqui a permissão vai escrita. Quem não entrou não acessa nada.
revoke all on public.dias_estudo from anon;
grant select, insert, update, delete on public.dias_estudo to authenticated;

-- "Apagar minha conta" (0002) apaga auth.users; a cascata acima leva os dias junto.
