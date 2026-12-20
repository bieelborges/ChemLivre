# Ponto de parada — Chem Livre

> Atualizado em: 20/12/2026 · Leia no início de cada sessão e atualize (≤ 30 linhas) ao terminar. Índice das referências: `docs/LEIA_PRIMEIRO.md`.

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

## Próximo passo exato
- Continuar `docs/planos/SESSAO_UNICA.md` na primeira tarefa aberta (hoje: 2.3, depois blocos 3, 4 e fechamento).

## Pendências gerais
- Briefings longos a encurtar (Analítica A-3…A-6, FQ, Orgânica, Bioquímica). Conferência módulo a módulo (M3, M7, M8, M9) e B1, B5, B6, B9–B15.
- Menu/home com trilhas Analítica e Instrumental; `status-projeto.mjs` só lê Inorgânica; `[PENDENTE_FONTE]` restantes; alvos de toque de 28 px no `Termo`.
- Pequenos da Fase 5: fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demo no Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada 1.
- Equipamentos: regras em `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6; foto: `ferramentas/capturar-equipamento.mjs`.
