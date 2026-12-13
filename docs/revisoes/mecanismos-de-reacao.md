# Revisão independente: módulo 13, Mecanismos de reação em complexos (13/12/2026)

Fontes: Miessler 5ª ed. (impressa = PDF − 15) e Housecroft 2ª ed. (impressa = PDF − 37), por `grep` no texto. Não abri imagem de página (nenhum número do OCR ficou em dúvida; a rotulação (a)/(b) da Fig. 12.13 segue o mapa, que a conferiu na imagem). Rodei só `mecanismos.test.ts` (26 passam).

## Números e páginas: conferido com a fonte
- Tab. 12.1 (p. 432): os 11 k e as configurações t2g/eg, os limites ">" de Cr²⁺ e Zn²⁺, "13 ordens", "V³⁺ ≈ 6× mais rápido que V²⁺", t½ ≤ 1 min (Taube), exemplos [Fe(H2O)5F]²⁺ e [Co(NH3)6]³⁺: conferidos.
- Grade dⁿ (p. 433): as três colunas conferem. O livro diz que V²⁺ reage mais devagar que V³⁺ e que "d³ é inerte (Tab. 12.1)". A cena sobre V²⁺ (k = 87 s⁻¹, t½ ≈ 8 ms, lábil pelo critério e "lento" pela grade) é honesta e correta: é uma tensão do próprio livro.
- Leis de D (p. 434), I (p. 435), A (p. 435–436), pré-associação (p. 436, inclusive "k2/k-1 desprezado" e o limite k2[M]0): conferidas. "Só detectar ML5XY separa A de I": p. 436, conferido.
- Quadrado plano, Ia, dois termos, bipirâmide trigonal (p. 448–449): conferido. Cis/trans em Co(III) (p. 447): conferido por amostra.
- Efeito trans (p. 451), série de Chernyaev (p. 452), série de influência, série π, série geral, "até 10⁶ vezes" (p. 453): conferidos. As duas séries diferem como o módulo diz.
- Taube (p. 455): as três etapas, [Co(H2O)6]²⁺ lábil, Cr(III) só como [(Cl)Cr(H2O)5]²⁺: conferidos. Esfera externa (p. 454–455) e os exemplos [Ru(NH3)6]²⁺ e [Co(en)3]³⁺: conferidos.
- Problema 12.7 (p. 463): 30, 5,0, 12,0 e ≈ 1 (× 10⁻⁵ s⁻¹) conferidos.
- Housecroft: Eigen–Wilkins p. 772–773 (Eq. 25.29), torções p. 776 (Fig. 25.8), Taube p. 777, Marcus–Hush p. 780–781 (Eq. 25.58–25.60): páginas e conversão −37 conferidas.
- Contas: Q2 (1,6×10² / 2,4×10⁻⁶ = 6,7×10⁷; t½ Cr³⁺ ≈ 3,3 dias; Fe³⁺ ≈ 4,3 ms): ok. Q4 (ln2/60 = 1,155×10⁻²; log = −1,937; resposta −1,9 ± 0,15; log 87 = 1,94; log 2,4×10⁻⁶ = −5,62): ok. Q1: refiz à mão os quatro itens (a, c = cis; b, d = trans) e o resultado bate com o JSON e com a regra Cl⁻ > NH₃.

## Achados

