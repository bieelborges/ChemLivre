# Histórico completo de decisões e lições (Fases 0–5)

> Arquivado integralmente de `CLAUDE.md` em 13/12/2026 para reduzir o contexto injetado em toda sessão.

---

# CLAUDE.md — Contexto permanente do projeto Chem Livre

> Este arquivo é lido pelo Claude Code no início de cada sessão.
> Ele guarda as regras e decisões do projeto para que não se percam entre conversas.

## O projeto
**Chem Livre**: plataforma web gratuita e aberta de aprofundamento em Química para graduação,
pós-graduação e preparação para provas e concursos. Ideia central: conhecimento químico aberto e acessível.
Foco: compreensão **visual/espacial** (moléculas, orbitais, geometria) e **termo-estatística** (energia, equilíbrio).
Inspirações: Brilliant (interação passo a passo), Duolingo (trilhas curtas, progresso), Google Classroom (módulos).
Longo prazo: vitrine da marca pessoal do autor, comunidade, cursos e parcerias; a plataforma segue gratuita.
Domínio pretendido: chemlivre.com.br. Repositório **público**: https://github.com/bieelborges/ChemLivre

## Quem é o usuário
Gabriel Borges, professor de Química (licenciado UFSC, Florianópolis). **Iniciante em programação**
(intro a Python, curso Asimov), não conhece desenvolvimento web. É o autor e o revisor **por amostragem** do conteúdo
químico (política de 27/11/2026: ver "Revisão e transparência").

## Modo professor (obrigatório)
- Antes de cada passo: 2–3 frases sobre **o que** vamos fazer e **por quê**.
- Ao criar arquivo: dizer para que serve e onde se encaixa.
- Código comentado em português, de forma didática.
- Conceito novo → analogia + registro em `GLOSSARIO.md`.
- De vez em quando, deixar uma tarefa pequena para ele fazer e depois revisar.
- Fim de cada fase: resumo do que aprendeu + atualizar `DIARIO.md`.
- Se ele errar, explicar a **causa**, não só a correção.

## Como trabalhamos
- Uma área de cada vez. **Área piloto: Química Inorgânica.**
- Fases pequenas; ao fim de cada uma, algo testável no navegador.
- **Eu proponho, ele aprova**: plano curto antes de cada fase; antes de escolher tecnologia, explicar opções e recomendar.
- Idioma: português do Brasil.

## Roteiro de fases
> Revisado e **aprovado** em 13/11/2026 (detalhe em `PLANO_MODULOS.md`, seção 11).

0. Planejamento — concluída em 11/11/2026; **revisão em 13/11/2026** (identidade visual, trilha com 16 módulos,
   plano de recursos interativos, roteiros de aula prática de referência) — **plano aprovado em 13/11/2026**.
1. ✅ Esqueleto: Astro + framework das ilhas, tokens de design claro/escuro, fontes, página inicial, menu,
   página da trilha (16 módulos), layout de módulo, deploy
2. ✅ Primeiro módulo completo (VSEPR): texto, Montador de geometria (âncora), `Molecula3D`,
   motor de questões interativas (4 tipos), 5 questões comentadas, ilustrações do registro C — modelo para os demais
3. ✅ Laboratório virtual: 1º experimento dos roteiros de referência + modo demonstração (aprovado: Exp. 4, [Co(acac)₃] + UV-Vis)
4. ✅ Equipamento por dentro: espectrofotômetro de feixe único em corte, **genérico** (serve a vários experimentos): abre sozinho ao
   aparecer, zoom por peça com legenda arrastável, botão de λ que gira a rede, caminho da luz e do sinal até o gráfico.
   Decidido em 27/11/2026: **sem rolagem GSAP** e **sem curva/dados de experimento aqui** (isso fica na bancada)
5. Demais módulos da trilha, um por vez (subfases 5.1, 5.2…)
6. Revisão (celular, acessibilidade, opinião de alunos, documentar como criar nova área)
7. Comunidade, login e **progresso estilo Duolingo** (mapa, XP, sequência de dias, repetição espaçada) —
   comparar Supabase, Giscus, fórum externo antes; termos e LGPD; chamada oficial e envio de dados reais de experimentos
Futuro (não fazer agora): tutor de IA, newsletter, cursos pagos, painel administrativo.

