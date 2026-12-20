# Ponto de parada — Chem Livre

> Atualizado em: 20/12/2026 · Leia no início de cada sessão e atualize (≤ 30 linhas) ao terminar. Índice das referências: `docs/LEIA_PRIMEIRO.md`.

## Estado atual
- Site no ar em https://chemlivre.com.br (base '/', CNAME). Último commit: `8dffa77` (bancadas A-3…A-6b).
- **Inorgânica:** 16 módulos e bancadas 1–4 publicados e aprovados.
- **Analítica/Instrumental (Fase 6):** módulos M1–M3, M5–M21 e bancadas A-2…A-6b commitados, `em-breve`, aguardando conferência do Gabriel. M4 parado (falta livro de qualitativa).
- **Equipamentos (8):** espectrofotômetro (molde, skill anatomy), pHmetro, AA, FTIR, CLAE, CG, EM, RMN — commitados, `em-breve`.
- **Docs reorganizados em 19/12/2026** (`regras/`, `moldes/`, `planos/`, `arquivo/`); sem commit.

## Fila autônoma
- A1–A7 e B1–B13 feitas (B13 = Bioquímica módulo 1, água, tampões e aminoácidos, cria a trilha, `em-breve`). Próxima: B14 (`bioquimica-02-estrutura-proteinas`) em `docs/planos/FILA_DE_TAREFAS.md`.

## Próxima tarefa
- **Fila completa e pedidos prontos: `docs/planos/FILA_DE_TAREFAS.md`.** Começar pelo bloco 0 (commit dos docs, ficha de referência por equipamento) e depois 1.1 CG.

## Revisão no navegador (19/12/2026)
- **Equipamentos:** AA, CG e RMN (e provavelmente os outros feitos no terminal) sem carcaça real e com peças fora do lugar físico. Regras novas: `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6. Refazer um por sessão: CG → AA → RMN → CLAE → FTIR → EM → pHmetro.
- **Interação:** trocar sliders/botões soltos por controles no aparelho (`docs/regras/UX_VISUAL.md` regras 12–14).
- **Páginas:** título repetido e bloco "Aproximado" longo nos equipamentos (→ popover); `/laboratorio` com 10 cartões e botões grandes (→ grade por área) e "Prévia" com caixas de número (formulário, remover).

## Pendências
- Fila autônoma: A1–A7 e B1–B13 feitas; próxima: B14. Gabriel: definir cor de área das trilhas Química Geral (`acidos`), Orgânica (`estrutura`), Físico-Química (`redox`) e Bioquímica (`acidos`), todas emprestadas, e conferir B1, B5, B6, B9–B13 no navegador.
- Briefings longos (≈ 150–250 linhas) a encurtar no formato da A-2: Analítica A-3…A-6, FQ, Orgânica, Bioquímica.
- Conferência do Gabriel módulo a módulo e dúvidas por módulo (M3, M7, M8, M9).
- Menu/home com trilhas Analítica e Instrumental; `/creditos` das figuras próprias; `status-projeto.mjs` só lê Inorgânica.
- `[PENDENTE_FONTE]` restantes (bancadas, equipamentos, CRC, OCR do Skoog). Alvos de toque de 28 px no `Termo`.
- Pequenos da Fase 5: fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demo no Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada 1.
