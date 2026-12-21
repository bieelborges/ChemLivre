# Ponto de parada — Chem Livre

> Atualizado em: 21/12/2026 · Leia no início de cada sessão e atualize (≤ 30 linhas) ao terminar. Índice das referências: `docs/LEIA_PRIMEIRO.md`.

## Estado atual
- Site no ar em https://chemlivre.com.br (base '/', CNAME). Inorgânica: 16 módulos e bancadas 1–4 publicados e aprovados.
- **Analítica/Instrumental (Fase 6):** M1–M3, M5–M21 e bancadas A-2…A-6b `em-breve`, aguardando o Gabriel. M4 (qualitativa) parado: falta livro.
- **Trilhas novas** (`em-breve`): Química Geral, Orgânica, Físico-Química, Bioquímica. Cores: QG `solidos`, Orgânica `estrutura`, FQ `redox`, Bioquímica `acidos`, Inorgânica `coordenacao`, Analítica `quimiometria`, Instrumental `elementos`.

## Sessão única (20/12/2026): plano em `docs/planos/SESSAO_UNICA.md` (marcações `[x]`/`[!]` ali; um commit local por tarefa, sem push)
- **Bloco 0 e Bloco 1 (equipamentos) feitos** e testados (3039 testes, build ok):
  - 1.1 rodapé comum `FimDoEquipamento` (outros equipamentos + bancadas que usam o aparelho) e visor de λ no espectrofotômetro.
  - 1.2 FTIR: curso do espelho 4× maior na figura (arrastar acompanha o cursor), rótulos da chave.
  - 1.3 CG: registrador virou monitor em pé com o cromatograma.
  - 1.4 pHmetro: 6 frascos, teclas pH/mV/µS/cm e CAL no aparelho, leitura que estabiliza, lupa do bulbo (`src/lib/phmetro-modelo.ts`); condutividade com Moore p. 398; tampões sem κ (`[PENDENTE_FONTE]`).
  - 1.5 EM: 5 espectros reais do NIST WebBook (só picos principais), frascos na bancada, picos clicáveis (perda neutra e M+1/M+2 vs Skoog Tab. 20-3) (`src/lib/ms-modelo.ts`).
- **Gabriel conferir no navegador:** equipamentos 1.2–1.5; licença dos dados NIST (SRD 69, direitos reservados; usei só picos principais com citação, ver `/creditos`); atribuições dos fragmentos (sem livro).
- **Blocos 2–4 feitos:** Termo ≥44 px; `status-projeto` lê as 7 trilhas; relatório `docs/revisoes/PENDENTE_FONTE_POR_TIPO.md`; auditoria dos módulos novos + `Regua.svelte`; pilotos Bioquímica 3 (tríade), Orgânica 4 (`ReagenteNaMolecula`), QG 2 (partículas sem +/−), CG (forno com alças). Molde: `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.
- **Gabriel conferir:** pilotos 4.3–4.6 no navegador; Analítica Calibração ficou sem mudança (decidir se quer padrões arrastáveis); pendências da Fase 5 marcadas `[!]` (preciso saber o que está errado em cada uma).

## Próximo passo exato
- **Refeitos pelo molde (20/12, 17 commits da sessão do iPhone + Orgânica 2), sem push:** Orgânica 1 (com `Estrutura.astro`/ReShiki), 2, 3; Química Geral 1, 3, 4; Físico-Química 1–4; Bioquímica 1 e 2. Peças comuns: `visuais/FichaSvg`, `TermometroSvg`, `PistaoSvg`. 3045 testes e build ok (23:32).
- **Falta:** Orgânica 2 `IsomerosENomes` (só botões; agora dá para usar `Estrutura`); Analítica (estatística: linhas de botões e `Passo` − valor +); `[PENDENTE_FONTE]`. Instrumental (voltametria, CLAE, AA) refeito em 21/12 sem botões/passos (Regua, FichaSvg, arrastar); Mapa decisório e Modos CLAE ficaram como cartões. Auditoria UX 21/12 (`docs/revisoes/auditoria-ux.md`, 218 achados): `nested-interactive` corrigido (svg `role="group"`); restam foco invisível no Tab em elementos SVG (20, ex.: Orgânica 4, QG 2), tabela rolável sem teclado em `/organica/estereoquimica` e alvos pequenos ("Reportar erro", marca no celular). Lista: `docs/planos/PROXIMAS_TAREFAS.md`.
- **Gabriel conferir no navegador** todas as figuras refeitas acima; decidir `git rm -r --cached docs/divulgacao` (o `.gitignore` já tem a pasta, ainda sem commit) e o push (138 commits locais).

## Pendências gerais
- Briefings longos a encurtar (Analítica A-3…A-6, FQ, Orgânica, Bioquímica). Conferência módulo a módulo (M3, M7, M8, M9) e B1, B5, B6, B9–B15.
- `[PENDENTE_FONTE]` restantes (ver relatório por tipo).
- Pequenos da Fase 5: fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demo no Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada 1.
- Equipamentos: regras em `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6; foto: `ferramentas/capturar-equipamento.mjs`.
- **Plataforma (21/12):** menu retrátil, `/processos-seletivos`, `/progresso` (local), `/trilha-por-ementa`, `/privacidade` e `/conta` feitos (7 commits, sem push). Falta o Gabriel criar o projeto Supabase (`docs/planos/SUPABASE.md`). Novas tarefas: `docs/planos/PLANO_PLATAFORMA.md`.
