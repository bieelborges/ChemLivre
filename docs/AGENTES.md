# Equipe de agentes do Chem Livre (Fase 5)

> **Para que serve:** dividir o trabalho repetitivo de cada módulo por **tipo de tarefa**, deixando rodar ao mesmo tempo o que não
> depende de outra coisa. O Claude principal é o **coordenador**; os agentes são especialistas com **dono de arquivos** e regras fixas.
> Definições em `.claude/agents/*.md`. Modelo do que cada um entrega: `docs/MODELO_DE_MODULO.md`.

## 1. Quem faz o quê (11 agentes)

| Agente | Entrega | Escreve só em | Depende de |
|---|---|---|---|
| `bibliografo` | mapa de fontes com **página impressa** e os **dados** que saem delas (com `fonte` e `revisao`) | `docs/fontes/<modulo>.md`, `src/data/<modulo>*.json` | plano e contrato aprovados |
| `curador-de-conceitos` (modelo intermediário) | conceitos do glossário clicável, com definição curta, fonte com página e mapa de onde reaparecem | `src/data/conceitos.json` | mapa de fontes, contrato |
| `curador-de-figuras` (modelo intermediário) | plano de figuras por cena: redesenhar, imagem livre ou animação, com licença conferida | `docs/figuras/<modulo>.md` | mapa de fontes, contrato |
| `extrator-de-textos` (modelo intermediário) | texto pesquisável (por página) de PDF, DOCX, PPTX etc. de `referencias/` ou de uma pasta do OneDrive que o Gabriel nomear, com índice | `referencias-texto/` (fora do Git), `ferramentas/extrair-texto*` | só quando o Gabriel pedir; lê as origens, nunca altera |
| `redator-de-modulo` (**roteirista de cenas**, modelo simples) | MDX visual primeiro: cenas de ≤ 50 palavras, janelas "Entenda melhor", termos do glossário | `src/content/inorganica/<modulo>.mdx`, entradas do módulo em `src/data/conceitos.json` | mapa de fontes e dados, contrato |
| `construtor-de-visuais` (**modelo de maior raciocínio**) | figuras e cenas da biblioteca visual (SVG, gráficos, fórmulas vivas, 3D), redesenhadas a partir de fórmulas e dados | `src/components/visuais/`, `src/components/<modulo>/` | mapa de fontes (figuras de referência), contrato |
| `construtor-de-ancora` | **modelo puro com testes** (a química fora da tela) e o recurso âncora interativo; confirma as inspirações do módulo | `src/lib/<modulo>*`, `src/lab/modelos/<modulo>*`, `src/components/<modulo>/`, a entrada do módulo em `src/data/inspiracoes.json` | dados do bibliografo, contrato |
| `banco-de-questoes` | 5 questões novas com dicas e resolução | `src/content/questoes/<modulo>-NN.json` | mapa de fontes e dados (e o modelo, para conferir números, quando pronto) |
| `bancada-e-equipamentos` | experimentos de bancada e equipamentos 3D | `src/lab/`, `src/components/lab/`, `src/data/lab/`, `src/data/equipamentos/`, páginas de laboratório e equipamentos, `ferramentas/gerar-*` | independe dos módulos (faixa própria) |
| `revisor-de-fontes` | relatório independente (lê o resto, **não edita**) | `docs/revisoes/<modulo>.md` | tudo acima pronto |
| `escriba-do-professor` | diário, glossário, tarefa pequena | `DIARIO.md`, `GLOSSARIO.md` | revisão e integração prontas |

Por que **os dados ficam com o bibliografo**: os números vêm dos livros; quem acha a página é quem transcreve o valor e a sua fonte, num só
lugar. O **modelo puro** fica com o construtor, que é quem o usa; continua separado da tela (`src/lib`), com testes contra o livro.
*(A pesquisa de recursos existentes foi feita uma vez, para as 15 âncoras, e não tem mais agente: o construtor só a confirma e atualiza.)*

**O Claude principal (coordenador) é o único que:** escreve plano e contrato, resolve conflito entre agentes, mexe nos arquivos compartilhados
(`CLAUDE.md`, `src/content.config.ts`, páginas da trilha, `package.json`, `docs/FONTES.md`), roda `npm run build`, faz commit e `git push`.
Agentes **não comitam** e **não rodam o build** (rodam só `npm run testar`).

## 2. Ordem de execução de um módulo

```
0  Claude + Gabriel ── plano (1 página) + contrato ──► aprovação
1  bibliografo ── mapa de fontes + dados                       (sequencial: tudo depende dele)
2  roteirista (redator-de-modulo)  ║  construtor-de-visuais  ║  construtor-de-ancora  ║  banco-de-questoes     (em paralelo)
        (o construtor faz primeiro o modelo testado e avisa; o banco de questões confere seus números com ele)
3  revisor-de-fontes                                           (depois de tudo; independente de quem escreveu)
4  Claude ── integra (build, testes), corrige o que o revisor achou, mostra ao Gabriel
5  escriba-do-professor ── diário, glossário, tarefa pequena
6  Claude ── commit (+ push, se o Gabriel pedir)
```

O que **não** dá para paralelizar (interdependente ou em sequência): 0 → 1 → 2 → 3 → 4 → 5 → 6; e o **componente genérico** que um módulo cria e
outro reaproveita (ver abaixo) tem de existir antes do módulo que o usa.

