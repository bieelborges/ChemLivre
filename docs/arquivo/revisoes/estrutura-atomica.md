# Revisão independente: módulo 1, Estrutura atômica (`estrutura-atomica`)

> Revisor de fontes · 28/11/2026. Não escrevi o conteúdo e não corrigi nada: só relato.
> Miessler 5ª ed.: página impressa = PDF − 15 (conferido de novo: PDF 47 = "32", PDF 54 = "39"). CRC 84ª ed.: PDF − 1358 para a parte da seção 9/10 (PDF 1406 = 9-74; PDF 1505 = 10-147; PDF 1536 = 10-178).
> Todas as páginas abaixo foram **lidas na imagem**, não só no OCR. IA conferindo IA tem pontos cegos parecidos: veja "O que o Gabriel deve ver primeiro".

## Resultado geral
- `npm run testar`: 12 arquivos, 283 testes, todos passam.
- Todos os números do MDX e das 5 questões que vêm do Miessler e do CRC: **conferidos com a fonte** (lista na seção 1). Nenhuma divergência numérica.
- Problemas encontrados: 0 críticos, 4 importantes, vários detalhes (tabela abaixo).

## Achados

| # | Gravidade | Onde | O que a fonte diz (página) | Sugestão |
|---|---|---|---|---|
| 1 | Importante | MDX, "Afinidade eletrônica": "as exceções são os gases nobres e os metais alcalinoterrosos *(p. 37)*" | O Miessler (p. 37) diz isso, mas o próprio CRC (p. 10-147/148), que o módulo usa nos dados, marca "not stable" também para **N, Mn, Zn, Cd, Hg** (além de He, Be, Ne, Mg, Ar, Kr, Xe, Rn). O `estrutura-atomica.json` tem `sem_dado` nesses elementos. Texto e dados se contradizem. | Escrever "o livro cita gases nobres e alcalinoterrosos; na tabela do CRC, outros elementos (N, Mn, Zn, Cd, Hg) também aparecem sem ânion estável". Atenção: Ca tem AE positiva (0,02455 eV) no CRC, e o Miessler o inclui entre as "exceções". |
| 2 | Importante | MDX, vários trechos seguem a frase do livro com troca de palavras (cópia disfarçada): (a) "a AE tem pico no F e vale no Ne, enquanto a EI tem pico no Ne e vale no Na"; (b) "Padrões semelhantes aparecem de Na a Ar e de K a Kr, deixando de lado os metais de transição"; (c) "valores igualmente espaçados de 2,5 a 4,0 do C ao F"; (d) "Com exceção do hélio e do neônio, que têm eletronegatividade calculada alta ... nenhum composto estável conhecido, o flúor é o mais eletronegativo, e diminui em direção ao canto inferior esquerdo"; (e) lista de tendências da EI na mesma ordem e com as mesmas razões de p. 36–37 | (a) p. 37 final; (b) p. 37 ("Na até Ar e K até Kr, omitindo os metais de transição"); (c) e (d) p. 57 e p. 59, quase tradução direta | Reescrever (a)–(d) com estrutura própria (por ex. contar a ideia a partir de um exemplo: "F, Ne e Na⁺ têm 10 elétrons..."), mantendo a página. Os blocos da Fig. 2.14 e do Exemplo 2.3 estão bem parafraseados. |
| 3 | Importante | Questão 4, alternativa correta, `porque`: "cada novo elétron de valência só blinda 0,35 **de cada próton adicionado**" | Slater (p. 30): cada outro elétron do mesmo grupo soma 0,35 à constante S do elétron escolhido. Não é "0,35 de cada próton". A frase pode induzir a ideia de que o elétron cancela 35% de um próton (na prática é 0,35 unidade de carga, saldo líquido +0,65 por passo). | "cada elétron adicionado na mesma camada cancela só 0,35 unidade de carga; cada próton adiciona 1,00: o saldo é +0,65 por elemento". |
| 4 | Importante | Questão 5 (classes de ligação) e MDX | Nem o Miessler (p. 57–59) nem o CRC (p. 9-74) dão limites de Δχ para "apolar / polar / iônica". O enunciado diz "convenção didática" mas não diz os limites, e a resolução não cita fonte para eles. Na–Cl (2,23), O–H (1,24) e P–H (0,01) caem bem longe das fronteiras, então a resposta é defensável, mas o aluno não tem como saber o critério. | Dizer na resolução um critério com fonte (ou "critério didático nosso: ≈ 0–0,4; 0,4–1,7 ou 2,0; acima") e anotar que é nosso. |
| 5 | Detalhe | MDX, "Cátions de metais de transição": "os cátions de carga **2+ ou maior** não têm elétrons s" *(p. 36)* | Miessler p. 36: "Este efeito é ainda mais forte para íons 2+ ... Os cátions de metais de transição não têm nenhum elétron em s, apenas d". O livro generaliza para cátions de metais de transição e diz que é *mais forte* em 2+; o limite "2+ ou maior" é do texto. (Sc³⁺, Y³⁺ ficam sem d também, mas isso é do livro.) | Trocar por "os cátions de metais de transição (efeito ainda mais forte nos 2+)". |
| 6 | Detalhe | MDX, "Blindagem e penetração": "(p. 30, Fig. 2.10)" | A Fig. 2.10 está na p. **32**; o texto sobre n e l está na p. 30. | "p. 30 e Fig. 2.10, p. 32". |
| 7 | Detalhe | MDX, "Cr e Cu" cita "(p. 34)" para as configurações | Cr 4s¹3d⁵ está na p. 34; o Cu 4s¹3d¹⁰ aparece na p. 35 (Rich) e na Fig. 2.11 (p. 34). Rich: a linha cruzada é a do 3d (spin −½) com a do 4s (spin +½) entre V e Cr (p. 35); o texto diz só "as linhas do 3d e do 4s se cruzam". | "(p. 34–35)" e, se quiser rigor, mencionar o spin. |
| 8 | Detalhe | MDX, raio no grupo: "o raio cresce ... *(p. 37)*" | A p. 37 fala do elétron externo mais distante só no contexto da EI; a afirmação sobre o raio nos grupos vem implícita na p. 38 ("diminuição gradual no período") e nos dados de Cordero (Li 128, Na 166, K 203, Rb 220, Cs 244 pm: conferidos no JSON). O livro não afirma o crescimento no grupo para raios atômicos. | Citar "p. 37 (EI) e dados de Cordero" ou tirar a página. |
| 9 | Detalhe | MDX, "Slater × Clementi–Raimondi": "para O 2p, Na 3s, Cl 3p as duas estimativas ficam próximas" | O 2p: 4,55 × 4,453; Cl 3p: 6,10 × 6,116; **Na 3s: 2,20 × 2,507 (≈ 14% de diferença)**. "Próximas" é razoável para O e Cl, folgado para o Na. | "próximas para O e Cl, e dentro de ~14% para o Na". |
| 10 | Detalhe | MDX: "**O Miessler não usa a escala de Pauling**" | Conferido: a Tab. 3.5 (p. 58, "unidades de Pauling") é de Allen (Mann, Meek e Allen). Mas o livro também traz valores de Pauling na Tab. 3.3 (p. 57). A frase é verdadeira para a tabela principal, exagerada como está. | "A tabela principal do Miessler (Tab. 3.5) usa a escala de Allen; a Tab. 3.3 traz valores históricos de Pauling." |
| 11 | Detalhe | Questão 4, resolução: "sobra **mais de** 3,9 unidades" | 6,10 − 2,20 = 3,90 exatamente. | "3,9 unidades". |
| 12 | Detalhe | Pauli (MDX e "Aufbau", p. 26): "não vem da equação de Schrödinger, mas da observação experimental" | É o que o livro diz (conferido, p. 26). Em física, o princípio decorre da antissimetria da função de onda de férmions (teorema spin-estatística), não é só "observação". Frase fiel ao livro, mas simplifica. | Aceitável; considerar nota "(o livro simplifica; ver antissimetria)" para nível de pós. |
| 13 | Detalhe | Dados: `afinidade_eV` do Yb = −0,020 (calc) | CRC p. 10-148 traz −0,020 (calc). A "propriedade" mostra um número negativo, enquanto o texto diz que AE positiva = ânion estável e valores sem ânion estável ficam tracejados. Hf (≈ 0, calc) virou `null`; o Yb (negativo, calc) ficou com número. Critério desigual. | Tratar Yb como `sem_dado` (ânion não estável), com a nota do CRC, para coerência com a regra descrita na tela. |
| 14 | Detalhe | Âncora, tabela: círculo de tamanho | No modo "Tamanho", H e He não mostram círculo visível (31 e 28 pm em relação a 244); em Be, N, O, F e Ne o símbolo é maior que o círculo e o contorno corta a letra (visto nas capturas, desktop e escuro). Não induz erro conceitual, mas o desenho de H/He passa a ideia de "sem dado". | Garantir diâmetro mínimo visível ou desenhar o círculo atrás do símbolo com contorno mais claro; legenda já avisa "tracejada = s/d", o que ajuda. |
| 15 | Detalhe | Tabela, legenda de fonte | A tela mostra "Lido na tabela de en.wikipedia.org ... CONFERIR no artigo" no cartão de cada elemento (visto). É honesto e coerente com o aviso do texto, mas é texto técnico ("src/data/elementos-desenho.json") para o aluno. | Mostrar só "Cordero 2008 (valores a conferir no artigo)" e deixar o caminho de arquivo para `/creditos`. |

