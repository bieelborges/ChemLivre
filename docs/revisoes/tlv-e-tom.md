# Revisão independente: módulo 4, TLV e Teoria do Orbital Molecular (`tlv-e-tom`)

> Revisor de fontes · 28/11/2026. Quem revisa não escreveu o conteúdo e não corrigiu nada. Fórmula usada: "conferido com a fonte" (nunca "correto"). IA conferindo IA tem pontos cegos parecidos; veja "O que o Gabriel deve ver primeiro" no fim.
> Método: páginas do Miessler (5ª ed., impressa = PDF − 15) e do CRC (84ª ed.) renderizadas e **vistas como imagem** (Fig. 5.7, Tabelas 5.1 e 5.2, p. 127, 128, 132, 135, 136, 140; CRC 9-81, 9-82, 9-83); OCR para as demais. `npm run testar` (283 testes, 12 arquivos, tudo passa) mais 9 mutações em uma cópia fora do repositório; âncora testada em navegador headless (mouse, teclado, toque a 390 px, tema escuro, `prefers-reduced-motion`, console).
> Nota de conversão do CRC: a imagem mostra PDF 1413 = p. 9-81, ou seja PDF = 1332 + n para a p. 9-n (e não 1333 + n). O mapa de fontes está certo.

## 1. Tabela de achados

