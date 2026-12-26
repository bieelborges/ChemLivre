# Sessão única — 20/12/2026 (Gabriel ausente; tarefa por tarefa, sem parar)

> Marque `[ ]` → `[~]` → `[x]` (com hash) ou `[!]` (motivo) aqui mesmo; assim, se o contexto for compactado, a sessão retoma pela primeira linha aberta. Regras fixas: `CLAUDE.md` (sem subagente, sem formulário, fontes com página ou `[PENDENTE_FONTE]`, `"revisao": "ia"`, `estado: em-breve`, nunca `referencias/` no Git, commit local **sem** `Co-Authored-By` e sem push). Por tarefa: testes do módulo, e `testar:curto` + build só ao fim de cada bloco. Atualizar `docs/PONTO_DE_PARADA.md` (≤ 30 linhas) ao fim de cada bloco.

## Skills (globais em `~/.claude/skills/`, já valem neste projeto; não copiar)
- `anatomy`: figuras isométricas de equipamentos (molde do espectrofotômetro).
- `three-quarks`: partículas no Three (lupa molecular do pHmetro, chama da AA, feixe de íons do EM).
- `jolt-physics`: física de corpos (partículas do estequiômetro, gases reais, íons na solução). Só se a cena realmente precisar.
- `manim`: animações de mecanismos e curvas (orgânica, bioquímica), exportadas como vídeo/GIF leve com legenda de texto.
- `motion-ui` e `motion-lab`: transições e loops curtos; usar com moderação.
- `ai-design-check` / `ai-design-fix`: antes e depois de cada tela refeita.
- **Limites:** peso (3D só no clique, `client:visible`, versão 2D/SVG leve), `prefers-reduced-motion`, teclado + `descricao`, licença MIT/Apache/ISC/CC0/CC BY registrada em `/creditos`. Estilo "feito à mão", sem gradiente decorativo (UX_VISUAL regra 11).

## Bloco 0 — base
- [x] 0.1 `git status` (há alterações em `chem-livre-marca/README.md`, `trilhas.astro` e 4 `.mdx` de Química Geral): conferir o que são e commitar junto da reorganização de `docs/`. Sem `referencias/`.
- [x] 0.2 Cores de área novas (Química Geral, Orgânica, Físico-Química, Bioquímica): o Gabriel disse que definiu, mas não dizendo quais. Procurar em `chem-livre-marca/tokens.css` e `src/lib/areas.ts`. Se existirem, trocar o `data-area="acidos|estrutura|redox"` emprestado nos módulos; se não, `[!]` e seguir.

## Bloco 1 — equipamentos (feedback de 20/12/2026; um por vez, conferir no navegador via `ferramentas/capturar-equipamento.mjs`)
- [x] 1.1 Transversal: visor com valores (ex.: `A = 0,100`) sobreposto à peça nos equipamentos que tiverem; e **botão no fim da página**: "Ver outros equipamentos" + link para a bancada que usa o aparelho (usar `src/data/equipamentos/` e os dados das bancadas; sem texto longo).
- [x] 1.2 FTIR: consertar o arrastar do espelho móvel ao longo do trilho e a chave "um só número de onda / vários". Teste de modelo primeiro.
- [x] 1.3 CG-FID: monitor em pé, como monitor de PC (tela vertical sobre base), com o cromatograma.
- [x] 1.4 pHmetro, foco no **eletrodo**: variar a solução (tampão, ácido, base, água…) e o visor estabilizar aos poucos; lupa molecular junto ao bulbo de vidro (camada hidratada, H⁺ e Na⁺; `three-quarks` ou SVG animado); botões de calibração e de modo no aparelho (pH, mV, condutividade em µS/cm; atenção: μS = microsiemens); temperatura que altera a inclinação de Nernst (fator 0,05916 V a 25 °C). Dados com fonte (Skoog/Harris, página impressa) ou `[PENDENTE_FONTE]`.
- [x] 1.5 Espectrômetro de massas: espectros **reais** de compostos conhecidos para analisar o espectro (pico molecular, M+1, fragmentos). Fonte: NIST Chemistry WebBook e/ou MassBank (verificar licença; registrar em `/creditos`; sem copiar tabela inteira sem licença, usar os picos principais com citação). Interação: tocar no pico e ver o fragmento perdido; escolher o composto no próprio aparelho (frasco/amostrador), sem `<select>`.
- [x] 1.6 Conferir os outros equipamentos pelo item 1.1 e marcar o bloco.