## 1. O que foi conferido com a fonte (números)

**Miessler, Exemplo 2.3 (p. 32–33), imagem das páginas:** O 2p: S = 3,45, Z* = 4,55; Ni 3d: S = 20,45, Z* = 7,55; Ni 4s: S = 23,95, Z* = 4,05. Também "57% da carga" (p. 33). Também o "8 × 0,85 = 6,80" do Na 3s (p. 32). **Conferido com a fonte.**
**Regras (p. 30, 32):** 0,35; 0,30 (1s); 0,85; 1,00; grupos à direita não blindam; regra 4a/4b. **Conferido com a fonte.**
**Slater calculado por mim pelas regras do livro:** Fe 3d: 5 × 0,35 + 18 × 1,00 = 19,75 → Z_ef = 6,25. Mg 3s: 0,35 + 8 × 0,85 + 2 × 1,00 = 9,15 → 2,85. Al 3p: 2 × 0,35 + 6,80 + 2,00 = 9,50 → 3,50. Na 3s = 2,20 e Cl 3p = 6,10. Cs 6s = 2,20 (teste). **Batem com o texto, os dados e as questões.**
**CRC p. 10-178/179 (imagem):** conferi **todos os 85 valores de EI₁ do JSON** com as duas páginas (Be 9,3227; B 8,29803; N 14,53414; O 13,61806; Mg 7,64624; Al 5,98577 etc.), At em branco. **Conferido com a fonte.** (Mg 7,65 e Al 5,99 da Questão 3 são os arredondamentos corretos.)
**CRC p. 10-147/148:** F 3,401189 eV, Cl 3,612724 eV (texto: 3,40 e 3,61; Cl > F **conferido**); demais AE do JSON conferidas contra as duas páginas, inclusive "not stable" → `null`, Hf "≈0" → `null`, Yb −0,020 (ver achado 13). Lantanídeos Ce–Tm e Lu realmente ausentes.
**CRC p. 9-74:** todos os 77 valores de Pauling do JSON conferidos (H 2,20; Be 1,57; N 3,04; O 3,44; F 3,98; P 2,19; Cl 3,16; Na 0,93; K 0,82). Elementos sem valor (He, Ne, Ar, Kr, Pm, Eu, Tb, Yb, Rn) **conferidos**. O CRC cita Pauling 1960, Allen 1989 e Allred 1961, como diz o texto. O CRC afirma que a diferença de Δχ é "medida útil da polaridade e do caráter iônico" (usada no texto).
**Miessler Tab. 2.8 (p. 39), imagem:** O 73, N 75, F 71, C 77, Cl 99, Li 123, Na 154, Mg 136, Al 118, e a fonte "Sanderson 1967; Chen, Dojahn e Wentworth 1997". Os valores de Cordero do JSON (O 66, N 71, F 57, C 76 sp³, Cl 102, Li 128, Na 166, Mg 141, Al 121, Cs 244) coincidem com o que o texto cita. A ordem F < C < Cl < Li < Na da Questão 2 vale nas duas tabelas. **Conferido com a fonte** (a tabela de Cordero em si segue "a conferir no artigo").
**Miessler Tab. 3.5 e 3.4 (p. 58):** o título da tabela é "Eletronegatividade (unidades de Pauling)", fonte Mann, Meek, Allen 2000; He 4,160; Ne 4,787; Allred–Rochow "Z*/r²" **conferido**. A afirmação "a Tab. 3.5 usa a escala de Allen em unidades de Pauling" está **conferida com a fonte** (ver achado 10 para a ressalva).
**Outras páginas conferidas:** p. 26–28 (Aufbau, Hund, energias de troca e Exemplo 2.2 do O p⁴); p. 29 (Klechkowsky; Fig. 2.9, La no grupo 3 e série f de 14 elementos); p. 34–36 (Cr, Cu, Rich, Fig. 2.12, cátions); p. 36–38 (EI, AE, Fig. 2.14, "máximos em 4 e 10 elétrons"); p. 38 (raios); p. 40 (Tabs. 2.10–2.12: 126, 119, 116, 86, 68; Ti²⁺, Ti³⁺, Ti⁴⁺ = 100, 81, 75); p. 57 e 59 (Pauling, HCl, "2,5 a 4,0"; H e gases nobres).
**Afirmações conceituais verificadas:** cerca de 30 das 40 do texto (bem mais de 1/3). Todas **conferidas com a fonte**, com as ressalvas dos achados 1, 5–8, 10.
**Clementi–Raimondi (valores):** O 2p 4,453; Na 3s 2,507; Cl 3p 6,116; Fe 3d 11,18; Ni 3d 12,53; consistentes com o que eu conheço do artigo, mas **não conferi no artigo** (nem o autor: tabela secundária).

