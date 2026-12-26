# Fila de tarefas (organizada em 19/12/2026)

> Uma tarefa por sessão, na ordem; `/clear` entre elas. Cada item traz o **pedido para colar** na sessão nova, sem subagente e com testes e build só no fim. Ao terminar, marque `[x]` e atualize `docs/PONTO_DE_PARADA.md`.

## Bloco 0 — fechar o que está aberto (curto)
- [ ] **0.1 Commit da reorganização dos docs.** Pedido: *"Confira `git status` (sem `referencias/`) e faça o commit da reorganização de `docs/` (regras/, moldes/, planos/, arquivo/, LEIA_PRIMEIRO, INSPIRACOES, FILA_DE_TAREFAS)."*
- [x] **0.2 Ficha de referência por equipamento.** Pedido: *"Sem subagente. Para cada um dos 7 equipamentos em `docs/briefings/equipamento-*.md`, acrescente a seção 'Referência física': figura do Skoog com página impressa (ou `[PENDENTE_FONTE]`), as dimensões da carcaça tiradas de `referencias/manuais/` e a posição real das peças. Não altere código."* Isso deixa o bloco 1 sem pesquisa.

## Bloco 1 — refazer os equipamentos (lista, lacunas de referência e pedido: `docs/planos/REFAZER_EQUIPAMENTOS.md`) (um por sessão; regras: `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6)
Pedido-modelo: *"Refaça o equipamento `<slug>` seguindo `MOLDE_EQUIPAMENTO.md` seção 6 e a 'Referência física' do briefing: figura recriada do zero no estilo do espectrofotômetro (skill anatomy), carcaça real, peças no lugar físico, controles no próprio aparelho (sem slider solto), ressalvas em popover. Confira no navegador, fechado e aberto."*
- [x] 1.1 CG-FID (`cromatografo-gasoso`): refeito em 20/12/2026 (gabinete com porta e painel, coluna dentro do forno, injetor e detector em cima, botão do forno e volante do regulador giram); falta a conferência do Gabriel no navegador.
- [x] 1.2 (refeito em 20/12/2026, falta conferência do Gabriel) AA em chama (`absorcao-atomica`): feixe atravessando a chama ao longo do queimador; nebulizador e câmara visíveis; botão do chopper no aparelho.
- [x] 1.3 (refeito em 20/12/2026, falta conferência do Gabriel) RMN (`rmn-supercondutor`): criostato sobre pernas, console em móvel separado; rótulos legíveis.
- [x] 1.4 (refeito em 20/12/2026, falta conferência do Gabriel) CLAE (`clae-hplc`): pilha de módulos (solvente, bomba, amostrador, forno, detector).
- [x] 1.5 (refeito em 20/12/2026, falta conferência do Gabriel) FTIR (`ftir-michelson`): gabinete de bancada com ATR em cima; espelho móvel arrastável.
- [x] 1.6 (refeito em 20/12/2026, falta conferência do Gabriel) EM quadrupolo (`espectrometro-de-massas`): falta o manual (baixar pelo navegador).
- [x] 1.7 (refeito em 20/12/2026, falta conferência do Gabriel) pHmetro (`phmetro-e-eletrodo-vidro`): girar a temperatura e pôr soluto muda o mostrador.
- [x] 1.8 (refeito em 20/12/2026, falta conferência do Gabriel) Espectrofotômetro: só tirar o slider de λ e usar o botão do painel; título repetido e "Aproximado" vão para popover.

## Bloco 2 — páginas e design (`docs/regras/UX_VISUAL.md` 12–14, `INSPIRACOES.md` seção 4)
- [x] 2.1 `/laboratorio`: grade compacta por área (Inorgânica e Analítica), cartão inteiro clicável, uma linha de texto; "Prévia" sem caixas de número (arrastar pontos). Rodar `ai-design-check`.
- [x] 2.2 `/equipamentos`: mesma grade; cartão com miniatura do aparelho.
- [x] 2.3 Home e menu com as trilhas Analítica e Instrumental; `/creditos` com as figuras próprias.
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

---

# FILA AUTÔNOMA (19/12/2026) — o Claude trabalha sozinho, nesta ordem

