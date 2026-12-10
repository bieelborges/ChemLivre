# Revisão independente: módulo 8a, Blocos s e p, parte A: grupos 1, 2 e 13 (formato visual)

Revisor: IA independente (mesma família do autor, com pontos cegos parecidos; o que protege o leitor é a página citada). Data: 10/12/2026.
Escopo: `src/data/blocos-s-e-p-a.json`, `src/lib/blocos-s-e-p-a.ts` e o teste, `src/content/inorganica/blocos-s-e-p.mdx` (legendas, `EntendaMelhor`, descrições), as 8 entradas novas de `src/data/conceitos.json` (`modulo_principal: "blocos-s-e-p"`) e os 3 conceitos reutilizados, `src/content/questoes/blocos-s-e-p-0*.json` e o texto dos 4 componentes (`src/components/blocos-s-e-p/`).
Fontes: texto indexado do Miessler 5ª ed. (impressa = PDF − 15; linhas 19059–20600, p. 246–266; Tab. 2.9, PDF 54; Tab. 8.12, PDF 302; Tab. 8.7, PDF 282). **Imagem da página** aberta para as PDF 270 (Tab. 8.3), 271 (tabela da combustão, NH₃), 274 (Tab. 8.4) e 276 (Tab. 8.5, diborano).
`npm run testar`: 26 arquivos, **927 testes, todos passam**. Nenhum arquivo de conteúdo foi editado. O JSON usado nos controles plantados foi restaurado e conferido com `cmp` (idêntico à cópia; `git diff` vazio). O `auditar-ux.mjs` **não** foi rodado, porque grava `docs/revisoes/auditoria-ux.md`, que não é arquivo meu.

## Resultado da amostragem (conferido com a fonte)

**Números (todos os do módulo):**
- Tab. 8.3, p. 255 (imagem): EI 520/496/419/403/376; AE 60/53/48/47/46; p.f. 180,5/97,8/63,2/39,0/28,5; p.e. 1347/881/766/688/705; Allen 0,912/0,869/0,734/0,706/0,659. Conferido com a fonte. E° de K, Rb e Cs = −2,92 na imagem também (o bibliógrafo fez bem em não usar).
- Tab. 8.4, p. 259 (imagem): EI 899/738/590/549/503; AE −50/−40/−30/−30/−30 (todas com nota "b", aproximadas); p.f. 1287/649/839/768/727; p.e. 2500ᵇ/1105/1494/1381/1850ᵇ; Allen 1,576/1,293/1,034/0,963/0,881. Conferido com a fonte. Nenhum dígito invertido.
- Tab. 8.5, p. 261 (imagem): EI 801/578/579/558/589; AE 27/43/30ᵃ/30ᵃ/20ᵃ; p.f. 2180/660/29,8/157/304; p.e. 3650ᵃ/2467/2403/2080/1457; Allen 2,051/1,613/1,756/1,656/1,789. Conferido com a fonte.
- Tab. 2.9, p. 39: Li⁺ 90, Na⁺ 116, K⁺ 152, Rb⁺ 166, Cs⁺ 181, Be²⁺ 59, Mg²⁺ 86, Ca²⁺ 114, Sr²⁺ 132, Ba²⁺ 149, Al³⁺ 68 pm (Shannon, NC 6). Conferido. B, Ga, In e Tl não estão na tabela: o `[PENDENTE_FONTE]` está certo.
- Tab. 8.12, p. 287: O–O 120,8 (O₂), 135 (O₂⁻), 149 pm (O₂²⁻); "compostos mais estáveis KO₂, RbO₂, CsO₂"; peróxido "com metais alcalinos, Ca, Sr, Ba". Conferido.
- Si 1,916 (Tab. 8.7, p. 267) e N 3,066 (texto, p. 265): conferido. ¹¹B 80,4 % e ¹⁰B 19,6 % (p. 264): conferido. F–F 159, Cl₂ 243, Br₂ 193, I₂ 151 kJ/mol (p. 249): conferido. 1500 nm (p. 256): conferido.
- Diborano: 12 elétrons, 8 terminais, 4 nas pontes (p. 261); 2 ag + 1 b3u ligantes, b3u principal nas pontes (p. 262). Conferido.
- **Eletronegatividade declarada como Allen:** sim. Rodapé das Tab. 8.3/8.4/8.5 cita Mann, Meek e Allen 2000, Tabela 2. Legendas das cenas 2 e 3, nota da `TendenciaDoGrupo`, nota da `RelacaoDiagonal` e Q4 dizem "Allen". Conferido. Há conflito com o `Termo` (achado 6).