## 2. Cópia disfarçada (item g)
Ver achado 2. Frases (a)–(d) estão próximas demais; o resto do módulo (analogia da primeira fila, "dois casos que calculamos nós", explicação do erro "raio cresce com Z") é de redação própria. Atenção também ao parágrafo "Os fatores 0,85 e 1,00 têm razão física", que segue a sequência de ideias e os exemplos de p. 33: está parafraseado e com página, mas é a passagem mais colada depois das quatro acima.

## 3. Afirmações sem página (item h)
- "Descendo o grupo o raio cresce" (achado 8): página fraca.
- A continuação de Slater (5f, 6s6p, 6d, 7s7p) é extensão nossa e está declarada no JSON; no MDX o texto não a menciona (a tabela aplica Z_ef de Slater até Z = 86, então Cs–Rn usam o grupo 6s,6p). Sugiro uma frase na seção da tabela: "para o 6º período, usamos uma extensão nossa dos grupos de Slater; o livro termina em (5d)".
- Limites de Δχ da Questão 5 (achado 4).
- Fora isso, toda afirmação do MDX e das questões traz página, ou diz que é conta nossa.

## 4. Fontes secundárias (item i)
O texto **trata corretamente** Cordero, Clementi–Raimondi, Bondi e Mantina como "a conferir no artigo": no comentário do MDX, na convenção do raio, na seção Slater × Clementi–Raimondi, nas Referências e na própria ficha do elemento. As questões 1, 2 e 4 também avisam ("lidos por fonte secundária, a conferir"). Não encontrei lugar em que esses valores apareçam como confirmados. Observação: a fonte é a **Wikipedia**; o JSON diz isso, o que é o mais honesto possível. Pendente confirmada: 35 elementos sem vdW (Sc–Co, Y–Rh, La–Ir): conferi a lista; `Z = 21–27, 39–45, 57–77` bate com o JSON (inclui Hf–Ir; Fe e Co aparecem em Sc–Co).

