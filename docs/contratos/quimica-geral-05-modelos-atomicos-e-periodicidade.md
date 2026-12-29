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
- Meyer (1864, 1869) e Mendeleev (1869, 1871), previsão do gálio e do germânio, ordem por massa: p. 319. Ordem por número atômico, exceções K/Ar e I/Te e a Tabela 7.1 (1871): p. 320. Enunciado moderno da lei: p. 321.

Raios, energias de ionização e massas: `src/data/estrutura-atomica.json` (já com fonte). 

Isótopos, CRC-84, p. 1-15 (massa em u; % em átomos): ³⁵Cl 34,96885 e 75,78; ³⁷Cl 36,96590 e 24,22; ⁶³Cu 62,92960 e 69,17; ⁶⁵Cu 64,92779 e 30,83; ²⁴Mg 23,98504 e 78,99; ²⁵Mg 24,98584 e 10,00; ²⁶Mg 25,98259 e 11,01.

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
- `espalhamento(b, E, Z)`: θ = 2 arctan[k/(2b)], com k = 1,43996 × 2Z/E em fm e E em MeV. Ouro e 5,0 MeV (energia escolhida, declarar): aproximação frontal mínima 45,5 fm; θ = 90° em b = 22,8 fm; θ = 10° em b = 260 fm. Teste: b maior sempre dá desvio menor. **Decisão:** o Russell não traz essa fórmula e não achei outra fonte no acervo. Ela só desenha os rastros; nenhum número dela aparece na tela, e o popover diz "rastros calculados com repulsão elétrica; tamanho do núcleo exagerado".
- `massaMedia(isotopos)`: Cl 35,453; Cu 63,546; Mg 24,305 (iguais às massas do JSON da Inorgânica). Controle: média simples do Cl (35,97) tem de falhar.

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

## Dados: `src/data/quimica-geral-05-modelos-atomicos.json`
- `modelos[]`: `id`, `nome`, `ano`, `o_que_dizia`, `evidencia_que_derrubou`, `fonte`.
- `isotopos[]`: `elemento`, `A`, `Z`, `massa_u`, `abundancia_pct`, `fonte`.
- `hidrogenio`: `R_nm`, `hc_eV_nm`, `niveis_max: 6`, `fonte`.
- `cartas_mendeleev[]`: 12 a 16 elementos dos períodos 2 a 4, com `simbolo`, `massa` e `ei1_eV` lidos de `estrutura-atomica.json` (não copiar o número). O Ge é a carta que falta.

