# Revisão independente: módulo 6, Sólidos iônicos e teoria de bandas (formato visual)

Revisor: IA independente (mesma família do autor, com pontos cegos parecidos; o que protege o leitor é a página citada). Data: 10/12/2026.
Escopo: `src/data/solidos-ionicos.json`, `src/lib/solidos-ionicos.ts` e o teste, `src/content/inorganica/solidos-ionicos.mdx` (legendas e `EntendaMelhor`), as 11 entradas novas de `src/data/conceitos.json`, `src/content/questoes/solidos-ionicos-0*.json` e o texto dos 4 componentes (sem abrir no navegador).
Fontes: texto indexado do Miessler 5ª ed. (impressa = PDF − 15) e do CRC. **Também rodei o OCR nativo (`ferramentas/ocr-pdf.js`) nas páginas PDF 237, 238, 239, 240 e 244 do Miessler**, uma segunda leitura, independente do texto indexado, que lê os dígitos na ordem certa.
`npm run testar`: 22 arquivos, **731 testes, todos passam**. Nenhum arquivo de conteúdo foi editado; o JSON usado nos controles plantados foi restaurado e conferido com `cmp`.

## Resultado da amostragem (conferido com a fonte)

**Miessler (texto indexado + OCR nativo):**
- Tab. 7.2, p. 225 (PDF 240), lida pelo OCR nativo sem inversão: NaCl 1,74756; CsCl 1,76267; blenda 1,63805; wurtzita 1,64132; CaF₂ 2,51939: **conferido com a fonte** (os cinco). **Rutilo: o livro imprime 2,3850** (o mesmo número da leitura invertida). O `[PENDENTE_FONTE]` pode cair (ver achado 9).
- LiF, p. 223: 161; 79; 520; −328; −1050; −618: conferido (OCR nativo e soma).
- RbCl, p. 225: 689; −358; −316; 15: conferido. ρ = 30 pm; "dobram para 2 e 1, quadruplicam para 2 e 2"; ΔnRT −4,95 (AB) e −7,43 (AB₂), p. 224: conferido.
- Tab. 7.1, p. 222: limites 0,414 / 0,732 / 1,00 e NC 4/6/8/12 com os exemplos: conferido.
- Tab. 7.3, p. 229: Si 1,110; Ge 0,664; α-Sn 0,08; GaP 2,272; GaAs 1,441; ZnS 3,80: conferido.
- Estruturas (p. 219–221): NaCl 6:6, CsCl cúbico simples (nota II), blenda (metade dos buracos tetraédricos), wurtzita mais rara, fluorita (8 F⁻ nos buracos tetraédricos), antifluorita (Li₂O), rutilo NC 6 e 3: conferido.
- CsCl 167 e 202 pm, distância de 356 pm (p. 220); CsF 119/181 = 0,657; Na⁺ 113 (NC 4) e 116 (NC 6); ZnS 74/170 = 0,435; CaF₂ 0,97; "cerca de dois terços": conferido, **mas na p. 223, não na 222** (achado 3).
- Bandas (p. 227–228): n orbitais → banda; definições de valência e condução; isolante; condutor; "aproximadamente 2 eV ou menos" (p. 228); metais perdem condutância com T e semicondutores ganham (p. 228); densidade de estados (p. 228, Fig. 7.15): conferido.
- Defeitos (7.6, p. 237): vazio ≈ 1 em 10 000 perto da fusão; autointerstícios menos numerosos e com distorção em algumas camadas; substituição Ni–Cu; deslocamentos de borda e em espiral: conferido. **O Miessler não usa os termos Schottky e Frenkel** (confirmado).
- Solubilidade, p. 225: LiF e CsI menos solúveis que LiI e CsF: conferido ("tamanhos parecidos" é paráfrase aceitável de "dois pequenos ou dois grandes").