## Estado atual (13/12/2026)
- **Os 16 módulos da trilha estão construídos** (todos `estado: em-breve`, nenhum `disponivel` antes da conferência do Gabriel). Em 13/12/2026 foram feitos 8b, 11, 12, 13, 14 (14a `bloco-d-e-organometalica` e 14b `catalise-organometalica`), 15 e 16, com revisão em `docs/revisoes/` e entrada no `DIARIO.md` ("decidi por você", itens para revisar). **Próximo:** conferência do Gabriel por módulo (`docs/revisoes/ROTEIRO_CONFERENCIA.md`), correções, depois Fase 6. O texto desses módulos saiu de um redator reserva (o Antigravity entregou fora do contrato).

## Estado anterior (09/12/2026)
- **Fases 0–4 concluídas.** Fase 1 (esqueleto, Lighthouse 100×4), Fase 2 (módulo VSEPR, `estado: disponivel` após revisão),
  Fase 3 (bancada [Co(acac)₃] + UV-Vis em `/laboratorio/co-acac3`), Fase 4 (`/equipamentos`: espectrofotômetro por dentro; figura gerada por
  `ferramentas/gerar-espectrofotometro.mjs`, kit MIT em `ferramentas/anatomia-kit/`, texto em `src/data/equipamentos/`). **Fase 5 em andamento, onda A (módulos 1, 3 e 4) refeita no formato "visual primeiro" em 09/12/2026**, commitada (ffe50cc) e à espera da conferência do Gabriel:
  `estado` segue `em-breve` nos três (revisões independentes em `docs/revisoes/*-visual.md`: nenhum pode ir como `disponivel` antes da conferência).
  Infraestrutura: `Cena`, `Legenda`, `EntendaMelhor`, `Termo`, `CartaoItem` (popover colado ao item, para figuras Svelte), `EspectroLegenda`, `FormulaViva`, `GraficoSVG`,
  `DistribuicaoRadial`, `DiagramaCaixas`, `conceitos.json` (54 conceitos), `/conceitos`, `visual-integridade`. Agentes: **equipe enxuta de 4 por módulo desde 11/12/2026** (`bibliografo`, `construtor-de-modulo`, `redator-de-modulo`, `revisor-de-fontes`; mais `extrator-de-textos` e `bancada-e-equipamentos` fora do ciclo).
  **Módulo 5 (ácidos e bases) construído em 09/12/2026** num fluxo enxuto (um módulo por vez, agentes em Sonnet, um revisor): contrato `docs/arquivo/contratos/acidos-e-bases.md`, revisão `docs/arquivo/revisoes/acidos-e-bases-visual.md`; `estado: em-breve` até a conferência do Gabriel (677 testes, 28 páginas). **Próximo:** conferência do Gabriel dos módulos 1–5 (ver `DIARIO.md`), depois módulo 6 (contrato em `docs/contratos/solidos-ionicos.md`), 7, 8 (em 8a e 8b), 9, 10, um de cada vez; plano das ondas B e C aprovado em 10/12/2026 em `docs/arquivo/planos/inorganica-modulos-5-a-10-plano.md`.
- **Módulo 6 (sólidos iônicos e bandas) construído em 10/12/2026** (contrato `docs/contratos/solidos-ionicos.md`, revisão `docs/arquivo/revisoes/solidos-ionicos-visual.md`, 6 cenas, 5 questões, 731 testes); `estado: em-breve` até a conferência do Gabriel. Plano das ondas B e C (módulos 6 a 10, módulo 8 em 8a e 8b) aprovado em `docs/arquivo/planos/inorganica-modulos-5-a-10-plano.md`.
- **Módulos 7, 8a, 9 e 10 construídos e comitados em 10/12/2026** (`em-breve`; revisões em `docs/revisoes/`; as correções da revisão do módulo 10 ainda **não** foram aplicadas). **Contratos escritos para todos os módulos restantes** (8b, 11, 12, 13, 14 em 14a/14b, 15, 16) em `docs/contratos/`, com a seção "Ementa de referência" tirada dos planos de ensino de graduação do acervo (só escopo; nunca citar a disciplina). **Construção só com o aval do Gabriel, módulo a módulo** (custo de tokens). Cada contrato termina com "Decisões para o Gabriel antes de construir".
- **Auditoria automática de UX e acessibilidade** (10/12/2026): `npm run build && node ferramentas/auditar-ux.mjs [filtro]` abre cada página no Chromium (desktop e celular, claro e escuro) e mede axe-core, rolagem lateral, sobreposição, alvos de toque, texto miúdo, foco do teclado, erros de console; relatório em `docs/revisoes/auditoria-ux.md`. **Rodar antes de cada commit de módulo**; agentes de visual recebem as 12 regras de acessibilidade (ver o prompt do módulo 6). O servidor `astro preview` é um processo único na porta 4399.
- Verificação padrão antes de qualquer commit: `npm run testar` (Vitest, 731 testes) e `npm run build` (28 páginas) sem erro,
  e `git status` para conferir que nada de `referencias/` entra.
