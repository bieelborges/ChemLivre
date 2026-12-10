# Revisão independente: módulo 9, Compostos de coordenação e isomeria (formato visual)

Revisor: IA independente (mesma família do autor, com pontos cegos parecidos; o que protege o leitor é a página citada). Data: 10/12/2026.
Escopo: `src/data/coordenacao.json`, `src/lib/isomeria.ts`, `src/lib/nomenclatura.ts` e os dois testes, `src/content/inorganica/coordenacao-e-isomeria.mdx` (inclui a mudança ainda sem commit: `compacto` nas cenas 5 e 6 e "tetra-amino"), as **13** entradas de `conceitos.json` com `modulo_principal: "coordenacao-e-isomeria"` (o pedido falava em 12), `src/content/questoes/coordenacao-e-isomeria-0*.json` e o texto visível dos 5 componentes de `src/components/coordenacao/`.
Fontes: texto indexado do Miessler 5ª ed. (impressa = PDF − 15) e **imagem da página** aberta para as p. 308, 312, 313, 315, 321, 322 e 326; artigo IUPAC (Hartshorn et al. 2015), p. 1042–1043 no texto indexado.
`npm run testar`: 26 arquivos, **944 testes, todos passam**. Nenhum arquivo de conteúdo editado. O JSON usado nos controles plantados foi restaurado da cópia e conferido com `cmp` (idêntico; `git diff` vazio). Navegador e `auditar-ux.mjs` **não** rodados (sem build, por instrução).

## Resultado da amostragem

**Contagens (recontadas por força bruta com script próprio, em Python, sem usar o modelo):** grupo de rotações gerado por fechamento das rotações de 90° em x, y e z (24 matrizes), espelho no plano yz, quelato só em sítios cis. As **21** linhas conferem com o livro: as 19 da Tab. 9.6 (p. 319, lidas na imagem/texto: MA₄B₂ 2/0, MA₃B₃ 2/0, MA₂B₂C₂ 6/1, MABCDEF 30/15, M(AB)₃ 4/2, M(ABC)₂ 11/5, M(ABBA)cd 7/3, M(ABCBA)d 7/3 etc.), mais M(AA)(BB)cd = 5 com 2 pares (Ex. 9.2, p. 320, conferido) e M(AA)₃ = 2 com 1 par (deduzido do texto, p. 321). MA₂B₂C₂: "quatro isômeros não quirais e um par quiral, total de seis" (Ex. 9.1, p. 320): conferido. MABCDEF "quinze diastereoisômeros... trinta" (p. 318): conferido. (Nota de método: minha 1ª versão do script deu M(AB)₃ = 6, porque comparava conjuntos pela representação em texto; corrigida, deu 4. O modelo não tem esse defeito: ordena as pontes antes de montar a chave.)

**Δ/Λ:** a regra do livro (p. 321, imagem: hélice destra se afasta girando no sentido horário; passos 1–3: giro horário = Δ, anti-horário = Λ; Fig. 9.14–9.15) e a IUPAC das retas reversas dão o mesmo critério. Conferi `deltaLambda` contra um critério meu (eixo C₃ pela face formada por um doador de cada quelato; Δ se, indo da face da frente para a de trás, o quelato gira no sentido horário visto pelo observador) para os dois isômeros de M(AA)₃ **em todas as 24 orientações**: concordam sempre. A câmera da tela (`vista3d.ts`: x à direita, z para cima, y para dentro) é destra, então o desenho não espelha o Δ. Exemplo 9.3 (Δ-cis-[Co(en)₂Cl₂]⁺) e [Co(EDTA)]⁻ ΛΔΛ (Fig. 9.16, p. 322, imagem): conferido com a fonte (a legenda da própria Fig. 9.16 se contradiz, "R₂-R₅ é Δ", mas o texto e os desenhos dão Λ; o módulo segue o texto).