## 5. Questões

| Q | Resolução confere? | Dicas levam à resposta? | Alternativa errada defensável? |
|---|---|---|---|
| 1 (slider, Fe 3d = 6,25) | Sim: 5 × 0,35 + 18 = 19,75; Z_ef = 6,25. Erro "contar o 4s a 0,85" daria 4,55 (conferido: 26 − 21,45). 11,18 de Clementi como "a conferir". | Sim, a 3ª dica dá quase a conta. | n/a (tolerância ±0,05 com passo de 0,05, correto). |
| 2 (arrastar raios) | Sim, F 57 < C 76 < Cl 102 < Li 128 < Na 166; Li 2s ≈ 1,30 e Cl 3p ≈ 6,10 pelas regras; mesma ordem no Miessler (71, 77, 99, 123, 154). "números um pouco diferentes": diferenças de até 14 pm no Na e 15 no F; aceitável. | Sim. | Não: com vdW (147 < 170 < 175 < 181 < 227) a ordem é a mesma. |
| 3 (EI Mg × Al) | Sim, 7,65 e 5,99 conferidos; raios 141 e 121 (Cordero). A resolução avisa corretamente que as regras de Slater dão Z_ef maior para o Al (3,50 × 2,85) e **não** explicam a anomalia, o que é honesto e bom. | Sim. | A alternativa 3 ("é sempre impossível remover elétrons de subnível completo") é absoluta demais para ser defensável; as outras três são claramente erradas. A correta usa penetração 3s > 3p; é a explicação do livro para B < Be (p. 36). Ressalva: o livro só a dá para B/Be; extrapolar para Mg/Al é a lógica padrão, mas é nossa extensão e vale dizê-lo em uma linha. |
| 4 (raio Na→Cl) | Sim, ver achado 3 e 11. | Sim. | Nenhuma defensável. |
| 5 (Δχ) | Sim: 0, 0,01, 0,96, 1,24, 2,23, 3,16. | Dicas ok, mas o critério não é dado (achado 4). | P–H "apolar" é correto pela escala de Pauling (0,01) e a resolução explica; nenhuma outra é defensável. |