- Pendências de revisão do Gabriel ficam no fim de cada entrada do `DIARIO.md` ("Para o Gabriel revisar"); ele revisa
  por amostragem (constantes, mecanismos, enunciados). O `revisado: true` dos arquivos de dados segue sendo só dele
  enquanto o esquema de estados não for implementado (ver abaixo).

## Revisão e transparência (decisão de 27/11/2026, refinada em 28/11/2026)
Site construído **em público**: o Gabriel não revisa tudo sozinho, e a **comunidade e o autor só revisam depois do site pronto**.
Até lá, tudo fica no nível de partida e o site diz isso com discrição:
- **Conferência por IA contra a fonte citada** é o nível de partida; nunca dizer "correto", e sim "conferido com a fonte".
  Quem confere um conteúdo escrito por IA tem pontos cegos parecidos: o que protege o leitor é a **fonte com página**.
  Conferências automáticas valem mais que a opinião de IA: `src/lib/revisao.test.ts` reprova dado sem fonte (nem marca de
  pendência), estado inválido e o campo antigo `revisado`.
- **Estados de revisão** (IMPLEMENTADO): campo `revisao` nos dados e questões, `ia` (conferido com a fonte) → `comunidade` (≥ 2 pessoas,
  com nome ou usuário público) → `autor` (só o Gabriel). Substituiu o `revisado` booleano (`src/lib/revisao.ts`). O estado de uma
  página é o do item **menos revisado**. Hoje: tudo `ia`, exceto o que o Gabriel já marcou (`autor`).
- **Aviso discreto, no estilo da Wikipédia** (`AvisoRevisao.astro`): uma linha recolhida sob o título ("Revisão pendente") nas páginas de
  conteúdo, que abre e diz o estado e que qualquer pessoa pode sugerir alterações. **Sem selo em cada seção ou questão.**
  Frase fixa no **rodapé** (apoio de IA, conferido com as fontes, ainda não revisado por autor nem comunidade).
- **"Reportar erro" mora SÓ NO RODAPÉ** (um painel para o site inteiro, não um botão por seção): a página já vai preenchida, categoria
  e texto livre, nenhum dado pessoal; envia por **issue do GitHub pré-preenchida** ou **e-mail `contato@chemlivre.com.br`**
  (`src/lib/reportar.ts`, testado). Os avisos das páginas só abrem esse mesmo painel. **Serviço externo de formulário: adiado para a
  Fase 7**, junto com login e Supabase (avaliar LGPD).
- **Registro público de correções** em `/correcoes` (dados em `src/data/correcoes.json`): o que mudou, por quê e quem apontou, com crédito
  se a pessoa quiser. **Créditos** em `/creditos`: toda biblioteca, fonte tipográfica e imagem de terceiros usada.
- **`/sobre` é texto do Gabriel**, revisado por ele (28/11/2026); não reescrever sem ele pedir.

## Fase 5 — equipe de agentes (decisão de 28/11/2026)
O trabalho repetitivo de cada módulo é dividido por **tipo de tarefa** entre agentes especialistas (`.claude/agents/`), em paralelo quando
não há dependência. O Claude principal é o coordenador (plano, contrato, build, commit). **Leia `docs/regras/AGENTES.md`** (equipe enxuta de 11/12/2026: 4 agentes por módulo, cada um lê só o contrato e roda só os próprios testes; uma revisão; suíte, build, auditoria e diário com o coordenador) (papéis, dono de arquivos,
ordem; ondas suspensas, um módulo por vez) e **`docs/moldes/MODELO_DE_MODULO.md`** (o que o VSEPR e as Fases 3–4 ensinaram, para replicar). Ondas: A (1, 3, 4),
B (5, 6, 7), C (8, 9, 10), D (11, 12, 13), E (14, 15, 16). Contratos em `docs/contratos/`, mapas de fontes em `docs/fontes/`,
revisões independentes em `docs/revisoes/`. **Inspirações por âncora** (recursos que já existem, com licença e "lacuna") em
`src/data/inspiracoes.json`, mostradas em `/creditos`. Livros escaneados: `ferramentas/ocr-pdf.js` (Mac).