**Reações: todas as 23 células com dado, mais as 2 de produto menor, solvatação e alcaleto.** Recontei os átomos e as cargas à mão e também pelo teste:
| Reação | Livro | Página | Átomos e carga |
|---|---|---|---|
| 4 Li + O₂ → 2 Li₂O; 2 Li + O₂ → Li₂O₂ (menor) | só os produtos (tabela) | 256 | fecham |
| 2 Na + O₂ → Na₂O₂; 4 Na + O₂ → 2 Na₂O (menor) | só os produtos | 256 | fecham |
| M + O₂ → MO₂ (K, Rb, Cs) | só os produtos | 256 | fecham |
| 2 Na + 2 H₂O → 2 NaOH + H₂ | **escrita** | 255 | fecham |
| Li, K, Rb, Cs + H₂O | generalizadas ("os metais reagem vigorosamente com a água") | 255 | fecham |
| Ca + 2 H₂O → Ca(OH)₂ + H₂ | **escrita** | 260 | fecham |
| Sr, Ba + H₂O | generalizadas ("o cálcio e os mais pesados") | 260 | fecham |
| Mg + 2 H⁺ → Mg²⁺ + H₂ | **escrita** | 260 | fecham (carga 2+ = 2+) |
| Ca, Sr, Ba + H⁺ | generalizadas ("todos os alcalino-terrosos") | 260 | fecham |
| Be + 2 H⁺ → Be²⁺ + H₂ | generalizada no JSON, **fora da matriz** | 260 | fecha |
| 2 M + 2 NH₃ → 2 MNH₂ + H₂ (5 alcalinos) | escrita com M genérico e ½ H₂ (o JSON dobra os coeficientes e mostra a forma do livro em "condição") | 256 | fecham |
| Na + x NH₃ → Na⁺ + e⁻(NH₃)ₓ | escrita | 256 | fecha (0 = +1 − 1) |
| 2 Na + crip → [Na(crip)]⁺ + Na⁻ | escrita, com etilamina | 258 | fecha |

- **Be + H⁺ fora e o motivo:** o livro diz "todos os alcalino-terrosos reagem com ácidos" e, logo depois, "o berílio é visivelmente diferente dos outros" (p. 260). O modelo tira a célula da matriz (`FORA_DA_MATRIZ`) com o motivo e a página, o MDX explica, e o teste confere. Conferido. Ver o detalhe 17 sobre o JSON.
- **Ca, Sr e Ba em NH₃:** a p. 256 diz que eles também se dissolvem dando elétrons solvatados, sem equação. A matriz os mostra como "sem dado", com o motivo certo. A p. 258 não fala disso (detalhe 14).
- **Afirmações conceituais (amostra de mais de 1/3):** anomalia do 2º período (p. 249): conferido. Relações diagonais Li–Mg, Be–Al, B–Si (p. 249): conferido, com uma omissão (achado 5). B mais parecido com C e Si (p. 261): conferido. Be covalente, [Be(H₂O)₄]²⁺, BeX₂ e BeH₂ (p. 260, Fig. 8.9): conferido. Grupo 2 com átomo menor, EI e p.f. maiores (p. 259): conferido. Caráter metálico do grupo 13 e Tl⁺ (p. 261 e 265): conferido. Par inerte com a ressalva "razões mais complexas" (p. 265): conferido. BX₃ (p. 264–265), BN (p. 265–266), borazina isoeletrônica, polar e não aromática (p. 265): conferido. Tab. 8.1 com NaCl, CaO, Na₂CO₃ e NaOH (p. 246): conferido.

## Achados

### Corrigir antes de publicar