Questões não têm campo de digitar (slider, arrastar, múltipla), de acordo com a regra do Gabriel.

## 6. Testes e controles plantados
- Os controles plantados existem e fazem sentido: agrupar 3d com 3s,3p muda o S do Ni (não dá 20,45); separar 2s de 2p é apontado; juntar camadas é apontado; configuração impossível (3d11, 2d1, [Na]) lança erro; 70% de cor no tema escuro reprova o contraste.
- Os testes reproduzem o livro (O 2p, Ni 3d, Ni 4s; página no nome do teste) e os derivados (Na, Cl, He 1s = 1,70, Ni²⁺ 3d, Cs 6s).
- **Lacuna:** os testes **não conferem os dados do CRC/Cordero** contra a fonte (só garantem Be > B e N > O). Uma digitação errada em um EI não seria detectada. Sugestão: um teste com uma amostra de valores com página (por exemplo os 10 do CRC que conferi aqui: Be, B, N, O, Mg, Al, F, Cl EA, e Pauling de O e F).
- Verifiquei também que o `ELEMENTOS` soma Z elétrons para os 86 (teste existente).

## 7. Âncora no navegador (Playwright headless, `npm run dev` em :4321)
- **Mouse:** troca de propriedade, de modo (tamanho, cor, valor) e do raio covalente/vdW funcionam; as 5 propriedades mostram o aviso certo (inclusive "O Miessler (Tab. 3.5, p. 58) usa outra escala, a de Allen"). A ficha do O traz: 66 pm, 152 pm (Bondi/Mantina), 13,62 eV, 1,46 eV, 3,44, Z_ef 4,55 (Clementi 4,453): todos conferem com o JSON e com a fonte.
- **Teclado:** setas movem o foco (O→F→Ne→Ar→Cl→F), Home/End funcionam, Enter e Espaço abrem o card. (Na primeira tentativa o foco parecia não mudar porque eu lia o elemento antes da atualização; com 150 ms funciona.)
- **Celular 390 px, com toque:** sem rolagem horizontal da página (scrollWidth = 390); a tabela rola na horizontal dentro do cartão; o toque em Cl abre o card com "Ficha completa". Calculadora: sem rolagem horizontal da página.
- **Tema escuro:** legível, sem perda de contraste visível nas capturas (modo Tamanho; a escala de cor foi vista só para eletronegatividade).
- **Console:** nenhum erro nem aviso em desktop, teclado, escuro e celular.
- **Não testei a fundo:** o arrastar dos subníveis na Calculadora (só carregamento, botões e console) e a comparação com Clementi–Raimondi na tela. Os testes unitários cobrem o modelo, mas a interação de arrastar com toque merece uma olhada do Gabriel.
- **Rotulagem/erro conceitual:** a tabela não induz erro de conceito; o aviso de "raio atômico tem várias definições" e o rótulo "teste" estão claros. Ponto de atenção: no modo Tamanho, o círculo de H/He é quase invisível (achado 14).

