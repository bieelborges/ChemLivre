-- Permissões das tabelas da 0001 para quem entrou na conta. Rode depois da 0003; pode rodar mais de uma vez.
-- Consulta no painel em 30/12/2026: quem entrou na conta (authenticated) não podia ler nem gravar nas quatro tabelas
-- da 0001, só em dias_estudo. O login funcionaria, mas o progresso não iria para a conta.
-- As políticas da 0001 continuam valendo: cada pessoa só enxerga as próprias linhas.
revoke all on public.perfis, public.progresso_modulos, public.revisoes, public.trilhas_salvas from anon;

grant select, insert, update, delete
  on public.progresso_modulos, public.revisoes, public.trilhas_salvas to authenticated;

-- Perfil: ler e mudar só o nome. O papel (aluno, professor, equipe) só muda pelo painel.
revoke insert, update, delete on public.perfis from authenticated;
grant select on public.perfis to authenticated;
grant update (nome_exibicao) on public.perfis to authenticated;

-- A política de leitura de perfis usa esta função.
grant execute on function public.eh_equipe() to authenticated;

-- Conferência: a coluna "entrou" deve dar true em todas as linhas e a coluna "visitante", false.
select t as tabela,
       has_table_privilege('authenticated', 'public.' || t, 'select') as entrou,
       has_table_privilege('anon', 'public.' || t, 'select') as visitante
from unnest(array['perfis', 'progresso_modulos', 'revisoes', 'trilhas_salvas', 'dias_estudo']) as t;
