# Fila de tarefas (organizada em 19/12/2026)

> Uma tarefa por sessão, na ordem; `/clear` entre elas. Cada item traz o **pedido para colar** na sessão nova, sem subagente e com testes e build só no fim. Ao terminar, marque `[x]` e atualize `docs/PONTO_DE_PARADA.md`.

## Bloco 0 — fechar o que está aberto (curto)
- [ ] **0.1 Commit da reorganização dos docs.** Pedido: *"Confira `git status` (sem `referencias/`) e faça o commit da reorganização de `docs/` (regras/, moldes/, planos/, arquivo/, LEIA_PRIMEIRO, INSPIRACOES, FILA_DE_TAREFAS)."*
- [ ] **0.2 Ficha de referência por equipamento.** Pedido: *"Sem subagente. Para cada um dos 7 equipamentos em `docs/briefings/equipamento-*.md`, acrescente a seção 'Referência física': figura do Skoog com página impressa (ou `[PENDENTE_FONTE]`), as dimensões da carcaça tiradas de `referencias/manuais/` e a posição real das peças. Não altere código."* Isso deixa o bloco 1 sem pesquisa.

## Bloco 1 — refazer os equipamentos (um por sessão; regras: `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6)
Pedido-modelo: *"Refaça o equipamento `<slug>` seguindo `MOLDE_EQUIPAMENTO.md` seção 6 e a 'Referência física' do briefing: figura recriada do zero no estilo do espectrofotômetro (skill anatomy), carcaça real, peças no lugar físico, controles no próprio aparelho (sem slider solto), ressalvas em popover. Confira no navegador, fechado e aberto."*
- [ ] 1.1 CG-FID (`cromatografo-gasoso`): coluna **dentro** do forno; injetor e detector em cima; termostato do forno girável.
- [ ] 1.2 AA em chama (`absorcao-atomica`): feixe atravessando a chama ao longo do queimador; nebulizador e câmara visíveis; botão do chopper no aparelho.
- [ ] 1.3 RMN (`rmn-supercondutor`): criostato sobre pernas, console em móvel separado; rótulos legíveis.
- [ ] 1.4 CLAE (`clae-hplc`): pilha de módulos (solvente, bomba, amostrador, forno, detector).
- [ ] 1.5 FTIR (`ftir-michelson`): gabinete de bancada com ATR em cima; espelho móvel arrastável.
- [ ] 1.6 EM quadrupolo (`espectrometro-de-massas`): falta o manual (baixar pelo navegador).
- [ ] 1.7 pHmetro (`phmetro-e-eletrodo-vidro`): girar a temperatura e pôr soluto muda o mostrador.
- [ ] 1.8 Espectrofotômetro: só tirar o slider de λ e usar o botão do painel; título repetido e "Aproximado" vão para popover.

## Bloco 2 — páginas e design (`docs/regras/UX_VISUAL.md` 12–14, `INSPIRACOES.md` seção 4)
- [ ] 2.1 `/laboratorio`: grade compacta por área (Inorgânica e Analítica), cartão inteiro clicável, uma linha de texto; "Prévia" sem caixas de número (arrastar pontos). Rodar `ai-design-check`.
- [ ] 2.2 `/equipamentos`: mesma grade; cartão com miniatura do aparelho.
- [ ] 2.3 Home e menu com as trilhas Analítica e Instrumental; `/creditos` com as figuras próprias.
- [ ] 2.4 Busca por linguagem natural: Pagefind + paleta ⌘K (módulo, bancada, equipamento, termo).

## Bloco 3 — conferência do Gabriel (sem código, ele no navegador)
- [ ] 3.1 Equipamentos refeitos → mudar para `disponivel` os aprovados.
- [ ] 3.2 Bancadas A-2…A-6b e módulos M1–M21 (`docs/revisoes/ROTEIRO_CONFERENCIA.md`), com respostas às dúvidas M3, M7, M8 e M9.

## Bloco 4 — preparar as próximas trilhas
- [ ] 4.1 Encurtar os 10 briefings longos no formato da A-2 (Analítica A-3…A-6, FQ, Orgânica, Bioquímica), com base em LibreTexts quando faltar livro.
- [ ] 4.2 M4 Qualitativa (depende do livro, ver `INSPIRACOES.md` seção 1).
- [ ] 4.3 Trilhas 4–7: módulos e bancadas, um por sessão, a partir de `docs/planos/PLANO_*.md`.

## Sempre que sobrar tempo (pequenos)
`[PENDENTE_FONTE]` restantes; alvos de toque de 28 px no `Termo`; pendências da Fase 5 em `PONTO_DE_PARADA.md`; `status-projeto.mjs` ler todas as trilhas.
