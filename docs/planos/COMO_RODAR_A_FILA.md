# Como rodar a fila autônoma pelo terminal

## Começar
Num terminal, na pasta do projeto:
```bash
cd ~/ChemLivre
./ferramentas/rodar-fila.sh
```
- O script chama `claude -p` com `docs/planos/PROMPT_FILA.md`, uma tarefa por vez, até não haver mais `[ ]` ou `[~]` na seção 1 de `docs/planos/PROXIMAS_TAREFAS.md` (entre as marcas `fila:inicio` e `fila:fim`).
- **Limite de uso acabou?** Ele espera 30 min e tenta de novo, sozinho. Para mudar a espera: `ESPERA_LIMITE=3600 ./ferramentas/rodar-fila.sh`.
- **Modo de permissão:** `auto`. O Claude age sem perguntar e um classificador barra o que parecer perigoso. O prompt proíbe push, downloads e instalações.
- **Mac acordado:** para ele não dormir durante a fila, rode com `caffeinate -i ./ferramentas/rodar-fila.sh`.

## Acompanhar
- Na tela: cada rodada mostra as 3 últimas linhas da resposta.
- Log completo de cada rodada: `.fila-logs/` (fora do Git).
- O que já foi feito: `git log --oneline` e as marcações `[x]`, `[~]` ou `[!]` na fila.

## Parar e retomar
- **Parar:** `Ctrl+C`. A tarefa em andamento fica `[~]`.
- **Retomar:** rode o script de novo; ele continua da tarefa `[~]`.
- **Pular uma tarefa:** troque a marca dela para `[!]` em `PROXIMAS_TAREFAS.md`. Para mudar a ordem, mova a linha.

## Ao voltar
1. Leia o resumo em `docs/PONTO_DE_PARADA.md` e os `[!]`.
2. Confira os commits (`git log --oneline`) e as páginas novas no navegador (`npm run dev`).
3. Se estiver tudo bem, faça o push: `git push`.
