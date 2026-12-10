# Revisão independente: módulo 7, Redox, diagramas de Latimer e de Frost (formato visual)

Revisor: IA independente (mesma família do autor, com pontos cegos parecidos; o que protege o leitor é a página citada). Data: 10/12/2026.
Escopo: `src/data/redox.json`, `src/lib/redox.ts` e o teste, `src/content/inorganica/redox.mdx` (legendas e `EntendaMelhor`), as 8 entradas novas de `src/data/conceitos.json` (`modulo_principal: "redox"`), `src/content/questoes/redox-0*.json` e o texto dos 3 componentes (`src/components/redox/`). Os componentes não foram abertos no navegador.
Fontes: texto indexado do Miessler 5ª ed. (impressa = PDF − 15; linhas 19325–19600, p. 250–253; Apêndice p. 615 = PDF 630; p. 292 = PDF 307) e o texto indexado do CRC ("Electrochemical Series", PDF 1217–1227). **OCR nativo** (`ferramentas/ocr-pdf.js`) rodado no Miessler, PDF 265–266, e no CRC, PDF 1217.
`npm run testar`: 23 arquivos, **791 testes, todos passam**. Nenhum arquivo de conteúdo foi editado. O JSON usado nos controles plantados foi restaurado e conferido com `cmp` (idêntico à cópia).

## Resultado da amostragem (conferido com a fonte)

**Miessler (texto indexado; OCR nativo como segunda leitura):**
- Latimer do H, p. 250: 0 e −2,25 V (ácido); −0,828 e −2,25 V (base). Latimer do O, p. 250: 0,695 e 1,763 (ácido); −0,0649 e 0,867 (base). Nota III (H⁺/H₂ = 0 V). Conferido com a fonte. O OCR nativo lê os mesmos dígitos.
- Exemplo 8.1, p. 251: (2·0,695 + 2·1,763)/4 = 1,229, que o livro dá como 1,23 V. Conferido.
- Desproporcionamento do H₂O₂, p. 251: o livro diz que o par 0/−1 tem "tensão mais baixa" que o par −1/−2, logo o H₂O₂ desproporciona. A regra **E° da direita > E° da esquerda** está certa e não aparece invertida em nenhum arquivo do módulo (código, MDX, conceito, questões). Conferido. Ressalva: o livro mostra a regra só pelo exemplo e não a enuncia como regra geral (detalhe 21).
- Latimer do N em ácido, p. 251: 0,803; 1,07; 0,996; 1,59; 1,77; −1,87; 1,41; 1,275. O OCR nativo embaralha essa linha, mas o texto indexado está em ordem e **as somas fecham** com os pontos impressos: N₂O 1,77, NH₃OH⁺ 1,87 e N₂H₅⁺ 0,46 (p. 252); NH₄⁺ −0,815, NO 3,36, HNO₂ 4,36, N₂O₄ 5,42 e NO₃⁻ 6,22 (p. 615). Nenhum dígito invertido. Conferido.
- N₂O → NH₃OH⁺ = −0,05 V (p. 252); Fig. 8.4 (p. 251) e Fig. 8.5 (p. 252); argumento do Cu em HNO₃ com a ressalva cinética (p. 253): conferido.
- Cl₂ desproporciona em base, Fig. 8.37 (p. 292): conferido.
- "Ellingham" e "comproporcionamento" não aparecem no texto local. O `[PENDENTE_FONTE]` está certo.

