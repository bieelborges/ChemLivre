# Equipe de agentes do Chem Livre (3 agentes enxutos no Claude Code)

> **Para que serve:** concentrar o Claude Code no que exige interação Svelte/3D e integração, deixando pesquisa aberta, leitura de livros locais, textos, modelos puros e ilustrações para o fluxo multi-IA (`docs/regras/COLABORACAO_EXTERNA.md`).
> Definições em `.claude/agents/*.md`. Agentes antigos (`bibliografo`, `redator-de-modulo`, `revisor-de-fontes`, `extrator-de-textos`, `bancada-e-equipamentos`) arquivados em `docs/arquivo/agentes-arquivados/`.

## 1. Os 3 agentes internos do Claude Code

| Agente | Modelo | Foco | Arquivos que consulta (via `grep`/fatias) | Onde escreve |
|---|---|---|---|---|
| `construtor-de-modulo` | `sonnet` *(Opus só em 3D difícil)* | Âncoras interativas, componentes Svelte e figuras dos módulos | `docs/contratos/<mod>.md`, `src/data/<mod>*.json`, `docs/regras/UX_VISUAL.md`, `chem-livre-marca/tokens.css`, compartilhados do contrato | `src/lib/<mod>*`, `src/components/<mod>/` |
| `bancada-laboratorio` | `sonnet` *(Opus só em 3D difícil)* | Experimentos de bancada, metodologias, sínteses, curvas e modos de prática | Briefing, `docs/arquivo/LABORATORIO.md`, `ROTEIROS_BANCADA.md`, molde `co-acac3-bancada.json`, roteiros UFSC em `referencias-texto/` *(só escopo)*, artigos originais *(fonte)*, `docs/regras/UX_VISUAL.md`, `tokens.css` | `src/lab/`, `src/components/lab/`, `src/data/lab/`, `src/pages/laboratorio/`, `docs/arquivo/LABORATORIO.md` |
| `equipamentos-instrumentacao` | `sonnet` *(Opus só em 3D difícil)* | Instrumentos "por dentro", peças de normas/manuais, vista explodida, modelos físicos | Briefing, `docs/moldes/ESPECIFICACOES.md`, `docs/regras/ESTILO_ILUSTRACAO.md` (Reg. B), molde `espectrofotometro.json` + `.astro`, livros de instrumentação em `referencias-texto/`, manuais públicos, `tokens.css` | `src/components/equipamentos/`, `src/data/equipamentos/`, `src/pages/equipamentos.astro`, `ferramentas/gerar-*.mjs`, `docs/moldes/ESPECIFICACOES.md` |

## 2. Coordenador (Claude principal)
- Lê `docs/PONTO_DE_PARADA.md` e roda `npm run status` no início da sessão.
- Escreve contratos curtos, integra entregas externas (`docs/entregas-externas/`), roda `npm run testar:curto`, `npm run build`, `node ferramentas/auditar-ux.mjs [slug]`, atualiza `DIARIO.md` + `docs/PONTO_DE_PARADA.md` e faz commit.

## 3. Regras comuns a todos os agentes
1. Ler **só o contrato/briefing e os arquivos listados na tabela** (sempre por `grep` ou fatias).
2. `referencias/` e `referencias-texto/` nunca vão ao Git; roteiros privados nunca são copiados nem citados.
3. **Nunca inventar valor** (`[PENDENTE_FONTE]`). Estado de revisão: `"revisao": "ia"`.
4. Rodar **só os testes do próprio trabalho** com `--reporter=dot`. Build e commit são do coordenador.
5. **Lembrete:** alterações em `.claude/agents/*.md` só passam a valer numa **nova sessão** do Claude Code (ou via `/agents`).