**Regras de UX/UI das figuras** (revisão do Gabriel, 09/12/2026): `docs/regras/UX_VISUAL.md` (legenda e "Entenda melhor" sob o título e figura na largura toda, desde 11/12/2026; sem poluição, controles fixos, tabelas largas, fluxograma de verdade). Agentes leem antes de construir.

**Colaboração com outros modelos de IA** (09/12/2026, para economizar tokens): ver `docs/regras/COLABORACAO_EXTERNA.md` (divisão de tarefas, privacidade, fluxo) e `docs/briefings/`. Só o Claude Code integra, confere fonte e comita.

## Módulos "visual primeiro" (decisão de 28/11/2026)
A prioridade do site é a **comunicação visual**. Cada módulo é uma sequência de **cenas** (um conceito = uma figura ou recurso interativo, legenda ≤ ~50 palavras),
com o **recurso âncora no topo**; o texto longo vai para janelas **"Entenda melhor"** e para **termos de glossário clicáveis** (`conceitos.json`, página `/conceitos`),
com redirecionamento entre módulos. Plano e biblioteca de figuras: `docs/arquivo/PLANO_VISUAL.md`. Piloto: módulo 1. **Figuras:** conferir em `referencias/` se o recurso faz sentido,
mas **redesenhar** com código a partir de fórmulas e dados (o acervo não pode ser publicado); imagem pronta só de banco livre ou `biblioteca-imagens/selecionadas/`;
animações com a skill `manim`; sem imagem gerada por IA quando houver alternativa. **Modelos dos agentes:** texto no mais simples; revisão e construção 3D/visual no de maior raciocínio.

## Lições aprendidas — Inorgânica (Fases 1–3)
> Consolidado do código real em 27/11/2026. Vale como padrão para as demais áreas e para as próximas fases.

### Arquitetura que funcionou
- **Química/dados fora da tela.** Modelos puros e testados em `src/lab/modelos/` (espectro, cor CIE, instrumento, síntese),
  estado e etapas em `src/lab/motor/bancada.svelte.ts`, cena 3D em `src/lab/cena/`, telas em `src/components/lab/`.
  Trocar a interface (aconteceu 3 vezes) não mexe na química nem nos testes. Mesmo princípio no VSEPR:
  `src/lib/montagem.svelte.ts` guarda a regra e 2D/3D só a leem.
- **Cada número tem etiqueta.** `src/data/*.json` com `fonte` (livro + página, ou URL) e `revisado`; os testes conferem
  que o modelo reproduz o livro (Tabela 13-4 do Skoog, rendimento de 95% de Bauer & Drinkard). Valor sem fonte → `[PENDENTE_FONTE]`.
  Quando duas fontes divergem, registrar as duas e explicar (CRC × NIST; ε do KMnO₄).
- **Questões e conteúdo no `src/content/`** com esquema validado: o build falha se faltar fonte, dicas, resolução ou `revisado`.
- **Peso sob demanda.** 3Dmol (574 KB) e Three/Threlte (~800 KB) só descem ao clicar ("Ativar 3D", "Entrar na bancada 3D",
  `import()` dinâmico). Todo recurso 3D tem **versão leve** (2D/SVG ou controles) que funciona inteira sem ele.

### Tecnologia: o que mudou do plano original
- **Moléculas:** 3Dmol.js 2.5.5 (fixada; a 3.0 era recente demais). **Montador VSEPR:** Threlte com versão leve 2D.
- **Bancada do laboratório:** **Three.js puro** (`src/lab/cena/`, com OrbitControls, CSS2DRenderer e RoomEnvironment),
  **não Threlte**: uma cena imperativa, com muitas peças e rótulos vivos, ficou mais simples assim. Threlte segue
  indicado para orbitais e arraste 3D. Física (Rapier) só se for necessária.
- Dependências 3D fixadas em versão exata (`three`, `@threlte/*`, `3dmol`, `vitest`); KaTeX único via `overrides`.

### Interação: regras que o Gabriel firmou ao rejeitar versões
1. **Nada de formulário.** Foram rejeitados: etapas 2–3 do Montador, cálculos digitados e perguntas com caixa de texto.
   Interagir é **montar, arrastar, ler no gráfico, tocar no objeto**. Tudo com alternativa por teclado (setas).
