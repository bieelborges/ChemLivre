# CLAUDE.md — Regras ativas do Chem Livre

> Versão enxuta (13/12/2026) para economizar tokens. Histórico completo das Fases 0–5 e decisões antigas: `docs/arquivo/HISTORICO_DECISOES.md`.

## 1. Projeto e autor
- **Chem Livre** (`chemlivre.com.br`, repo público `bieelborges/ChemLivre`): Química de nível superior gratuita, visual e espacial.
- **Stack:** Astro 7 (domínio próprio `chemlivre.com.br`, `base: '/'`, links via `url()` de `src/lib/caminhos.ts`), Svelte 5, KaTeX + mhchem (`\ce{...}`), 3Dmol.js 2.5.5, Three.js, Vitest.
- **Autor:** Gabriel Borges (licenciado em Química, UFSC), aprendendo programação; idioma **pt-BR**.

## 2. Economia de tokens (obrigatório)
- **Modo professor sob demanda:** não escreva 2–3 frases explicativas antes de cada passo nem cabeçalhos longos em código. Explique didaticamente **só no resumo final da entrega** ou quando o Gabriel pedir (*"me explica"*). Comentários de código apenas onde a química/matemática não for óbvia.
- **Leitura econômica:** nunca leia `DIARIO.md`, `PLANO_MODULOS.md`, `src/data/conceitos.json` nem arquivos de `referencias-texto/` inteiros — use `grep` e leituras fatiadas (`offset`/`limit`).
- **Testes enxutos:** prefira `npm run testar:curto` (`vitest run --reporter=dot`) ou filtre pelo módulo (`npx vitest run --reporter=dot src/lib/<modulo>`) para não encher o contexto.
- **Passagem de bastão:** ao iniciar sessão nova, leia `docs/PONTO_DE_PARADA.md` (e `docs/LEIA_PRIMEIRO.md` para saber o que abrir) e rode `npm run status`; ao encerrar, atualize `docs/PONTO_DE_PARADA.md` (≤ 30 linhas curtas e 3 KB, só estado atual e próximo passo). Tarefas do Claude: só em `docs/planos/PROXIMAS_TAREFAS.md`.
- **Ao terminar um item:** arquive os documentos dele (`git mv` para `docs/arquivo/<tipo>/`; fica no lugar o que `src` ou `ferramentas` citarem), corrija os links e atualize `COMECE_AQUI.md` (o que depende do Gabriel, ≤ 40 linhas).
- **Nomes claros:** com o Gabriel e em documentos novos, use o nome do módulo ou da bancada, nunca só o código (M4, A-3, B1).
- **Sessões curtas:** a prioridade é **uma tarefa por sessão**; sugira `/clear` ao encerrar ou trocar de módulo. **Ajustes e correções** (itens pequenos de uma lista, retoques, bugs) podem ser feitos **em sequência na mesma sessão**. Só as tarefas que exigem mais detalhe e melhor resultado (equipamento, bancada, módulo novo ou refeito) ficam sozinhas numa sessão nova.
- **Equipamentos e bancadas:** um item por sessão (tarefa de detalhe), depois `/clear`. Equipamento novo ou refeito segue `docs/moldes/MOLDE_EQUIPAMENTO.md` (seção 6: referência do livro, carcaça real, peças no lugar físico, controles no aparelho) e é conferido no navegador antes de pronto.
- **Sem subagente por padrão** (só para pesquisa ampla): o item é feito na própria sessão. Verificação (testes + build) **uma vez, no fim do item**.
- **Fábrica primeiro:** o 1º equipamento/bancada com capricho; os seguintes copiam o padrão e trocam só peças e dados.
- **Escopo fechado antes de construir** (peças e dados decididos); briefings curtos: decisões, dados com fonte e critério de pronto.