**CRC (texto indexado):** conferi cada E° do JSON na Tabela 1 (alfabética) ou na 2/3:
- Cl: 1,35827; 1,611; 1,482; ClO⁻/Cl⁻ **0,81 (Tab. 1) e 0,841 (Tab. 2)**; 1,645; 1,570; 0,66; 0,76; 1,214; 1,47; 0,62; 1,189; 1,39; 0,36; 0,33. Conferido.
- Mn: −1,185; 1,5415; 1,224; 1,679; 1,507; 0,558; 0,595; 0,60; −1,56; 0,15; Mn₂O₃ 1,485. Conferido. A falta de MnO₂ ↔ Mn(OH)₃ em base também é real.
- Cr: −0,913; −0,407; −0,744; 1,232; −0,13; −1,48. Conferido.
- N (CRC): 1,766; 1,065; 1,42; 1,591; 0,983; 1,297; 0,934; 0,957; 0,803. Conferido. N₂/NH₃OH⁺ não aparece. O: 0,695; 1,229; −0,076; 0,401; 0,878; 1,776; −0,8277. Conferido.
- **Somas refeitas à mão:** os pontos de Frost do N, do Cl (ácido e base), do Mn e do Cr; os pontos derivados ClO⁻/Cl₂ = 2·0,841 − 1,35827 = 0,3237 e MnO₂/Mn³⁺ = 2·1,224 − 1,5415 = 0,9065; as verificações NO₃⁻/NO 0,9563, NO₃⁻/HNO₂ 0,9365, NO/N₂ 1,68, HNO₂/N₂O 1,293, ClO₃⁻/Cl₂ 1,4658, ClO₄⁻/Cl₂ 1,3867, ClO₃⁻/Cl⁻ (base) 0,6103, MnO₄⁻/Mn²⁺ 1,497, Cr³⁺/Cr −0,7443; H₂O₂: E° = 1,068 V, ΔG° = −206,1 kJ; base: 2(−0,0649) + 2(0,867) = 1,604 = 4·0,401; janela: 1,229 − 14·0,05916 = 0,401. Conferido. Uma conta errada: HClO₂/Cl⁻ (detalhe 15).
- **Página impressa do CRC:** o OCR nativo da PDF 1217 também não mostra número de página, só "© 2000 by CRC PRESS LLC". O texto indexado traz rodapés vizinhos: "8-14" no fim da PDF 1209, "8-15" na PDF 1210 e "8-35" na PDF 1231. Daí a seção ficaria em **8-21 a 8-31 ou 8-22 a 8-32 (±1)**. É inferência e não entra na tela. O `[PENDENTE_FONTE]` deve ficar até alguém olhar o livro físico.

## Achados

### Corrigir antes de publicar

| # | Onde | O que diz | O que a fonte diz | Sugestão |
|---|---|---|---|---|
| 1 | Q1 (`redox-01.json`), 1ª dica × `porque` da alternativa certa | Dica: "ΔG° = −F·nE°, em relação ao estado de referência. Qual extremo do eixo significa energia mais baixa?". `porque`: "nE° é **proporcional** a ΔG° de formação a partir da referência". | O eixo do Frost vale nE° = **+ΔG°(formação da espécie a partir da referência)/F**. A forma ΔG° = −nFE° só vale para a **redução da espécie até a referência** (Miessler p. 251–252). Com a dica ao pé da letra, o NO₃⁻ (nE° = 6,229) teria o ΔG° mais negativo e o aluno marcaria o **distrator** "NO₃⁻". **A dica leva ao erro.** | Reescrever a dica: "a altura do ponto é ΔG° para formar a espécie a partir do N₂, dividida por F: quanto mais baixo, mais estável". Dizer o mesmo no JSON (`convencoes.frost`, "= ΔG°/(−F)") e no MDX (cena latimer-frost, "nE° = ΔG°/(−F) por átomo"), dizendo **qual** ΔG°. |
| 2 | `descricao` da âncora no MDX ("quanto mais íngreme a reta entre dois pontos, mais oxidante é o par"); nota da âncora e fim do `LatimerParaFrost` ("Inclinação de cada trecho = E° da etapa"); legenda da âncora | Lido como inclinação **visual**, num eixo x **decrescente**. | Δ(nE°)/Δ(estado de oxidação) = E° está certo (Miessler p. 252, N₂O → NH₃OH⁺). Mas no eixo invertido da Fig. 8.4, um E° positivo aparece como reta que **desce** para a direita. E a reta mais íngreme do N é a N₂–NH₃OH⁺, com E° = **−1,87 V**, um par redutor. **Induz erro conceitual.** | "E° = Δ(nE°) ÷ Δ(estado de oxidação). Quanto mais a reta sobe em direção ao lado oxidado (à esquerda), mais oxidante é o par." Usar esta frase na descrição, na nota e no fim da escada. |
| 3 | MDX, Entenda melhor da âncora ("no alto e à esquerda é bom oxidante; no alto e à direita, bom redutor *(p. 252)*"); conceito `diagrama-de-frost` ("pontos altos à esquerda indicam bons oxidantes", p. 251–252) | Atribuído à p. 252. | As p. 251–253 não dizem isso. Falam de inclinação e do exemplo do Cu, não de "canto" do diagrama. **A fonte não diz isso.** A ideia está quimicamente certa para o eixo do Miessler, mas depende da orientação do eixo (muitos livros desenham o eixo crescente, como a própria tela avisa). | Tirar a página ou trocar pela ideia que o livro dá (inclinação, p. 252–253). Se a heurística ficar, dizer "neste eixo, com o oxidado à esquerda" e procurar uma fonte com página. |
| 4 | JSON `convencoes.potencial`; MDX (comentário e Entenda melhor da âncora: "1 bar"); conceito `potencial-padrao-de-reducao` ("1 bar") | E° a 298,15 K, **1 bar**. | O cabeçalho do CRC diz "298.15 K (25 °C), e a pressão de **101.325 kPa (1 atm)**" (PDF 1217). **Diverge** da fonte citada. O efeito no E° é desprezível nestes números, mas a convenção declarada não é a da fonte. | Escrever "1 atm (101,325 kPa), como no CRC; a IUPAC hoje usa 1 bar, diferença desprezível aqui", ou citar uma fonte para 1 bar. |