2. **O 3D é o recurso principal e tem de ter capricho** (nível do protótipo `testes/laboratorio-titulacao`): sala, vidraria
   **em escala** com perfil real, vidro PBR, rótulos vivos, ações clicando nos objetos. Peças e medidas vêm de norma,
   catálogo ou manual (`docs/moldes/ESPECIFICACOES.md`); o que não é publicado (interior do aparelho) segue o diagrama do livro
   e **a tela avisa que é aproximado**.
   **Equipamentos "por dentro" (Fase 4, regra de 27/11/2026):** o protótipo `testes/equipamentos-por-dentro/` é só ponto de
   partida; referências em ordem: manuais técnicos e livros de instrumentação, normas, hardware aberto. **Sem cota de peças**
   (a regra "40–80" caiu): cada equipamento tem as suas, mais detalhe nas peças principais, modelos técnicos à risca ou
   minimamente adaptados, nada inventado; cada peça está em `src/data/equipamentos/*.json` com fonte.
3. **Pergunta boa é ação:** o aluno mostra a resposta num gráfico (ajustar a reta, achar o mínimo do erro, escolher o λ),
   e cada pergunta traz `dicas` em passos (base do tutor, `src/lib/tutor.ts`).
4. **Prever antes de ver** (polar/apolar antes das setas) e **o erro também se ensina** (pular o branco soma ≈ 0,039 à
   absorbância pelos ≈ 8,5% de reflexão da cubeta).
5. **A lupa molecular fica presa ao objeto que amplia** (cubeta), na própria cena.
6. **Experimentos têm modos:** tutorial, sozinho (estrelas), livre e demonstração; a demonstração completa é testada
   (R² > 0,99, erro < 5%).
7. **Informação de um item (elemento, conceito) abre num cartão/popover colado ao item**, como o `Termo` do glossário (Esc e clique fora fecham).
   Nada de painel fixo grande ocupando a página, nem de janela flutuante arrastável para fichas (rejeitado em 09/12/2026).
8. **Tabelas e mapas de valores:** os critérios (tamanho, cor, valor) **se combinam**; o tamanho dos cartões varia **muito** (20% a 100% da casa; a tabela pode
   ficar deformada, como a "tabela periódica da abundância"); a cor usa **toda** a faixa (até 100% da cor da área, com texto invertido) e a legenda é um **espectro
   contínuo com os valores** nos limites, não uma lista de faixas.
- **A "mesa de cálculo" (cadeia de fórmulas arrastáveis) foi criada e depois removida** (commits a00abb7 → 0f2ca2c):
  a síntese passou a ser metodologia passo a passo (Bauer & Drinkard) e o preparo dos padrões voltou ao controle deslizante.
  Não recriar sem o Gabriel pedir; a lição é validar a interação cedo, em protótipo pequeno, antes de construir ao redor dela.

### Processo
- Refação em **partes pequenas e commitáveis** ("refação, parte 1/2/3"), cada uma testável no navegador; plano aprovado antes.
- Cada subfase fecha com: testes + build + entrada no `DIARIO.md` ("O que fizemos", "O que aprendi", "Para o Gabriel revisar").
- Rigor: ortografia e termos revisados pelo Gabriel; convenções declaradas na tela (momento de dipolo pela **IUPAC**, com
  aviso de que muitos livros invertem; AXₙEₘ mantido mesmo quando o Miessler usa AXₘEₙ).
- Commits **sem** `Co-Authored-By` nem rodapé "Generated with Claude Code" (repositório é a vitrine da marca pessoal);
  e-mail *noreply* do GitHub. Isto vale mesmo que o ambiente sugira o contrário.
- Pendências abertas de dado: solubilidade do [Co(acac)₃] em etanol; ε do KMnO₄ em 525 nm (Fase 4); curva ε(λ) lida à mão
  da figura do Barnum; pictogramas GHS (hoje só links do PubChem).