| # | Onde | O que diz | O que a fonte diz | Sugestão |
|---|---|---|---|---|
| 1 | Âncora `MatrizReatividade`, painel da resposta das células O₂ (Li, Na, K, Rb, Cs) | Mostra "4 Li + O₂ → 2 Li₂O" e logo abaixo "Miessler… p. 256 (tabela da combustão no ar)", **sem selo nem aviso**. O campo `observacao` do JSON ("o livro dá só os produtos; a equação foi balanceada a partir deles") nunca vai para a tela. Só o "Entenda melhor" avisa. | A p. 256 traz só a tabela de produtos (imagem conferida), nenhuma equação. Na tela, a equação parece ser do livro. **A fonte não diz isso.** | Um selo próprio ("balanceada por nós a partir do produto do livro") no painel e na célula, como o selo "generalizada". Ou mostrar o `observacao`. Vale também para o produto menor. |
| 2 | Desenho do `LigacaoTresCentros` (etapa 3, "Pontes"), função `banana()` | A faixa de cada ponte vai de B a B e **passa entre os dois boros e o H, sem cobrir o H**. Reproduzi a geometria do código: no x do H, a faixa de cima ocupa y 72–100, e o H (y = 58, r = 14) só encosta na borda (y 72). A de baixo ocupa 140–168, e o H vai de 168 a 196. Visualmente, são duas "ligações B–B" curvas, com o H de fora. | O livro (p. 261–262) descreve a ponte como três centros, B–H–B, e o orbital b3u "com lóbulos abrangendo as duas pontes B–H–B". O H **faz parte** da região ligante. **O desenho induz erro conceitual**: parece uma ligação B–B. | Trocar o ponto de controle da curva externa para além do H (por exemplo, `h.y + s*60`) e o da interna para perto do eixo B–B, de modo que a faixa envolva o círculo do H. Conferir com a figura da margem da p. 261 e com a Fig. 8.12. |
| 3 | Q3 (`blocos-s-e-p-03.json`, resolução); JSON `anomalias_2o_periodo[B_menor_que_Be]`; MDX, cena "grupo-2", parágrafo "A anomalia do 2º período" | A inversão B < Be aparece como "um dos exemplos em que o 2º período foge da tendência", guardada e mostrada como **anomalia do 2º período**. | A p. 248 apresenta B < Be como exceção da **tendência no período**, comum a "**três** elementos do Grupo 13" (e O < N no grupo 16). Os próprios dados do módulo mostram Al 578 < Mg 738 e Ga 579 < Ca 590. Já a "anomalia do 2º período" do livro (p. 249) é outra coisa: o elemento do 2º período diferente **do resto do seu grupo**. **Induz erro conceitual** e diverge da fonte. | Tirar o B < Be da lista de anomalias do 2º período (no JSON e no parágrafo do MDX) e pô-lo como exceção da EI no período. Na Q3, trocar a frase por "o mesmo acontece com Al < Mg e Ga < Ca (p. 248)". |
| 4 | `Termo` `eletronegatividade` (conceito do módulo 1, usado na legenda da cena "grupo-1") | A legenda diz "aqui é a de Allen, não a de Pauling". O cartão que abre ao tocar no termo diz "**este site usa a escala dele** [Pauling]". | O módulo segue o Miessler (Allen, Tab. 8.3–8.5). O aluno lê duas afirmações que se contradizem lado a lado. | Mudar a definição para "o site usa Pauling no módulo 1 e Allen nos módulos que seguem o Miessler (8a)", ou acrescentar uma frase ao conceito. É arquivo do `curador-de-conceitos`. |

### Conferir pelo Gabriel