### Conferir pelo Gabriel

| # | Onde | Ponto | Fonte | Sugestão |
|---|---|---|---|---|
| 5 | Estrutura do MDX × contrato e `UX_VISUAL.md`, regra 4 | O `LatimerParaFrost` aparece **três vezes** (N, Mn, Cl em base). O contrato pedia, para a cena 4, "sem repetir: cartão de resultado e tabela". Na cena "ph", a legenda diz "compare com o cloro em ácido", mas a figura só mostra o meio básico. A âncora já tem "Sobrepor o outro meio", que mostra exatamente isso. Na cena do Mn, o título diz "quem fica acima da reta", mas a escada **não desenha a reta** entre as vizinhas. | — | Manter a escada só na cena 2. Na cena 4, uma tabela ou cartão enxuto com os vereditos (Mn³⁺, MnO₂, H₂O₂), com a reta desenhada. Na cena 5, a âncora com Cl e "sobrepor" ligado (ou uma figura pequena com as duas linhas, como a Fig. 8.37). |
| 6 | Pontos calculados no `LatimerParaFrost` | Na linha do Latimer da escada, os E° derivados (MnO₂/Mn³⁺ 0,907; ClO⁻/Cl₂ 0,324) aparecem **sem asterisco nem aviso**, como se fossem de tabela. Só o círculo muda de classe, sem legenda. A âncora faz certo ("*" e "calc."). | JSON `tipo: "derivada"` | Repetir na escada o "*" e a nota da âncora ("etapa calculada a partir de duas semirreações do CRC"). |
| 7 | Q5, `porque` da 3ª alternativa | "O que depende do pH são os pares com oxigênio, como HClO/ClO⁻." | HClO/ClO⁻ é par **ácido-base**, não par redox. O par que muda é HClO/Cl₂ (ácido) × ClO⁻/Cl₂ (base). **Induz confusão.** A alternativa certa também diz "o par ClO⁻/Cl₂ … em ácido consome H⁺", mas em ácido a espécie é o HClO. | "…como HClO/Cl₂ (ácido), que em base vira ClO⁻/Cl₂." |
| 8 | Conceito `equacao-de-nernst`: fonte "CRC, Electrochemical Series" | A seção do CRC traz tabelas de E°, não a equação de Nernst (busquei "Nernst" no texto: nada). **A fonte não diz isso.** O fator 0,05916 é cálculo com R e F do CODATA (conferido). | CRC PDF 1217–1227 | Citar uma fonte com página para a equação (ou deixar `[PENDENTE_FONTE]` na equação e CODATA no fator). |
| 9 | Páginas do CRC (todas `[PENDENTE_FONTE]`) | Nenhuma página foi inventada: conferido. Mas o cartão da âncora mostra o texto bruto "[PENDENTE_FONTE]" no campo de fonte, e a nota sob o gráfico diz só 'CRC Handbook, "Electrochemical Series"', sem "página pendente". | Rodapés vizinhos sugerem 8-21 a 8-31 (±1); o OCR da PDF 1217 não mostra o número | Na tela, trocar o marcador por "página pendente". Quem tiver o livro físico confirma a página (provável 8-21). |
| 10 | Q1 × contrato | O contrato pedia 2 questões "qual espécie é o oxidante mais forte". A Q1 pergunta "a mais estável". É coerente e boa, mas só a Q2 lê o oxidante. | — | Aceitar e registrar no contrato, ou trocar a Q1. |
| 11 | Cena "ph", legenda | O MDX deixa claro que o ponto ClO⁻ é calculado e que o veredito não muda com 0,81 ou 0,841 (refiz: a reta passa por −0,517 ou −0,548 V em x = 0; o Cl₂ fica acima nos dois casos). | CRC Tab. 1 e 2 | Nada a corrigir. Só confirmar se 0,841 (Tab. 2) é a escolha preferida. |
| 12 | MDX, cena "agua", legenda | "**Espécie** acima da faixa oxida a água." | O que se compara com a faixa é o E° de um **par**; quem oxida é a forma oxidada (o componente já diz isso certo). | "Par acima da faixa: a forma oxidada oxida a água; abaixo: a forma reduzida reduz a água." |