**CRC (texto indexado, número de página pelo rodapé):**
- Lattice Energies: LiF 1030/1049; NaCl 769/790; CsCl 657/670; CaF₂ 2640/2651, **p. 12-24** (rodapé "12-24" ao fim da PDF 1967); fórmula da correção (n/2 − 2)RT, **p. 12-22** (rodapé ao fim da PDF 1965): conferido.
- Seção 5: Ca(g) 177,8 e Cl(g) 121,301, p. 5-1; Na(g) 107,5, p. 5-3; CaF₂ −1228,0, p. 5-10; ClNa −411,2, p. 5-11: conferido. **F(g) 79,38 está na p. 5-2**, não na 5-1 (achado 6).
- Seção 10: AE F 3,401189 e Cl 3,612724, p. 10-147; EI Na 5,13908, Ca 6,11316 e 11,87172, p. 10-178: conferido.
- Glossário "Defect", **p. 2-43** (rodapé ao fim da PDF 102): conferido.
- Contas: 5,13908 × 96,485332 = 495,85; 3,612724 × … = 348,57; 589,83 + 1145,45 = 1735,28; 2 × 328,16 = 656,33; rede do NaCl −787,27; rede do CaF₂ −2643,51; U equivalente 789,75 (dif. 0,25) e 2647,2 (dif. 3,8): conferido.

**Páginas do CRC: o que é firme e o que é frágil.** O texto indexado traz o número impresso de cada página. Na Seção 10, na 12 e no glossário ele fica sempre no fim da página, e a numeração é contínua: 12-22, 12-24, 10-147, 10-178 e 2-43 são **firmes**. Na Seção 5 o número muda de lugar: fica no fim da página de 5-1 a 5-3 e no começo a partir da 5-8. A sequência das PDF 838 a 848 fecha com os dois jeitos, mas **5-1, 5-2, 5-3, 5-10 e 5-11 são as mais frágeis (±1)** e merecem um olhar na imagem. Os avisos "página inferida" do 2-43 e do 12-24 podem ser trocados por "conferida pelo rodapé do texto indexado".

## Achados

### Corrigir antes de publicar

| # | Onde | O que diz | O que a fonte diz | Sugestão |
|---|---|---|---|---|
| 1 | Defeitos: `DefeitosEmCristal.svelte` (texto e desenho), `redeComDefeito` e o teste, a `descricao` do MDX, `conceitos.json` (defeito-de-schottky), JSON `defeitos` | O desenho e o texto do componente mostram Schottky como **um par cátion–ânion** que vai para a superfície (dois vazios, carga zero). A `descricao` do MDX e o conceito dizem que **um íon** sai e deixa **uma** vacância. O comentário do modelo e o teste atribuem o par e a neutralidade ao "CRC, p. 2-43". | O CRC (p. 2-43) diz só: "vacância onde o átomo foi para a superfície" **ou** "átomo da superfície que foi para um interstício". Não fala de par nem de neutralidade. O próprio JSON marca a versão iônica estequiométrica como `[PENDENTE_FONTE]`. **A fonte não diz isso.** | Escolher uma versão e usar a mesma em todo lugar. Ou se traz fonte com página para o par (West, Shriver; o Gabriel decide), ou o desenho e o texto seguem só a frase do CRC. Tirar "CRC p. 2-43" do comentário que justifica o par. |
| 2 | Q2 (`solidos-ionicos-02.json`) × modelo (`PRE_REQUISITOS`) | A questão aceita só uma ordem: sublimação → dissociação → ionização → afinidade → rede. | O modelo e a escada da cena deixam sublimação e dissociação livres (1 e 2 sem pré-requisito) e deixam a ionização vir antes da dissociação. A Q2 reprova, então, ordens que a própria escada da página aceita: dissociação → sublimação → … e sublimação → ionização → dissociação → …. Pela lei de Hess as duas estão certas (o próprio comentário do modelo diz isso). **Alternativa defensível.** | Aceitar toda ordem que respeite os pré-requisitos, ou trocar os alvos de "1ª…5ª etapa" por papéis ("levar a átomos gasosos", "formar íons", "formar a rede"), ou dizer no enunciado "na ordem do Miessler (p. 223)". A 1ª dica já trata as duas primeiras etapas juntas. |
| 3 | JSON `fonte_raio` (Na⁺, Zn²⁺, S²⁻, Cl⁻), `raios_exemplos`, `relacao_raio_prevista` do CaF₂; MDX (Entenda melhor da âncora e da cena "estruturas"); Q5 (`referencia`); conceito `relacao-de-raio`; **a ficha da âncora mostra a página na tela** | "Exemplo 7.2, p. 222", "Exercício 7.3, p. 222", "dois terços (p. 222)", CsF "p. 222". | Exemplo 7.2, Exercício 7.3, "cerca de dois terços" e CsF ficam na **p. 223** (PDF 238, cabeçalho "| 223"; confirmado pelo OCR nativo). Só a Tab. 7.1 fica na p. 222. **Página errada.** | Trocar por p. 223 em todos esses lugares. |
| 4 | JSON `estruturas[ZnS-blenda].relacao_raio_prevista` (`"0,225–0,414", nc 4`) e MDX, cena "estruturas" | O JSON grava a previsão da regra para o ZnS como NC 4, com um limite (0,225) sem fonte, num campo de dado. O MDX diz "ZnS, 74/170 = 0,435, perto do limite de 0,414; o texto não explica por que a blenda tem coordenação 4". | O livro (p. 223) diz que as duas razões do ZnS (0,435 e 0,518) **preveem NC 6**, que o experimento mostra NC 4 e que o ZnS é "muito covalente em vez de iônico". A regra **falha** no ZnS, e o livro aponta o motivo. **Diverge.** | No JSON, registrar "previsto 6, observado 4 (p. 223)" e tirar o 0,225 do campo de dado. No MDX: "a razão prevê 6, mas a blenda tem 4; o livro lembra que o ZnS é bem covalente (p. 223)". É um bom exemplo de "o erro também se ensina". |