## Bloco 2 — páginas
- [x] 2.1 Verificar o que 2.1–2.3 da `docs/arquivo/planos/FILA_DE_TAREFAS.md` já entregou (`/laboratorio`, `/equipamentos`, home/menu, `/creditos`) e fazer **só o que faltar**: título repetido, popover "Sobre este desenho" no lugar de "Aproximado", "Prévia" sem caixas de número, trilhas Analítica e Instrumental no menu/home. Rodar `ai-design-check`.
  - Verificado: 2.1–2.3 da FILA já entregaram tudo (grade, popover "Sobre este desenho", menu/home com as 7 trilhas); `ai-design-check` só achou ruído (falsos positivos `[X]` em dados químicos, `.toLowerCase()` sem locale), nada corrigido.
- [x] 2.2 `ferramentas/status-projeto.mjs` passa a ler todas as trilhas (Inorgânica, Analítica, Instrumental, QG, Orgânica, FQ, Bioquímica).
- [x] 2.3 (parcial) Pequenos: alvos de toque ≥ 44 px (hoje 28 px) no `Termo`; pendências da Fase 5 (fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demo no Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada 1).
  - Feito: alvo de toque do `Termo` ≥ 44 px (pseudo-elemento, sem mexer na linha). `[!]` Pendências da Fase 5 (fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demo no Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada 1): sem descrição do defeito em nenhum doc nem no código (só uma linha no ponto de parada); não adivinhei. Gabriel: dizer o que está errado em cada uma.

## Bloco 3 — fontes
- [x] 3.1 (triagem, nada fechado) Listar todos os `[PENDENTE_FONTE]` (`grep -rn`), agrupar por livro. Fechar com `referencias-texto/` por `grep` e leitura fatiada (Skoog, Harris, CRC, Atkins, Miessler, LibreTexts lido página a página, sem baixar). O que não achar fica `[PENDENTE_FONTE]` com anotação do que falta.
  - Relatório (já removido em 21/12, após a resolução) listava 726 linhas em 65 arquivos. Nenhum valor trocado: os 89 de `blocos-s-e-p-a` e muitos outros são "sem dado no livro" (marcação honesta); os 40 do `redox` só precisam da página impressa do CRC (OCR sem número de página confiável); o resto exige livro físico ou decisão do Gabriel.
- [x] 3.2 M4 Qualitativa: sem livro; não construir. Registrar na fila: candidatos Vogel (Química Analítica Qualitativa), Baccan (Semimicroanálise Qualitativa), Alexéev. Aguardar o Gabriel.

## Bloco 4 — módulos novos "cara de IA" (padrão: Inorgânica; ver memória `feedback-modulos-novos-padrao-inorganica`)
- [x] 4.1 Auditoria mecânica, sem refazer: relatório curto em `docs/arquivo/revisoes/auditoria-modulos-trilhas-novas.md` por módulo (sliders, `<input>`, `<select>`, gradientes, grupos de botões A/B fora da figura, `resultado` com texto longo, ausência de âncora no topo, `data-area` emprestado).
- [x] 4.2 Varredura barata: remover gradientes decorativos (CLAE 26, teoria cromatográfica 5, TLV/TOM 5) e sliders/inputs (Orgânica 01–03, `mecanismos`, `equilibrio-complexos`, Prévia do `/laboratorio`), trocando por controle no objeto.
  - Auditoria em `docs/arquivo/revisoes/auditoria-modulos-trilhas-novas.md`. Gradientes: os "26/5/5" eram *gradiente de eluição* (cromatografia), não CSS; os `repeating-linear-gradient` do repo são hachuras de acessibilidade (padrão sem cor), mantidos. Os 5 sliders (Newman, BalancaPka, EigenWilkins, PolarimetroVivo, FormacaoPorEtapas) viraram `visuais/Regua.svelte` (trilha e alça desenhadas, arrastar/teclado/`aria-valuetext`). Fica fora: sliders em `components/lab/` (bancadas) e na `QuestaoInterativa`, que não eram do escopo.