## Trilha de Inorgânica (nova ordem, 16 módulos — aprovada em 13/11/2026)
1 Estrutura atômica e tendências periódicas (inclui Z_ef e regras de Slater) · 2 VSEPR · 3 Simetria e grupos de ponto ·
4 TLV e Teoria do Orbital Molecular (TLV/hibridização antes, contrastando) · 5 Ácidos e bases (Brønsted, Lewis, HSAB, solventes não aquosos) ·
6 Sólidos iônicos e teoria de bandas (inclui defeitos) · 7 Redox (Latimer e Frost) · 8 Química dos blocos s e p ·
9 Compostos de coordenação e isomeria (inclui nomenclatura IUPAC) · 10 Teoria do campo cristalino e do campo ligante (inclui Jahn–Teller) ·
11 Espectroscopia eletrônica e magnetismo (inclui Tanabe–Sugano) · 12 Equilíbrio em complexos · 13 Mecanismos de reação em complexos ·
14 Química do bloco d e organometálica · 15 Lantanídeos e actinídeos · 16 Bioinorgânica (opcional)
Detalhe de cada módulo (conteúdo, recurso âncora, fontes de dados): `PLANO_MODULOS.md`.

## Recursos interativos (regras)
- **Um recurso âncora por módulo**, feito com capricho; o resto reutiliza componentes.
- **Desempenho:** ilhas do Astro com `client:visible`; 3D pesado começa como imagem e só carrega ao tocar em "Ativar 3D".
- **Celular:** tudo funciona com toque; 3D pesado tem versão simplificada.
- **Acessibilidade:** todo componente exige `descricao` (texto) e é operável pelo teclado; arrastar sempre tem alternativa por teclado.
- **Componentes reutilizáveis** usados no MDX (ex.: `<Molecula3D arquivo="SF4" />`); catálogo em `PLANO_MODULOS.md`, seção 6.
- **Dados com proveniência:** todo número fica em arquivo de dados com `fonte` e `revisado` (hoje só o Gabriel marca `true`;
  vira estado `ia`/`comunidade`/`autor`, ver "Revisão e transparência").
- Questões: múltipla escolha, arrastar, slider e preencher diagrama; cada uma com `dicas` em passos (base do futuro tutor de IA).

## Tecnologias (decididas na Fase 0, revisadas em 13/11/2026)
- **Astro** (site estático; conteúdo em Markdown/MDX/JSON; JS só nas "ilhas" interativas)
- **KaTeX + mhchem** para equações e fórmulas (`\ce{...}`), unidades no SI — geradas na construção (zero JS)
- **3Dmol.js** para moléculas/cristais/proteínas; **Three.js** para visualizações sob medida
- Framework das ilhas: **Svelte + Threlte** (aprovado em 13/11/2026). Moléculas (Molecula3D e Montador do VSEPR) usam
  **3Dmol.js** (decisão de 26/11/2026); Threlte fica para orbitais, lóbulos, arraste 3D e física interativa.
  **Montagem do Montador (etapas 2–3): Threlte 3D** (decisão do Gabriel, 26/11/2026: "maior riqueza teórica e visual"),
  baixado só quando o aluno chega à montagem; o desenho 2D (SVG) fica como "versão leve".
- Diagramas em **SVG próprio** (+ módulos do D3, como `d3-scale`); **GSAP ScrollTrigger** só em páginas de equipamento;
  **model-viewer** para realidade aumentada (bônus, carregado no clique)
- **Plotly** fora do padrão (pesado); só se surgir gráfico 3D de superfície
- **GitHub Pages** via GitHub Actions
- Detalhes da Fase 1 (18/11/2026): **Astro 7** usa o leitor Sätteri por padrão; as fórmulas exigem
  `markdown.processor: unified({...})` de `@astrojs/markdown-remark`. KaTeX numa versão só via `overrides` no package.json.
  Site em `bieelborges.github.io/ChemLivre` (`base: '/ChemLivre'`); links internos sempre por `url()` de `src/lib/caminhos.ts`.
  O site importa `chem-livre-marca/tokens.css` direto (sem cópia). Commits usam o e-mail *noreply* do GitHub.
- Progresso atrás de `src/lib/progresso.ts` (implementado só na Fase 7); tutor atrás de `src/lib/tutor.ts` (hoje só mostra as dicas)

## Identidade visual (recebida em 13/11/2026)
- **Fonte única da marca: pasta `chem-livre-marca/`** (README com voz e regras, `tokens.css`, `tokens.json`, logos, fontes).
  Regras de interface e mapa do site: `docs/regras/UX_VISUAL.md` (prompt original de 17/11/2026, no histórico do Git).
  **Ilustrações:** seguir `docs/regras/ESTILO_ILUSTRACAO.md` (registros A vidrarias, B equipamentos por dentro com a skill Anatomy,
  C moléculas, D ícones/GHS), aplicado **por fase** (decisão de 18/11/2026): C na Fase 2, A na 3, B na 4.
  Esboço visual (6 telas): `Chem Livre — Esboço do site.html` (usa a numeração antiga de 12 módulos; vale a nova).