### Conferir pelo Gabriel

| # | Onde | Ponto | Fonte | Sugestão |
|---|---|---|---|---|
| 5 | Q4, `porque` da 3ª alternativa | "Banda cheia só impede a condução a 0 K." | O Miessler (p. 227) diz que isolante tem banda cheia e lacuna grande, que **impede** o movimento dos elétrons; só o semicondutor é "isolante em temperaturas muito baixas" (p. 228). Tomada no geral, a frase induz o erro "todo isolante conduz acima de 0 K". | "Com lacuna pequena, a banda cheia só impede a condução perto de 0 K." |
| 6 | JSON `born_haber[CaF2].passos[2].fonte` e MDX, cena "rede-e-carga" | F(g) 79,38 citado na "p. 5-1". | No texto indexado o F(g) está na PDF 839, que é a **5-2**. **Página provavelmente errada** (Seção 5 é frágil, ver acima). | Trocar por 5-2 depois de olhar a imagem. |
| 7 | Legenda da cena "rede-e-carga" × Entenda melhor da cena "born-haber" | A legenda diz "com cátion 2+, a rede libera mais de três vezes a energia" (2643/787 = 3,4, conferido). A janela anterior diz que "as energias dobram para cargas 2 e 1" (p. 224). | As duas frases estão certas, mas o aluno vê "dobra" e "mais de três vezes" sem explicação. O fator a mais vem da constante de Madelung (2,519 contra 1,748) e da distância. | Meia frase no Entenda melhor: "a carga dobra; o resto vem da geometria (M) e da distância". |
| 8 | `docs/fontes/solidos-ionicos.md` (divergência "Na⁺ 113/116 … não os de Shannon (99/102 pm)") | O mapa diz que os raios do Apêndice B-1 não são os de Shannon. | O Miessler (p. 39–40, PDF 54–55) diz que a Tab. 2.9 e o Apêndice B-1 trazem os **"raios cristalinos" de Shannon** (os iônicos antigos + 14 pm nos cátions). 116 pm é o raio cristalino de Shannon do Na⁺ com NC 6. **A divergência registrada não existe.** O contrato pedia "raios de Shannon com a coordenação", o que fica atendido. | Corrigir o mapa (é do `bibliografo`) e, se quiser, escrever "raio cristalino de Shannon" na ficha. Atenção também ao Cs⁺ 202 pm: o livro chama de "raio médio" e **não diz a coordenação**; o JSON (`raios_exemplos`) põe "NC 8", o que é inferência. |
| 9 | JSON `madelung[TiO2-rutilo]` | `[PENDENTE_FONTE]`. | O OCR nativo lê "TiO₂ (rutila) 2,3850" na Tab. 7.2, p. 225. | Registrar 2,3850 (definição de Quane, citada pelo livro) depois de olhar a imagem, ou manter pendente por decisão. |
| 10 | Frenkel: JSON `defeitos[Frenkel]`, conceito `defeito-de-frenkel`, comentário do modelo | "o par vazio + autointersticial", com o comentário "Miessler chama o par de…, p. 237". | O Miessler (p. 237) trata vazio e autointerstício **separados**, sem juntá-los num par, e não usa o termo Frenkel. A definição do CRC basta. **A fonte não diz isso.** | Tirar "par vazio + autointersticial" ou apresentar como ligação nossa ("no vocabulário do Miessler, seria…"). |
| 11 | MDX, cena "bandas", e Q4 (`resolucao`), JSON `classe` do ZnS | "ZnS 3,8 (semicondutor de lacuna larga)", logo depois de "lacuna de 2 eV ou menos: semicondutor". | A Tab. 7.3 (título "Semicondutores") inclui ZnS 3,80 e GaP 2,272, acima dos "2 eV" da p. 228. "Lacuna larga" é rótulo nosso, sem página. A tensão está no próprio livro. | Dizer isso na tela: "o livro lista o ZnS entre os semicondutores, mesmo com lacuna acima de 2 eV". O modelo já evita inventar um corte para "isolante", o que é bom. |
| 12 | Estrutura do MDX × contrato e `UX_VISUAL.md` | São 6 cenas. Relação de raio, Madelung e solubilidade/HSAB (cenas 3, 4 e 6 do contrato) ficaram só em "Entenda melhor", sem figura. A âncora (`CelulaExplodida`) e o `BornHaber` aparecem **duas vezes** cada (regra 4: "sem recurso repetido"), e cada `BornHaber` tem os três botões de sal. | — | Decidir se a 2ª célula (CaF₂) e a 2ª escada viram botões dentro da primeira, liberando espaço para uma figura leve de relação de raio (régua 0,414/0,732 com NaCl, CsCl, ZnS e CaF₂) ou de Madelung (barras). |