| # | Gravidade | Onde | O que a fonte diz (página) / o que se viu | Sugestão |
|---|---|---|---|---|
| 1 | **Importante** | MDX, "FHF⁻: três átomos, quatro elétrons" ("mais adiante o livro descreve a ligação do FHF⁻ como de três centros e quatro elétrons (p. 196)") | **A fonte não diz isso.** A p. 196 (Fig. 6.12, ligação de hidrogênio) fala de três orbitais produtos (o mais baixo ligante, o do meio "essencialmente não ligante", o mais alto antiligante) e **não usa** a expressão "3 centros e 4 elétrons". Essa expressão está no **Exercício 8.43, p. 305**, e é sobre o **XeF₂** (σ de três centros e quatro elétrons com orbitais pz). A p. 140 diz "3 centros, 2 elétrons" para o OM ligante (conferido). | Trocar a citação: "a p. 196 mostra os três OM (ligante, não ligante, antiligante), que dão quatro elétrons sobre três centros; o Miessler usa o nome '3 centros e 4 elétrons' para o XeF₂, Ex. 8.43, p. 305". Ou marcar como inferência nossa. |
| 2 | **Importante** | MDX, "É esse o mecanismo que dispensa os orbitais d nas moléculas hipervalentes…" e `Hibridizacao.svelte` (detalhe "E sp³d e sp³d²?": "a hipervalência é tratada pelo VSEPR e pela TOM (ligação de três centros e quatro elétrons)") | O livro diz só que orbitais d na expansão são uma opção e que estudos teóricos sugerem que s e p bastam (p. 46, ref. 2 da p. 69: conferidos). O 3c-4e aparece no livro para XeF₂ (Ex. 8.43) e FHF⁻; **não** para PCl₅/SF₆ nas páginas lidas. O MDX admite isso com `[PENDENTE_FONTE]` no parágrafo seguinte, mas a frase "É esse o mecanismo" e o texto da tela afirmam sem ressalva. | Suavizar: "um dos modelos usados é…"; pôr o mesmo `[PENDENTE_FONTE]` na tela do `Hibridizacao`; ou achar página (Shriver, Gillespie) antes de publicar. |
| 3 | **Importante** | MDX, seção "O limite da TLV" e "Limites dos dois modelos" (p. 122–123, 127–128) | O livro (p. 122, 128) fala da **estrutura/pontos de Lewis** que prevê O₂ diamagnético, não da TLV. A mesma p. 128 cita a ligação especial "de três elétrons" proposta para explicar o O₂, que é justamente a saída da ligação de valência (Pauling). O texto equipara "TLV" a "pares localizados" e diz que ela "não tem onde colocar" os elétrons desemparelhados. É uma extrapolação com página que não a sustenta. | Reescrever como "Lewis / ligação por pares localizados" e acrescentar uma frase de ressalva: versões mais elaboradas da LV (ligações de três elétrons, ressonância) também descrevem o O₂; a vantagem da TOM é fazê-lo sem ajuste (p. 128). Evita ensinar que "a TLV está errada". |
| 4 | **Importante** | Layout a 390 px: `scrollWidth` = 565 px (o conteúdo vaza 175 px) | As 3 tabelas do MDX (híbridos, diatômicas, energias) não têm contêiner rolável e alargam a página; sem elas ainda sobram 453 px por causa da Questão 1 (`<figure>` com margem padrão de 40 px + selects). Consequência medida: no celular o botão "3D" do `Orbital3D` fica em x ≈ 486–540, **fora da tela** (o toque não o alcança sem rolar de lado ou diminuir o zoom). Outras páginas também passam de 390 (vsepr 414, simetria 434), então parte é do layout/`Questao`, mas esta página é a pior. | Envolver `<table>` em contêiner com `overflow-x: auto` (no estilo global do MDX) e corrigir a margem do `figure.questao`. |
| 5 | **Importante** | Tela do `DiagramaOM` (NO, Be₂, He₂⁺…) | Marcadores internos aparecem para o aluno: "DERIVADA por analogia com CO… **[PENDENTE_FONTE: confirmar em outro livro]**" (legenda do NO), "Sem valor: Be₂ não consta… **[PENDENTE_FONTE]**", "… o livro não trata He₂⁺ **[PENDENTE_FONTE para citar valor experimental]**". A tela imprime campos `fonte`, `fonte_comprimento` e `ordem_dos_om_nota` do JSON tal como estão. | Separar "texto para o aluno" de "nota do bibliógrafo" no JSON, ou filtrar `[PENDENTE_FONTE…]` na tela e trocar por "o livro não traz este dado". |
| 6 | Detalhe | Mensagem de Pauli (`tom.ts`) | Texto exibido: "em **o** orbital σ2s os dois elétrons estão com o mesmo spin" (e "em o orbital σ*2s…"). Gramática: "no orbital". | Montar `qual` com "no orbital …". |
| 7 | Detalhe | MDX, "Ordem de ligação": "No O₂, são 8 ligantes e 4 antiligantes: OL = 2 *(p. 124)*" | A fórmula está na p. 124 (conferida), mas o exemplo de contagem do O₂ não é dessa página (a p. 124 usa outra espécie; o OL = 2 do O₂ é p. 128 / Fig. 5.7). | Citar "fórmula p. 124; O₂ p. 126 e 128". |
| 8 | Detalhe | MDX e questões: O₂⁻ 135 pm e O₂²⁻ 150,4 pm | Conferido (p. 128), mas o livro acrescenta que essas distâncias "são influenciadas pelo cátion" (nota de rodapé da tabela p. 128) e devem ser tomadas como aproximadas. O texto não traz o aviso. | Uma frase: "para O₂⁻ e O₂²⁻ a distância depende do cátion do sal (p. 128, nota)". |
| 9 | Detalhe | MDX, "Be₂… é instável *(p. 127)*" | Conferido; a nota V da mesma página diz que cálculos dão ligação muito fraca (o JSON registra, o texto não). | Opcional: repetir a nota V. |
| 10 | Detalhe | `DiagramaOM` para CO | A tela rotula 2σ* como "antiligante" e conta o OL por isso; a nota XI (p. 135) avisa que essa classificação dos σ no CO "não é tão simples". O aviso só aparece no bloco "Referência" depois de completar. | Levar a nota XI para a legenda do CO. |
| 11 | Detalhe | `Hibridizacao.svelte` | A figura sp³ é uma projeção 2D em que os quatro lóbulos não se leem como tetraedro (aparecem como "hélice" de 3 lóbulos mais um pequeno no centro); os 109,5° não são visíveis. Já está marcado como esquemático e o texto/ângulo vêm do dado. Os percentuais de caráter s (50/33/25 %) na legenda não têm página (decorrem da composição). | Aceitável; considerar uma frase "o quarto lóbulo aponta para você". |
| 12 | Detalhe | Testes | Os testes "do livro" comparam o modelo com o JSON do bibliógrafo (OL e magnetismo de cada espécie); só 4 casos-chave e os desemparelhados de Li₂–Ne₂ estão fixados no teste a partir da Fig. 5.7. Funciona (ver controles plantados), mas um erro de transcrição no JSON que o modelo reproduza passaria. Conferi Fig. 5.7 inteira: não há tal erro hoje. | Fixar no teste a linha completa de OL da Fig. 5.7 (Li₂ 1 … Ne₂ 0) e da tabela da p. 128. |

