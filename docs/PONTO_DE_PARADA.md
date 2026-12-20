# Ponto de parada — Chem Livre

> Atualizado em: 20/12/2026 · Leia no início de cada sessão e atualize (≤ 30 linhas) ao terminar. Índice das referências: `docs/LEIA_PRIMEIRO.md`.

## Estado atual
- Site no ar em https://chemlivre.com.br (base '/', CNAME). Último commit: `8dffa77` (bancadas A-3…A-6b).
- **Inorgânica:** 16 módulos e bancadas 1–4 publicados e aprovados.
- **Analítica/Instrumental (Fase 6):** módulos M1–M3, M5–M21 e bancadas A-2…A-6b commitados, `em-breve`, aguardando conferência do Gabriel. M4 parado (falta livro de qualitativa).
- **Equipamentos (8):** espectrofotômetro (molde, skill anatomy), pHmetro, AA, FTIR, CLAE, CG, EM, RMN — commitados, `em-breve`.
- **Docs reorganizados em 19/12/2026** (`regras/`, `moldes/`, `planos/`, `arquivo/`); sem commit.

## Fila autônoma — CONCLUÍDA (resumo FIM, 20/12/2026)
- Nenhuma tarefa `[!]`. A1–A7 (briefings curtos): cbd4189, 523b275, 24d58ad, 96ee489, 5c60b5f, f85e7c8, ced9563.
- B1–B15 (módulos novos, todos `em-breve`): adaf923, 388fc9b, b566cd4, 73d6b07, a81ea50, 5c089cb, 11d927d, d321e7a, cf84109, f28a4c5, d4e0f4d, 26d0e77, 15fe94e, e88592b, 0aebb0d.
- Trilhas novas: Química Geral (B1–B4), Orgânica (B5–B8), Físico-Química (B9–B12), Bioquímica (B13–B15). Detalhes e `[PENDENTE_FONTE]` por item: `docs/planos/FILA_DE_TAREFAS.md`.
- Próximo: fila de novas tarefas só quando o Gabriel pedir; bloco 0 e equipamentos (CG → AA → RMN…) em `docs/planos/FILA_DE_TAREFAS.md`.

## Revisão no navegador (19/12/2026)
- **Equipamentos refeitos em 20/12/2026 (sem commit; falta o Gabriel conferir no navegador):** CG, AA, RMN, CLAE, FTIR, EM, pHmetro e espectrofotômetro. Gabinete/carcaça real, peças no lugar físico e controles NO aparelho (botões que giram, chaves, frascos, arrastar); sem sliders. Código comum: `ferramentas/botoes-iso.mjs`, `modelos/{botoes,escolhas}.ts`; foto: `ferramentas/capturar-equipamento.mjs`. Referências visuais: `docs/planos/REFAZER_EQUIPAMENTOS.md`.
- **Equipamentos (revisão de 19/12, já tratada acima):** AA, CG e RMN (e provavelmente os outros feitos no terminal) sem carcaça real e com peças fora do lugar físico. Regras novas: `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6. Refeitos todos (ver acima); sobra o refinamento visual após a conferência.
- **Interação:** trocar sliders/botões soltos por controles no aparelho (`docs/regras/UX_VISUAL.md` regras 12–14).
- **Páginas:** título repetido e bloco "Aproximado" longo nos equipamentos (→ popover); `/laboratorio` com 10 cartões e botões grandes (→ grade por área) e "Prévia" com caixas de número (formulário, remover).

## Pendências
- **Próxima sessão (única, longa):** executar `docs/planos/SESSAO_UNICA.md` na ordem (equipamentos, páginas, fontes, auditoria dos módulos novos).
- Fila autônoma: A1–A7 e B1–B15 feitas; fila concluída. Cores de trilha definidas (QG `solidos`, Orgânica `estrutura`, FQ `redox`, Bioquímica `acidos`; ver `chem-livre-marca/README.md`). Gabriel: conferir B1, B5, B6, B9–B15 no navegador.
- Briefings longos (≈ 150–250 linhas) a encurtar no formato da A-2: Analítica A-3…A-6, FQ, Orgânica, Bioquímica.
- Conferência do Gabriel módulo a módulo e dúvidas por módulo (M3, M7, M8, M9).
- Menu/home com trilhas Analítica e Instrumental; `/creditos` das figuras próprias; `status-projeto.mjs` só lê Inorgânica.
- `[PENDENTE_FONTE]` restantes (bancadas, equipamentos, CRC, OCR do Skoog). Alvos de toque de 28 px no `Termo`.
- Pequenos da Fase 5: fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demo no Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada 1.