> Decisão do Gabriel (19/12/2026): ele fica fora por um longo período. Ele roda no terminal `./ferramentas/rodar-fila.sh` (guia: `docs/planos/COMO_RODAR_A_FILA.md`), que faz **a próxima tarefa `[ ]` desta lista**, uma por vez. Se o limite de tokens acabar, o script espera e tenta de novo, e a rodada retoma a tarefa `[~]`. Ajustes visuais finos ficam para quando todas as trilhas estiverem prontas.

## Protocolo de cada rodada (obrigatório)
1. **Trava:** se `.fila-autonoma.lock` existir com menos de 3 h, encerre sem fazer nada, porque outra rodada está trabalhando. Senão, crie ou atualize a trava com a data e hora.
2. Leia `CLAUDE.md`, `docs/LEIA_PRIMEIRO.md` e esta seção. Pegue a **primeira linha `[ ]` ou `[~]`**. Se for `[~]`, leia as notas dela e o `git status` para retomar.
3. Marque `[~]` com uma nota curta do que vai fazer. Trabalhe **sem subagente**, com as regras do `CLAUDE.md`: fontes com página, `[PENDENTE_FONTE]` quando faltar, `"revisao": "ia"`, `estado: em-breve` e nada de formulário.
4. No fim: `npm run testar:curto` e `ASTRO_TELEMETRY_DISABLED=1 npm run build`. Se algo falhar e você não conseguir corrigir, deixe `[!]` com o motivo e passe à próxima tarefa.
5. Confira com `git status` que nada de `referencias/` ou `referencias-texto/` entra. Faça **commit local**, sem push e sem `Co-Authored-By` ou rodapé de IA. Marque `[x]` com o hash do commit. Atualize `docs/PONTO_DE_PARADA.md` (≤ 30 linhas) e apague a trava.
6. Uma tarefa por rodada. **Nunca:** push, apagar arquivos do Gabriel, mexer em `/sobre`, publicar como `disponivel`, baixar arquivos ou usar formulário.

## A. Encurtar briefings (formato da A-2: decisões, dados com fonte, passos e critério de pronto; ≤ 60 linhas; questões em `docs/briefings/questoes/<slug>.json`)
- [x] A1 `bancada-organica-extracao-acido-base.md` — commit `cbd4189` (54 linhas; questões em `questoes/organica-extracao-acido-base.json`)
- [x] A2 `bancada-organica-sintese-aas.md` — commit `523b275` (53 linhas; questões em `questoes/organica-sintese-aas.json`)
- [x] A3 `bancada-organica-aldolica-cruzada.md` — commit `24d58ad` (55 linhas; questões em `questoes/organica-aldolica-cruzada.json`)
- [x] A4 `bancada-fq-cinetica-arrhenius.md` — commit `96ee489` (52 linhas; questões em `questoes/fq-cinetica-arrhenius.json`)
- [x] A5 `bancada-fq-diagrama-ternario.md` — commit `5c60b5f` (50 linhas; questões em `questoes/fq-diagrama-ternario.json`)
- [x] A6 `bancada-fq-corrosao-galvanica.md` — commit `f85e7c8` (51 linhas; questões em `questoes/fq-corrosao-galvanica.json`)
- [x] A7 `bancada-bioquimica-cinetica-enzimatica.md` — ced9563 (53 linhas; questões em `questoes/bioquimica-cinetica-enzimatica.json`)