| # | Onde | Ponto | Fonte | Sugestão |
|---|---|---|---|---|
| 5 | Q4, `porque` da 3ª alternativa; MDX, Entenda melhor das diagonais; conceito `relacao-diagonal` | "O livro atribui a relação a tamanhos e estruturas eletrônicas parecidas, **não a eletronegatividades** iguais." | A p. 249 começa justamente por aí: "A Figura 8.2 mostra que as eletronegatividades ao longo das diagonais são semelhantes" (B a Te, 1,9 a 2,2). A alternativa continua errada (ela exige eletronegatividades "iguais"), mas o `porque` **contradiz** a página. Ao mesmo tempo, a `RelacaoDiagonal` mostra Li 0,912 × Mg 1,293 (Allen) lado a lado, o que parece desmentir a semelhança. | No `porque`: "o livro cita eletronegatividades semelhantes ao longo das diagonais, não iguais; para Li–Mg o exemplo é o tamanho". No cartão de Li–Mg, talvez destacar o raio e não a eletronegatividade. |
| 6 | Cena "grupo-13", Entenda melhor | "o Ga e o Tl vêm depois de camadas d e f preenchidas" | Não está nas p. 261–265 citadas. É afirmação **sem página** (e explica a irregularidade, coisa que o módulo diz não fazer). | Citar uma página (provavelmente cap. 2 do Miessler) ou tirar a frase. |
| 7 | Âncora, linha do Li (contorno "2º período") e ficha do Li | A ficha diz que o Li dá óxido, e o contorno o põe entre as anomalias do 2º período. | A p. 256 só dá o produto. O livro não chama isso de anomalia. O módulo não atribui causa, o que é correto, mas o rótulo "anomalia" é interpretação nossa. | Aceitar, dizendo na ficha "o Li difere do resto do grupo na combustão (classificação nossa)", ou tirar o contorno do Li. |
| 8 | Ficha do Li na âncora | A ficha mostra `nota` do JSON: "O livro não explica o porquê da diferença; **não atribuir causa**." | É instrução para autores, e o aluno lê. | Reescrever a nota para o leitor ("O livro não explica o porquê."). |
| 9 | Contrato × MDX | 6 cenas em vez de 7: "alcalinos + O₂" e "anomalia do 2º período" sem cena própria (o comentário do MDX registra a decisão). A Q3 do contrato ("anomalia do 2º período") virou B < Be, o que agrava o achado 3. | — | Se a decisão ficar, a Q3 deveria tratar de uma anomalia do livro (F–F, HF fraco, Be covalente). |
| 10 | Decisões 1 a 4 do mapa de fontes | Generalização das equações (com selo), óxidos balanceados pelo bibliógrafo, combustão "no ar", Li sem causa. A tela trata as quatro de forma honesta, **exceto os óxidos** (achado 1). | p. 255–256, 260 | O Gabriel decide. Minha leitura: as generalizações são fiéis ao texto ("os metais", "o cálcio e os mais pesados", "todos"). |
| 11 | Q2, resolução | "reagir com facilidade significa ionizar com facilidade, isto é, energia pequena" | Para o grupo 2, o livro diz que a capacidade redutora cresce com Z (p. 260), o que é coerente. Como regra geral é simplificação: o Li tem a maior EI do grupo 1 e o E° mais negativo (Tab. 8.3). | Limitar ao grupo 2 ("neste grupo, …"). |

### Detalhes

| # | Onde | Ponto | Sugestão |
|---|---|---|---|
| 12 | MDX, Entenda melhor da âncora, alcalino-terrosos | "Com ácidos … Ca e Ba levam o selo": o **Sr** também leva (JSON). | "Ca, Sr e Ba". |
| 13 | MDX, Entenda melhor da cena "grupo-2" | "o que o livro atribui à carga nuclear maior e ao átomo menor *(p. 255 e 259)*": só a p. 259 diz isso. A p. 255 trata da queda do p.f. no grupo 1. | "(p. 259)". |
| 14 | MDX, Entenda melhor da âncora | "Ca, Sr e Ba também se dissolvem em NH₃ … *(p. 256 e 258)*": só a p. 256. | "(p. 256)". |
| 15 | MDX, Entenda melhor do diborano, borazina | "… não é aromática *(p. 261 e 265)*": a p. 261 não fala da borazina. | "(p. 265)". |
| 16 | Conceitos reutilizados | `eletronegatividade`, `energia-de-ionizacao` e `acido-lewis` são usados no MDX, mas não listam `blocos-s-e-p` em `tambem_em` (o `ligacao-de-3-centros` lista). | Acrescentar, se o `/conceitos` usa isso para o "aparece também em". |
| 17 | JSON `reacoes[Be, acidos]` | Continua `com_dado` + `generalizado_do_exemplo`, com `observacao` "conferir se a generalização vale". A decisão de excluir mora só no código (`FORA_DA_MATRIZ`). Outro consumidor de `todasAsReacoes()` mostraria Be + H⁺ como generalizada. | Registrar a decisão também no JSON (campo `fora_da_matriz` com o motivo) e atualizar a observação. |
| 18 | Q5, resolução | "Por isso o B, com 3 elétrons de valência, completa seus vizinhos sem precisar de mais elétrons": frase vaga, que não vem do livro. | Tirar, ou "assim o B₂H₆ se mantém unido com só 12 elétrons". |
| 19 | Q1, 3ª dica | "o menor do grupo fica com o ânion mais simples …" é quase a resposta. | Aceitável como última dica. |

## Testes e controles plantados

`npm run testar`: 927 passam. Os controles do próprio teste (Na₂O₂ → Na₂O, equação sem uma água, carga errada no Mg, sinal e dígito da EI do Na) funcionam, mas o do Na₂O₂ **altera a constante do teste, não o JSON**: ele prova que a comparação funciona, não que o JSON está protegido. Por isso plantei erros **no JSON**, um de cada vez, restaurando depois de cada um (`cmp` idêntico no fim):