## Figuras, uma a uma
Em todas: par de teclado para cada gesto (Tab até a peça, setas movem, Enter solta), `role="status"` com uma frase do que acabou de acontecer, e "Recomeçar" discreto como única ficha. Em 390 px a figura principal vem primeiro e o gráfico desce para baixo dela. Molde de gesto: `src/components/fisico-quimica-03-segunda-e-terceira-leis/CarnotMaquina.svelte`; regras de arrasto em `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.
1. **`FolhaDeOuro.svelte` (âncora).** Fonte de partículas à esquerda, corte da folha no meio, anteparo circular de ZnS em volta. *Gestos:* subir e descer a fonte; levar o marcador de previsão pelo anteparo; puxar a borda da carga positiva entre "espalhada no átomo" e "ponto no centro". *Animação:* cada partícula percorre o rastro e deixa um clarão que fica no anteparo; com movimento reduzido, os rastros aparecem prontos. *Limite:* o disparo só começa depois da previsão. *Final:* a contagem mostra quantas passaram, quantas desviaram e quantas voltaram.
2. **`AtomoQueMuda.svelte`.** Um átomo grande sobre um trilho de datas. Arrastar o cursor transforma o desenho sem corte. Tocar no aparelho ao lado abre o cartão da experiência. O último desenho é uma nuvem com link para a Inorgânica.
3. **`MontarNucleo.svelte`.** Três potes (prótons, nêutrons, elétrons) e o átomo. Arrastar para dentro e para fora muda símbolo, massa e carga. Vai até Z = 10. Núcleo sem estabilidade conhecida não ganha nome inventado: o texto diz "não vamos afirmar se este núcleo existe".
4. **`BalancaDeIsotopos.svelte`.** Balança com cem lugares. Puxar a divisa entre os dois isótopos muda a proporção, e o ponteiro mostra a média. A meta é a massa da tabela; ao chegar, aparece a abundância do CRC. Mesmo desenho para Cl e Cu.
5. **`EletronEEspectro.svelte`.** Escada com distâncias reais entre níveis, prisma e tira do espectro. Puxar o elétron para cima consome energia; soltar num degrau faz sair a onda, já com a cor certa, que cruza o prisma e deixa a linha. As linhas se acumulam. Para a cor do comprimento de onda, ver se há função pronta nos modelos de espectro de `src/lab/modelos/` antes de escrever outra.
6. **`CartasDeMendeleev.svelte`.** Cartas soltas numa mesa e uma grade vazia. Arrastar para as linhas; quando uma coluna tem propriedades parecidas, ela ganha um fio que une as cartas. A vaga do Ge aceita uma carta em branco, e o aluno prevê a massa levando o marcador entre as vizinhas. Depois a carta vira.

## Convenções ditas na tela
Massa em u; abundância em % de átomos; energia do nível n negativa, com zero no elétron livre; comprimentos de onda no vácuo; "emissão" é o elétron descendo.

## Questões escritas (passar para o JSON com as dicas)
1. **`arrastar`.** Cada observação ao modelo que ela derrubou: descoberta do elétron → átomo indivisível de Dalton; algumas partículas α voltam → carga espalhada de Thomson; o hidrogênio emite só certas cores → elétron com qualquer energia em volta do núcleo de Rutherford; o modelo falha em átomos com mais de um elétron → órbitas de Bohr.
2. **`multipla`.** "Quase todas as partículas α atravessam a folha sem desviar. O que isso indica?"
   - ✔ O átomo é quase todo vazio para elas. *Porque:* só há desvio grande perto de uma carga concentrada, e poucas passam por ali.
   - O ouro é um metal mole. *Porque não:* a dureza do sólido depende das ligações, não do que uma partícula encontra dentro do átomo.
   - As partículas α não têm carga. *Porque não:* elas são positivas; sem carga, nenhuma voltaria.
   - Os elétrons as empurram para a frente. *Porque não:* o elétron é milhares de vezes mais leve e quase não muda o caminho delas.
3. **`slider`.** "Calcule o comprimento de onda da transição 7 → 2 do hidrogênio." Resposta 397 nm; tolerância 3; faixa 300 a 700. *Resolução:* 1/λ = 0,010974 × (1/4 − 1/49) = 0,0025195 nm⁻¹. Fica no limite do violeta.
4. **`multipla`.** "Por que a linha 3 → 2 é vermelha e a 6 → 2 é violeta?"
   - ✔ O salto 6 → 2 libera mais energia, e mais energia é onda mais curta. *Porque:* E = hc/λ.
   - Quanto maior o salto, maior o comprimento de onda. *Porque não:* é o contrário; E e λ são inversos.
   - O elétron em n = 6 é violeta. *Porque não:* a cor é do fóton emitido, não do elétron nem do nível.
   - A cor depende de quantos elétrons caem juntos. *Porque não:* isso muda o brilho; cada fóton vem de um salto.
5. **`multipla`.** "⁴⁰Ar e ⁴⁰K têm o mesmo número de massa. São isótopos?"
   - ✔ Não: Z é diferente, então são elementos diferentes. *Porque:* isótopos têm o mesmo Z e números de nêutrons diferentes.
   - Sim, porque A é igual. *Porque não:* A igual com Z diferente define isóbaros.
   - Sim, porque têm quase a mesma massa. *Porque não:* a massa não define o elemento.
   - Não, porque um deles é gás. *Porque não:* a conclusão está certa, mas o motivo é Z, não o estado físico.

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