## 2. Alvos específicos pedidos

**(a) Fig. 5.7 p. 126.** Conferido com a fonte (imagem): OL / desemparelhados Li₂ 1/0, Be₂ 0/0, B₂ 1/2, C₂ 2/0, N₂ 3/0, O₂ 2/2, F₂ 1/0, Ne₂ 0/0. Colunas Li₂–N₂ com πu(2p) abaixo de σg(2p); O₂, F₂, Ne₂ com σg(2p) abaixo de πu(2p). "Controversa" para N₂ está na p. 128 (conferido); a p. 132 diz que o espectro fotoelétrico mostra πu abaixo de σg no N₂ e que Stowasser e Hoffmann mostraram a ordem depender do método (conferido). O texto do módulo representa isso bem e declara a convenção.

**(b) Tabela 5.2 p. 133.** Todos os 20 valores de H a Ne conferidos com a fonte (imagem). Diferença 2s–2p: tabela dá B 5,75, C 8,77, N 12,38, F 21,52; o texto da p. 128 dá 5,7 / 8,8 / 12,4 / 21,5. A divergência B (5,7 × 5,75) está explicada no JSON e testada com tolerância de 0,06 eV. Sem problema; não há inconsistência no texto do módulo (ele usa 5,7 citando a p. 128).

**(c) O₂⁺/O₂⁻.** Tabela da p. 128: O₂⁺ 2,5 / 111,6 pm; O₂ 2,0 / 120,8; O₂⁻ 1,5 / 135; O₂²⁻ 1,0 / 150,4. Tabela 5.1 p. 130: 111,6; 120,8; 135; 150,4 (C₂²⁻ 119,1 etc.). Conferido com a fonte. Resolução da questão 03 (OL 2,5 por 8 ligantes e 3 antiligantes; 120,8 → 111,6 pm) confere.

**(d) Páginas não mapeadas.**
- p. 46: conferida; o texto representa bem (d opcional; estudos sugerem que s e p bastam; "hipervalente"). Ref. 2 está na p. 69 (conferido).
- p. 140: conferida ("3 centros, 2 elétrons" para o OM ligante; FHF⁻ 212 kJ/mol e 114,5 pm; HF 574 kJ/mol e 91,7 pm; "cinco dos seis grupos 2p não interagem"; F···F 229 pm). Fiel.
- p. 196: **ver achado 1** (não diz "3 centros e 4 elétrons").
- p. 305 (Ex. 8.43): diz "ligação σ do XeF₂ linear… três centros e quatro elétrons" (conferido); o texto do módulo atribui corretamente ao XeF₂, mas amarra isso ao mecanismo geral da hipervalência (achado 2).
- p. 311: conferida (Pauling usou 3d/4d para o magnetismo de complexos).
- Rótulos sp³d / sp³d² (Fig. 5.34, p. 161: dsp³ e d²sp³; Ex. 5.11, p. 162): conferido; o módulo os usa só como rótulo de geometria, com ressalva escrita (item g).

