# Contrato do módulo 3: Simetria e grupos de ponto (`simetria`)

## 1. Dados (`bibliografo`)
- `src/data/simetria.json`
  - `fonte` do conjunto (livro, página, ou URL) e `"revisao": "ia"` em cada item.
  - `moleculas` (~15): `{ "id", "formula", "nome", "grupo" (ex.: "C3v"), "atomos": [{ "el", "x", "y", "z" (Å) }], "geometria": "idealizada" | "experimental", "fonte", "revisao" }`.
    Geometrias **idealizadas** (matemática) são aceitas para exemplos de simetria; ângulos/comprimentos reais, quando citados, vêm de CRC/CCCBDB com página.
  - `fluxograma`: árvore de decisão `{ "id", "pergunta", "sim": id|grupo, "nao": id|grupo }` fiel à figura do livro (citar figura e página).
  - `tabelas_de_caracteres`: para os grupos usados (C2v, C3v, D3h, Td, Oh... os que a fonte traz), `{ "grupo", "operacoes", "irreps": [{ "nome", "caracteres" }] }`, com a fonte (são dados matemáticos; **não copiar figura**).

## 2. Modelo puro (`construtor-de-ancora`) — `src/lib/simetria.ts` + `.test.ts`
- `aplicarOperacao(molecula, operacao): { permutacao: number[]; coordenadas: Vec[] }` com `operacao = { tipo: 'E'|'Cn'|'sigma'|'i'|'Sn', n?, eixo?, normal? }`.
- `elementosDeSimetria(molecula): Operacao[]` (por busca numérica com tolerância) · `classificar(molecula): { grupo: string; caminho: string[] }` seguindo o `fluxograma`.
- Testes (com **página**): o grupo calculado de **cada** molécula do JSON é o do livro; E, Cₙ, σ, i, Sₙ de H₂O e NH₃ batem com o livro; **controle plantado**: uma molécula com um átomo deslocado deve cair para um grupo menor.

## 3. Componentes (`construtor-de-ancora`)
- `src/components/simetria/OperacoesSimetria.svelte` — props: `molecula` (id), `descricao`. Modo **3D** (3Dmol, só ao clicar "Ativar 3D") **e** modo **leve 2D** (SVG); alternador "teste: 3D × 2D".
  Botões das operações com teclado; tabela "átomo → átomo" ao lado; `prefers-reduced-motion` sem animação (mostra o antes e o depois).
- `src/components/simetria/FluxogramaGrupoPontual.svelte` — props: `molecula`, `modo` ("painel"|"passo-a-passo"), `descricao`; alternador "teste: painel × uma pergunta por vez"; chega ao grupo e confere com o modelo.
- Marcadores no MDX: `<OperacoesSimetria client:visible molecula="H2O" descricao="..." />` e `<FluxogramaGrupoPontual client:visible molecula="NH3" descricao="..." />`.

## 4. Texto (`redator-de-modulo`)
Seções: elemento × operação → as cinco operações → o fluxograma → exemplos por grupo → tabela de caracteres (leitura) → por que importa. Convenções: notação Schoenflies; eixo principal; plano σh/σv/σd.

## 5. Questões (`banco-de-questoes`) — 5 no total
Preencher diagrama/arrastar: associar molécula ↔ grupo · múltipla escolha: erro "plano = eixo" · múltipla escolha: quantas operações tem o grupo (ordem) · arrastar: ordenar passos do fluxograma · múltipla escolha: polaridade/quiralidade pelo grupo.

## 6. Fontes (`bibliografo`)
Miessler cap. 4 (PDF − 15); CCCBDB/CRC para geometrias reais; página e figura do fluxograma.
