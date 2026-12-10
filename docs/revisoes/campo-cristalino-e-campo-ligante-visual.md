# Revisão independente: módulo 10, Teoria do campo cristalino e do campo ligante (formato visual)

Revisor: IA independente (mesma família do autor, com pontos cegos parecidos; o que protege o leitor é a página citada). Data: 10/12/2026.
Escopo: `src/data/campo-cristalino.json`, `src/lib/campo-cristalino.ts` e o teste, os 4 componentes de `src/components/campo-cristalino/`, o `DiagramaCampoCristalino.astro` usado na cena 3, o MDX `src/content/inorganica/campo-cristalino-e-campo-ligante.mdx` (legendas, EntendaMelhor, `descricao`, `export const` dos dois GraficoSVG), as 13 entradas novas de `conceitos.json` e as 5 questões.
Fontes: Miessler 5ª ed. (página impressa = PDF − 15). **Abri a imagem** das p. 353 (Tab. 10.3), 365 (Tab. 10.6 e o parágrafo do Δo × Π), 366 (Tab. 10.7, Fig. 10.11), 372 (Δt, Fig. 10.18), 375 (Tab. 10.10), 379–380 (série espectroquímica), 381 (Co(1-norbornil)₄), 382 (Tab. 10.12) e 384–385 (Jahn–Teller, tabela f/F, constantes K do Cu²⁺/NH₃). Li no texto indexado as p. 352, 356, 363–364 e 367–368.
`npm run testar`: 28 arquivos, **998 testes, todos passam**. Nenhum arquivo de conteúdo editado; o JSON usado nos controles plantados foi restaurado e conferido com `cmp` (idêntico; `git diff` vazio). Navegador: testei o `dist/` já existente (13:31) no `astro preview` que estava no ar (porta 4399), com Chromium, a 390 px no escuro e a 1280 px no claro; **não** rodei build nem o `auditar-ux.mjs` (ele grava em `docs/revisoes/auditoria-ux.md`, que não é meu).

## Resultado da amostragem (todas as afirmações numéricas)

