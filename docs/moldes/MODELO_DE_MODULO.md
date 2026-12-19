# Modelo de módulo (o que aprendemos no VSEPR e nas Fases 3 e 4)

> Guia para **replicar** um módulo da trilha. Vale para o Gabriel, para o Claude e para os agentes (`docs/regras/AGENTES.md`).
> Quando algo aqui contradisser o `CLAUDE.md`, vale o `CLAUDE.md` (e avise o Gabriel para corrigir um dos dois).

## 1. As peças de um módulo e onde moram

| Peça | Arquivo | Quem escreve | Regra de ouro |
|---|---|---|---|
| Plano de uma página | `docs/planos/<modulo>.md` | Claude + Gabriel aprova | Antes de qualquer código: conteúdo, âncora, fontes, pontos de rigor |
| Contrato (interfaces) | `docs/contratos/<modulo>.md` | Claude (a partir do modelo `_modelo.md`) | Fixa nomes de dados, funções e componentes **antes** de os agentes trabalharem em paralelo |
| Mapa de fontes | `docs/fontes/<modulo>.md` | `bibliografo` | Tópico → livro, edição, **página impressa**, ideia em uma frase com palavras próprias |
| Dados | `src/data/<modulo>*.json` | `bibliografo` | Os números vêm dos livros: todo número com `fonte` (livro + página, ou URL) e `revisao`; sem fonte → `[PENDENTE_FONTE]` |
| Modelo puro e testes | `src/lib/<modulo>*.ts` ou `src/lab/modelos/` + `*.test.ts` | `construtor-de-modulo` | A química fica **fora da tela**; o teste reproduz o livro (valor com página) e tem um controle plantado |
| Texto | `src/content/inorganica/<modulo>.mdx` | `redator-de-modulo` | Palavras próprias, **página citada em cada afirmação**, nada de memória sem fonte à frente |
| Recurso âncora | `src/components/<modulo>/*` | `construtor-de-modulo` | Um por módulo, com capricho; versão leve; teclado; `descricao`; adapta e melhora o que já existe, **em português** |
| Questões | `src/content/questoes/<modulo>-NN.json` | `redator-de-modulo` | 5 questões **novas** (nunca cópia), dicas em passos, resolução comentada, fonte |
| Revisão independente | `docs/revisoes/<modulo>.md` | `revisor-de-fontes` | Só lê e relata; quem escreveu não é quem confere |
| Diário e glossário | `DIARIO.md`, `GLOSSARIO.md` | coordenador (Claude principal) | Modo professor: o que aprendeu, analogia, tarefa pequena |

> **Atualização de 09/12/2026 (módulos "visual primeiro"):** os módulos novos usam `formato: visual`: âncora no topo e uma `<Cena>` por conceito
> (figura + `<Legenda>` ≤ 50 palavras + `<EntendaMelhor>`), com termos `<Termo id>` ligados a `src/data/conceitos.json`. Dono do glossário: `redator-de-modulo`;
> origem de cada figura: `construtor-de-modulo` (relata no fim; desde 11/12/2026 não há mais plano de figuras separado). Contrato: `docs/contratos/visual-infra.md`. As regras 7 e 8 de interação do `CLAUDE.md`
> (cartão junto ao item; tamanho/cor/valor combináveis, espectro como legenda) valem para toda figura nova.

## 2. Esquema do texto do módulo (como o `vsepr.mdx`)

1. Frontmatter: `numero`, `titulo`, `area`, `resumo`, `estado: disponivel` (só quando publicado).
2. Comentário de cabeçalho do MDX: data, base bibliográfica (livro, edição, páginas, conversão PDF → página impressa) e a frase "escrito com palavras próprias".
3. Seções curtas, cada afirmação com *(Autor, p. N)*; a ideia central primeiro, depois o detalhe, depois os desvios e limites do modelo.
4. **Convenções declaradas na tela** quando os livros divergem (ex.: momento de dipolo pela IUPAC; AXₙEₘ × AXₘEₙ do Miessler), explicando por quê.
5. O recurso âncora entra no meio do texto, **depois** de a ideia ter sido explicada, e antes das questões.
6. Fecho com as 5 questões (`<Questao />`) e, se couber, "para ir além" com fontes abertas.