- [x] 4.3 Piloto Bioquímica 03 (quimotripsina): molécula e setas de elétrons que respondem ao toque, passos no próprio desenho; `manim` para a animação do mecanismo se couber leve.
  - `Triade.svelte` refeita: o mecanismo acontece no desenho do sítio (Asp102, His57, Ser195, substrato, buraco do oxiânion); tocar numa seta lê para onde vão os elétrons, tocar num grupo lê o papel; os 7 passos ficam na faixa do desenho. Modelo puro e testado em `src/lib/bioquimica-03-sitio.ts` (carga líquida zero em todos os passos). `manim` não usado (peso e instalação sem ganho sobre SVG). Geometria é esquemática; páginas da Fig. 6-23 seguem `[PENDENTE_FONTE]`.
- [x] 4.4 Piloto Orgânica 04 (SN1/SN2/E1/E2): substrato e nucleófilo arrastáveis; produto muda no desenho.
  - Âncora da cena 1 do módulo Orgânica 4 trocada por `ReagenteNaMolecula.svelte`: reagente arrastável até a molécula (ou Enter), fichas de substrato/solvente/calor dentro do desenho, produto desenhado (SN2 com inversão, cátion plano SN1/E1, alceno E2). Substrato é uma classe genérica (R–Br), não arrastável; mecanismo segue a regra prática já testada. A matriz antiga continua na cena E1.
- [x] 4.5 Piloto Química Geral 02: mol e partículas (`jolt-physics` só se justificar); arrastar da bandeja já existe.
  - `BancadaLimitanteParticulas`: botões −/+ removidos; adicionar = arrastar da bandeja (ou Enter na ficha), tirar = tocar/Enter na partícula do quadro "Antes" (o comentário antigo dizia que já existia, mas não estava implementado). `jolt-physics` não usado: sem cena que precise de colisão, e instalar peso extra não se justifica. Seletor de reação e "rendimento real" seguem como fichas.
- [x] 4.6 Piloto Analítica (Calibração) e Instrumental (CG): recurso âncora no topo, no padrão da Inorgânica.
  - CG: `FornoProgramavelCG` sem botões/passos fora do desenho; fichas de modo dentro do SVG e duas alças arrastáveis no perfil de temperatura (inicial e fim da rampa = taxa, com encaixe nos valores do contrato; teclado por setas; eixo do tempo congelado durante o arrasto). Analítica (Calibração): `ComparadorDeCalibracao` já é âncora no topo com situação × estratégia e gráfico de resíduos acoplado; não troquei por arrastar sem ter o que arrastar de forma didática (decisão do Gabriel: ver se quer pontos de padrão arrastáveis).
- [x] 4.7 Anotar em `docs/regras/` o que os pilotos ensinaram (molde de módulo novo) para os demais; **não** refazer os outros sem pedido.
  - Molde em `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.

## Fechamento
- [x] 5.1 `npm run testar:curto`, `ASTRO_TELEMETRY_DISABLED=1 npm run build`, `node ferramentas/auditar-ux.mjs`, `git status`; atualizar `docs/PONTO_DE_PARADA.md` com o que falta o Gabriel conferir (equipamentos 1.2–1.5, pilotos 4.3–4.6) e sugerir `/clear`.

## Pedido para colar na sessão nova
> Leia `docs/PONTO_DE_PARADA.md`, `CLAUDE.md` e `docs/arquivo/planos/sessao-unica-2026-12-20.md`. Faça as tarefas na ordem, uma por vez, sem me perguntar nada (estou ausente): marque cada uma no arquivo, rode testes do módulo, confira no navegador quando for visual, e faça um commit local por tarefa (sem Co-Authored-By, sem push). Se travar, marque `[!]` com o motivo e passe à próxima. Use as skills listadas no arquivo quando ajudarem.