**(e) CRC p. 9-81 a 9-83.** Conferido com a fonte (imagem): B₂ 1,590 Å ³Σg⁻ (9-81); C₂ 1,2425 ¹Σg⁺ (9-81); CO 1,12823 (9-81); F₂ 1,41193 (9-82); H₂ 0,74144 (9-82); HF 0,91681 (9-82); Li₂ 2,6729 (9-83); N₂ 1,09769 (9-83); NO 1,15077 ²Π₁/₂ (9-83); O₂ 1,20752 ³Σg⁻ (9-83). Todos os pm do JSON batem. Miessler Tabela 5.1 (B₂ 159,0; C₂ 124,2; N₂ 109,8; O₂ 120,8; F₂ 141,2; CO 112,8; NO 115,1; NO⁺ 106,3; NO⁻ 126,7; H₂ 74,1; H₂⁺ 105,2): conferido.

**(f) Valores derivados.** NO (OL 2,5; para), He₂⁺, e os magnetismos de O₂⁺, O₂⁻, CO, HF, H₂, H₂⁺, He₂ estão como `*_derivado`; texto, tela ("o resto o livro não traz… valor derivado") e questões **não** os atribuem ao livro. Texto do MDX marca "derivado" e `[PENDENTE_FONTE]`. Questão 03 usa OL do O₂⁺ = 2,5, que **é** do livro (p. 128), não derivado. Único problema: o marcador cru na tela (achado 5). Termo ²Π do CRC como corroboração do NO: conferido na imagem.

**(g) sp³d/sp³d².** Só como rótulo de geometria, com a ressalva em caixa de texto, no JSON (`aviso_de_rigor`) e na tela. Sem "expansão do octeto por orbitais d". Ver achado 2 sobre a alternativa proposta.

**(h) NH₃ 106,6° × 106,7°.** Miessler p. 160: 106,6° (conferido); H₂O 104,5° (conferido). O `vsepr.json` do módulo 2 usa 106,7 / 106,67 (CRC). Não é contradição (fontes diferentes, e o módulo 4 cita explicitamente o Miessler), mas o aluno verá 106,7° num módulo e 106,6° no outro sem explicação. Sugestão: nota "(Miessler 106,6°; CRC 106,7°)" em um dos dois.

**(i) Cópia disfarçada.** Comparei as frases dos trechos conferidos (p. 118–128, 133–136, 139–140, 159–162). Estrutura e conceitos seguem o livro de perto (as três condições da p. 118, "dois átomos vizinhos mais eletronegativos puxam para baixo", explicação do HF), mas as frases são reescritas e há acréscimos próprios. Nenhuma frase copiada encontrada; paráfrase próxima na seção "Por que a mistura s–p some" (p. 128) e no HF (Ex. 5.3), aceitável com a página citada. Não há figura nem tabela do livro copiada (tabelas geradas do JSON; formas dos orbitais por funções matemáticas).

**(j) Afirmação sem página.** As numéricas estão todas com página. Sem página, mas sem numérico: legenda "sp 50 % de s, sp² 33 %, sp³ 25 %" (Hibridizacao); "a TLV não prevê a geometria" tem p. 160 e confere ("o número de orbitais… costuma ser o mesmo que o número estérico"). Também "TOM qualitativa não dá energias precisas" (p. 159, conferido).

## 3. Texto do MDX: amostragem (≈ todas as numéricas, > 1/3 das conceituais)