| Erro plantado no JSON | O teste reprova? |
|---|---|
| Na + O₂: produto Na₂O₂ → Na₂O | **sim** (4 testes) |
| Na + O₂: troca coerente (produto, equação, espécies, menor) | **sim** (4 testes) |
| Li + O₂: coeficiente 4 → 2 (equação e espécies) | **sim** (balanço) |
| raio Be²⁺ 59 → 95 | **sim** (2 testes) |
| Mg + H₂O passa a "com dado" (reação inventada) | **sim** (contagem 23) |
| Allen do Mg 1,293 → 1,239 | **não** |
| Allen do B 2,051 → 2,015 | **não** |
| p.f. do Ca 839 → 893 | **não** |
| Allen do Be em `relacoes_diagonais` 1,576 → 1,567 | **não** |
| O–O do peróxido 149 → 194 pm | **não** |

**Lacuna:** EI (15), Allen do grupo 1, raios e produtos de combustão estão protegidos. **Allen dos grupos 2 e 13, todos os pontos de fusão, as cópias em `relacoes_diagonais` e na borazina (duplicadas, podem divergir) e as distâncias O–O não estão.** Todos aparecem na tela. Sugestões ao construtor: constantes `LIVRO_ALLEN` (15 valores), `LIVRO_PF` (15) e `LIVRO_OO`, e um teste "cada número de `relacoes_diagonais` e de `borazina` = o mesmo número em `elementos`". As questões também não leem o JSON: mudar a EI no JSON não reprova a Q2.

## Questões (refiz cada uma)

- **Q1**: Li → óxido, Na → peróxido, K → superóxido (p. 256, imagem conferida). Resposta conferida. As equações da resolução fecham. Nenhum alvo é defensável para outro metal.
- **Q2**: 899 > 738 > 590 > 549 > 503 → Be, Mg, Ca, Sr, Ba. Conferido com a Tab. 8.4. As dicas levam à resposta. Ressalva no achado 11.
- **Q3**: a alternativa certa é a explicação da p. 248 (2p com energia maior que o 2s). Conferido. Os distratores não são defensáveis. O problema está na resolução e no enquadramento como "2º período" (achado 3).
- **Q4**: a certa (LiF e MgF₂, p. 249) confere. A 3ª alternativa continua errada, mas o `porque` contradiz a p. 249 (achado 5).
- **Q5**: 2·3 + 6·1 = 12; 4·2 = 8; 12 − 8 = 4; 4/2 = 2 (p. 261). Conferido. As dicas levam à resposta e nenhum distrator é defensável.

## Verificação visual

- Legendas: 39, 29, 29, 21, 29 e 33 palavras, todas com frase de ação. Os 12 `<Termo>` existem em `conceitos.json`. Não há links para outros módulos.
- Nenhuma imagem de `referencias/` foi copiada: os quatro componentes desenham em SVG ou HTML a partir do modelo.
- Fidelidade: a tabela da combustão é fiel à p. 256 (principal e menor). As tendências não extrapolam: o grupo 13 sem raio aparece como "dados insuficientes", nunca como zero. "Sem dado" nunca vira "não reage" (painel: "Isso não quer dizer que não reage"). O desenho do diborano tem o problema do achado 2. O esquema plano com aviso "fora de escala, sem fonte para comprimentos" é honesto.
- **Não conferido:** navegador (teclado, toque, 390 px, tema escuro, console). Pela leitura do código: grade com tabindex móvel e setas, lista "elemento → reagente" abaixo de 560 px, painel com `aria-live`, sem `<select>` nem campo de texto, botões com rótulo.

## Pode publicar?

**Ainda não.** Corrigir os achados 1 a 4: um selo no painel da âncora, a curva do diborano, o B < Be fora de "anomalia do 2º período" (JSON, MDX e Q3) e o `Termo` de eletronegatividade. Depois o Gabriel decide os itens 5 a 11. Todos os números das Tab. 8.3, 8.4, 8.5, 2.9 e 8.12 foram conferidos na imagem, sem dígito invertido, e todas as equações fecham em átomos e carga.

## O Gabriel deve ver primeiro

1. O desenho da ponte B–H–B (achado 2). Abra a etapa 3 ao lado da Fig. 8.12: o H fica fora da faixa.
2. B < Be chamado de "anomalia do 2º período" (achado 3, p. 248 × p. 249).
3. As equações dos óxidos sem aviso na tela (achado 1) e a decisão de generalizar as equações (achado 10).
4. "Eletronegatividade: este site usa Pauling" × "aqui é Allen" (achado 4).
5. Q4 e a p. 249, que fala de eletronegatividades semelhantes nas diagonais (achado 5).