### Detalhes

| # | Onde | Ponto | Sugestão |
|---|---|---|---|
| 13 | MDX, Entenda melhor da âncora; `docs/fontes/redox.md`; JSON `verificacoes[].nota` | "batem com o gabarito em até 0,006 V". NO₃⁻: 6,229 − 6,22 = **0,009 V** (o teste já usa < 0,01). | "em até 0,009 V". |
| 14 | Q2, 3ª dica | "Compare as **seis** inclinações": seis pontos dão **cinco** segmentos. | "cinco". |
| 15 | JSON, Cl ácido, verificação HClO₂/Cl⁻ | soma 1,5635: o certo é (2·1,645 + 1,611 + 1,35827)/4 = **1,5648** (dif. −0,005, ainda fecha com 1,570). | Corrigir o número. |
| 16 | JSON `_leia`, fontes da água e mapa de fontes | "PDF 1218–1227": a seção começa na **PDF 1217** (cabeçalho e Tabela 1). | "PDF 1217–1227". |
| 17 | JSON `convencoes.desproporcionamento` | Ainda diz "ATENÇÃO: o contrato do módulo escreve o inverso". O contrato já foi corrigido. | Tirar a frase velha (a regra certa fica). |
| 18 | `redox.test.ts`, nome do teste "…Cr₂O₇²⁻/Cr³⁺ convive" | A asserção espera `'oxida-a-agua'` (1,232 > 1,229). O nome contradiz o teste. | "…Cr₂O₇²⁻/Cr³⁺ fica no limite (3 mV acima)". |
| 19 | Conceito `potencial-padrao-de-reducao` | Não é usado em nenhum `<Termo>` do MDX. | Usar na âncora ou na cena da água. |
| 20 | Âncora, Mn em ácido | O MnO₂ aparece como "calc." porque a etapa vizinha MnO₂/Mn³⁺ é derivada, mas a altura dele sai igual pela MnO₂/Mn²⁺ direta (1,224): −2,37 + 2,448 = 0,078. O aviso é conservador, não é erro. | Opcional: só o Mn³⁺–MnO₂ tracejado. |
| 21 | Regra do desproporcionamento citada como "Miessler p. 251" | O livro mostra a regra pelo H₂O₂ (p. 251) e pelo Cl₂ (p. 292), sem enunciá-la como regra geral. | "regra que o livro mostra com o H₂O₂ (p. 251)". |
| 22 | Contrato, seção 4 | A cena 2 ("por que nE°") foi fundida na cena de construção, como Entenda melhor (texto conferido com o Exemplo 8.1, p. 251). **Aceitável**: o nE° não tem figura própria e está bem explicado ali. O comentário do MDX registra a decisão. | Registrar no contrato. |

## Testes e controles plantados

`npm run testar`: 791 passam. Os três controles do próprio teste (sinal de −1,87; troca de vizinhos HNO₂/NO; troca dos E° do H₂O₂) funcionam. Plantei erros no JSON, um de cada vez. Com "coerente", alterei o E° **e** os pontos `frost`, como faria um bibliógrafo que lesse o dígito errado. Restaurei depois de cada um e conferi com `cmp`.

| Erro plantado | O teste reprova? |
|---|---|
| N₂/NH₃OH⁺ −1,87 → −1,78 (só o E°) | **sim** (5 testes) |
| N₂/NH₃OH⁺ −1,87 → −1,78 (coerente) | **sim** (valores do livro) |
| Cr₂O₇²⁻/Cr³⁺ 1,232 → 1,322 (só o E°) | **sim** (frost do JSON) |
| Cr₂O₇²⁻/Cr³⁺ 1,232 → 1,322 (coerente) | **não** |
| HClO₂/HClO 1,645 → 1,465 (coerente) | **sim** (soma ClO₃⁻/Cl₂ × CRC) |
| ClO₂⁻/ClO⁻ 0,66 → 0,06 (coerente) | **sim** (soma ClO₃⁻/Cl⁻ × CRC) |
| ClO₄⁻/ClO₃⁻ 1,189 → 1,198 (coerente) | **não** |
| Mn²⁺/Mn −1,185 → −1,158 (coerente) | **não** |
| MnO₄⁻/MnO₂ 1,679 → 1,697 (coerente) | **não** |
| CrO₄²⁻/Cr(OH)₃ −0,13 → −0,31 (coerente) | **não** |
| O₂/H₂O 1,229 → 1,292 | **sim** (3 testes) |

