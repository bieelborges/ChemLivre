# Contrato do módulo 8a: Blocos s e p, parte A: grupos 1, 2 e 13 (`blocos-s-e-p-a`)

> Escrito em 10/12/2026. Decisão aprovada em `docs/arquivo/planos/inorganica-modulos-5-a-10-plano.md` (decisão B): o módulo 8 é dividido em **8a (grupos 1, 2 e 13)** e **8b (grupos 14 a 18 e gases nobres)**, mesmo molde, para o Gabriel revisar por amostragem. Família de cor **Elementos (laranja)**. Formato `visual`.
> Valem `docs/regras/UX_VISUAL.md` e as **12 regras de acessibilidade** do módulo 7 (ver `docs/contratos/redox-contrato.md`, cabeçalho). Rodar `node ferramentas/auditar-ux.mjs blocos` no fim.

## 0. Fontes já localizadas
- **Miessler 5ª ed., cap. 8**: 8.1 tendências gerais (p. 245–253), **8.3 Grupo 1 (p. 254–258)**, **8.4 Grupo 2 (p. 259–260)**, **8.5 Grupo 13 (p. 261–~270, boranos, ligação 3c-2e, borazina)**; página impressa = PDF − 15. Texto indexado: `referencias-texto/outros/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.txt`, linhas ≈ 19675–20700. Reações dos metais alcalinos com O₂ (Li → Li₂O, Na → Na₂O₂, K → KO₂): linhas ≈ 19710–19745.
- **CRC (texto local)** para propriedades (raios, eletronegatividade, energias de ionização) quando o Miessler não trouxer o número.
- **Greenwood e Earnshaw, Housecroft, Shriver não estão no acervo.** O módulo só afirma o que o Miessler (ou o CRC) traz, com página. Aulas do Gabriel (`autorais e UFSC__AULAS 13 e 14 familia 1A e 2A`, `AULAS 15 e 16 BORO`): só ordem de tópicos.

## 1. Dados (`bibliografo`): `src/data/blocos-s-e-p-a.json`
- `elementos`: Li, Na, K, Rb, Cs, Be, Mg, Ca, Sr, Ba, B, Al, Ga, In, Tl com o que o livro trouxer (raio, eletronegatividade, 1ª EI, ponto de fusão), **cada número com página** ou `[PENDENTE_FONTE]`.
- `reacoes`: matriz **elemento × reagente** (O₂, H₂O, H₂, N₂, halogênios, ácidos), com `produto` (fórmula), `equacao` (mhchem) e `fonte` (página). **Só entra reação que o Miessler descreve**; célula sem reação no livro fica `"sem_dado_no_livro": true` (nunca "não reage").
- `anomalias_2o_periodo` e `relacoes_diagonais` (Li–Mg, Be–Al, B–Si) com a frase do livro reescrita e página.
- `boranos`: B₂H₆ (ligação 3c-2e, comprimentos e ângulos se estiverem no texto), borazina; geometrias só do que existir em `src/data/moleculas3d.json` ou no livro.

## 2. Modelo puro (`construtor-de-ancora`): `src/lib/blocos-s-e-p-a.ts` + `.test.ts`
`reacao(elemento, reagente)` → produto, equação balanceada e estado (`com_dado` | `sem_dado_no_livro`); `balanceada(equacao)` confere átomos e carga (teste que **reprova** equação desbalanceada); `tendenciaDoGrupo(grupo, propriedade)` ordena do dado e **não extrapola**; `oxidoDoAlcalino(M)` (Li → óxido, Na → peróxido, K/Rb/Cs → superóxido) reproduz a tabela do Miessler. Controle plantado: trocar o produto do Na (Na₂O₂ → Na₂O) deve reprovar.

## 3. Componentes, em `src/components/blocos-s-e-p/`
- **Âncora `MatrizReatividade.svelte`** (`descricao`): linhas = elementos, colunas = reagentes; "**prever antes de ver**": o aluno toca num cruzamento, escolhe o produto entre botões (óxido, peróxido, superóxido, nenhum no livro…), e só então aparece a equação balanceada e a explicação; células "sem dado no livro" ficam tracejadas e dizem por quê; anomalias do 2º período destacadas por contorno; **celular: lista "escolha o elemento → escolha o reagente"**.
- `TendenciaDoGrupo.svelte`: grupo 1, 2 ou 13 em linhas pequenas com valor e cor (um critério por vez + combinável), cartão colado ao item; **não repete a tabela periódica do módulo 1** (usa só 5 a 6 elementos por grupo).
- `LigacaoTresCentros.svelte`: esquema SVG do B₂H₆ com a ponte B–H–B e a contagem de elétrons (sem 3D obrigatório; `Molecula3D` só no clique, se existir em `moleculas3d.json`).
- `RelacaoDiagonal.svelte`: três pares (Li–Mg, Be–Al, B–Si) como cartões com 2 a 3 propriedades lado a lado e a explicação (carga/raio), tudo do livro.

## 4. Texto (`redator-de-modulo`): `src/content/inorganica/blocos-s-e-p.mdx` (esboço já existe; vira o módulo 8a; o 8b o estenderá)
≈ 7 cenas, legenda ≤ 50 palavras com frase de ação: (1) âncora matriz · (2) alcalinos: oxigênio, óxido/peróxido/superóxido · (3) tendência no grupo 1 e 2 (raio, EI) · (4) anomalia do 2º período (Li, Be, B) · (5) relações diagonais · (6) grupo 13: de B a Tl (caráter metálico) · (7) boranos e ligação 3c-2e. Conceitos novos (≈ 8): anomalia do 2º período, relação diagonal, peróxido, superóxido, ligação 3c-2e, borano, efeito do par inerte (só se o livro tratar na seção), eletronegatividade. Reações **só com página**; nada de memória. `estado: em-breve`. Processos industriais (Hall–Héroult, Solvay): uma frase em "Entenda melhor", só com fonte.

## 5. Questões (`banco-de-questoes`, 5): (1) prever produto Li/Na/K com O₂ (arrastar), (2) ordenar raio ou 1ª EI de um grupo (arrastar), (3) anomalia do 2º período (múltipla), (4) par diagonal (múltipla), (5) ligação 3c-2e do B₂H₆: contar elétrons (múltipla). Números só do JSON; sem digitar.

## 6. Limites e riscos
Maior risco químico do projeto (reações e produtos): por isso a matriz só mostra o que o livro traz, e o revisor confere **todas** as equações e a contagem de átomos. Tudo que for "sabido" mas sem página fica pendente.

## 7. Custo planejado
Bibliógrafo (Sonnet) → roteirista (Sonnet) ‖ âncora (modelo grande) ‖ questões (Sonnet) → **um** revisor → correções numa só mensagem → auditor de UX. Alvo ≈ 0,8 do módulo 5.