- **Tabela 10.6 (p. 365, imagem):** as 15 linhas **conferem com a fonte**, inclusive as que interessam às questões: Fe²⁺ 9 350 / 17 600, Mn³⁺ 15 800 / 28 000; e os suspeitos Co²⁺ 8 400 / 22 500 e Ni²⁺ 8 600 (sem Π). Também: Ti³⁺ 18 800, V³⁺ 18 400, V²⁺ 12 300, Cr³⁺ 17 400, Cr²⁺ 9 250 / 23 500, Mn²⁺ 7 850ᵇ / 25 500 (ᵇ = "valor estimado"), Fe³⁺ 14 000 / 30 000, Co³⁺ 16 750 / 21 000, Ni³⁺ só Π 27 000, Cu²⁺ 7 850, Zn²⁺ 0. **Todos os 15 itens podem perder `conferir_na_imagem`.** Os kJ/mol (÷ 83,5935) recalculados batem.
- **Tabela 10.7 (p. 366, imagem):** as 20 células (EECC, Πc, Πe) e a coluna "campo forte − campo fraco" (d⁴ −Δo + Πc; d⁵ −2Δo + 2Πc; d⁶ −2Δo + 2Πc + 2Πe; d⁷ −Δo + Πc + Πe) **conferem com a fonte**. O livro imprime "−10/5" e "−12/5" (o site repete; ok). A nota da tabela (Δo > Πc para d⁴/d⁵; Δo > Πc + Πe para d⁶/d⁷; Πe negativa) confere.
- **Tabela 10.3 (p. 353, imagem):** os 10 íons, n, S, L, μS, μS+L e a coluna "observado" **conferem com a fonte** (a tabela do EntendaMelhor também). Fórmula √(4S(S+1)+L(L+1)) com g = 2: conferida (p. 352).
- **Tabela 10.12 (p. 382, imagem):** as 10 linhas (eσ, eπ, Δo) conferem; CN⁻ eπ = −930 confere.
- **Tabela 10.10 (p. 375, imagem):** posições 2–5 com 1/4 (z²) e 3/4 (x²−y²); posições tetraédricas 7–10 com 1/3 em xy, xz, yz. A "linha quadrado planar" é "2, 3, 4, 5". Logo dx²−y² = 3eσ, dz² = 1eσ (quadrado plano) e t₂ = 4/3 eσ (tetraedro): **conferido com a fonte**. `geometrias.quadrado_plana.conferir_na_imagem` pode sair (o valor continua "derivado": o livro deixa o cálculo como Exercício 10.11, p. 379).
- **Δt ≈ 4/9 Δo** (p. 372, texto e Fig. 10.18): conferido com a fonte.
- **Jahn–Teller (p. 384, imagem):** tabela f/F **confere** com o JSON e com a reconstrução (alto: d¹ f, d² f, d⁴ F, d⁶ f, d⁷ f, d⁹ F; baixo: d¹ f, d² f, d⁴ f, d⁵ f, d⁷ F, d⁹ F; lacuna = nenhum). Fig. 10.29: ½δ₁; ⅓δ₂ e ⅔δ₂; z na vertical; "diferenças exageradas": conferido. Exemplos da p. 385 (Cr(II) e Mn(III) spin alto, Cu(II), Ni(III) e Co(II) spin baixo; exceção [Mn(H₂O)₆]³⁺ em CsMn(SO₄)₂·12H₂O): conferido. **K₁ = 20000, K₂ = 4000, K₃ = 1000, K₄ = 200, K₅ = 0,3, K₆ "muito pequeno": conferidos na imagem; `cobre_amonia.conferir_na_imagem` pode sair.** Conferi também o modelo `ganhoJahnTeller` nas 20 combinações à mão: bate.
- **Série espectroquímica (p. 379–380, imagem):** en > NH₃ (p. 379); F⁻ > Cl⁻ > Br⁻ > I⁻; H₂O > F⁻ > RCO₂⁻ > OH⁻ > Cl⁻ > Br⁻ > I⁻ com OH⁻ abaixo "porque tem maior tendência para doar π"; aceptores CO, CN⁻ > phen > NO₂⁻ > NCS⁻; série combinada CO, CN⁻ > phen > NO₂⁻ > en > NH₃ > NCS⁻ > H₂O > F⁻ > RCO₂⁻ > OH⁻ > Cl⁻ > Br⁻ > I⁻; Tsuchida 1938, Co(III) (nota XX): **conferido com a fonte**. A classificação σ/π de cada ligante no JSON segue as sublistas do livro. NCS⁻: o livro o põe só na lista dos aceptores e, na série, abaixo de en e NH₃: **conferido** (a "contradição" é do livro e está declarada). CO e CN⁻ separados só por vírgula (empate) e Gray/Scheidt "CN⁻ mais fraco que CO em duas classes" (p. 384): conferido. p. 379 diz também que CO e CN⁻ são "aceptores e doadores-π", com a natureza aceptora dominando (o site só diz π-receptor; aceitável).
- **Δo < Π e a p. 365 (imagem):** a frase impressa é mesmo "Quando Δo < Π, o emparelhamento de elétrons nos níveis mais baixos pode aumentar a energia eletrônica para o complexo. A configuração de *spin* baixo é mais estável." **É erro do livro, não do OCR.** A forma correta (spin alto) é sustentada pela **p. 363** ("Campo ligante fraco → Δo pequena → spin alto"), pela Tab. 10.5 (p. 364) e pela nota da Tab. 10.7 (p. 366). Ver detalhe 11 sobre "o mesmo parágrafo".
- **Nota do Co³⁺ (p. 365, imagem):** "somente [Co(H₂O)₆]³⁺ tem Δo próximo do tamanho de Π, e … é o único aqua complexo de spin baixo"; "comparar Δo com Π é uma forma aproximada"; medidas magnéticas são mais confiáveis: **conferido com a fonte**.
- **Conceituais (amostra > 1/3):** campo cristalino nascido para cristais, ignora covalência, não explica a ligação (p. 356): conferido. e_g aponta para os ligantes, t₂g entre eles, −0,4/+0,6 Δo, 10 Dq (p. 356): conferido. Campo esférico sobe todos (Fig. 10.2): conferido. Pc e Pe, trocas só dentro do mesmo nível (Ex. 10.1, p. 364): conferido. π-doador sobe t₂g e reduz Δo; π-aceptor desce t₂g e aumenta Δo; L→M favorece spin alto, M→L spin baixo (p. 362–363): conferido. e_g não faz π (Ex. 10.4, p. 379): conferido. Dupla alça, d³ e d⁸ com maior EECL de campo fraco (p. 367–368): conferido. Co(1-norbornil)₄, Co(IV) d⁵ spin baixo, 1986 (p. 381): conferido. "Para a maioria dos complexos da 1ª série o momento só de spin é suficiente" (p. 352): conferido (ver detalhe 14).

