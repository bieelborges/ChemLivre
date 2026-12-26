# Próximas tarefas (criado em 20/12/2026, ao fim da Orgânica 2)

Regra: um item por sessão, pelo molde `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`; testes + build no fim; commit local, sem push. Conferir no navegador (Playwright, `playwright-core` + Chromium do cache) antes de commitar.

## 0. Inauguração em 01/01/2027 (levantado em 26/12/2026; vem antes das outras seções)
**Claude (uma sessão):**
- [x] (26/12) Prévia ao compartilhar: `og:title`, `og:description`, `og:image` e `canonical` em todas as páginas (hoje só há `description`).
- [x] (26/12) Página 404 própria (`src/pages/404.astro`); hoje aparece a do GitHub, em inglês.
- [x] (26/12) `sitemap` e `robots.txt` (os dois dão 404 no ar).
- [x] (26/12) `[PENDENTE_FONTE]` fora de `src/data`, módulos, questões, telas e páginas (0 no site construído; a palavra só resta no código que trata a marca e em testes). Trecho novo em `/sobre`. Correções ao documento `resolucao-fontes-pendentes.md`, conferidas na fonte: acetilacetona é CID 31261 (56840974 é o Co(acac)₃); eletrodo de vidro é Skoog-Fund8, Eq. 21.10, p. 608; MnO₂/Mn(OH)₃ ficou em branco, porque o Housecroft traz valores que não concordam (Fig. 7.2 e Eq. 7.35); alcalinos com ácidos não estão na página citada; ferroceno, B₁₂H₁₂ e rede de 600 linhas/mm seguem sem fonte.
- [ ] Ideia: levar H₂, N₂ e halogênios (já com fonte no Housecroft, p. 262 e 279) para a matriz do bloco s, com previsão antes da resposta.
- [x] Conta e Supabase (25/12, Gabriel): projeto criado, migrations `0001`/`0002` rodadas, `.env` configurado na raiz e Custom SMTP via Resend (`mail.chemlivre.com.br`) validado no `localhost`. *(Nota de deploy: `npm run build` local já embute as chaves `PUBLIC_` em `dist/` para subir em `chemlivre.com.br`; se usar GitHub Actions/Pages no push, adicionar os dois secrets no repositório ou manter fora do menu se preferir.)*
- [ ] Publicar: push dos commits locais **só com o ok do Gabriel**; depois conferir o site no ar.

**Gabriel:**
- [ ] Olhar no celular: página inicial, um módulo de cada trilha e a Análise qualitativa.
- [ ] Decidir a página Conta: a publicação não recebe as chaves do Supabase, então o login não funciona no ar. Sugestão: inaugurar sem ela no menu. Há mudanças sem commit em `ContaAluno.svelte` e `conta.astro`.
- [ ] Divulgação: perfis, bio com link e post de abertura. Sugestão: post simples em 01/01 (feriado) e campanha na segunda, 04/01.

**Depois da inauguração:** bancadas `em-breve` (7, conforme a conferência), bancadas novas (seção A2), login e sincronização do progresso, fontes restantes, teste com leitor de tela e rodada com estudantes.

## A. Refazer módulos pelo molde (do pior para o melhor, segundo `docs/revisoes/AUDITORIA_MODULOS_NOVOS.md`)
- [x] Orgânica 2: Newman (arrasto), anéis, cadeira e `IsomerosENomes` (21/12: esqueletos desenhados no SVG, tocar nas pontas da cadeia e na ponta da numeração; régua de n).
- [x] Orgânica 3 (slider + input): [x] `PolarimetroVivo` feito 20/12 (frascos, fichas de concentração, ponta do tubo e alça de proporção no desenho; previsão no balão), [x] `CentroQuiral` feito 20/12 (arrasto gira, toque nos grupos ordena, fichas no desenho), [x] `OutrosCentros` feito 20/12 (molécula e reflexo desenhados, guarda-chuva da amina vira), [x] `MatrizEstereoisomeros` feito 20/12 (quadrado de projeções de Fischer, relação acende na linha).
- [x] Orgânica 1 refeita 20/12: hibridização, carga formal, ressonância, setas curvas e pKa desenhados, com toques e arrastos no próprio desenho; fórmulas estruturais com `Estrutura.astro` (ReShiki no build).
- [x] Analítica `estatistica-analitica`: gradiente listrado trocado por contorno tracejado (20/12; não havia `<select>` real). Ainda tem linhas de botões e `Passo` (− valor +) a levar para o desenho.
- [x] Instrumental `condutimetria-e-coulometria`: gradiente listrado trocado por cor sólida com contorno tracejado (20/12).
- [x] Química Geral 1, 3, 4; Físico-Química 1–4; Bioquímica 1 e 2: trocar linhas de botões por controle no objeto.
  - [x] QG 1, QG 3, QG 4, FQ 1 e FQ 2 (20/12/2026; peças comuns `visuais/FichaSvg`, `TermometroSvg`, `PistaoSvg`). FQ 3, FQ 4, Bioquímica 1 e 2 também (20/12/2026), com auditoria ai-design-check sem pendências. Conferido só na largura de computador; falta olhar no celular.