## 8. Convenções e português
Convenções declaradas: Z* × Z_ef, raio, escala de Pauling × Allen, sinal da AE, ordem de escrita das configurações. Ortografia e termos em pt-BR: sem erros que eu tenha achado; "Klechkowsky" é a grafia do livro (a mais usual é "Klechkowsky/Madelung"). "Aufbau" explicado. Unidades corretas (eV, pm, kJ mol⁻¹).

## Pode publicar?
**Sim, com 4 ajustes rápidos** antes de passar `estado: em-breve` para `disponivel`: (1) corrigir a frase das exceções da AE (achado 1); (2) reescrever as passagens coladas ao livro (achado 2); (3) corrigir a frase "0,35 de cada próton" da Questão 4 (achado 3); (4) declarar o critério de Δχ da Questão 5 (achado 4). Nenhum número está errado em relação às fontes (Miessler e CRC). Os valores de Cordero, Clementi–Raimondi, Bondi e Mantina continuam "a conferir", e o aviso já aparece onde são usados, então não impede a publicação, mas segue pendente.

## O que o Gabriel deve ver primeiro
1. **Cordero, Clementi–Raimondi, Bondi/Mantina:** conferir no artigo (acesso UFSC); hoje vêm da Wikipedia. É o ponto fraco em que IA e IA não se protegem.
2. **Decisão de texto (achado 10):** concorda em dizer que "a Tab. 3.5 do Miessler usa Allen" e manter Pauling na tabela? Conferi: o texto está certo.
3. **Mg × Al (Questão 3):** a explicação por penetração 3s > 3p é a do livro para B/Be, estendida por nós a Mg/Al. Confirmar se quer essa extensão.
4. **Nível de tolerância à paráfrase (achado 2):** só você sabe se as frases coladas passam no seu critério de "palavras próprias".
5. **Extensão nossa de Slater para o 6º período** (Cs–Rn): a tabela mostra Z_ef que o livro não imprime; conferir se aceita deixar assim ou limitar a tabela até Z = 54.
6. Dados: Yb com AE negativa (achado 13) e Hf "≈ 0".