### Detalhes

| # | Onde | Ponto | Sugestão |
|---|---|---|---|
| 13 | MDX, "Para ir além" | Diz "perovskita, espinélios: Miessler cap. 7, p. 233–244". No texto do cap. 7, "espinélio" não aparece e a perovsquita só aparece num problema (p. 244). **A fonte não diz isso.** | Tirar os espinélios ou citar outra fonte. |
| 14 | MDX, convenção de sinal | "O CRC tabula o valor positivo… (p. 12-24)": a definição de ΔH_L está na **p. 12-22**; a p. 12-24 tem só a tabela. | Citar 12-22 para a definição. |
| 15 | Conceito `banda-de-conducao` | "vazia (ou parcialmente cheia)": o livro (p. 227) diz só "vazia". | Tirar o parêntese ou apoiar com a p. 227 (orbitais parcialmente preenchidos). |
| 16 | Q3 | Contrato: "slider/leitura". Saiu múltipla escolha, que não é "pergunta como ação". O `dados` cita o **contrato** como fonte da fórmula de Hückel. | Citar Miessler p. 227 (cadeia linear, n − 1 nós) e Exercício 7.5, p. 228 (cadeia de H de Hoffmann), e dizer que a fórmula fechada é cálculo do modelo. Considerar um slider de N. |
| 17 | Q4 × contrato | O contrato previa Schottky × Frenkel (AgBr/NaCl); saiu "semicondutor e temperatura". É coerente, porque os exemplos estão `[PENDENTE_FONTE]`. | Registrar a troca no contrato. |
| 18 | JSON `defeitos[vazio].exemplo` | "átomos faltantes em **metais** perto da fusão": o livro diz "átomos", sem falar de metais. | "átomos faltantes perto da fusão". |
| 19 | Entenda melhor (sinal) | O Miessler também usa o sinal inverso na p. 225 (RbCl: "689, −entalpia de rede"). | Pode servir de exemplo de que até o mesmo livro troca o sinal; opcional. |

## Testes e controles plantados

`npm run testar`: 731 passam. Plantei 10 erros no JSON, um de cada vez (todos restaurados; `cmp` confere o JSON com a cópia):

| Erro plantado | O teste reprova? |
|---|---|
| sublimação do Na 107,5 → 170,5 (dígitos trocados) | **sim** |
| Madelung do NaCl 1,74756 → 1,74657 | **sim** |
| LiF −1050 → −1005 | **sim** (2 testes) |
| ΔfH do CaF₂ −1228,0 → −1282,0 | **sim** |
| Madelung da blenda 1,63805 → 1,50836 | **não** |
| lacuna do GaAs 1,441 → 1,144 | **não** |
| rede do RbCl 689 → 986 | **não** |
| raio do Na⁺ 116 → 611 | **não** |
| U_BFHC do LiF no CRC 1049 → 9401 | **não** |
| tolerância do ciclo 5 → 500 kJ/mol | **não** |

