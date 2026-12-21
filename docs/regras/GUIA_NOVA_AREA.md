# Guia: como criar uma nova área (trilha) no Chem Livre

> Escrito em 21/12/2026 a partir de como Analítica, Instrumental, QG, Orgânica, FQ e Bioquímica foram criadas. Regras gerais: `CLAUDE.md`. Aqui só o passo a passo.

## 0. Antes de tudo
1. **Escopo no papel:** lista de módulos (título, resumo, ordem) em `docs/planos/PLANO_<AREA>.md` e `docs/planos/MAPA_TRILHAS.md`.
2. **Fontes:** `docs/fontes/<modulo>.md` com livro, edição e página impressa de cada tópico (acervo em `referencias-texto/` só com `grep`). Valor sem fonte → `[PENDENTE_FONTE]`.
3. **Contrato do módulo:** `docs/contratos/<modulo>.md` (molde: `docs/moldes/MODELO_DE_MODULO.md`).

## 1. Onde a área precisa ser registrada (pontos de contato no código)
| O quê | Arquivo |
|---|---|
| Pasta dos textos | `src/content/<area>/*.mdx` |
| Coleção Astro | `src/content.config.ts`: `colecaoDeModulos("<area>")` e incluir no objeto exportado |
| Cor da área (usa uma existente ou cria uma) | `chem-livre-marca/tokens.css` (claro, escuro e `prefers-color-scheme`) e `src/styles/global.css` (`[data-area=…]`); contraste ≥ 4,5:1 |
| Nome da cor | `src/lib/areas.ts` (`AREAS`, `NOME_DA_AREA`; se a cor não diz o assunto, `ROTULO_DA_TRILHA`) |
| Páginas | `src/pages/<area>/index.astro` e `[modulo].astro` (copie de `src/pages/organica/`) |
| Visão geral e menu | `src/pages/trilhas.astro`, `src/pages/index.astro`, `src/components/BarraLateral.astro`, `src/components/trilha/IndiceTrilha.astro` |
| Ilustração da trilha e cartão | `src/components/IlustracaoTrilha.astro`, `src/components/CartaoModulo.astro` |
| Progresso e ementa | `src/pages/progresso.astro`, `src/lib/trilha-por-ementa.ts` (lê as coleções) |
| Status do projeto | `ferramentas/status-projeto.mjs` (conta as trilhas) |
| Conceitos clicáveis (`<Termo>`) | `src/data/conceitos.json` (só `grep`/edição pontual) e `src/components/visuais/conceitos.ts` |

Depois de registrar, `npm run status` deve listar a área com a contagem certa de módulos.

## 2. Cada módulo (molde `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`)
- Dados com fonte em `src/data/<area>-NN-*.json`; cada bloco com `fonte` e `"revisao": "ia"` (o teste `src/lib/revisao.test.ts` reprova dado sem fonte).
- **Modelo puro** em `src/lib/<modulo>.ts` com testes `.test.ts` (a química fica aqui, não na tela).
- **Componentes** em `src/components/<modulo>/`: interagir é arrastar, tocar e prever; nada de formulário. Peças prontas: `visuais/Regua`, `FichaSvg`, `TermometroSvg`, `PistaoSvg`, `GraficoSVG`.
- **Texto** `.mdx` no formato "visual primeiro": cenas com figura e legenda curta; texto longo em `<EntendaMelhor>` com a página citada; palavras próprias.
- **Questões** em `src/content/questoes/`.
- Estado do módulo: `estado: disponivel` (decisão de 21/12/2026); bancadas e equipamentos entram `em-breve` até conferir.

## 3. Verificação antes de commit
`npm run testar:curto` · `ASTRO_TELEMETRY_DISABLED=1 npm run build` · `node ferramentas/auditar-ux.mjs <slug>` (ou `AUDITORIA_PORTA_EXTERNA=4399` com `python3 -m http.server 4399` dentro de `dist/`; a auditoria sem argumento regrava `docs/revisoes/auditoria-ux.md`) · conferir no navegador, em computador e celular · `git status` (nunca `referencias/` nem `referencias-texto/`).

## 4. Armadilhas já vividas
- Gradiente listrado, `<select>`, caixa de texto e linhas de botões "− valor +" foram recusados: leve o controle para o desenho.
- Link em MDX: use markdown (`[texto](/rota/)`); `caminho()` não existe ali.
- Briefing encurtado demais gera módulo feio: mantenha decisões, dados com fonte e critério de pronto.
- Comentário longo de código no topo: só onde a química ou a matemática não é óbvia.