**Lacuna:** o N, o O, a água e o Cl₂…ClO₃⁻ estão protegidos (livro ou soma do CRC). **Mn (todos), Cr₂O₇²⁻, CrO₄²⁻ e ClO₄⁻ não estão:** um dígito trocado, copiado igual para o `frost`, passa. O teste "o modelo reproduz o frost do JSON" só confere uma conta consigo mesma. Sugestões ao construtor: um teste "valor = CRC" para cada E° exibido; somas contra MnO₄⁻/Mn²⁺ 1,507 (dif. ≤ 0,011), ClO₄⁻/Cl₂ 1,39 e ClO₄⁻/Cl⁻ 1,389. As questões também não leem o JSON: um número mudado no JSON não reprova a questão que o repete.

## Questões (refiz cada conta)

- **Q1**: NH₄⁺ (−0,815) é o ponto mais baixo. Resposta conferida e nenhum distrator é defensável, **mas a 1ª dica leva ao distrator NO₃⁻** (achado 1).
- **Q2**: (9,707 − 7,329)/2 = 1,189; (7,329 − 4,901)/2 = 1,214; (4,901 − 1,611)/2 = 1,645; 1,611; 1,358. A resposta HClO₂/HClO (1,645) confere e nenhum distrator é defensável. Só "seis" → "cinco" (detalhe 14).
- **Q3**: 1,763 > 0,695, E° = 1,068 V, ΔG° = −2 × 96 485 × 1,068 = −206,1 kJ. Conferido. O distrator "regra invertida" está bem escrito.
- **Q4**: N₂O 1,77; NO 1,77 + 1,59 = 3,36; NH₃OH⁺ 0 − (−1,87) = 1,87; N₂H₅⁺ 1,87 − 1,41 = 0,46. Bate com o livro (p. 252 e p. 615). As dicas levam à resposta.
- **Q5**: retas em x = 0: base (0,3237 − 1,358)/2 = −0,517 V; ácido (1,611 − 1,358)/2 = +0,127 V. Conferido. Corrigir o "HClO/ClO⁻" (achado 7).

## Verificação visual

- Legendas: todas com menos de 50 palavras e com frase de ação. Os 7 `<Termo>` usados existem em `conceitos.json` (`visual-integridade` passa). Não há links para outros módulos.
- Nenhuma imagem de `referencias/` foi copiada: os três componentes desenham em SVG a partir do modelo.
- Fidelidade conceitual: o eixo x decrescente segue a Fig. 8.4, e a tela avisa. Os pontos do N batem com a figura. A reta tracejada entre as vizinhas e o veredito saem do modelo, e a regra e a geometria concordam em todos os elementos (o teste confere). A faixa da água tem as retas certas e um aviso honesto: "não interpolamos entre pH 0 e 14". O problema é o texto sobre "inclinação" e "íngreme" (achado 2).
- Mn em base: não é oferecido, e a tela diz o porquê. Lacuna nunca vira número: conferido no modelo (`E: null`, segmentos, `desproporciona: null`) e no teste.
- **Não conferido:** navegador (teclado, toque, 390 px, tema escuro, console). Os componentes não foram abertos. Pela leitura do código: botões com nome, `role="img"` sem foco dentro (escada e água), tabindex móvel na âncora, sem `<select>` nem campo de texto, `faixaDoEixo` protegida contra lista vazia.

## Pode publicar?

**Ainda não.** Corrigir os achados 1 a 4 (texto curto em 4 ou 5 arquivos). Depois o Gabriel decide os itens 5 a 12. Números e contas: conferidos com a fonte, sem inversão de dígitos. A regra do desproporcionamento está certa em todo lugar.

## O Gabriel deve ver primeiro

1. Q1, 1ª dica: o sinal de ΔG° leva ao distrator (achado 1).
2. "Inclinação = E°" e "mais íngreme = mais oxidante" num eixo invertido (achado 2). Vale olhar a Fig. 8.4 ao lado da tela.
3. Estrutura das cenas: a escada repetida três vezes e a cena do pH sem o meio ácido (achado 5).
4. Convenção de pressão: 1 bar (texto) × 1 atm (CRC) (achado 4).
5. Página impressa da "Electrochemical Series" no livro físico (provável 8-21 a 8-31) e a edição real do CRC local (rodapé © 2000).