- Tokens extras: `--texto-corpo`, `--destaque-contraste`, `--destaque-suave`, `--destaque-texto`, pares `<area>`/`<area>-suave`,
  espaços `--espaco-1..6` (4/8/16/24/40/64 px), raios 10/20/999 px. Nenhuma cor ou tamanho solto no código.
- `--destaque` é a **única cor de ação** (um botão principal por tela); cores de área só em etiquetas, ícones e botões da área.
- Tema: `prefers-color-scheme` + botão manual, guardado em `src/lib/preferencias.ts` (não em `progresso.ts`).
- Modo claro: fundo `#F6F7F9`, superfície `#FFFFFF`, borda `#E3E6EB`, texto `#0E1116`, secundário `#4A5260`, destaque `#1F5FD1`.
- Modo escuro: fundo `#0E1116`, superfície `#171B22`, borda `#2A303A`, texto `#F2F4F7`, secundário `#A3ACBA`, destaque `#7DAAF5`.
- Famílias de cor dos módulos: Estrutura (azul), Ácidos e bases (verde), Sólidos (amarelo), Redox (roxo), Coordenação (rosa),
  Elementos (laranja);
  aprovado em 17/11/2026: "Elementos" = laranja dicromato (`#A3440B`/`#FDEEE4`; escuro `#F5A26E`/`#3A2213`)
  para os módulos 8, 14, 15; módulo 16 fica em Coordenação. Detalhe: `PLANO_MODULOS.md`, seção 9.
- Fontes: Geist Serif (títulos), Hubot Sans (texto), Geist Mono (dados); hospedadas no próprio site, com *subsetting*.
  Licenças (verificadas nos metadados em 13/11/2026): Geist Serif e Geist Mono = SIL OFL 1.1 (Vercel);
  Hubot Sans não traz a licença no arquivo → conferir o LICENSE do repositório oficial (github/hubot-sans) antes de publicar.
  A OFL exige distribuir o texto da licença junto com as fontes.
- Símbolo: arco + ponto em SVG; cards com raio 20 px; botões em pílula.

## Requisitos técnicos
- Prioridade desktop, mas totalmente responsivo (celular/tablet).
- Custo zero; sem login na v1; arquitetura pronta para login/comunidade no futuro.
- **Conteúdo separado do código**: textos, questões, roteiros em `src/content/` (Markdown/JSON) editáveis pelo usuário.
- Acessibilidade (contraste, textos alternativos) e páginas leves para internet fraca.
- Identidade visual limpa, moderna, consistente (marca pessoal).
- Licenças: conteúdo **CC BY 4.0**, código **MIT**, exibidas no rodapé.

## Acervo e privacidade (CRÍTICO)
- `referencias/` está no `.gitignore` e **nunca** vai ao GitHub. Conferir com `git status` antes de cada commit.
- O acervo **não tem permissão de compartilhamento público**: é só base de apoio (tópicos, sequência, ideias).
- Escrever o conteúdo com palavras próprias; **não publicar** PDFs, trechos longos, figuras ou tabelas copiadas.
  Artigos podem ser citados e linkados.
- Trabalhos de colegas só com autorização e crédito.
- **Materiais da UdQ** (curso Universidade da Química, gratuitos na internet; 09/12/2026): citar curso e autoria (`inventario.csv`, "referência citável"; `/creditos`). Gratuito não é licença: imagens só com licença aberta ou autorização escrita (rascunho do pedido em `docs/regras/REFERENCIAS.md`).
- `biblioteca-imagens/` (imagens de terceiros) fica fora do Git, **exceto `selecionadas/`**: as 81 imagens escolhidas pelo
  Gabriel para uso livre no site (conferido em 18/11/2026: 34 CC0, 33 CC BY 3.0 Servier, 7 CC BY 4.0, 7 MIT), com
  `CREDITOS-selecionadas.csv` e os textos das licenças. Grupo 3 (Servier) = só referência para redesenhar.
  Toda imagem usada aparece em `/creditos`. Licenças aceitas: CC0, CC BY, MIT, ISC (nunca BY-SA, BY-NC).