## B. Trilhas 4–7: um módulo por rodada (`em-breve`), a partir de `docs/contratos/<slug>.md`, `docs/fontes/trilha-*-mapa-mestre.md` e `docs/planos/PLANO_*.md`
Molde: o módulo mais parecido já feito na Analítica ou na Instrumental (conteúdo em `src/content/<trilha>/`, modelo puro `src/lib/<slug>.ts` com testes e componentes em `src/components/<slug>/`). Texto curto, recurso âncora no topo, detalhes em `Termo` ou `EntendaMelhor` (`docs/regras/UX_VISUAL.md`). Base de texto: livros do acervo com página ou LibreTexts com URL.
**O 1º módulo de cada trilha** também cria a coleção em `src/content.config.ts`, as rotas `src/pages/<trilha>/{index,[modulo]}.astro` (copiar `analitica/`), a entrada em `TRILHAS` de `src/lib/navegacao.ts`, o cartão em `/trilhas` e na home (cor e `IlustracaoTrilha` nova) e o nó do "Percurso sugerido" como link.
- [x] B1 `quimica-geral-01-materia-medidas-ghs` — commit `adaf923` (cria a trilha `quimica-geral`; 6 cenas, 6 componentes, 25 testes, 5 questões, 8 conceitos; cor de área `acidos` emprestada, a definir; GHS, tolerâncias e segregação `[PENDENTE_FONTE]`; auditar-ux não rodou, sem servidor)
- [x] B2 `quimica-geral-02-mol-e-estequiometria` — commit `388fc9b` (6 cenas, 6 componentes, 21 testes, 5 questões, 8 conceitos; N_A pelo SI 2019; densidades de Fe, H₂O, NaCl e sacarose `[PENDENTE_FONTE]`; auditar-ux não rodou, sem servidor)
- [x] B3 `quimica-geral-03-reacoes-em-solucao` — commit b566cd4 (6 cenas, 5 componentes, 55 testes, 5 questões, 8 conceitos; regras de solubilidade e Tabs. 6.1/6.2 conferidas no Brady p. 189–197; números do Russell não conferidos no acervo; % do HCN `[PENDENTE_FONTE]`; cenas 2 e 3 reusam o mesmo painel de diluição, a diferenciar depois; auditar-ux não rodou, sem servidor)
- [x] B4 `quimica-geral-04-gases-e-tcm` — commit 73d6b07 (6 cenas, 4 componentes, 28 testes, 5 questões, 8 conceitos; R pelo SI 2019; a e b de Atkins-FQ8 Tab. 1.6 conferidos, H₂ `[PENDENTE_FONTE]`; Ex. 4.9, 4.11, 4.12 e Tab. 4.4 de Russell conferidos; páginas das seções e do CRC `[PENDENTE_FONTE]`; cenas 3/5 e 4/6 reusam componente em dois modos; auditar-ux não rodou, sem servidor)
- [x] B5 `organica-01-estrutura-e-ressonancia` — commit a81ea50 (cria a trilha `organica`; 6 cenas, 5 componentes, 23 testes, 5 questões, 9 conceitos; slug do módulo `estrutura-e-ressonancia`; cor de área `estrutura` emprestada, a definir; só Tab. 1.2 p. 19, Tab. 2.3 p. 51, p. 54, p. 272 e p. 759 do McMurry conferidos, demais páginas são faixas do contrato; eletronegatividade e pKa de eteno/etano `[PENDENTE_FONTE]`; âncora em SVG, versão 3D com mapa eletrostático adiada; auditar-ux não rodou, sem servidor)
- [x] B6 `organica-02-alcanos-e-conformacao` — commit 5c089cb (slug `alcanos-e-conformacao`; 6 cenas, 4 componentes, 24 testes, 5 questões, 9 conceitos; conferidos no McMurry: p. 94 e 96, Tab. 4.1 p. 124, Fig. 4.13/4.16 e tensões 115/110/26 do texto da seção 4.3; ângulo real 111,5°, tensão do ciclo-hexano e contagem de isômeros `[PENDENTE_FONTE]`; modelo só soma gauche CH₃/CH₃ e ignora Y↔Y axial; cadeira em SVG esquemático, 3D adiado; auditar-ux não rodou, sem servidor)
- [x] B7 `organica-03-estereoquimica` — commit 11d927d (slug `estereoquimica`; 6 cenas, 4 componentes, 2792 testes no total, 5 questões, 9 conceitos; conferidos no McMurry: Tab. 9.1 e Ex. 9.2 p. 296, Fig. 9.8 p. 299, Fig. 9.10 p. 303, Tab. 9.3 p. 306, p. 309; atribuição (R,R) ao (+)-tartárico e barreiras de inversão de N/P/S `[PENDENTE_FONTE]`; tetraedro em SVG, 3D e Fischer em figura adiados; auditar-ux não rodou, sem servidor)
- [x] B8 `organica-04-sn1-sn2-e1-e2` — commit d321e7a (slug `substituicao-e-eliminacao`; 6 cenas, 4 componentes, 20 testes novos (2819 no total), 5 questões, 10 conceitos; conferidos no McMurry: Tab. 11.1 p. 368, solventes p. 371, SN1 p. 372–373 e 375, Figs. 11.19–11.20 p. 390–391; Solomons Tab. 6.4 p. 258; razão SN1/E1 do cloreto de terc-butila (64:36, p. 392), página do E1cB e razão cis/trans do terc-butil `[PENDENTE_FONTE]`; iodeto da Tab. 11.1 lido como 100 000 por erro de OCR; âncora e anel em SVG esquemático, 3D adiado; auditar-ux não rodou, sem servidor)
- [x] B9 `fisico-quimica-01-gases-reais` — commit cf84109 (cria a trilha `fisico-quimica`; slug `gases-reais-e-estados-correspondentes`; 6 cenas, 6 componentes, 23 testes novos (2849 no total), 5 questões, 8 conceitos; conferidos no Atkins-FQ8: Exemplo 1.4 e Self-test 1.5 p. 19, Justificativa 1.1 p. 18, Tab. 1.4 e 1.5 p. 991, Tab. 1.6 p. 992, Seção 1.5 p. 21; página exata da Seção 1.3 e p_c da amônia (OCR ilegível) `[PENDENTE_FONTE]`; cor de área `redox` emprestada, a definir; simulador de partículas 2D do contrato adiado; auditar-ux não rodou, sem servidor)
- [x] B10 `fisico-quimica-02-primeira-lei` — commit f28a4c5 (slug `primeira-lei-e-termoquimica`; 6 cenas, 5 componentes, 15 testes novos (2871 no total), 5 questões, 10 conceitos; conferidos no Atkins-FQ8: Ex. 2.4 p. 45, Ilustrações 2.5 e 2.6 p. 48, Ex. 2.5 e Self-test 2.6 p. 54, Tab. 2.2 p. 992, Tab. 2.5 p. 993–994, Tab. 2.7; NH₃(g) da Tab. 2.7 ilegível no OCR, fora; T de inversão experimental, Fig. 2.27 e páginas das Seções 2.1–2.4 e 2.7–2.12 `[PENDENTE_FONTE]`; cor de área `redox` emprestada; cenas 1/2 reusam o componente em dois modos; auditar-ux não rodou, sem servidor)
- [x] B11 `fisico-quimica-03-segunda-e-terceira-leis` — commit d4e0f4d (slug `segunda-lei-entropia-e-gibbs`; 6 cenas, 6 componentes, 28 testes novos (2906 no total), 5 questões, 10 conceitos; conferidos no Atkins-FQ8: Synoptic Tab. 3.2 e Ilustração 3.3 p. 88–89, Ilustração 3.4 (N₂) p. 92–93, Exemplos 3.4 e 3.5 p. 98–99, Tab. 3.4 p. 100, Eq. 3.56–3.57 e Ilustração 3.10; só 6 dos 12 líquidos da Tab. 3.2 e Tab. 3.6 (fugacidade) não lidas; V_m da água e páginas das Seções 3.1–3.2, 3.8 `[PENDENTE_FONTE]`; OCR "6043" do N₂ lido como 6,43; cor de área `redox` emprestada; Boltzmann em cena própria, sem abas; auditar-ux não rodou, sem servidor)
- [x] B12 `fisico-quimica-04-potencial-quimico-e-fases` — commit 26d0e77 (slug `potencial-quimico-e-fases-puras`; 6 cenas, 6 componentes, 18 testes novos (2931 no total), 5 questões, 7 conceitos; conferidos no Atkins-FQ8: Ex. 4.1 e Self-test 4.1 p. 124, Ilustração 4.1 e Self-test 4.2 p. 125, Ex. 4.2 p. 127, Ilustração 4.2 p. 128–129, Fig. 4.4 p. 120, Tab. 2.3, Tab. 1.5, Seção 4.7; ΔfusH e inclinação real da fusão do CO₂, Tf do CO₂ e páginas das Seções 4.1–4.6 `[PENDENTE_FONTE]`; curvas de vaporização/sublimação são interpolações minhas, ΔsubH do CO₂ ajustado; CH₄, etanol e He do contrato fora; cor de área `redox` emprestada; auditar-ux não rodou, sem servidor)
- [x] B13 `bioquimica-01-agua-tampoes-aminoacidos` — commit 15fe94e (cria a trilha `bioquimica`; slug `agua-tampoes-aminoacidos`; 6 cenas, 6 componentes, 22 testes novos (2953 no total), 5 questões, 8 conceitos; conferidos no Lehninger-7: Fig. 2-1 e energias de ligação p. 48, ε ≈ 80 e ≈ 4 p. 50, pK do acetato e fosfato p. 62–63, bicarbonato p. 66–67, Tab. 3-1 p. 77 (17 aminoácidos; Asn, Gln e Glu ilegíveis, fora), C–N 1,32 Å e t½ ≈ 7 anos; ε 78,5 e benzeno 4,6 do contrato não achados, uso 80 e 4; constante de Henry exata, páginas das Seções 2.1–2.2, 3.1–3.2 e focalização `[PENDENTE_FONTE]`; peptídeo usa pKa terminais do aminoácido livre; cor de área `acidos` emprestada; auditar-ux não rodou, sem servidor)
- [x] B14 `bioquimica-02-estrutura-proteinas` — commit e88592b (slug `estrutura-proteinas`; 6 cenas em vez de 7, 5 componentes, 26 testes novos (2986 no total), 5 questões, 8 conceitos novos (efeito-bohr já existia); conferidos no Lehninger-7: 3,6 resíduos e 5,4 Å por volta (p. 121–122), folha β antiparalela da Tab. 4-1, P50 da Mb 0,26 kPa (p. 160–161), Hb 96 % e 64 % (p. 163), pH 7,6/7,2 e BPG 5/8 mM (Figs. 5-16 e 5-17), Anfinsen (p. 144); φ e ψ da hélice α, folha β paralela e colágeno, regra da Pro na tripsina, P50 da Hb (3,5 kPa), pressões 13,3 e 4 kPa e fatores de Bohr e BPG `[PENDENTE_FONTE]` (parametrização minha); elipses do Ramachandran esquemáticas; sem 3D (Proteina3D adiado); cenas 5/6 reusam o componente em dois modos; cor de área `acidos` emprestada; auditar-ux não rodou, sem servidor)
- [x] B15 `bioquimica-03-enzimas-michaelis-menten` — commit 0aebb0d (slug `enzimas-michaelis-menten`; 6 cenas, 5 componentes, 25 testes novos (3018 no total), 5 questões, 10 conceitos novos; conferidos no Lehninger-7: Km e dedução p. 202–203, Recuadro 6-1 e Tab. 6-6 p. 204, Tab. 6-7 p. 205, Exemplo Prático 6-1 e limite difusional p. 206, Eq. 6-30 e Tab. 6-9 p. 212, burst p. 216; Tab. 6-8, treonina desidratase, numeração da tríade, páginas das Seções 6.2, 6.4 e 6.5 `[PENDENTE_FONTE]`; alturas de energia, k2/k3, pKa e K0,5 são parametrização minha; sem 3D (7GCH adiado); cenas 2/3 reusam o laboratório em dois modos; ajuste não linear só no modelo; cor de área `acidos` emprestada; auditar-ux não rodou, sem servidor)
- [x] FIM: com tudo `[x]` ou `[!]`, escreva em `docs/PONTO_DE_PARADA.md` um resumo para o Gabriel, com a lista de commits e os `[!]`, e não faça mais nada.

## M4 Química Analítica Qualitativa (registrado em 20/12/2026; não construir)
- Sem livro no acervo. Candidatos para o Gabriel escolher: Vogel, *Química Analítica Qualitativa*; Baccan et al., *Introdução à Semimicroanálise Qualitativa*; Alexéev, *Análise Qualitativa*. Aguardar a escolha e a cópia em `referencias/`.