## 3. Regras de interação (o Gabriel firmou ao rejeitar versões)

1. **Nada de formulário.** Interagir é montar, arrastar, ler no gráfico, tocar no objeto. Tudo com alternativa por teclado (setas).
2. **Pergunta boa é ação:** o aluno mostra a resposta num gráfico ou objeto; cada pergunta traz `dicas` em passos.
3. **Prever antes de ver** e **o erro também se ensina** (o erro mostra o porquê, não só "errado").
4. **O 3D é o recurso principal e tem de ter capricho**, mas **todo recurso 3D tem versão leve** (2D/SVG ou controles) e só baixa o peso ao clicar.
5. **Conceito certo antes de estética**: no equipamento, a cubeta "erguida" parecia fora do feixe. Pergunte "isto ensina a coisa certa?" antes de "isto é bonito?".
6. **Sem valor inventado.** Se a fonte não dá o número (ex.: densidade de ranhuras da rede), o desenho diz "ilustrativo" e o dado fica `[PENDENTE_FONTE]`.
7. **Equipamento é genérico; experimento é da bancada.** Nada de dado de experimento na página do equipamento.

## 4. Arquitetura que funcionou

- **Química e dados fora da tela.** Modelos puros e testados; a interface só lê. Trocar a interface (aconteceu 3 vezes) não mexe na química.
- **O desenho lê os dados:** o SVG/3D só marca cada peça com um `id`; nome, função e fonte vêm do JSON. Corrigir uma frase não mexe no desenho.
- **Cada número tem etiqueta.** O teste `src/lib/revisao.test.ts` reprova dado sem fonte, estado inválido e o campo antigo `revisado`.
- **Peso sob demanda.** 3Dmol, Three e afins só descem ao clicar (`import()` dinâmico). Ilhas com `client:visible`.
- **Conteúdo separado do código** (`src/content/`), com esquema validado: o build falha se faltar fonte, dicas ou resolução.
- **Controle plantado:** todo teste novo deve ter um caso errado de propósito para provar que ele reprova quando deve.

## 5. Estados de revisão (`src/lib/revisao.ts`)

`ia` (conferido com a fonte por IA) → `comunidade` (≥ 2 pessoas) → `autor` (só o Gabriel). **Todo módulo novo nasce `ia`.** Nunca escrever "correto": escrever "conferido com a fonte".
A comunidade e o autor revisam depois do site pronto. O aviso é único e discreto (`AvisoRevisao`); nada de selo por seção.

## 5b. Como ler livros escaneados

`osascript -l JavaScript ferramentas/ocr-pdf.js "<pdf>" <primeira> <última>` (só no Mac). O OCR erra números, expoentes e fórmulas: **confira olhando a página** antes de entrar no site, e registre a conversão PDF → página impressa em `docs/regras/REFERENCIAS.md`. Não ponha trecho longo, figura ou tabela do acervo no site (`referencias/` nunca vai ao GitHub).

## 6. Definição de "pronto" de um módulo

- [ ] Plano e contrato aprovados.
- [ ] Mapa de fontes com **página impressa** e conversão conferida.
- [ ] Dados com `fonte` + `revisao`; modelo puro com testes que reproduzem o livro **e** um controle plantado.
- [ ] Texto com página em cada afirmação, convenções declaradas, sem cópia.
- [ ] Âncora funcionando: mouse, toque e teclado; versão leve; `descricao`; sem peso carregado antes da hora.
- [ ] 5 questões novas com dicas em passos e resolução comentada.
- [ ] Relatório independente em `docs/revisoes/<modulo>.md` sem pendência crítica aberta.
- [ ] `npm run testar` e `npm run build` sem erro; `git status` sem nada de `referencias/`.
- [ ] `DIARIO.md` ("O que fizemos", "O que aprendi", "Para o Gabriel revisar") e `GLOSSARIO.md`; tarefa pequena para o Gabriel.
- [ ] Inspirações da âncora conferidas em `src/data/inspiracoes.json` (e atualizadas, se mudaram).
- [ ] Commit sem `Co-Authored-By` (o Claude principal comita; agentes não).