## Achados

### Corrigir antes de publicar (importante)

| # | Onde | O que diz | O que a fonte diz | Sugestão |
|---|---|---|---|---|
| 1 | Âncora `SliderDelta`, íon Co³⁺ (testado no navegador) | O aluno que prevê "spin baixo" para o [Co(H₂O)₆]³⁺ recebe: "**Você previu spin baixo, mas sai spin alto**: Δo (16 750) < P (21 000)", e o veredito "Spin alto… 4 desemparelhados, μ = 4,90 μB". A "Nota do livro" logo abaixo diz o contrário. | p. 365 (imagem): é o **único aqua complexo de spin baixo**; Δo × Π é só aproximado e a medida magnética é a mais confiável. A tela pune a resposta que coincide com o fato medido. | Para Co³⁺ (ou qualquer item com `observacao` de exceção), trocar o retorno: "O critério Δo × P prevê spin alto, mas o [Co(H₂O)₆]³⁺ medido é spin baixo (p. 365): o quadro Δo × P é aproximado." Não dizer "errou" a quem escolheu baixo. Talvez um campo `spin_medido: "baixo"` no JSON, com fonte, e o teste conferindo. |
| 2 | Cena `baricentro`, `DiagramaCampoCristalino.astro` (prévia do hero da página inicial) | Legenda visível da figura: "**A simulação interativa chega com os módulos de coordenação.**" (aparece no HTML do módulo). A legenda da cena pede "compare… e_g sobem 0,6 Δo e t₂g descem 0,4 Δo… baricentro", mas a figura **não tem linha de baricentro nem valores**, e as distâncias desenhadas são 50 px acima e 40 px abaixo do íon livre (razão 1,25, não 1,5). Níveis em `--destaque` (cor de ação) num módulo rosa. | Fig. 10.2 (p. 356): 0,6 Δo / 0,4 Δo, com o campo esférico. | Usar um diagrama próprio do módulo (íon livre → campo esférico → octaédrico, baricentro tracejado, 3:2 exato, cor da área), ou tirar a legenda interna do `.astro` quando usado no módulo. Ver também UX regra 4: a âncora já mostra o baricentro com t₂g/e_g. |
| 3 | MDX inteiro (legenda da âncora, EntendaMelhor, legendas das cenas 3 e 7) | "t₂g e **e_g**", "e_g*" aparecem **com o sublinhado literal** na página (conferido no HTML gerado). Componentes e conceitos escrevem "eg". | — | Escrever `e<sub>g</sub>` (e `t<sub>2g</sub>`, para ficar igual) ou "eg" como nos componentes. Notação única no módulo. |
| 4 | `DesdobramentoPorGeometria`, cartão do quadrado plano | Mostra "**Δ = Δo (derivado)**" e níveis numéricos (3, 1, 0 eσ). O MDX diz "por isso a figura mostra só a ordem dos níveis". | p. 375: só os parâmetros por posição; o livro não compara Δ do quadrado plano com Δo (Ex. 10.11 fica para o leitor). "Δ = Δo" vale só no modelo σ com o mesmo eσ; muitos livros dão Δ do quadrado plano **maior** que Δo, e o aluno vai levar a igualdade como fato. | Trocar por "maior separação: dx²−y² (3eσ, só σ)" ou "Δ: sem fator no livro"; alinhar o texto do MDX com o que a figura mostra. |
| 5 | `CampoLiganteOM`, coluna "complexo" | Os σ cheios dos ligantes se ligam por uma linha **só ao e_g***; não há os OM ligantes (a₁g, t₁u, e_g) na coluna do complexo. | Fig. 10.5 (p. 358) e p. 363: os pares σ ficam em OM **ligantes**, de caráter do ligante; e_g* é antiligante, de caráter do metal. O próprio EntendaMelhor diz isso. | Desenhar ao menos o nível e_g ligante (cheio) embaixo, ligado ao σ do ligante e ao d do metal. Sem ele, o desenho sugere que os elétrons do ligante "sobem" para e_g*. |
| 6 | Avisos "a conferir na imagem" visíveis ao leitor | Legenda da cena `spin` ("Valores a conferir na imagem do livro"), `notaIon` (cartão de cada ponto), EntendaMelhor da âncora ("sobretudo Co²⁺ e Ni²⁺"), cena 5 ("devem ser conferidos na imagem"), cena 7 ("o texto do livro perdeu as lacunas na digitalização…"; "as constantes… ainda devem ser conferidas"). | Tudo conferido nesta revisão (acima). A frase da cena 7 expõe ao aluno um detalhe do nosso arquivo (mesmo problema do achado 3 do módulo 9). | Retirar as frases e os `conferir_na_imagem` (15 da Tab. 10.6, `cobre_amonia`, `quadrado_plana`); atualizar `fonte.dados` das Q1 e Q2 e o mapa de fontes ("sem abrir PDF"). As K podem ir para a tela, se o coordenador quiser. |
| 7 | Testes (controles plantados no JSON, um de cada vez) | Ver tabela abaixo: 6 de 7 erros plantados **passam** sem acusação. | — | Escrever no teste a Tab. 10.6 inteira (15 linhas, como já se faz com a 10.7), a ordem e o tipo da série (14 itens) e a coluna "observado" da 10.3. |