Conferido com a fonte: p. 118–123 (condições, CLOA, σ/π, não ligante, conservação do número de orbitais, 1s não mistura com 2s no N₂, Aufbau/Hund/Pauli); p. 124 (OL, g/u, mistura s–p, Fig. 5.6); p. 125 (para/diamagnético); p. 126 (momento magnético p/ cap. 10; H₂⁺ 105,2 × 74,1 pm); p. 127 (He₂ 0,01 J/mol × 436 kJ/mol, Li₂, Be₂, B₂ com a frase "provavelmente diamagnético" sem mistura, C₂ duas π e nenhuma σ, N₂ 109,8 pm e 942 kJ/mol); p. 128 (5,7/8,8/12,4/21,5 eV; O₂ para e ímã; tabela; F₂ dia; Ne₂ transitória; "triunfo da TOM"); p. 129 (Fig. 5.8, mínimo em 10 elétrons, N₂<O₂<F₂ com raios decrescentes); p. 130–132 (fotoelétrica e nota VIII); p. 133 e 135–136 (CO, HF, 10–14 eV); p. 139–140, 158–162 (BF₃, LUMO, TLV × TOM, "TOM ganhou destaque"). Nenhuma divergência numérica encontrada.

## 4. Questões

| Q | Resolução confere? | Dicas levam à resposta? | Alternativa errada defensável? | Obs. |
|---|---|---|---|---|
| 01 (diagrama, 6 lacunas) | Sim (σ2p < π2p no O₂ sem mistura; π*² desemparelhados; OL 2; para) | Sim | Não | Dica 1 usa Tabela 5.2 (−32,38 e −15,85 eV: conferidos). Isto é um conjunto de selects, não o diagrama interativo; aceitável. Tamanho no celular: ver achado 4. |
| 02 (múltipla) | Sim | Sim | Alternativa 3 ("todo composto de um só elemento é paramagnético") é claramente falsa; alternativa 4 também. Nenhuma defensável. | Fecho "o modelo de Lewis só descreve a ligação": ver achado 3 (tolerável, pois é Lewis). |
| 03 (slider, OL do O₂⁺) | Sim: 8 ligantes, 3 antiligantes, 2,5; 120,8 → 111,6 pm (p. 128, Tab. 5.1) | Sim | n/a | Passo 0,5 e tolerância 0,1: o aluno só acerta no 2,5. OK. |
| 04 (arrastar, ordenar distâncias) | Sim: N₂ 109,77 < O₂ 120,75 < C₂ 124,25 < F₂ 141,19 < B₂ 159,0 (CRC e Miessler, mesma ordem) | Sim, mas com heurística frágil ("mesma OL → átomo maior = mais longa") | Diferença O₂ × C₂ = 3,5 pm (CRC) / 3,4 pm (Miessler): ordem estável nas duas fontes, porém difícil de prever só pela teoria; a resolução já avisa "os valores medidos têm a palavra final". Dificuldade alta para o nível; considerar rotular como "difícil" ou trocar C₂ por espécie com diferença maior. Heurística de raio falha em geral (por exemplo F₂ é anormalmente longa para a OL, por repulsão de pares isolados); aqui acerta por coincidência. | Sem defeito de conteúdo. |
| 05 (múltipla, He₂) | Sim (OL 0; p. 126–127) | Sim | Não | Resolução menciona erro de achar que o antiligante "não existe" (bom: erro de aluno). |

## 5. Âncora no navegador (headless; dev server em :4321)