Os controles do próprio teste (⅛ → ¼; sinal da afinidade) funcionam. **Lacuna:** Madelung da blenda, da wurtzita e do CsCl no cartão, lacunas além de Si e Ge, raios, RbCl, a tabela `crc_lattice` e o valor da tolerância não são conferidos contra o livro. Um dígito invertido do OCR passaria nesses campos. Sugestão ao construtor: um teste "valor = livro" para cada número exibido (como já existe para NaCl, CsCl e CaF₂) e fixar `tolerancia_kj_mol ≤ 5`.

## Itens que o pedido destacou

1. **Dígitos invertidos:** nenhum número do JSON está invertido. Conferi Madelung (6), LiF (6), RbCl (4), Tab. 7.3 (6), ΔnRT, ρ, razões de raio e raios pelo OCR nativo, por soma ou pelo valor clássico. A única pendência que dá para resolver é o rutilo (2,3850).
2. **Páginas do CRC:** firmes 12-22, 12-24, 10-147, 10-178 e 2-43. Frágeis 5-1, 5-3, 5-10 e 5-11. **Errada provável:** 5-1 → 5-2 para o F(g).
3. **Frases sem apoio:** achados 4 ("o texto não explica"), 10 (par de Frenkel), 11 ("lacuna larga"), 13 (espinélios) e 1 (par de Schottky).
4. **Testes que nunca reprovam:** ver tabela acima (6 de 10 erros plantados passam).
5. **Convenção de sinal:** declarada na tela. A escada mostra a etapa da rede com sinal (−787). O quadro final diz "energia de rede (liberada…): 787 kJ/mol". A legenda diz "mostrada aqui como energia liberada", e o Entenda melhor compara Miessler (negativa) e CRC (positiva). Conferido com a fonte (p. 223; CRC p. 12-22).
6. **Schottky/Frenkel:** Frenkel segue o CRC. Schottky **não** segue o CRC no desenho (achado 1).
7. **Q2:** valores e soma conferidos (+376,07; −787,27; 790), mas a ordem única contradiz o modelo (achado 2). **Q3:** coerente com `bandasDeHuckel` (largura 4|β|cos(π/(N+1)) → 4|β|; N = 2 → 2|β|); resposta certa, nenhum distrator defensável.

**Q1** e **Q5**: resolução conferida (Ca 8 × ⅛ + 6 × ½ = 4, F 8; 0,97 entre 0,732 e 1,00 → NC 8). As dicas levam à resposta e nenhum distrator é defensável (corrigir só a página da Q5, achado 3).

## Verificação visual

- Legendas: todas com menos de 50 palavras e com frase de ação. Os 14 `<Termo>` usados existem em `conceitos.json`. Os links para os módulos 4 e 5 usam `caminho()`.
- Nenhuma imagem de `referencias/` foi copiada: os quatro componentes desenham em SVG a partir do modelo.
- Fidelidade conceitual: a célula da âncora (Cl⁻ em vértices e faces, Na⁺ em arestas e no centro) confere com a Fig. 7.7a. A escada de Born–Haber tem os sinais certos. As bandas usam unidade β e dizem que a lacuna "não está desenhada". O Schottky é o problema do achado 1.
- **Não conferido:** navegador (teclado, toque, 390 px, tema escuro, console). O componente não foi aberto.

## Pode publicar?

**Ainda não.** Corrigir os achados 1 a 4 (são correções curtas), depois o Gabriel olha os itens 5 a 12. Química central, números e contas: conferidos com a fonte.

## O Gabriel deve ver primeiro

1. Schottky: aceita o par cátion–ânion com outra fonte (West/Shriver) ou fica só com a frase do CRC? (achado 1)
2. Q2: aceitar qualquer ordem válida pela lei de Hess? (achado 2)
3. Imagem das p. 223 (Exemplo 7.2 e Exercício 7.3) e 225 (rutilo 2,3850) do Miessler, e p. 5-1/5-2 do CRC.
4. Reduzir as cenas repetidas (célula ×2, escada ×2) e dar figura à relação de raio ou a Madelung? (achado 12)
5. Edição real do CRC local (rodapé © 2000) para a citação.
