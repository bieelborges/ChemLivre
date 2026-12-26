# Ponto de parada — Chem Livre

> Atualizado em: 26/12/2026 · Leia no início de cada sessão e atualize (≤ 30 linhas) ao terminar. Índice das referências: `docs/LEIA_PRIMEIRO.md`.

## Estado atual
- Site no ar em https://chemlivre.com.br (base '/', CNAME). Inorgânica: 16 módulos e bancadas 1–4 publicados e aprovados.
- **Decisão 21/12 (Gabriel):** os 35 módulos das trilhas novas (Analítica 8, Instrumental 12, QG 4, Orgânica 4, FQ 4, Bioquímica 3) estão `estado: disponivel`; a conferência vem depois, com sugestões dos estudantes (não segurar por falta de conferência). Bancadas e equipamentos seguem `em-breve`, em sessões separadas. Fontes `[PENDENTE_FONTE]`: zeradas nos dados e no site em 26/12.
- **Trilhas novas:** Química Geral, Orgânica, Físico-Química, Bioquímica. Cores: QG `solidos`, Orgânica `estrutura`, FQ `redox`, Bioquímica `acidos`, Inorgânica `coordenacao`, Analítica `quimiometria`, Instrumental `elementos`.

## Sessão única (20/12/2026): plano em `docs/arquivo/planos/sessao-unica-2026-12-20.md` (marcações `[x]`/`[!]` ali; um commit local por tarefa, sem push)
- **Bloco 0 e Bloco 1 (equipamentos) feitos** e testados (3039 testes, build ok): `FimDoEquipamento` + visor de λ; FTIR (curso 4×); CG (monitor em pé); pHmetro (6 frascos, CAL, lupa, condutividade Moore p. 398); EM (5 espectros NIST WebBook, picos clicáveis).
- **Gabriel conferir no navegador:** equipamentos 1.2–1.5; licença NIST (SRD 69, só picos principais com citação em `/creditos`); atribuições dos fragmentos. Também: pilotos 4.3–4.6 no navegador; Analítica Calibração (padrões arrastáveis?); pendências Fase 5 `[!]`.
- **Blocos 2–4 feitos:** Termo ≥44 px; `status-projeto` lê as 7 trilhas; auditoria + `Regua.svelte`; pilotos Bioquímica 3, Orgânica 4, QG 2, CG. Molde: `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.

## Próximo passo exato
- **Inauguração em 01/01/2027** (`docs/planos/PROXIMAS_TAREFAS.md`, seção 0): itens do Claude feitos em 26/12, publicados; faltam as conferências do Gabriel no celular e a divulgação. **Depois dela: bancada de extração ácido-base** (`docs/briefings/bancada-organica-extracao-acido-base.md`), copiando a AAS sobre as peças comuns (`docs/moldes/MOLDE_BANCADA.md` §3–4).
- **Peças comuns das bancadas (25/12, publicado em 26/12):** cena, motor, janela, demonstração, quadros, CSV e CSS num lugar só (≈ 3 mil linhas a menos); `pecasAlAcac*` → `phmetroPia.ts`/`titulacaoLogica.ts`. 3130 testes e build ok; janelas e rótulos iguais aos de antes nas 11 bancadas. **Bancada O-2 AAS (25/12, publicado em 26/12)**, 19 etapas, `emBreve`: **Gabriel conferir** no navegador. CCD depois.
- **Refeitos pelo molde (20–21/12), sem push:** Orgânica 1 (`Estrutura.astro`/ReShiki), 2 (`IsomerosENomes`), 3; QG 1, 3, 4; FQ 1–4; Bioquímica 1–2; Instrumental (voltametria, CLAE, AA). Peças: `FichaSvg`, `TermometroSvg`, `PistaoSvg`. Auditoria UX 21/12 (`docs/revisoes/auditoria-ux.md`, 198 achados): `nested-interactive`, foco SVG, tabela rolável e alvos corrigidos. Lista: `docs/planos/PROXIMAS_TAREFAS.md`.
- **Fontes (21/12, placar final):** resolução reduziu `[PENDENTE_FONTE]` de 1.157 para **460 linhas em `src/`** (-697; 172 arquivos, 88 zerados) e de 726 para **266 linhas em `src/data/`** (-460; 42 arquivos, 23 zerados), mais desbloqueio do M4. **3070/3070 testes passando** (107 arquivos).
- **Feito 21/12 (sem commit ainda):** botões/`Passo` da `estatistica-analitica` trocados por alças arrastáveis (viés e s no desenho), `Regua` e `FichaSvg`; `Passo.svelte` ficou sem uso. **M4 iniciado:** `src/data/analitica-qualitativa.json` (só sulfetos/K1K2/pH de grupo, com fonte) + `src/lib/analitica-qualitativa.ts` com 7 testes (3070/3070 ok). Janela estreita: com Kps do ZnS-β, ZnS já precipita em pH ≈ 0,7 (contrato dizia pH 0,5).
- **M4 Análise qualitativa construído (25/12), `disponivel`, publicado em 26/12:** seis recursos de arrastar em `src/components/analitica-qualitativa/` (peças comuns `arrasto.svelte.ts`, `FrascoSvg`, `TuboSvg`, `MesaDeTubos`), modelo e testes em `src/lib/analitica-qualitativa.ts`, 5 questões, 5 conceitos. Conferido no navegador (computador e celular). **Gabriel conferir** o visual. Fonte pendente: cor do FeS.
- **Fase 6 (21/12):** relatório em `docs/arquivo/revisoes/RELATORIO_FASE_6.md`; guia `docs/regras/GUIA_NOVA_AREA.md`; categoria "Sugestão de melhoria" no Reportar erro. Auditoria final: axe 0, sobreposição 0, texto miúdo 0, alvos pequenos 1.537 → 387 itens (restam peças SVG feitas à mão, uma por componente). Falta: pendências Fase 5 sem descrição (Gabriel), teste manual de leitor de tela, rodada com estudantes.
- **Fase 7 (próximo):** 1) Gabriel cria o projeto Supabase (`docs/planos/SUPABASE.md`); 2) sincronizar progresso local ↔ conta e revisão espaçada; 3) `/equipe`; 4) melhorar `/trilha-por-ementa`. Lista: `docs/planos/PLANO_PLATAFORMA.md` ("Novas tarefas (depois)"). Decidir `git rm -r --cached docs/divulgacao` e o push (há muito sem push).

## Pendências gerais
- Briefings longos a encurtar (Analítica A-3…A-6, FQ, Orgânica, Bioquímica). Conferência módulo a módulo (M3, M7, M8, M9) e B1, B5, B6, B9–B15.
- `[PENDENTE_FONTE]` restantes são marcações honestas: `sem dado no livro`, medidas esquemáticas 3D (`pecas-*.json`), normas institucionais de descarte, escolhas didáticas e o `_leia` dos JSONs. Bancadas 2–4 com artigos primários em `referencias-texto/artigos/` (Bailar 1939, Young 1946, Yoder 1995).
- Pequenos da Fase 5: fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demo no Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada 1.
- Equipamentos: `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6; foto: `ferramentas/capturar-equipamento.mjs`.
- **Plataforma (21/12):** menu retrátil, `/processos-seletivos`, `/progresso` (local), `/trilha-por-ementa`, `/privacidade` e `/conta` feitos (sem push). Falta o Gabriel criar o projeto Supabase (`docs/planos/SUPABASE.md`). Novas tarefas: `docs/planos/PLANO_PLATAFORMA.md`.
