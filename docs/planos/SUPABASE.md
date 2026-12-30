# Supabase no Chem Livre

**Estado (30/12/2026):** código pronto e painel conferido: migrações 0001 a 0004 aplicadas, SMTP próprio (Resend, `mail.chemlivre.com.br`) ligado, endereços certos, código de 6 dígitos válido por 1 hora, até 30 e-mails por hora. Falta o que está abaixo.

## Falta, na ordem
1. **Chaves no GitHub** (Gabriel): secrets `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY` (a chave pública; nunca a `service_role`). O `publicar.yml` já lê as duas.
2. **Push**, para publicar a conta e o símbolo usado nos e-mails (`public/img/email/simbolo.png`).
3. **E-mails bonitos:** Authentication → Emails → Source: colar `supabase/emails/confirm-sign-up.html` em "Confirm sign up" e `supabase/emails/magic-link.html` em "Magic link or OTP". Fazer depois do push, senão o símbolo não aparece.
4. **Testar** no site publicado e no celular: entrar pelo código, sair, entrar pelo botão do e-mail, marcar um módulo, conferir em outro navegador e apagar a conta de teste.
5. **Contato:** mandar um e-mail de teste para `contato@chemlivre.com.br`.

## Notas
- Limite de envio: Authentication → Rate Limits (30 por hora hoje). O plano grátis do Resend manda até 100 e-mails por dia e 3.000 por mês (página de preços, 30/12/2026).
- `.env` na raiz (fora do Git) guarda as chaves para testar no Mac.
- Para virar equipe: Table Editor → `perfis` → mudar `papel` do seu usuário para `equipe`.
- O dia de estudo só conta quando o aluno marca um módulo; responder questão ainda não registra o dia.
- Depois do lançamento: parte 2 do briefing (`docs/briefings/plataforma-conta-e-lancamento.md`).
