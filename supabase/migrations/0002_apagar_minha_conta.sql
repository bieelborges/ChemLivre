-- "Apagar minha conta e meus dados" (LGPD): o próprio usuário chama supabase.rpc('apagar_minha_conta').
-- A exclusão em auth.users apaga perfil, progresso, revisões e trilhas em cascata.
create function public.apagar_minha_conta() returns void
language plpgsql security definer set search_path = public, auth
as $$ begin delete from auth.users where id = auth.uid(); end $$;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.apagar_minha_conta() to authenticated;
