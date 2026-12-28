# Supabase no Chem Livre

**Estado (28/12/2026):** o código da conta (parte 1) está pronto e testado com servidor simulado: login por link ou código de 6 números, progresso e dias de estudo sincronizados, sair, apagar conta e `/privacidade`. Falta o que está abaixo. Sem as chaves no build, `/conta` avisa que a conta não está ativa e o site segue estático.

## Passos do Gabriel, na ordem
1. **Tabela nova:** SQL Editor → colar `supabase/migrations/0003_dias_de_estudo.sql` → Run (a `0001` e a `0002` já devem estar aplicadas).
2. **E-mails:** Authentication → Email Templates. Pôr `Seu código: {{ .Token }}` em **dois** modelos, "Magic Link" e "Confirm signup" (o segundo é o do primeiro acesso), sem tirar o link `{{ .ConfirmationURL }}`. Nas opções do provedor Email, o código deve ter 6 dígitos.
3. **Endereços:** Authentication → URL Configuration. Site URL `https://chemlivre.com.br`; Redirect URLs `https://chemlivre.com.br/conta`, `https://chemlivre.com.br/conta/`, `http://localhost:4321/conta` e `http://localhost:4321/conta/`.
4. **Contato:** mandar um e-mail de teste para `contato@chemlivre.com.br`. Para usar outra caixa, trocar `EMAIL_PRIVACIDADE` em `src/lib/reportar.ts`.
5. **Testar no Mac** (`npm run dev`): entrar pelo código, sair, entrar pelo link, marcar um módulo, conferir em outro navegador e apagar a conta de teste.
6. **Chaves no GitHub:** Settings → Secrets and variables → Actions → `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY` (a chave **anon**; nunca a `service_role`).
7. **Autorizar o Claude** a passar as duas chaves no `env:` do passo "Construir o site com o Astro" de `.github/workflows/publicar.yml` e a fazer o push. Depois, repetir o passo 5 no site publicado e no celular.

## Notas
- `.env` na raiz (fora do Git) guarda as chaves para testar no Mac.
- Para virar equipe: Table Editor → `perfis` → mudar `papel` do seu usuário para `equipe`.
- O dia de estudo só conta quando o aluno marca um módulo; responder questão ainda não registra o dia.
- Depois do lançamento: parte 2 do briefing (`docs/briefings/plataforma-conta-e-lancamento.md`).