### Conferir pelo Gabriel

| # | Onde | Ponto | Fonte | Sugestão |
|---|---|---|---|---|
| 8 | EntendaMelhor da cena 6 e cartões da série | Δo do Cr³⁺: F⁻ 16 600 > H₂O 15 250, mas a série põe H₂O > F⁻. Um aluno atento vê a "contradição". | p. 382 (o livro diz que lista cada grupo "em sua ordem na série") e p. 380 | Uma frase: "na Tab. 10.12, para o Cr³⁺, F⁻ dá Δo um pouco maior que H₂O; a série é uma tendência geral, não vale à risca para todo metal". |
| 9 | Símbolo da energia de emparelhamento | O livro escreve **Π, Πc, Πe** (p. 365–366, imagem); o site usa P, Pc, Pe sem dizer. | p. 365–366 | Declarar uma vez no EntendaMelhor da âncora: "o Miessler escreve Π". |
| 10 | "π-receptor" × "aceptor-π" | O livro em português usa "aceptor-π"/"doador-π" (p. 363, 379–380). | p. 380 | Manter "π-receptor" se for a escolha do site, mas citar o sinônimo no conceito `pi-receptor`. |
| 11 | EntendaMelhor da âncora e da cena `spin`; código | "o mesmo parágrafo e a Tabela 10.5 dizem spin alto" / "o resto do parágrafo… confirmam". | O parágrafo da p. 365 não diz "spin alto" explicitamente; quem diz é a **p. 363** e a nota da Tab. 10.7 (p. 366). | "a p. 363, a Tab. 10.5 (p. 364) e a nota da Tab. 10.7 (p. 366) dizem spin alto". |
| 12 | Q4, alternativa correta, `porque` | "O OH⁻, com mais pares livres disponíveis e carga negativa, doa π mais que a água." | O livro só diz "maior tendência para doar π" (p. 380) e explica a água pela nota XIX. A justificativa é química razoável, mas sem página. | Encurtar para o que a fonte diz, ou citar outra fonte. |

