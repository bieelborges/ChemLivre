# Supabase no Chem Livre

**Estado (30/12/2026):** código pronto e painel conferido: migrações 0001 a 0004 aplicadas, SMTP próprio (Resend, `mail.chemlivre.com.br`) ligado, endereços certos, código de 6 dígitos válido por 1 hora, até 30 e-mails por hora.

**No ar desde 30/12/2026:** chaves no GitHub, site publicado com `/conta` ativa e os dois e-mails de `supabase/emails/` salvos no painel (mudou o arquivo, cole de novo em Authentication → Emails).

O Gabriel testou a conta no site em 02/01/2027: entrar, marcar um módulo e apagar.

## Falta (Gabriel), nesta ordem
1. **Banco:** no painel, SQL Editor → New query. Cole todo o conteúdo de `supabase/migrations/0005_respostas_salvas_e_trilhas.sql` e clique em Run. Depois faça o mesmo com `0006_equipe_e_dados_de_experimentos.sql`. Cada um roda uma vez só.
2. **Avisar o Claude para publicar.** Antes do passo 1, não: o site novo procura tabelas que ainda não existem e diria a quem tem conta que parte do progresso não chegou.
3. **Equipe:** Table Editor → `perfis` → mudar `papel` do seu usuário para `equipe`. Se você apagou a conta no teste, entre de novo antes. O atalho “Fila da equipe” aparece em `/conta`.
4. **Entrar com Google (opcional):** no Google Cloud, crie um cliente OAuth do tipo Web com o endereço de retorno que aparece no Supabase em Authentication → Providers → Google. Cole lá o Client ID e o Client Secret e ligue o provedor. Por último, no GitHub, Settings → Secrets and variables → Actions → aba Variables, crie `PUBLIC_LOGIN_GOOGLE` com o valor `1`. O botão aparece na publicação seguinte.
5. **Contato:** mandar um e-mail de teste para `contato@chemlivre.com.br`.

## Notas
- Limite de envio: Authentication → Rate Limits (30 por hora hoje). O plano grátis do Resend manda até 100 e-mails por dia e 3.000 por mês (página de preços, 30/12/2026).
- `.env` na raiz (fora do Git) guarda as chaves para testar no Mac.
- Dados de experimentos: o que a equipe aprova em `/equipe` entra no site na publicação seguinte (o build lê os aprovados).
- O dia de estudo conta quando o aluno marca um módulo ou responde a uma questão.
- A tabela `revisoes` (0001) está sem uso: a revisão espaçada é calculada das respostas.