## 3. Módulos em paralelo (ondas)

Módulos diferentes são independentes entre si, **exceto** quando um reaproveita um componente que o outro cria. Para o Gabriel conseguir
revisar por amostragem, rodamos **3 módulos por vez**:

| Onda | Módulos | Componente genérico criado | Observação |
|---|---|---|---|
| A | 1 Estrutura atômica · 3 Simetria · 4 TLV e TOM | `TabelaPeriodica` (1) · `DiagramaEnergia` e `Orbital3D` (4) | os três são independentes |
| B | 5 Ácidos e bases · 6 Sólidos iônicos · 7 Redox | `Cristal3D` (6) · `GraficoSVG` (7) | independentes |
| C | 8 Blocos s e p · 9 Coordenação e isomeria · 10 Campo cristalino | — | 8 usa a `TabelaPeriodica` (onda A); 10 usa o `DiagramaEnergia` (onda A) |
| D | 11 Espectroscopia · 12 Equilíbrio em complexos · 13 Mecanismos | — | 11 usa `DiagramaEnergia` e o espectro do laboratório |
| E | 14 Bloco d e organometálica · 15 Lantanídeos · 16 Bioinorgânica (opcional) | `Proteina3D` (16) | 14 e 15 reaproveitam `TabelaPeriodica` e `Orbital3D` |

**Faixa paralela, independente das ondas:** `bancada-e-equipamentos` (próximos experimentos e equipamentos), aprovada caso a caso.
**Já feita:** a pesquisa de recursos existentes (37 recursos em 15 âncoras, `src/data/inspiracoes.json`); o construtor confirma links e licenças do seu módulo.

## 4. Regras que valem para todos os agentes

1. Ler antes de começar: `CLAUDE.md`, `docs/MODELO_DE_MODULO.md` e o contrato do módulo. Idioma: português do Brasil.
2. **Só escrever nos arquivos que são seus** (tabela acima). Se precisar de outro, pedir ao coordenador no relatório.
3. **Nunca inventar valor.** Sem fonte com página → `[PENDENTE_FONTE]` e avisar. Texto com palavras próprias; nada copiado de livro, apostila ou figura.
4. `referencias/` **nunca** vai ao Git. Livros escaneados: `ferramentas/ocr-pdf.js` (e conferir a página olhando a imagem).
5. Código comentado em português, de forma didática (o Gabriel está aprendendo). Nada de formulário; tudo com teclado e `descricao`.
6. Rodar `npm run testar` antes de entregar; **não** rodar `npm run build` nem comitar.
7. **Relatório final** (curto), sempre neste formato: **Feito** (arquivos) · **Testes** (resultado) · **Pendências e dúvidas para o Gabriel** · **O que precisa de outro agente ou do coordenador**.
8. Estado de revisão de tudo o que for novo: `ia`. Nunca marcar `comunidade` nem `autor`.

## 5. Como chamar

Na conversa, peça ao Claude principal: *"rode a onda A do plano"* ou *"chame o bibliografo para o módulo 1"*. Ele aciona os agentes (ao
mesmo tempo quando são independentes) e junta os resultados. Você também pode citar um agente pelo nome. **As definições são lidas
quando a sessão começa:** depois de criar ou mudar um arquivo em `.claude/agents/`, abra uma sessão nova (ou use o comando `/agents`).

## 6. Riscos e como evitamos

- **Dois agentes editando o mesmo arquivo:** cada um tem dono de caminho (tabela) e o contrato fixa os nomes.
- **Agente que "confirma" o que ele mesmo escreveu:** o `revisor-de-fontes` é outro agente, só lê, e relata; quem corrige é o coordenador.
- **Erro de química que passa em todas as conferências:** a defesa é a **fonte com página** + teste contra o livro + amostragem do Gabriel. IA conferindo IA tem pontos cegos parecidos; por isso o estado fica `ia`.
- **Custo:** cada agente começa do zero; por isso o contrato e o mapa de fontes são curtos e completos.

## 7. Modelos por agente (decisão de 28/11/2026)
- **Texto, simples:** `redator-de-modulo` (roteirista), `banco-de-questoes` e `escriba-do-professor` usam o modelo mais simples (`haiku`).
- **Raciocínio e construção:** `construtor-de-ancora`, `construtor-de-visuais`, `bancada-e-equipamentos` (3D) e `revisor-de-fontes` usam o modelo de maior capacidade (`opus`).
- `bibliografo` (extrai dados dos livros e confere páginas) fica em `sonnet`: não é texto livre, é leitura e conferência; pode subir ou descer a pedido.
- O texto simples é compensado pela **revisão independente forte**: quem escreve com modelo simples é conferido pelo revisor de maior capacidade.

## 8. Figuras: de onde vêm (decisão de 28/11/2026)
1. `referencias/` (livros, artigos, slides) serve para **conferir se o recurso visual faz sentido** e como é feito; **não pode ser publicado** (acervo sem permissão): redesenhar com código a partir de fórmulas e dados.
2. Imagem pronta: só bancos livres (CC0, CC BY, MIT, ISC) e `biblioteca-imagens/selecionadas/`; toda imagem entra em `/creditos`. Sem imagens geradas por IA quando houver alternativa.
3. Animações explicativas: skill `manim` (estilo 3Blue1Brown), de fórmulas, leves e sob demanda; ou SVG/CSS animado.