- **Mouse (1280 px, claro):** 16 vagas editáveis no O₂; modo guiado seguiu o destaque em 17 cliques até "Diagrama completo" (OL 2, paramagnético, referência "o que o livro afirma", CRC 120,75 pm). Erros: ↑↑ no mesmo orbital → Pauli com o porquê; elétron em π*2p com σ*2s vago → Aufbau; π*2p emparelhado com outro vazio → aviso de Hund (sem resultado final). Passou.
- **Teclado:** ↑ e → moveram o foco (σ2s → σ*2s, vaga 2), Espaço → ↑, Enter → ↓. Passou.
- **Alternadores:** livre × guiado funciona; "sem mistura" no B₂ fecha em diamagnético com a mensagem "o livro faz exatamente esta pergunta (p. 127)" e a referência é suprimida ("com a ordem trocada a comparação não vale"): comportamento bom. N₂ mostra o aviso "controversa (p. 128)" e o dado do espectro (p. 132). Corte (SVG) × 3D: o 3D carregou sob demanda (canvas presente; lóbulos π*2p com quatro lóbulos e nós corretos); só avisos de desempenho do WebGL em headless, sem erro.
- **Toque a 390 px, escuro:** vagas de 44 × 44 px; 17 toques até completar; colunas laterais viram uma linha de texto; legível no escuro. Mas **a página vaza horizontalmente (achado 4)**.
- **`prefers-reduced-motion: reduce`:** emulado; sem erro, nenhuma animação obrigatória observada.
- **Console:** nenhum erro; só avisos de GPU do WebGL headless.
- **Desenhos que poderiam induzir erro conceitual:** (1) legenda do `Orbital3D` já diz que a cor é fase e não carga e que as formas moleculares são qualitativas (hidrogenoides Z = 1, distância arbitrária): boa. (2) Colunas laterais de orbitais atômicos em posição qualitativa (marcado "não estão em escala"). (3) Sp³ 2D (achado 11). Nada que ensine algo falso.

## 6. Testes e controles plantados

`npm run testar`: 12 arquivos, 283 testes, todos passam. Mutações em cópia isolada (repositório intocado), cada uma **foi reprovada** pelos testes: remover Pauli (>2 elétrons) → falha o controle plantado "3 elétrons no mesmo orbital"; remover Pauli de spins iguais; trocar OL de (lig − anti) para (lig + anti) → 27 falhas; remover aviso de Hund → 2 falhas; remover Aufbau; remover contagem; limiar de paramagnetismo errado → 5 falhas; B₂ com ordem sem mistura no JSON → 5 falhas; OL do O₂⁺ = 2 no JSON → 2 falhas. Os testes reprovam o errado.

## 7. Pode publicar?

**Ainda não, sem 4 acertos pequenos** (nenhum crítico): corrigir a citação do FHF⁻ (achado 1) e suavizar a generalização da hipervalência (2); reescrever "TLV" × "Lewis" (3); impedir a rolagem horizontal a 390 px (4) e esconder os `[PENDENTE_FONTE]` da tela (5). Números, tabelas, ordem dos OM, distâncias do CRC e do Miessler: conferidos com a fonte, sem divergência. Depois disso, publicar com o aviso padrão ("em revisão"/IA).

## 8. O que o Gabriel deve ver primeiro

1. **Achados 1 e 2 (FHF⁻ e hipervalência):** é o único ponto em que o texto diz algo que a página citada não diz. A decisão é sua: manter a explicação "3c-4e para SF₆/PCl₅" (pedagogicamente boa, comum em textos como Shriver, mas sem página aberta no acervo) ou aceitar a versão suavizada.
2. **Achado 3 (TLV × Lewis):** a tese central do módulo ("a TLV não explica o O₂") precisa de uma redação que não seja injusta com a ligação de valência; é decisão de professor, não de IA (ponto cego provável: eu e o redator lemos o livro do mesmo jeito).
3. **Ordem dos OM como padrão do site** (π2p abaixo de σ2p até N₂): é a do livro e do espectro fotoelétrico; confirme que quer isso em N₂ (o livro a chama de controversa).
4. **Questão 04:** a diferença de 3,5 pm entre O₂ e C₂ é pequena; confirme se o nível lhe serve.
5. **NO, He₂⁺ e magnetismos derivados:** continuam sem fonte de livro; considere abrir Shriver & Atkins ou o livro do acervo para NO antes de remover o rótulo "derivado".
6. **NH₃ 106,6° (Miessler) × 106,7° (CRC, módulo 2):** escolha uma nota de convenção.
7. **Ver no celular real:** tabelas e Questão 1 (achado 4).
