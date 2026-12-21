# Leia primeiro — qual arquivo abrir para cada tarefa

> Índice das referências que o Claude lê antes de trabalhar (reorganizado em 19/12/2026). Abra só o que a tarefa pede.

| Tarefa | Leia |
|---|---|
| Rodar a fila sozinha no terminal | `docs/planos/COMO_RODAR_A_FILA.md` |
| Começar sessão | `docs/PONTO_DE_PARADA.md` + `npm run status`; próxima tarefa em `docs/planos/FILA_DE_TAREFAS.md` |
| Qualquer tela ou figura | `docs/regras/UX_VISUAL.md`, `docs/regras/ESTILO_ILUSTRACAO.md` |
| Planejar visual, interação, motion ou achar livro/imagem que falta | `docs/regras/INSPIRACOES.md` |
| Usar ou citar fonte | `docs/regras/REFERENCIAS.md` (hierarquia N1–N5 e lista de fontes) |
| Equipamento "por dentro" | `docs/moldes/MOLDE_EQUIPAMENTO.md` (seção 6 obrigatória), `docs/moldes/ESPECIFICACOES.md`, `docs/briefings/equipamento-*.md`, `docs/planos/PLANO_EQUIPAMENTOS.md` |
| Bancada 3D | `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md`, `docs/regras/PADRAO_DIDATICO_BANCADAS.md`, `docs/briefings/bancada-*.md` |
| Módulo de texto | `docs/moldes/MODELO_DE_MODULO.md`, `docs/contratos/<slug>.md`, `docs/fontes/<slug>.md` |
| Planejar trilha | `docs/planos/PLANO_<trilha>.md`, `docs/planos/MAPA_TRILHAS.md` |
| Trabalho com outras IAs | `docs/regras/AGENTES.md`, `docs/regras/COLABORACAO_EXTERNA.md`, `docs/entregas-externas/` |
| Conferência do Gabriel | `docs/revisoes/ROTEIRO_CONFERENCIA.md` |
| Ilustrações em lote | `docs/ilustracoes/MAPA_ILUSTRACOES.md` |

## Pastas
- `regras/` valem sempre · `moldes/` como construir · `planos/` o que construir · `briefings/` escopo fechado por item · `contratos/` e `fontes/` por módulo · `revisoes/` relatórios de conferência · `figuras/` especificações de figuras.
- `arquivo/` é histórico (decisões antigas, diário, guias superados): **não ler** salvo pedido.
- `referencias/` e `referencias-texto/` (acervo privado, fora do Git) seguem as regras do `CLAUDE.md`.
- Inspirações visuais e da plataforma (prints do okpassei e do ReShiki, links): `referencias/inspiracao-plataforma/LEIA_PRIMEIRO.md` (fora do Git; só olhar, não copiar).