**Nomenclatura (os 12 nomes do teste e os 2 sais):** diclorobis(etilenodiamina)cobalto(III), tris(2,2'-bipiridina)ferro(II), tetracloroplatinato(II), hexacloroplatinato(IV), diaminodicloroplatina(II), tetra-aminodiclorocobalto(III) (regra 7), cloreto de diaminoprata(I) (p. 314); tetracloroferrato(III), tris(acetilacetonato)ferro(III), diaminotetrabromocobaltato(III) de potássio (p. 315, imagem); bis(oxalato)platinato(II), penta-aquabromocromo(III), triaminotriclorocromo(III) (p. 616): **conferido com a fonte**. Dicianoaurato(I): **o livro imprime "dicianourato"** (imagem da p. 315, não é erro do OCR); o site corrige para "aurato", coerente com a tabela da mesma página (ver achado 9). Posição do número de oxidação junto ao metal: regra 1 imprime "hexacianoferrato de potássio(III)", o Ex. 9.2c imprime "...cobaltato(III) de potássio" e o IUPAC (p. 1043) anexa ao nome do complexo: divergência **declarada** no MDX. "cromato" **tem exemplo no livro**: "oxopentaclorocromato(V)" (Problema 12.3, p. 463), que a fonte do código não cita; "niquelato" **não aparece** no livro nem no artigo IUPAC (é derivação da regra geral). Cuprato: p. 616 e IUPAC p. 1043, conferido.

**Tabelas 9.3/9.4, Werner, EDTA (imagem):** Tab. 9.1 (p. 308): íons 4, 3, 2, 0 (Werner): conferido. EDTA: quatro –COO⁻ desenhados (carga −4), hexadentado, "cinco anéis por meio de seus grupos carboxilato e dois átomos de nitrogênio" (p. 312): conferido. Átomos doadores de en, dien, trien (Tab. 9.3) e acac, bipi, fen, ox (Tab. 9.4, p. 313), lidos nas estruturas: conferido. **Os `[PENDENTE_FONTE]` e "conferir na imagem" desses itens podem sair.**

**Outras afirmações (amostra):** hidratos do CrCl₃·6H₂O com as três cores, ionização [Co(NH₃)₅SO₄]NO₃/[Co(NH₃)₅NO₃]SO₄ (p. 325); coordenação [Co(en)₃][Cr(CN)₆]/[Cr(en)₃][Co(CN)₆] e o par Pt(II)/Pt(IV) (p. 326); nitro amarelo e nitrito vermelho (p. 327); quiral = sem eixo Sₙ, fac/mer (p. 317); Cs₂[CuCl₄] 102°/125° (p. 333); CrF₂ 200/243 pm e prisma de 1966 (p. 335); "seis é o número de coordenação mais comum" (p. 335); NC 2 não linear e [Au(PPh₃)₃]⁺ (p. 332); 109,5° (p. 52–53): conferido. 7,5 kJ/mol (p. 323): conferido, com ressalva no achado 10.

## Achados

### Corrigir antes de publicar

| # | Onde | O que diz | O que a fonte diz | Sugestão |
|---|---|---|---|---|
| 1 | JSON `isomeria.tipos[coordenacao].exemplos[2]`, mostrado na ficha da `TiposDeIsomeria` | "[Pt(NH₃)₄][PtCl₄] (sal verde de Magnus, 1828)" com a nota "o livro diz que... [Pt(NH₃)₄][PtCl₄] aparentemente não foi relatado" | p. 326 (imagem): quem "aparentemente não foi relatado" é **[Pt(NH₃)₃Cl][Pt(NH₃)Cl₃]**; o [Pt(NH₃)₄][PtCl₄] é justamente o sal de Magnus, conhecido desde 1828. A nota se contradiz e **diverge da fonte**. | Trocar a nota: "na série Pt(NH₃)₂Cl₂, o [Pt(NH₃)₃Cl][Pt(NH₃)Cl₃] aparentemente não foi relatado (p. 326)". |
| 2 | MDX, cenas `estereo` e `quiral` (mudança sem commit: `compacto`) | Legenda da cena 5: "Troque a fórmula para MA₄B₂ e compare cis e trans"; descrição: "Os botões de fórmula permitem voltar a MA4B2". Cena 6: "Gire os dois e tente fazê-los coincidir"; descrição: "gira cada um... e responde se se sobrepõem". | Com `compacto`, o componente mostra **um painel só, sem botões de fórmula e sem a pergunta** (`IsomerosLadoALado.svelte`, linhas 18–19, 243, 291, 306). Texto e `descricao` (lida pelo leitor de tela) prometem o que a tela não tem. | Reescrever as duas legendas e descrições para o modo compacto ("escolha fac ou mer e gire"; "escolha Δ ou Λ e gire; a âncora testa a sobreposição"), ou tirar `compacto`. |
| 3 | MDX, cena `quiral`, Entenda melhor | "O texto do arquivo traz 'D' e 'L'; são os mesmos símbolos." | Na página impressa (p. 321–322, imagem) estão Δ e Λ. "D"/"L" é **erro do OCR**, não do livro. A frase expõe ao aluno um detalhe do nosso arquivo e sugere que o livro usa D/L (que, na química orgânica, é outra convenção). | Apagar a frase (e a mesma ideia em `convencoes.delta_lambda` do JSON). |
| 4 | MDX, cena `nomes`, "Divergência declarada"; JSON `divergencias[elisão]` | "O livro... elide vogais ('tetramino')... O site segue o livro em português, **sem elisão**"; JSON: "sem elisão (IUPAC)". | O livro usa **as duas formas**: "tetramino/hexamino" nas regras 2, 4, 6 e 8 (p. 314) e "tetra-amino" na regra 7 e na Fig. 9.6 (p. 314), "penta-aqua" na p. 616. O IUPAC (p. 1042) diz "no elision" mas escreve **sem hífen** ("tetraaqua"). O hífen entre vogais iguais (forma adotada) é do livro (regra 7) e da ortografia do português, **não** do IUPAC. A divergência está declarada só pela metade (a nota do `ConstrutorDeNomes` diz isso melhor que o MDX). | No MDX: "o livro alterna 'tetramino' (regras 2, 4, 6) e 'tetra-amino' (regra 7, p. 314; p. 616); o site usa sempre a forma com hífen; o IUPAC 2015 escreve 'tetraammine', sem elisão e sem hífen (p. 1042)". No JSON, corrigir a "decisao". |

### Conferir pelo Gabriel

| # | Onde | Ponto | Fonte | Sugestão |
|---|---|---|---|---|
| 5 | `nomenclatura.ts`, `juntar()`: hífen também antes de "h" | Gera "tetra-hidroxoferrato(III)" para [Fe(OH)₄]⁻ (o construtor oferece Fe e OH). | A resposta do próprio livro ao Ex. 9.1f é "**Tetraidroxiferrato(III)**" (p. 616); o IUPAC daria "tetrahydroxido". A regra do "h" não tem página e não está declarada na tela. | Decidir a forma (a do hífen segue o Acordo Ortográfico, que precisaria ser citado) e declará-la junto da do "tetra-amino". |
| 6 | MDX "O livro escreve 'amino' para NH₃ (p. 314)"; JSON `ligantes[NH3].fonte` "p. 311 (Tab. 9.2)" | Só "amino". | A Tab. 9.2 (cont.), **p. 312** (imagem), dá NH₃ = "**amina**" (nome comum e IUPAC); a regra 5 (p. 314) diz "amino"; a p. 463 traz "hexa-aminaferro(II)". O livro é inconsistente. O JSON também cita a página errada (311). E a regra 10 do JSON usa "pentaamina(nitrito-κN)", que não é nem a forma do site nem a do IUPAC (não aparece na tela). | Declarar as três grafias do livro; corrigir a página para 312; alinhar o exemplo da regra 10. Decisão do Gabriel, junto com a forma adotada no Brasil (SBQ), já `[PENDENTE_FONTE]`. |
| 7 | Q4, 4ª alternativa, `porque` | "Os anéis não escolhem o sentido sozinhos: a hélice do conjunto é uma só." | A p. 323 (citada no próprio módulo) mostra que **cada anel tem conformação δ ou λ independente** (Δλλλ, Δδδδ…). A alternativa continua errada (rotula os anéis com Δ/Λ, que é propriedade de pares de anéis), mas o `porque` pode levar o aluno a achar que os anéis não têm graus de liberdade próprios. | "Δ/Λ descreve o par de anéis, não um anel; o que cada anel tem é a conformação δ/λ (p. 323), que não muda a contagem de configurações." |
| 8 | `METAIS` em `nomenclatura.ts` | "cromato" e "niquelato" com fonte "regra geral do -ato (p. 314)". | "cromato" aparece no livro (p. 463, Problema 12.3, "oxopentaclorocromato(V)"); "niquelato" não aparece em nenhuma fonte local. | Citar p. 463 para o cromato; marcar o niquelato como "derivado da regra geral, sem exemplo na fonte". |
| 9 | JSON regra 9, nota do exemplo "dicianoaurato" | "o OCR traz 'dicianourato'". | É **erro de impressão do livro** (imagem da p. 315), não do OCR. A correção para "aurato" é coerente com a tabela da mesma regra. O mesmo vale para "tetracloroplatina(2−)" (regra 6, deveria ser "platinato"), copiado no JSON. | Trocar a nota para "erro de impressão no livro; corrigido pela tabela da mesma regra". Corrigir ou anotar o exemplo da regra 6 (não aparece na tela). |
| 10 | MDX, cena `quiral`, "Conformação do anel" | "Δ-lel₃ 7,5 kJ/mol mais estável que Δ-ob₃ (p. 323)". | O número e a ideia conferem, mas o livro escreve "Δλλλ" e "Δδδδ". Os termos lel/ob **não estão na fonte**. A equivalência (Δλλλ = lel₃) é padrão, mas aqui não tem página. | Escrever como o livro (Δλλλ × Δδδδ) ou citar uma fonte para lel/ob. |
| 11 | Cartões da `GeometriasPorNC` | Mostram o grupo de ponto (D∞h, D3h, Td, D4h, C4v, Oh). | `grupo_de_ponto_idealizado` não tem fonte nas páginas citadas (p. 330–336). É geometria (a nota da tela diz "grupo de ponto da forma ideal"), mas é dado visível sem página. | Citar o capítulo 4 do Miessler ou o `simetria.json`. |
| 12 | Ex. 9.1b/e (p. 616) × modelo | O livro responde "Dicloroetilenodiaminoplatina(II)" e "Tetracloroetilenodiaminocuprato(II)", sem parênteses; o modelo dá "dicloro(etilenodiamina)platina(II)". A regra 3 do próprio livro pede parênteses. | p. 314 × p. 616 | Aceitar (o modelo segue a regra 3), e talvez dizer isso na nota do construtor. Obs.: o enunciado do Ex. 9.1e (imagem) é NH₂CH₂CH₂CH₂NH₂, não "etilenodiamina": não usar esse exemplo. |

### Detalhes

| # | Onde | Ponto | Sugestão |
|---|---|---|---|
| 13 | MDX cena `estereo` | "No [Co(en)₂Cl₂]⁺, o trans é verde e o cis é violeta *(p. 309)*": está na **p. 308** (imagem). | "(p. 308)". |
| 14 | MDX cena `geometrias` | "[Ag(NH₃)₂]⁺" linear está na p. 330; a frase só cita p. 332. | "(p. 330 e 332)". |
| 15 | MDX cena `nomes` | O exemplo da regra 4 é citado como "tetra-aminodiclorocobalto(III)", mas a regra 4 imprime "tetraminodiclorocobalto(III)". | Some se o achado 4 for corrigido; ou dizer "na grafia da regra 7". |
| 16 | MDX cena `nomes` | "Carga do EDTA e átomos doadores das Tabelas 9.3 e 9.4: a conferir na imagem *[PENDENTE_FONTE]*". | Conferidos nesta revisão (p. 312–313): tirar a pendência e citar. Idem `carga_nota` e `ligantes_nota` do JSON e a nota de Werner ("conferir na imagem"). |
| 17 | Q1 (arrastar) | As peças "penta" e "amino" montam "pentaamino", e a resolução diz "penta-amino". | Uma peça "penta-amino" (o prefixo não conta na ordem, então a questão continua valendo) ou dizer na resolução que o hífen entra ao juntar. |
| 18 | Q5, enunciado | "Dois sais... têm a mesma fórmula, [Co(NH₃)₅(NO₂)]²⁺": a fórmula é a do cátion, não a do sal. | "Dois íons complexos…" ou acrescentar o contraíon. |
| 19 | Conceito `delta-lambda` | "o giro anti-horário é Λ": giro de quê? E diz "complexo com três anéis", mas o livro aplica a dois anéis não adjacentes (p. 321; Δ-cis do Ex. 9.3). | "olhando pelo eixo da hélice, se o anel da frente precisa girar no sentido horário para chegar à posição real, é Δ…; vale para qualquer par de anéis não adjacentes e não coplanares." |
| 20 | Âncora, chips de MA₂B₂C₂ | Os dois enantiômeros aparecem como "todos cis, quiral" e "todos cis, quiral" (só o número os distingue). Fora da âncora, M(AB)₃ e M(AA)(BB)cd também repetem descritores. | "todos cis, quiral (1)" e "(2)", ou "imagem de 5". |
| 21 | Conceitos | São 13 entradas novas (o pedido falava em 12); todos os `<Termo>` do MDX existem. | Nada, se a contagem foi intencional. |

## Testes e controles plantados

Os controles do próprio teste funcionam (tirar uma rotação, usar as 48 operações, quelato em trans, desligar a ordem alfabética), mas mudam o **modelo**, não o JSON. Plantei erros **no JSON**, um de cada vez, restaurando depois de cada um (`cmp` idêntico no fim):

| Erro plantado no JSON | O teste reprova? |
|---|---|
| MA₃B₃: 2 → 3 estereoisômeros | **sim** |
| oxalato: carga −2 → −1 | **sim** (2 testes) |
| EDTA: dentição 6 → 4 | **não** |
| Werner: [Co(NH₃)₆]Cl₃ 4 → 5 íons | **não** |
| nitrito-O: átomo doador O → N | **não** |
| octaedro: `nc` 6 → 5 | **não** |

**Lacuna:** contagens, cargas, dentição usada pelo construtor e prefixos estão protegidos. **Não estão:** dentição e doadores de ligantes que o construtor não usa (EDTA, dien, trien), os números de Werner, os átomos doadores (aparecem na ficha da âncora), `nc`, ângulos e coordenadas das geometrias (a `GeometriasPorNC` desenha direto do JSON). Os nomes dos ligantes estão **duplicados**: `nome_como_ligante` no JSON e `NOMES` em `nomenclatura.ts`; o teste não confere um contra o outro. Sugestões ao construtor: teste "coordenadas idealizadas têm norma 1 e os ângulos batem com `angulos_ideais`"; constantes do livro para EDTA (6, −4, N₂O₄) e Werner (4, 3, 2, 0); teste de coerência entre `NOMES` e o JSON.

## Questões (refiz cada uma)

- **Q1**: amino (a) antes de cloro (c); x + 0 − 1 = +2, x = +3 → penta-aminoclorocobalto(III). Resposta conferida (regras 4 e 6, p. 314). As dicas levam à resposta. Ver o detalhe 17.
- **Q2**: 4 aquirais + 1 par = 6 (Ex. 9.1, p. 320, e Tab. 9.6). Conferido; 5 e 4 são os erros típicos; 8 é MA₂B₂CD. Nenhum distrator defensável.
- **Q3**: definição de fac/mer (p. 317) e 2/0 (Tab. 9.6). Conferido. Nenhum distrator defensável.
- **Q4**: Δ e Λ são enantiômeros (p. 321). Conferido. A 4ª alternativa segue errada, mas o `porque` pede ajuste (achado 7).
- **Q5**: isomeria de ligação, nitro amarelo e nitrito vermelho (p. 327). Conferido. Nenhum distrator defensável; ver o detalhe 18.

## Verificação visual

- Legendas: 30, 28, 27, 25, 20 e 27 palavras, todas com frase de ação. Todos os `<Termo>` existem. Os links para outros módulos são só texto ("módulo 10").
- Geometrias idealizadas avisadas: na legenda da âncora e das cenas 2, 5 e 6, na nota da âncora e da `GeometriasPorNC`, e no Entenda melhor (p. 335). Conferido.
- Fidelidade dos desenhos (pela leitura do código, sem navegador): octaedro com câmera inclinada (o y não some atrás do metal), z na vertical, câmera destra (Δ continua Δ na tela), quelato só em cis, fluxograma "redesenhado da Fig. 9.7". Nenhuma imagem de `referencias/` foi copiada: tudo é SVG gerado do modelo e do JSON.
- **Não conferido:** navegador (teclado, toque, 390 px, tema escuro, console). Pelo código: painéis focáveis com setas, botões ← ↑ ↓ → e "Endireitar", `aria-live` na resposta, "Trocar painel" abaixo de 640 px, sem campo de texto.

## Pode publicar?

**Ainda não.** Corrigir os achados 1 a 4 (nota do sal de Magnus, legendas das cenas em modo compacto, a frase "D e L" e a declaração da grafia "tetra-amino"). A parte de maior risco, a contagem de isômeros e o Δ/Λ, foi refeita por fora e confere com o livro em todas as 21 fórmulas e em todas as orientações. Depois, o Gabriel decide os itens 5 a 12.

## O Gabriel deve ver primeiro

1. A grafia dos ligantes: o livro alterna "tetramino"/"tetra-amino" e "amino"/"amina", e dá "tetraidroxi" na p. 616; o site usa hífen (inclusive antes de h). Achados 4, 5 e 6.
2. A ficha "coordenação" da árvore, que diz o contrário da p. 326 sobre o sal de Magnus (achado 1).
3. As cenas 5 e 6, que prometem botões e uma pergunta que o modo compacto não tem (achado 2).
4. O `porque` da Q4 contra a p. 323 (achado 7).
