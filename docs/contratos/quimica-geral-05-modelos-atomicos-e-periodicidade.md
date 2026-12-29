# Contrato do módulo 5 (Química Geral): do átomo de Dalton à tabela periódica (`modelos-atomicos-e-periodicidade`)

> Escrito em 29/12/2026. Um módulo por sessão. Mapa: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`.

## Como pedir (sessão nova, sem subagente)
> Construa o módulo 5 de Química Geral seguindo `docs/contratos/quimica-geral-05-modelos-atomicos-e-periodicidade.md`. Testes e build só no fim; um commit.

**Arquivos:** `src/content/quimica-geral/modelos-atomicos-e-periodicidade.mdx` (`numero: 5`, `area: solidos`, `formato: visual`), `src/data/quimica-geral-05-modelos-atomicos.json`, `src/lib/quimica-geral-05-modelos-atomicos.ts` e `.test.ts`, `src/components/quimica-geral-05-modelos-atomicos/`, questões `modelos-atomicos-e-periodicidade-01..05.json`.

## O que NÃO repetir
A Inorgânica (`/inorganica/estrutura-atomica`) já tem tabela periódica viva, formas de orbitais, Aufbau/Hund/Pauli, Zef, Slater e tendências. Aqui entram a **história experimental** e a **primeira leitura** da tabela. Orbitais e Zef: uma frase e o link.

## Fontes conferidas em 29/12/2026
Russell, vol. 1 (no texto do acervo, página impressa = página do PDF − 1):
- Thomson, 1898, esfera positiva com elétrons incrustados: p. 235.
- Experimento de Rutherford, Geiger e Marsden, folha de ouro, anteparo móvel de ZnS, desvios acima de 90°: p. 236. Explicação pelo núcleo, 1911: p. 237.
- Série de Balmer e constante de Rydberg, 1,0974 × 10⁻² nm⁻¹: p. 249. Lyman e Paschen: p. 250. Cada elemento tem seu espectro: p. 251.
- Bohr, níveis quantizados e fóton: p. 253–254; ionização: p. 254–255.
- Lei periódica: cap. 7, a partir da p. 319 (**localizar a página exata de cada afirmação na construção**).

Raios, energias de ionização e massas: `src/data/estrutura-atomica.json` (já com fonte). **A conferir no CRC-84 antes de gravar:** massas e abundâncias dos isótopos de Cl, Cu e Mg. Se não achar, `[PENDENTE_FONTE]`.

## Cenas
1. **Âncora: a folha de ouro.** O aluno arrasta a fonte de partículas α para cima e para baixo e dispara. Cada partícula deixa o rastro e uma cintilação no anteparo circular. Primeiro ele prevê, levando um marcador no anteparo até onde acha que elas chegam. Depois arrasta a carga positiva: espalhada pelo átomo (Thomson) ou apertada no centro (Rutherford), e os rastros mudam na hora. Aviso: o núcleo está muito ampliado, senão nenhuma partícula desviaria na tela.
2. **O átomo que muda de desenho.** Uma linha do tempo que se arrasta (Dalton, Thomson, Rutherford, Bohr, modelo atual). O mesmo átomo se transforma, e ao lado aparece o experimento que derrubou o desenho anterior. O modelo de Bohr aparece como superado: os elétrons não giram em órbitas.
3. **Montar um núcleo.** Arrastar prótons, nêutrons e elétrons para dentro e para fora. Próton troca o elemento, nêutron troca o isótopo, elétron faz o íon. O símbolo ᴬ𝑍X se escreve sozinho.
4. **A massa que não é inteira.** Balança com isótopos: arrastar bolinhas de ³⁵Cl e ³⁷Cl para o prato até a média dar a massa da tabela.
5. **O elétron cai e a cor aparece.** Escada de níveis do hidrogênio ao lado do espectro. Puxar o elétron para cima gasta energia; soltar num degrau emite o fóton, que atravessa o prisma e vira linha. Prever a cor antes de soltar. Saltos até n = 1 saem no ultravioleta e aparecem como linha fora da faixa visível.
6. **Pôr em ordem.** Cartas de elementos com massa e propriedade. Arrastar para formar linhas até as propriedades se repetirem em colunas. Deixar um lugar vago, como Mendeleev, e ver que elemento entrou nele. No fim, os blocos s, p, d, f se colorem e o link leva à tabela viva.

## Modelo e contas de conferência
- `comprimentoRydberg(n1, n2)`: 3→2 = 656,1 nm; 4→2 = 486,0; 5→2 = 433,9; 6→2 = 410,1; 2→1 = 121,5 nm. Dizer que são valores no vácuo com a constante de Russell.
- `energiaIonizacaoH()`: 13,6 eV (com hc = 1239,84 eV nm).
- `espalhamento(b, E, Z)`: θ = 2 arctan[k/(2b)], com k = 1,43996 × 2Z/E em fm e E em MeV. Ouro e 5,0 MeV (energia escolhida, declarar): aproximação frontal mínima 45,5 fm; θ = 90° em b = 22,8 fm; θ = 10° em b = 260 fm. Teste: b maior sempre dá desvio menor. **O livro não traz essa fórmula:** achar fonte antes de citá-la na tela; sem fonte, a figura é qualitativa.
- `massaMedia(isotopos)`.

## Conceitos novos
`modelo-de-dalton-e-thomson`, `atomo-nuclear-de-rutherford`, `numero-atomico-e-isotopos`, `espectro-atomico-e-bohr`, `lei-periodica-e-blocos`.

## Questões (5)
1. `arrastar`: ligar cada observação experimental ao modelo que ela derrubou.
2. `multipla`: quase todas as partículas passam direto; o que isso diz? Distratores: "o ouro é mole", "as partículas são neutras", "os elétrons desviaram as partículas".
3. `slider`: comprimento de onda da linha 5→2 com Rydberg.
4. `multipla`: por que 3→2 é vermelha e 6→2 é violeta? Distrator central: "quanto maior o salto, maior o comprimento de onda".
5. `multipla`: dois átomos com o mesmo A e Z diferentes são isótopos? 

## Erros comuns a tratar na tela
Espectro de absorção não é o de emissão invertido em energia; "camada" não é trilho; a tabela atual segue Z, não a massa (caso Te/I, com valores do JSON).

## Ligações
`/inorganica/estrutura-atomica`; bancada de teste de chama (`/laboratorio/teste-de-chama`), só se já estiver commitada; módulo 2 (mol e massa).

## Regras que valem para todas as cenas
- **Manipular a própria figura.** O aluno arrasta átomos, êmbolos, moléculas ou níveis. Nada de linha de botões nem de fichas dentro do SVG para escolher casos. Ficha só onde não existe gesto natural.
- **O gráfico nunca vem sozinho:** ele acompanha o objeto que está sendo mexido, com o ponto andando junto.
- **Prever antes de ver** com um gesto na figura (levar uma seta, soltar um marcador), sem campo de texto nem `<select>`.
- Teclado (setas e Enter), `descricao`, alvo de 44 px no celular, `prefers-reduced-motion`, claro e escuro, só cores dos tokens.
- Legenda de até 50 palavras; o resto em `EntendaMelhor` e `Termo`. Sem recurso repetido entre as cenas.
- Padrão visual: módulos da Inorgânica. Ler `docs/regras/UX_VISUAL.md` e `docs/regras/ESTILO_ILUSTRACAO.md` antes de desenhar.
- Dados com `fonte` e `"revisao": "ia"`; página com `estado: disponivel`.

## Pronto quando
- Testes do modelo reproduzem as contas de conferência, com um controle plantado (um caso errado que precisa falhar).
- Cada cena conferida no navegador em 1280 px e 390 px, nos dois temas, só pelo teclado e só pelo toque.
- 5 questões novas com `porque` em cada alternativa e dicas em passos; conceitos novos no glossário.
- `npm run testar:curto`, build e `git status` limpos; um commit local. A auditoria de UX fica para o fim do projeto.