## 3. Rigor químico, acervo e Git (inegociável)
- **`referencias/` e `referencias-texto/` nunca vão ao Git.** Conferir `git status` antes de qualquer commit.
- **Nada de copiar** livro, apostila ou figura: escreva com **palavras próprias** e **cite livro, edição e página impressa** (ou URL oficial). Valor sem fonte → `[PENDENTE_FONTE]`, nunca invente.
- **Questões oficiais são permitidas** (decisão de 29/12/2026): provas de concursos, Enade, EUQ e seleções de pós que a banca divulgou de graça podem ser usadas para treino, **transcritas sem alteração** (única exceção: imagem ou texto de terceiros protegido é **adaptado**, só no trecho necessário, com o aviso "Adaptada"), com banca, prova, ano, número e link oficial, e o gabarito definitivo. Anuladas entram à parte, com o motivo discutido. As questões interativas feitas com IA continuam. Regras: `docs/briefings/banco-de-questoes-oficiais.md`.
- **Estado de revisão:** tudo criado por IA recebe `"revisao": "ia"` (nunca `comunidade` nem `autor`). O teste `src/lib/revisao.test.ts` reprova dado sem fonte.
- **Commits:** sem `Co-Authored-By`, sem rodapé de IA e usando e-mail *noreply* do GitHub.
- **Áreas protegidas:** `/sobre` é texto do Gabriel (não reescreva sem pedido); **"Reportar erro"** fica **só no rodapé**; módulos novos entram `estado: disponivel` (decisão de 21/12/2026: conferência depois, com sugestões dos estudantes; bancadas e equipamentos seguem `em-breve` até a conferência em `docs/revisoes/ROTEIRO_CONFERENCIA.md`).

## 4. Interface e módulos "visual primeiro"
- **Tokens oficiais:** use só `chem-livre-marca/tokens.css` (claro e escuro com contraste ≥ 4,5:1; `--destaque` é a única cor de ação; cores de área só em etiquetas/ícones/botões da área).
- **Interação:** **nada de formulário** (sem caixas de texto ou `<select>` para respostas); interagir é montar, arrastar, tocar, prever antes de ver. Tudo acessível por teclado e `descricao`.
- **Desempenho e 3D:** ilhas com `client:visible`; 3D pesado (3Dmol/Three) só carrega no clique, com versão leve 2D/SVG. Respeitar `prefers-reduced-motion`.
- **Regras visuais e ilustrações:** seguir `docs/regras/UX_VISUAL.md` e `docs/regras/ESTILO_ILUSTRACAO.md`; imagens de terceiros só CC0, CC BY, MIT ou ISC (registrar em `/creditos`).
- **Fase 5 (inorgânica):** todos os 16 módulos (8a/8b, 14a/14b; 30 páginas; 1.370 testes) conferidos no navegador e publicados com `estado: disponivel` (14/12/2026; ajuste visual/design fica para depois). Divisão multi-IA em `docs/regras/AGENTES.md` e `docs/regras/COLABORACAO_EXTERNA.md`.

## 5. Verificação padrão antes de commit
- `npm run testar:curto` · `ASTRO_TELEMETRY_DISABLED=1 npm run build` · `node ferramentas/auditar-ux.mjs [slug]` · `git status`.

## 6. Documentação sob demanda (índice: `docs/LEIA_PRIMEIRO.md`; `docs/arquivo/` só com pedido)
- `COMECE_AQUI.md` (Gabriel) · `docs/planos/PROXIMAS_TAREFAS.md` (tarefas) · `referencias/INDICE.md` (livros, fora do Git)
- `docs/arquivo/HISTORICO_DECISOES.md` (decisões Fases 0–5) · `docs/arquivo/DIARIO_ARQUIVO.md` (diário antigo) · `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (bancadas) · `docs/regras/AGENTES.md` · `docs/regras/COLABORACAO_EXTERNA.md` · `docs/moldes/MODELO_DE_MODULO.md` · `docs/regras/UX_VISUAL.md` · `docs/regras/ESTILO_ILUSTRACAO.md` · `docs/regras/REFERENCIAS.md` · `PLANO_MODULOS.md`.
