# Colaboração com outros modelos de IA

> Criado em 09/12/2026. Objetivo: gastar menos tokens do Claude Code e acelerar, sem perder rigor.
> O Claude Code fica com o que é caro de errar (contrato, arquitetura, 3D, testes, revisão final, commit).

## Divisão de tarefas
| Tarefa | Quem faz | Condição |
|---|---|---|
| Extrair texto de PDF, DOCX, PPTX | Script local (`extrator-de-textos`), sem IA | Custo zero. OCR só de páginas pedidas |
| OCR de escaneados | Modelo com visão (ex.: Gemini Flash) | Só páginas necessárias; **só obras que o Gabriel pode enviar** (ver Privacidade) |
| Rascunho de questões e textos de cena | Gemini, GPT, DeepSeek, Grok | Todo número e página volta como `[PENDENTE_FONTE]` até o Claude conferir |
| Figuras SVG simples, gráficos | Gemini ou GPT | Passam por `npm run testar` e conferência visual |
| Pesquisa em fontes abertas (IUPAC, NIST, PubChem) | Modelo com busca | Cada link é aberto e conferido pelo Claude |
| Contrato, convenções, arquitetura, 3D, testes de integridade, revisão final, commit | **Claude Code** | Nunca delegar |

## Regras de ouro
1. **Página citada por outro modelo não vale**: ele não viu o livro. Só o Claude (ou o Gabriel) confere contra a fonte.
2. **Nada entra no site sem passar pelos testes** (`npm run testar`, `npm run build`). Os testes já reprovam dado sem fonte.
3. **Só o Claude Code integra e faz commit**. Saída de outro modelo vai para `docs/entregas-externas/<modulo>/`.
4. Questões: o modelo recebe a regra "enunciado, dados e alternativas novos, nunca cópia de prova ou livro".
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