- Inventário: `referencias/inventario.csv` (arquivo, autor, origem, tipo, bloco, status, observacao, metadados).
  A coluna `metadados` traz o nome gravado dentro do arquivo: é pista de autoria, não confirmação. Revisão de 24/11/2026:
  duplicatas movidas para `referencias/_duplicados-para-apagar/` (o Gabriel apaga pelo Finder).
- Os 3 PDFs "Notas dos testes de Química de Coordenação…" (dados de alunos) foram removidos (conferido em 17/11/2026).
- Roteiros de aula prática (acervo privado): servem **só como referência de quais experimentos fazer** (decisão de 17/11/2026: a autorização
  do professor não virá a tempo). O site **não cita nem credita a disciplina**; o texto parte dos **artigos e procedimentos
  originais** (muitos de livre acesso), citados com link e reescritos com palavras próprias.
- **Dados reais para o laboratório virtual** (aprovado com mudança em 24/11/2026): estudantes compartilham **só os dados
  medidos** (massas, rendimentos, absorbâncias), nunca o relatório inteiro, com consentimento, licença CC BY 4.0 e sem
  dados pessoais obrigatórios (LGPD). O pedido é **oficial, feito no próprio site**, e o envio acontece pelo site com login,
  **na Fase 7**. **Sem formulário externo.** Até lá, os valores simulados vêm só da literatura (com `fonte`).
  Todo dado de estudante passa pela revisão do Gabriel (`revisado`) antes de aparecer.
  Censura automática do relatório inteiro foi avaliada e **descartada** (nomes não têm padrão; risco LGPD). Alternativa:
  o navegador lê o arquivo localmente, preenche o formulário e **só a tabela é enviada** (PLANO, seção 8).

## Qualidade do conteúdo químico
- Linguagem rigorosa de nível superior, mas clara; citar livros-texto clássicos e IUPAC.
- **Nunca inventar valores.** Na dúvida sobre constante/dado/mecanismo, sinalizar para o usuário conferir.
- **Fontes de consulta** (regra de 26/11/2026): todo material usado para conferir dado ou conteúdo fica **salvo em
  `referencias/`** (e no `inventario.csv`) **ou listado em `docs/regras/REFERENCIAS.md`** com link para acessar, comprar ou verificar se o
  Gabriel tem. Livros: citar edição e página; bases online: URL. Fonte de dados principal hoje: CRC Handbook, 84ª ed. (PDF local).
- **Texto dos módulos** (regra de 26/11/2026): linguagem baseada nos livros-texto da bibliografia e em artigos de referência,
  **com palavras próprias e página citada** em cada afirmação; nada de memória do modelo sem fonte aberta à frente.
- **Laboratório virtual:** seguir `docs/arquivo/LABORATORIO.md`. Primeira bancada: [Co(acac)₃] + UV-Vis (Bauer & Drinkard, JACS 1960).
  **Aparelhos 3D sem invenção** (regra de 26/11/2026): dimensões e arranjos vêm de normas (ISO/ASTM), catálogos e
  manuais de fabricantes e livros de instrumentação, registrados em `docs/moldes/ESPECIFICACOES.md` com fonte.
- **Questões** (regra de 26/11/2026): provas (EUQ, concursos, seleções de PPG) e exercícios de livros servem de **modelo**;
  o site publica questões **novas** (enunciado, dados e alternativas próprios), nunca a cópia. Arquivos de prova ficam só em
  `referencias/` (fora do Git).

## Decisões dos briefings apagados em 26/12/2026 (itens prontos; texto completo no histórico do Git)

- **Bancadas de Inorgânica (14/12/2026):** Al(acac)₃ com recristalização opcional só no modo livre e comparação com o Co(acac)₃ (d⁰ × d⁶); oxalato-aluminato com padronização do KMnO₄ por oxalato e água de hidratação por perda de massa; carboxilatos de cobre com água de hidratação na estufa, gravimetria como CuO e resíduo de cobre como estação final. As quantidades provisórias do roteiro da UFSC deram lugar aos artigos primários (Inorg. Synth. 1939 e 1946; J. Chem. Educ. 1995). O site não cita a disciplina.
- **Textos dos módulos Equilíbrio em complexos e Mecanismos de reação (13/12/2026):** pedidos ao Antigravity e refeitos pelo Claude no formato do contrato.
- **Prompts da raiz:** o de estilo virou `docs/regras/ESTILO_ILUSTRACAO.md`; o de identidade virou `chem-livre-marca/tokens.css` e `docs/regras/UX_VISUAL.md`; o inicial virou o `CLAUDE.md`.
