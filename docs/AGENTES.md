# Equipe de agentes do Chem Livre (Fase 5, enxuta desde 11/12/2026)

> **Para que serve:** dividir o trabalho repetitivo de cada módulo por **tipo de tarefa**, deixando rodar ao mesmo tempo o que não
> depende de outra coisa. O Claude principal é o **coordenador**; os agentes são especialistas com **dono de arquivos** e regras fixas.
> Definições em `.claude/agents/*.md`. Modelo do que cada um entrega: `docs/MODELO_DE_MODULO.md`.

## 1. Quem faz o quê (equipe enxuta, decisão de 11/12/2026)

> **Por que mudou:** na onda A (09/12) e nos módulos 5 a 10, cada módulo chegou a 8 ou 9 agentes; cada um começava lendo 4 documentos longos,
> rodava os 700+ testes, testava no navegador, e a revisão tinha segunda rodada. Construtores e revisores gastaram 250 a 350 mil tokens cada.
> Agora são **4 agentes por módulo**, cada um lê **só o contrato**, roda **só os próprios testes**, e há **uma** revisão.

| Agente | Modelo | Entrega | Escreve só em |
|---|---|---|---|
| `bibliografo` | sonnet | mapa de fontes com **página impressa**, **dados** com `fonte` e `revisao`, figuras de referência | `docs/fontes/<modulo>.md`, `src/data/<modulo>*.json` |
| `construtor-de-modulo` | opus | **modelo puro com testes**, **âncora** e **figuras das cenas** (decide a origem de cada figura) | `src/lib/<modulo>*`, `src/components/<modulo>/` (genéricos novos só se o contrato listar) |
| `redator-de-modulo` | sonnet | **MDX** visual primeiro, entradas do **glossário** e as **5 questões** | `src/content/inorganica/<modulo>.mdx`, `src/data/conceitos.json`, `src/content/questoes/<modulo>-NN.json` |
| `revisor-de-fontes` | sonnet | relatório independente: **todo número**, os pontos ⚠️, erro conceitual, cópia (não edita) | `docs/revisoes/<modulo>.md` |

**Fora do ciclo do módulo:** `extrator-de-textos` (indexa fontes em `referencias-texto/`, só quando o Gabriel pedir) e `bancada-e-equipamentos`
(laboratório e equipamentos, faixa própria, caso a caso).

**Saíram (absorvidos):** `construtor-de-ancora` + `construtor-de-visuais` + `curador-de-figuras` → `construtor-de-modulo`;
`curador-de-conceitos` + `banco-de-questoes` → `redator-de-modulo`; `escriba-do-professor` → o coordenador escreve o diário (curto).

**O Claude principal (coordenador) é o único que:** escreve plano e contrato, mexe nos arquivos compartilhados (`CLAUDE.md`, `src/content.config.ts`,
páginas da trilha, `package.json`, `docs/FONTES.md`), roda a **suíte inteira, o build e a auditoria de UX (uma vez)**, aplica as correções
da revisão **numa leva só**, escreve o `DIARIO.md` e faz commit.

## 1b. Divisão com o Antigravity (decisão do Gabriel, 13/12/2026)
O **texto** de cada módulo (MDX, entradas do glossário, 5 questões) é escrito pelo **Antigravity** a partir de um briefing em `docs/briefings/<modulo>-textos.md`,
e entregue em `docs/entregas-externas/<modulo>/`. Enquanto isso valer, **o `redator-de-modulo` não é chamado**: o ciclo do Claude é
`bibliografo` → `construtor-de-modulo` → (textos do Antigravity) → integração e `revisor-de-fontes` (que confere números e páginas dos textos entregues).
O Claude escreve o briefing (com nomes e props dos componentes), confere fonte e página, ajusta ao esquema e comita; nada de outro modelo entra sem passar por `npm run testar`.

## 2. Ordem de execução de um módulo