### Detalhes

| # | Onde | Ponto | Sugestão |
|---|---|---|---|
| 13 | `JahnTeller` (1280 px, claro) | O rótulo "e_g" à direita dos níveis é **cortado** na borda do SVG (só aparece "e"). A frase "a distorção baixa a energia em δ₁" contradiz o saldo mostrado (−½ δ₁). | Recuar o rótulo ou alargar o viewBox; "baixa a energia em ½δ₁". |
| 14 | Legenda da cena `magnetismo` e conceito `momento-spin-only` | "os valores medidos ficam perto da curva só spin": Co²⁺ (4,1–5,2 contra 3,87) e Ni²⁺ (até 4,0 contra 2,83) não ficam (Tab. 10.3). | "na maioria dos íons"; o livro diz "para a maioria dos complexos" (p. 352). |
| 15 | Legenda da cena `geometrias` | "Δt … pequeno demais para emparelhar elétrons": absoluto; o livro diz "raros" e dá exemplos (p. 381). | "em geral pequeno demais". |
| 16 | EntendaMelhor da cena 7 | "alarga e desdobra bandas… como no [Cu(H₂O)₆]²⁺" sem página. A p. 385 traz o exemplo das duas bandas no Cr(II). | Citar p. 385 com o Cr(II), ou deixar para o módulo 11 com fonte. |
| 17 | Q1 e Q2, `fonte.dados` | "valor ainda a conferir na imagem da página". | Conferido: retirar (ver achado 6). |
| 18 | Mapa de fontes | "Leitura só no texto indexado, sem abrir PDF" e a lista de pendências. | Atualizar com esta conferência (é do bibliógrafo/coordenador). |

## Testes e controles plantados

Os controles do próprio teste (critério Δo × P invertido, fatores 0,4/0,6 trocados, √(n(n+1)), 3eσ + 4eπ, Jahn–Teller com t₂g "forte", cópia do JSON da 10.7) funcionam. Plantei erros **no JSON**, um de cada vez, restaurando depois de cada um (`cmp` idêntico no fim):

| Erro plantado no JSON | O teste reprova? |
|---|---|
| Co²⁺: Δo 8 400 → 8 500 | **não** |
| Ni²⁺: Δo 8 600 → 6 800 | **não** |
| Fe³⁺: Π 30 000 → 20 000 | **não** |
| série: troca NH₃ ↔ H₂O | **não** |
| série: OH⁻ π-doador → σ-doador | **não** |
| Tab. 10.3: Fe²⁺ observado 5,1–5,5 → 4,1–4,5 | **não** |
| Tab. 10.12: Cl⁻ eσ 5 700 → 5 800 | **sim** (Δo = 3eσ − 4eπ deixa de fechar) |

**Lacuna:** só Ti³⁺, Cr³⁺, Mn³⁺, Fe²⁺ e Co³⁺ da Tab. 10.6 estão escritos no teste; a série, os tipos de ligante e a coluna "observado" da 10.3 não têm proteção nenhuma, e todos aparecem na tela.

## Questões (refiz cada uma)