| Gravidade | Onde | O que a fonte diz | Sugestão |
|---|---|---|---|
| importante | `questoes/mecanismos-de-reacao-05.json` (opção 1 "porque" e resolução) e `mecanismos-de-reacao.mdx:120` e `:122` | O experimento com ⁵¹Cr, em Miessler p. 455, é a troca **Cr(II)/[Cr(H2O)5Cl]²⁺** (sem mudança final): todo o Cl⁻ transferido vem do [Cr(H2O)5Cl]²⁺, mesmo com Cl⁻ em excesso. Já "todo o Cl⁻ do [CrCl(H2O)5]²⁺ vem do [Co(NH3)5Cl]²⁺ mesmo com Cl⁻ livre em excesso" é do **Housecroft p. 777** (traçador, Cl⁻ não marcado em excesso), não do Miessler. A resolução da Q5 diz "a troca com ⁵¹Cr mostra que todo o Cl⁻ do produto vem do complexo de Co": mistura os dois experimentos. | Separar: (i) Housecroft p. 777 para "o Cl⁻ vem do Co" e (ii) Miessler p. 455 (⁵¹Cr) como evidência de que a ponte de Cl⁻ é viável. Tirar "51Cr" da frase do Co. |
| importante | `mdx:97` (legenda), `mdx:106`, `EigenWilkins.svelte:11` | Miessler p. 463 só **pergunta** se 5,0, 12,0 e ≈ 1 (×10⁻⁵ s⁻¹) são evidência de Id; não dá a resposta. O módulo diz que "a identidade do X⁻ pouco muda a velocidade" e que isso "combina com um estado de transição dominado pela saída do DMSO". Os patamares variam ≈ 12× (1 a 12) e são **diferentes** da troca de DMSO (30). Num D puro o patamar seria igual à troca de DMSO para qualquer X. A leitura mais natural é a oposta: patamares abaixo de 30 e dependentes de X indicam que o ligante que entra pesa (Id, não D puro). A "pista" como escrita pode induzir o aluno ao raciocínio invertido. | Reescrever como pergunta aberta ("compare os patamares com 30; num D puro, seriam iguais?") ou apresentar a leitura como nossa e correta. Tirar "pouco muda". |
| importante | `mdx:47`, `mecanismos.json` (`convencao`, `resumo_do_livro`), `conceitos.json` (efeito-trans: "Efeito cinético") | O Miessler **não usa a palavra "cinético"** para o efeito trans. Ele chama a influência trans de "efeito termodinâmico" (p. 453) e diz que ela "contribui para a velocidade, reduzindo a barreira"; a lista geral do efeito trans é a "combinação dos dois efeitos" (σ + π). Fig. 12.14: (b) σ = influência trans, (c) π = efeito trans. O contraste "efeito = cinético × influência = termodinâmica" é leitura nossa, e a influência (σ) entra no efeito trans. | Manter, mas dizer na tela "leitura do livro: o efeito trans total soma a influência σ e o efeito π". Decisão 1 do contrato era "seguir exatamente o livro". |
| importante | `mdx:120` ("Cr(II) é lábil e deixa a ponte se formar, e o Cr(III) é inerte *(p. 455)*") | Miessler p. 455 diz: Cr(III) são inertes (por isso os produtos se separam), Co(II) é lábil, e "presume-se que Cr²⁺(aq) lábil reaja por esfera interna". A frase pronta, com a oposição lábil/inerte como o que "torna o experimento convincente", está em **Housecroft p. 777** (reação 25.48, rótulos "labile/non-labile"). A afirmação é verdadeira. | Acrescentar a citação do Housecroft p. 777 a essa frase. |
| detalhe | `mdx:124`, `mecanismos.json:206` | O OCR da p. 454 traz "orbitais p ou p" (provavelmente π ou π*). O módulo escreve "σ ou π". | Conferir a imagem da p. 454 (única dúvida de OCR que merece imagem). |
| detalhe | `mdx:100` | O livro escreve o par iônico como ML5X·Y; o módulo escreve ML₅S·X (S = solvente, X = entrante). Os símbolos trocam de sentido em relação ao livro (X é o que sai). | Usar ML₅X·Y, ou dizer que a notação é nossa. |
| detalhe | Q2 e `mdx:68` ("EECC") | O livro usa "energia de estabilização do campo ligante" (EECL, Seção 10.3.3). | Só terminologia, se o módulo 10 usa EECC, manter. |
| detalhe | `questoes/mecanismos-de-reacao-04.json`, resolução | "e menor, mais lenta (inerte)" está truncado. | Reescrever: "log k menor = troca mais lenta = inerte". |

Cópia: nenhuma frase próxima demais do livro (as paráfrases de "13 ordens" e "argumento eletrostático" são curtas e com página). Nada de `referencias/` no site.
Questões: nenhuma alternativa errada é defensável. Na Q3 todas as distratoras são refutadas pela lei (A e I irreversível: 2ª ordem sem saturação). Na Q2, a opção "o de cromo, porque é mais estável" erra só o motivo, como pretendido.

## Pode publicar?
Como `em-breve`, sim. Antes de `disponivel`: corrigir os dois primeiros achados (Q5 e a "pista" do Problema 12.7), que podem induzir erro de aluno, e fazer a atribuição do Cr(II)/Cr(III) e do "cinético".

## As 3 coisas que o Gabriel deve olhar primeiro
1. A "pista" do Problema 12.7 (cena Eigen–Wilkins): se o raciocínio "patamares abaixo da troca de DMSO ⇒ saída domina" é o que você ensinaria. É a leitura do redator, e o livro não responde.
2. A Q5 e a cena de Taube: qual experimento (⁵¹Cr de Miessler × traçador de Housecroft) prova o quê.
3. Se você aceita "efeito trans = cinético, influência trans = termodinâmica" como contraste didático, sabendo que o livro apenas chama a influência de "termodinâmica" e soma σ + π no efeito.