```
0  Claude + Gabriel ── contrato (com as decisões de convenção JÁ fechadas) ──► aval do Gabriel para construir
1  bibliografo ── mapa de fontes + dados
2  construtor-de-modulo  ║  redator-de-modulo        (em paralelo; o redator usa as funções testadas do construtor para os números das questões)
3  revisor-de-fontes ── uma rodada
4  Claude ── suíte + build + auditoria de UX, correções numa leva, diário, commit
```

**Orçamento por módulo:** 4 agentes, 1 revisão. Sem segunda revisão das correções; se o revisor achar algo crítico, o coordenador
corrige e confere sozinho aquele ponto.

## 3. Um módulo por vez

As ondas de 3 módulos (A a E) foram **suspensas** em 09/12/2026 para controlar o custo: um módulo por vez, cada um com o aval do Gabriel.
Ordem e dependências dos módulos restantes: `docs/planos/ondas-b-c.md` e os contratos em `docs/contratos/`.

## 4. Regras que valem para todos os agentes (o bloco "Regras comuns" de cada definição)

1. Ler **só o contrato e o que ele aponta**; nada de reler `CLAUDE.md`, este arquivo ou `MODELO_DE_MODULO.md` inteiros.
2. Fontes pelo **texto extraído** (`grep` em `referencias-texto/`); imagem de página só para número duvidoso. Não ler a mesma página duas vezes.
3. Só escrever nos próprios arquivos. **Nunca inventar valor** (`[PENDENTE_FONTE]`). Palavras próprias. `referencias/` fora do Git.
4. Rodar **só os testes do próprio trabalho**; build, suíte inteira, navegador e commit são do coordenador.
5. **Uma entrega**, relatório curto: Feito · Testes · Dúvidas para o Gabriel · Para o coordenador. Estado de revisão: `ia`.

## 5. Como chamar

Na conversa, peça ao Claude principal: *"construa o módulo 11"* ou *"chame o bibliografo para o módulo 11"*. Ele aciona os agentes (ao
mesmo tempo quando são independentes) e junta os resultados. Você também pode citar um agente pelo nome. **As definições são lidas
quando a sessão começa:** depois de criar ou mudar um arquivo em `.claude/agents/`, abra uma sessão nova (ou use o comando `/agents`).

## 6. Riscos e como evitamos

- **Dois agentes editando o mesmo arquivo:** cada um tem dono de caminho (tabela) e o contrato fixa os nomes.
- **Agente que "confirma" o que ele mesmo escreveu:** o `revisor-de-fontes` é outro agente, só lê, e relata; quem corrige é o coordenador.
- **Erro de química que passa em todas as conferências:** a defesa é a **fonte com página** + teste contra o livro + amostragem do Gabriel. IA conferindo IA tem pontos cegos parecidos; por isso o estado fica `ia`.
- **Custo:** cada agente começa do zero; por isso o contrato e o mapa de fontes são curtos e completos.

## 7. Modelos por agente (revisto em 11/12/2026)
- `construtor-de-modulo` e `bancada-e-equipamentos`: **opus** (3D e figuras são onde o raciocínio paga).
- `bibliografo`, `redator-de-modulo`, `revisor-de-fontes`, `extrator-de-textos`: **sonnet**. O revisor desceu de opus porque agora o escopo é
  focado (números e ⚠️, com o texto já extraído); a defesa principal continua sendo a **fonte com página** + teste contra o livro + amostragem do Gabriel.

## 8. Figuras: de onde vêm (decisão de 28/11/2026)
1. `referencias/` (livros, artigos, slides) serve para **conferir se o recurso visual faz sentido** e como é feito; **não pode ser publicado** (acervo sem permissão): redesenhar com código a partir de fórmulas e dados.
2. Imagem pronta: só bancos livres (CC0, CC BY, MIT, ISC) e `biblioteca-imagens/selecionadas/`; toda imagem entra em `/creditos`. Sem imagens geradas por IA quando houver alternativa.
3. Animações explicativas: skill `manim` (estilo 3Blue1Brown), de fórmulas, leves e sob demanda; ou SVG/CSS animado.
