# Colaboração com outros modelos de IA

> Criado em 09/12/2026. Objetivo: gastar menos tokens do Claude Code e acelerar, sem perder rigor.
> O Claude Code fica com o que é caro de errar (contrato, arquitetura, 3D, testes, revisão final, commit).

## Divisão de tarefas e o que cada modelo consulta (atualizada em 13/12/2026)
| Tarefa | Quem faz | O que consulta | Condição |
|---|---|---|---|
| Extrair texto de PDF, DOCX, PPTX e OCR pontual | Script local (`pdftotext`/`tesseract`), sem IA paga | Pasta indicada pelo Gabriel (`referencias/` ou OneDrive) | Custo zero. OCR só de páginas pedidas |
| Leitura de livros locais (`referencias-texto/`), revisão de fontes, textos `.mdx`, glossário e SVGs | **Antigravity (local)** | `docs/contratos/<mod>.md`, `docs/regras/REFERENCIAS.md`, `referencias-texto/` *(localmente, sem vazar)*, `src/data/conceitos.json` *(via `grep`)*, `docs/regras/ESTILO_ILUSTRACAO.md` | Passa por `npm run testar:curto`; número sem página fica `[PENDENTE_FONTE]` |
| Pesquisa em fontes abertas (artigos originais de experimentos, IUPAC, NIST, PubChem, normas) | **Perplexity** ou **Grok** | Apenas fontes públicas na web (nunca enviar `referencias/`) | Cada link e valor é conferido antes de ir para o JSON |
| Modelo puro TypeScript + Testes Vitest (`src/lib/*.ts` + `.test.ts`) | **DeepSeek**, **GPT** ou **Antigravity** | Apenas o briefing (`docs/briefings/`) + 1 exemplo público do site | Custo quase zero em lógica matemática/química e controles plantados |
| Contratos curtos, âncoras Svelte 3D/interativas, bancada, equipamentos, build, `auditar-ux` e commit | **Claude Code (`sonnet`)** | Arquivos listados em `docs/regras/AGENTES.md` + `docs/PONTO_DE_PARADA.md` | Coordenador enxuto; Opus só em 3D difícil sob demanda |

## Regras de ouro
1. **Página citada por outro modelo não vale**: ele não viu o livro. Só o Claude (ou o Gabriel) confere contra a fonte.
2. **Nada entra no site sem passar pelos testes** (`npm run testar`, `npm run build`). Os testes já reprovam dado sem fonte.
3. **Só o Claude Code integra e faz commit**. Saída de outro modelo vai para `docs/entregas-externas/<modulo>/`.
4. Questões: o modelo recebe a regra "enunciado, dados e alternativas novos, nunca cópia de prova ou livro". Isso vale para as questões criadas com IA; as oficiais são transcritas sem alteração (só o trecho de terceiros protegido é adaptado, com aviso), conforme `docs/briefings/banco-de-questoes-oficiais.md`.
5. Sem imagens geradas por IA no site quando houver alternativa (regra do projeto).

## Privacidade (importante)
- **Não enviar** PDFs nem trechos longos de `referencias/` (direitos reservados, materiais de professores).
- **Não enviar** dados pessoais (e-mail, nomes de alunos, notas).
- Enviar só: o briefing, exemplos do próprio site (que é público) e dados abertos.
- Cada serviço tem política própria sobre treinar com o que se envia: use contas/planos em que isso esteja desligado.

## Fluxo
1. Claude escreve o briefing (`docs/briefings/_modelo.md`).
2. Gabriel cola no outro modelo e salva a resposta em `docs/entregas-externas/<modulo>/<tarefa>.md|json`.
3. Claude confere (testes, fonte, convenções) e aceita, corrige ou devolve com a lista do que falhou.
4. Entradas aceitas ganham `revisao: "ia"` e entram no `DIARIO.md`.