- **Q1** (Fe²⁺): 9 350 < 17 600 → spin alto, t₂g⁴e_g², 4 desemparelhados. Conferido (Tab. 10.6, imagem; p. 365: o Co³⁺ é o único aqua de spin baixo). Dicas levam à resposta. Nenhum distrator defensável.
- **Q2** (Mn³⁺): 15 800 < 28 000 → Δo < P, spin alto, t₂g³e_g¹, 4. Conferido; a nota de Jahn–Teller do Mn(III) confere (p. 385). Nenhuma lacuna ambígua.
- **Q3** (EECC d⁶ spin baixo): 6 × (−0,4) = −2,4 Δo = −12/5 (Tab. 10.7, imagem). O controle (−3 a 3, passo 0,2) alcança −2,4. Distratores comentados (−0,4 é o spin alto) conferem.
- **Q4** (OH⁻ × H₂O): abaixo da água por doar π com mais força (p. 380). Conferido; ver achado 12 sobre o `porque`. Nenhum distrator defensável.
- **Q5** (Jahn–Teller forte): Cu²⁺ d⁹ (F); Fe²⁺ spin alto (f); Cr³⁺ d³ e Ni²⁺ d⁸ (nenhum). Conferido com a tabela da p. 384. Nenhum distrator defensável.

## Visual, acessibilidade e navegador

- 7 cenas, todas com figura ou recurso; legendas de 29 a 42 palavras (≤ 50). Os 15 `<Termo>` usados existem; as 13 entradas novas de `conceitos.json` têm fonte com página e conferem (amostra: campo-cristalino, t2g-eg, spin-alto-baixo, delta-t, efeito-jahn-teller, pi-doador). Nenhuma imagem de `referencias/` no site: tudo é SVG gerado por código; as figuras de referência do mapa foram redesenhadas, não copiadas.
- **Fidelidade das figuras:** âncora (baricentro, −0,4/+0,6, barras de Δo e Π na mesma escala): fiel. Geometrias (tetraedro invertido, 4/9): fiel; quadrado plano, ver achado 4. OM: achado 5. Jahn–Teller (z na vertical, ½δ₁, ⅓/⅔δ₂): fiel à Fig. 10.29. Baricentro: achado 2.
- **Navegador** (Chromium, `dist/` de 13:31): sem rolagem lateral a 390 px; axe-core (WCAG 2.1 AA) **sem violações** nos dois temas; nenhum alvo de toque < 24 px nos 4 recursos; **console sem erros nem avisos**. Teclado: chip Co³⁺ → Enter, palpite → Enter, "Todos" → Enter, e o controle deslizante com setas (20 × → = +5 000 cm⁻¹) funcionam. d¹ (Ti³⁺): 532 nm absorvido, aviso do modelo d¹ visível.

## Pode publicar?

**Ainda não.** Nada crítico na química dos dados: as tabelas 10.3, 10.6, 10.7, 10.10 e 10.12, a série e a tabela de Jahn–Teller **conferem com a fonte na imagem**. Antes de `disponivel`: achados 1 a 6 (a âncora contradiz o livro no Co³⁺, figura do baricentro com legenda antiga e proporção errada, "e_g" com sublinhado, "Δ = Δo" no quadrado plano, OM sem níveis ligantes, avisos de "a conferir" que agora são falsos) e, de preferência, o 7 (testes).

## Para o Gabriel ver primeiro

1. **Achado 1** (Co³⁺ na âncora): decidir como a tela trata a exceção que o próprio livro aponta.
2. **A frase da p. 365** é mesmo erro de impressão/tradução do livro ("Quando Δo < Π … spin baixo é mais estável"): confirme na sua cópia e decida se vale comunicar à editora.
3. **Achado 4** (quadrado plano "Δ = Δo"): se o site deve mostrar algum fator para o quadrado plano, e com qual fonte.
4. **Achados 9 e 10** (Π × P; "aceptor-π" × "π-receptor"): escolha de notação e termo para o site todo.
5. **Achado 8** (F⁻ > H₂O no Cr³⁺ × série): se vale a nota.

## Pedidos ao coordenador

- Construtor/redator: achados 1–6 e 13–17. Bibliógrafo: retirar `conferir_na_imagem` (15 íons da Tab. 10.6, `cobre_amonia`, `quadrado_plana`) e atualizar o mapa de fontes. Construtor de testes: achado 7.
- Rodar `node ferramentas/auditar-ux.mjs campo` depois das correções (não rodei para não escrever em `auditoria-ux.md`).