- [x] Instrumental: demais módulos com muitos botões (CLAE 13, voltametria 18, AA 16).
  - [x] Voltametria, âncora `VoltamogramaCiclicoEDifusao` (21/12): ponto arrastável no voltamograma (setas no teclado), régua de velocidade, fichas de cinética e Traçar no desenho. `CelulaTresEletrodosECapacitancia` e `OxigenioEUltramicroeletrodos` também (21/12: toque nas peças, linha de amostragem arrastável, régua, fichas no desenho). `OndaVoltametricaEstacionaria` e `EtapasRedissolucaoASV` também: voltametria completa (21/12). CLAE (21/12): régua no lugar de Passo, fichas no desenho, blocos tocáveis (Mapa decisório e Modos ficaram: já são cartões). AA (21/12): réguas e fichas no desenho, etapas do forno tocáveis; item concluído (falta só conferir no celular).

## A2. Bancadas das trilhas novas (pedido de 21/12/2026; depois da seção A)
Seguir `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (referência: Bancada 1, Co(acac)₃ + UV-Vis) e a manipulação direta do molde (`CarnotMaquina.svelte`). Uma bancada por sessão; escopo e dados com fonte antes de construir.
Meta do Gabriel: **pelo menos 5 bancadas por trilha.** Os nomes abaixo são a proposta inicial (experimentos clássicos de graduação ligados aos módulos); cada um ainda precisa de briefing em `docs/briefings/` (molde `_modelo.md`) com dados de livro e página.
- **Melhorias aceitas pelo Gabriel (22/12/2026):**
  - [x] **Peças comuns antes das próximas bancadas** (25/12/2026): `bancadaComum.ts`, `motor/base.svelte.ts`, `lab/tela/*`, `JanelaDoObjeto`, `bancada3d.css`; uso em `docs/moldes/MOLDE_BANCADA.md` §4. As 11 bancadas conferidas no navegador (computador e celular) com `ferramentas/conferir-bancadas.mjs`.
  - [ ] **Controles na cena, sem botões +/−** nas bancadas novas (começa no AAS: espátula, temperatura do banho, braço do ATR arrastáveis, com teclado); depois levar o mesmo às bancadas antigas (espátula e estufa do Al(acac)₃ etc.).
  - [x] **Antigravity (fontes, 25/12):** reta do eletrodo de vidro conferida em Skoog-Fund8, Cap. 21, Seção 21D, Eq. 21.10–21.11, p. 609–610 (junto com as demais fontes em `docs/entregas-externas/resolucao-fontes-pendentes.md`).
- **Orgânica** (3 briefings prontos + 2 novos)
  - [x] Síntese do AAS (25/12/2026, `emBreve`): falta o Gabriel conferir no navegador. CCD depois.
  - [ ] Extração ácido-base (`bancada-organica-extracao-acido-base.md`)
  - [ ] Condensação aldólica cruzada (`bancada-organica-aldolica-cruzada.md`)
  - [ ] Novo: esterificação de Fischer (acetato de isoamila), refluxo e destilação
  - [ ] Novo: recristalização da acetanilida e ponto de fusão (pureza)
- **Físico-Química** (3 prontos + 2 novos)
  - [ ] Cinética e Arrhenius (`bancada-fq-cinetica-arrhenius.md`)
  - [ ] Corrosão galvânica (`bancada-fq-corrosao-galvanica.md`)
  - [ ] Diagrama ternário (`bancada-fq-diagrama-ternario.md`)
  - [ ] Novo: calorimetria (constante do calorímetro e entalpia de neutralização)
  - [ ] Novo: crioscopia (massa molar pelo abaixamento do ponto de congelamento)
- **Química Geral** (5 novos)
  - [ ] Medidas, algarismos significativos e densidade (liga QG 1)
  - [ ] Ciclo do cobre: estequiometria e rendimento
  - [ ] Volume molar de gás: Mg + HCl com coleta de H₂ (liga QG 4)
  - [ ] Reações em solução: precipitação e condutividade (liga QG 3)
  - [ ] Teste de chama e espectros de linhas
- **Bioquímica** (1 pronto + 4 novos)
  - [ ] Cinética enzimática (`bancada-bioquimica-cinetica-enzimatica.md`)
  - [ ] Novo: titulação da glicina (pKa e pI; liga Bioquímica 1)
  - [ ] Novo: isolamento da caseína do leite no ponto isoelétrico
  - [ ] Novo: dosagem de proteínas (biureto ou Bradford) com curva de calibração
  - [ ] Novo: cromatografia de aminoácidos em papel com ninidrina

## B. Qualidade e conteúdo
- [x] (20/12, sessão do app) Trocar `data-area` emprestado pelas cores de área definidas pelo Gabriel (se existirem em `tokens.css`; ver item 0.2 de `SESSAO_UNICA.md`).
- [x] (21/12, Antigravity) Fechar `[PENDENTE_FONTE]` com fontes conferidas: `src/` de 1.157 para ~450 linhas; o que resta é marcação honesta (sem dado no livro, medidas esquemáticas, normas institucionais, escolhas didáticas).
- [x] Rodar `node ferramentas/auditar-ux.mjs` (21/12: 218 achados; `nested-interactive` corrigido). Restam: foco invisível no Tab em elementos SVG (20), tabela rolável sem teclado em `/organica/estereoquimica`, alvos pequenos, `landmark-unique`.
- [x] Foco invisível no Tab em SVG (21/12): era falso positivo do medidor (foco desenhado no traço de um filho SVG); `auditar-ux.mjs` agora reconhece regras `:focus-visible`. 20 → 0. Também: tabela rolável de `/organica/estereoquimica` com teclado e alvo de "Reportar erro" ≥ 44 px. Auditoria refeita 21/12 após alvos de 44 px e seções com nome repetido virando grupos.
- [x] (25/12, Antigravity) JSON completo do M4 Analítica Qualitativa (`docs/entregas-externas/analitica-qualitativa/dados.json`: grupos I–V, complexos, chama e 9 ânions conferidos) pronto para o Claude Code plugar.
- [x] (26/12, Antigravity) Levantamento completo das fontes restantes em `docs/entregas-externas/resolucao-fontes-pendentes.md` (Inorg. Synth. 1939/1946, J. Chem. Educ. 1995, Fe-fenantrolina, Spectronic 20, MnO₂/Mn(OH)₃, 82 reatividades do bloco s no Housecroft Caps. 10–11 e geometrias de `simetria.json`), com padrão definido pelo Gabriel para zerar `[PENDENTE_FONTE]`.

## B2. Radar de eventos (ideia de 21/12/2026)
- [ ] `docs/planos/RADAR_DE_EVENTOS.md`: página estática com congressos e encontros (SBQ Sul etc.), pontos no Lattes pelo edital UDESC como exemplo. Antes de construir: o Gabriel manda os links oficiais dos primeiros eventos.

## B3. Ideias de 22–25/12/2026 (só plano; o Gabriel aprova antes)
- [ ] Curadoria de pesquisas recentes: `docs/planos/CURADORIA_PESQUISAS.md` (nome da página a decidir).
- [ ] "Cai em prova": frequência de cada tema em provas públicas (EUQ, concursos de químico), contada por nós, com `fonte` e `revisado` (inspiração: Provy).
- [ ] Novos tipos no motor de questões: flashcard "lembrei / não lembrei" e de omitir palavra (nomenclatura IUPAC).
- [ ] Caderno de erros / "Minha revisão" (primeiro no navegador; completo com login).
- [ ] Dica socrática como primeiro passo das `dicas` (uma pergunta que faz olhar o modelo antes de explicar).
- [ ] Formulário de equações por trilha, em KaTeX, cada uma com fonte e link para o módulo.
- [ ] Prévia jogável na página inicial (pedaço do Montador de geometria).
- [ ] Filtros da estante e da trilha no endereço (`?modulo=10`).
- [ ] Galeria própria de grupos de ponto (simetria): coordenadas do PubChem/CCCBDB, aplicar a operação e ver os átomos trocarem; Otterbein só como link.
- [ ] Espectro de emissão do elemento clicado na tabela, com dados do NIST ASD.
- [ ] Página "Para além da sala de aula": pesquisa (IC), provas, programas, ferramentas, comunidade; cada item com link oficial e data de conferência.
- [ ] Avaliar o BondSmith (MIT, desenho de estruturas e RMN, servidor MCP) para as ilustrações de moléculas.

## C. Dependem do Gabriel
- Conferir no navegador os pilotos e equipamentos (lista no `PONTO_DE_PARADA.md`).
- Decidir o livro da M4 Qualitativa; decidir se a Calibração ganha padrões arrastáveis.
- Decidir se `docs/divulgacao/` sai do rastreamento (`git rm -r --cached`).
