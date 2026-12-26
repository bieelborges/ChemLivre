# Revisão independente: módulo 4 (`tlv-e-tom`), versão "visual primeiro" (onda A)

> Revisor de fontes · 09/12/2026. Quem revisa não escreveu o conteúdo e não corrigiu nada. Fórmula usada: "conferido com a fonte" (nunca "correto"). IA conferindo IA tem pontos cegos parecidos; veja "O que o Gabriel deve ver primeiro" no fim.
> Revisão anterior (28/11/2026, versão texto): `docs/arquivo/revisoes/tlv-e-tom.md`, mantida intacta.
> Método: Miessler 5ª ed. (impressa = PDF − 15) por OCR nas p. 117–137, 139–140, 158–163, 46, 196, 305, 311, e **vistas como imagem** as p. 117, 118 e 136; CRC 84ª ed. p. 9-82 e 9-83 **vistas como imagem**. `npm run testar` (19 arquivos, 512 testes, tudo passa) mais 14 mutações em cópia isolada fora do repositório (`tom-figuras.test.ts`, depois `src/lib/` inteiro). Navegador sem cabeça (Chromium) no servidor local já em execução: 390 px escuro com toque, 1280 px claro, teclado, Esc, tecla M, "Montar no diagrama", console.

## 1. A revisão anterior: o que foi corrigido

| Achado de 28/11 | Situação hoje |
|---|---|
| 1 FHF⁻ "3c-4e" atribuído à p. 196 | **Corrigido.** MDX l. 302: "conta nossa, a partir da p. 140; a p. 196… mostra os três OM"; "3c-4e" atribuído ao XeF₂ (Ex. 8.43, p. 305). Conferido com a fonte (p. 140, 196, 305). |
| 2 Hipervalência como "o mecanismo" | **Corrigido.** MDX l. 112 ("Um dos modelos usados") e l. 304 (`[PENDENTE_FONTE]`, "hipótese de trabalho"); `Hibridizacao` (detalhe sp³d) diz "Para o PCl₅ e o SF₆ ainda falta uma fonte conferida". O `aviso_de_rigor` do JSON (l. 239) ainda afirma "a hipervalência se explica… pela TOM (3c-4e)", mas não aparece na tela (nenhum componente o lê). |
| 3 TLV × Lewis | **Corrigido em parte.** `ContrasteO2` e a janela da cena dizem "estrutura de Lewis" e trazem a ressalva da p. 128 (conferida). Restos: ver achados 6 e 7 abaixo. |
| 4 Página vaza a 390 px | **Corrigido.** `scrollWidth` = 390 a 390 px; as 3 tabelas estão em contêiner com `overflow-x: auto`. Sobra uma rolagem interna escondida na figura das energias (achado 9). |
| 5 `[PENDENTE_FONTE]` cru na tela | **Corrigido.** `paraOAluno()` (`tom.ts` l. 511) troca o marcador por "(ainda sem fonte de livro para isto)". |
| 6 "em o orbital σ2s" (Pauli) | **Aberto.** `src/lib/tom.ts` l. 298 e 303 seguem montando "em o orbital …" / "em um dos orbitais …". |
| 7 Página do exemplo O₂ na OL | **Corrigido** (MDX l. 228). |
| 8 O₂⁻/O₂²⁻ dependem do cátion | **Corrigido** (MDX l. 232). Conferido com a fonte (nota da tabela, p. 128). |
| 9 Nota V do Be₂ | Parcial: só no cartão da grade (texto do campo `fonte`). Aceitável. |
| 10 Nota XI do CO | **Corrigido:** legenda do `Heteronucleares` e cartão de cada σ no `DiagramaOM` (l. 394–396). Conferido (p. 135). |
| 11 sp³ ilegível; % de caráter s sem página | **Corrigido.** O desenho agora lê como tetraedro (1 lóbulo para cima, 3 para baixo, um "vindo na sua direção"); os % são calculados da composição e ditos como conta. |
| 12 Testes não fixam a linha da Fig. 5.7 | **Aberto** (`tom.test.ts` não mudou). Ver achado 14. |

## 2. Tabela de achados (versão visual)

Gravidades: **erro de química**, **erro de fonte/página**, **conceito induzido**, **regra violada**, **polimento**.

| # | Gravidade | Onde | O que a fonte diz / o que se viu | Sugestão |
|---|---|---|---|---|
| 1 | **Erro de química (figura × legenda)** | MDX l. 246, legenda da cena `familia-das-diatomicas` | "o N₂ é o mais curto", mas a grade inclui o **H₂ (74,14 pm)**, e a própria figura diz "o menor diâmetro é o H₂". Além disso, os exemplos não sustentam a frase "a OL sozinha não decide a distância" (N₂ curto *confirma* a OL; C₂ sem σ não fala de distância). O livro diz o contrário na ênfase: "a ordem de ligação é o fator mais importante, suplantando os raios covalentes" (p. 129, conferido). | Reescrever: "Entre B₂ e F₂ o mais curto é o N₂ (OL 3); para OL igual (B₂ × F₂, C₂ × O₂) o tamanho do átomo desempata. A OL pesa mais que o raio (p. 129)". |
| 2 | **Conceito induzido** | `SobreposicaoOA` (figura) + `tom-figuras.ts` l. 238–241 + legenda MDX l. 143 + conceito `om-antiligante` | O site vira o p<sub>z</sub> de B para A para que "soma = ligante" também no par p<sub>z</sub>–p<sub>z</sub>. O Miessler adota o **contrário**: eixos z no mesmo sentido, "os p<sub>z</sub> **subtraem-se** para formar σ e somam-se para formar σ\*" (p. 120, texto e nota III, conferido). A convenção é legítima (a própria nota III a descreve), mas **só está no comentário do código**: a tela, a legenda ("a soma dá o ligante") e o glossário ("antiligante = diferença") a apresentam como regra geral. Aluno que abrir o livro verá o oposto. | Declarar na figura (aba p<sub>z</sub>+p<sub>z</sub>) e na janela: "Aqui o p<sub>z</sub> de B aponta para A; com os dois eixos no mesmo sentido, como no Miessler (p. 120, nota III), é a diferença que liga. O sinal global de um orbital é arbitrário". Ajustar a definição de `om-antiligante`. |
| 3 | **Conceito induzido** | `SobreposicaoOA`, quadros "soma" e "diferença"; `tom-figuras.ts` l. 313 (`combinacao` sem normalizar) e l. 393 (limite do contorno fixo) | Sem normalizar, na distância do H₂ (S = 0,75) a soma aparece **grande** e a diferença **pequena** (captura a 1280 px: σ\* com dois lóbulos minúsculos). Normalizados, os fatores seriam 1/√(2+2S) ≈ 0,53 e 1/√(2−2S) ≈ 1,41: o σ\* é que ficaria mais "espalhado". A figura sugere "o antiligante é pequeno/fraco", e o livro diz que o σ\* desestabiliza **mais** do que o σ estabiliza (ΔE<sub>σ\*</sub> > ΔE<sub>σ</sub>, nota I, p. 118, vista na imagem). | Normalizar cada combinação antes de traçar (1/√(2 ± 2S), com S já calculado) ou avisar "tamanhos não comparáveis entre soma e diferença". |
| 4 | **Conceito induzido** | `OrdemDosOM.svelte` l. 95 ("some em O₂ e F₂"); `EnergiaOrbitaisAtomicos.svelte` l. 185 ("a mistura s–p some de N₂ para O₂"); MDX l. 171 (título "Por que a mistura some…"); JSON l. 158 ("elimina a mistura") | O livro: a interação s–p **diminui** e "não é suficiente em O₂ para empurrar o σ(2p)" acima dos π (p. 128, conferido); a ordem "normal" volta. O próprio glossário (`mistura-s-p`: "o efeito é pequeno") e o corpo da janela (l. 176) dizem certo. Com o botão "Mistura s–p: **desligada**" = ordem do O₂, o aluno conclui que no O₂ não há mistura nenhuma. | Trocar "some" por "diminui e não basta para inverter"; renomear o alternador para "ordem com inversão / sem inversão" (ou "mistura forte / fraca"). |
| 5 | **Conceito induzido** | `GradeDiatomicas.svelte` l. 166 e 184–204 | Com Cor = ordem de ligação, **OL 0** (Be₂, Ne₂) recebe a cor mais clara da escala, quase igual ao fundo (claro e escuro), e as duas casas têm contorno tracejado ("sem comprimento"). Na legenda o mesmo tracejado aparece como "sem dado" ao lado da escala de cor. Resultado visto: Be₂ e Ne₂ parecem "sem dado de OL", quando OL 0 é justamente o dado que o livro afirma (Fig. 5.7, p. 126; p. 127–128). | Dar a OL 0 uma aparência própria (contorno cheio, valor "0" sempre escrito) e separar na legenda "tracejado = sem comprimento" de "hachura = sem OL". |
| 6 | **Conceito induzido** (resto do achado 3 antigo) | `DiagramaOM.svelte` l. 368 | O bloco que aparece ao completar o O₂ tem o título **"TLV × TOM:"**, mas o texto fala da estrutura de Lewis. É exatamente a equiparação que a revisão anterior pediu para tirar (p. 122 e 128 falam de Lewis). | Título "Lewis × TOM". |
| 7 | Erro de fonte/página (extrapolação) | MDX l. 70 | "A descrição por pares localizados (Lewis, **e a TLV simples**) não explica o paramagnetismo do O₂ e do B₂ (p. 127–128)". As páginas dizem "modelo de pontos de Lewis" (B₂, p. 127) e "estrutura de pontos de Lewis" (O₂, p. 128); não falam de TLV. | Tirar "e a TLV simples" ou marcar como leitura nossa. Considerar renomear a cena `limite-da-tlv` (o glossário aponta `paramagnetismo`/`diamagnetismo` para ela). |
| 8 | **Regra/visual** (layout) | `ContrasteO2.svelte` l. 193–200 (grade de 3 colunas ≥ 900 px) | A 1280 px a coluna "Orbitais moleculares" mede 203 px mas o conteúdo mede 280 px: os rótulos "π\*2p antiligante" invadem a coluna do ímã e **cobrem a metade esquerda do botão "Ligar o ímã"** (`elementFromPoint` no botão devolve o rótulo π\*2p; o clique no centro ainda funciona). O ímã fica minúsculo. | Dar mais largura à coluna do diagrama (ex.: `1fr 1.5fr 1fr`) ou empilhar em 2 linhas até ~1100 px. |
| 9 | **Regra/visual** (celular) | `EnergiaOrbitaisAtomicos.svelte` l. 48 e 117; legenda em espectro | A 390 px o SVG tem 480 px dentro de uma rolagem interna de 308 px **sem indicação**: **F e Ne ficam fora da tela**, e eles são o ponto da cena (21,5 eV no F). Os rótulos da legenda em espectro se sobrepõem ("12,816,319,823,426,9"). | Encolher o SVG à largura (viewBox já permite) ou mostrar a dica "arraste para o lado"; menos marcas na legenda em telas estreitas. |
| 10 | Conceito induzido (leve) | `EnergiaOrbitaisAtomicos.svelte` l. 43 e 181 | Tamanho do ponto = \|energia\|: o maior ponto é o orbital **mais baixo** (mais preso). O eixo y já mostra a energia; o tamanho repete a informação com o sinal trocado, e "maior = mais energia" é a leitura ingênua. | Dizer na legenda "ponto maior = orbital mais preso (energia mais negativa)". Atende à regra do Gabriel (tamanho combinável) sem confundir. |
| 11 | Conceito induzido (leve) | `GradeDiatomicas` (escala de tamanho) e `ESPECIES_DA_GRADE` (`tom-figuras.ts` l. 360) | Com H₂ (74 pm) e Li₂ (267 pm) nos extremos, a escala linear 20–100 % comprime B₂…F₂ (110–159 pm): o mínimo em N₂, que a cena quer mostrar (Fig. 5.8, p. 129), quase não se vê; o Li₂ domina. O título diz "Li₂ a Ne₂" mas a grade começa no H₂. | Escala só com B₂–F₂ e íons do O₂ (ou um botão "só o bloco p"); ou tirar H₂ e Li₂ da escala de tamanho. |
| 12 | Erro de fonte (dado omitido) | `src/data/tlv-e-tom.json` l. 38–46 (H₂) e 195–205 (HF) | O CRC p. 9-82 (vista como imagem) traz **¹Σg⁺ para H₂** e **¹Σ⁺ para HF**, mas o JSON não tem `estado_fundamental_crc` para eles; por isso a grade mostra o magnetismo do H₂ como "sem dado com fonte". Não é invenção, é dado com fonte deixado de fora. | Pedir ao bibliógrafo: acrescentar o termo do CRC para H₂, HF (e Li₂, ¹Σg⁺, p. 9-83, se quiser redundância). |
| 13 | Polimento | `Hibridizacao.svelte` l. 198 e 205 | (a) "O número de híbridos **é** o número estérico" (o livro: "**com frequência** é o mesmo", p. 160, conferido; a legenda do MDX diz "costuma"). (b) "número **estérico**" aqui × "número **estéreo**" no MDX e no módulo 2. (c) "veja 'Formas dos orbitais'": essa figura (`Orbital3D`) não está mais na página; referência solta. | Ajustar as três frases. |
| 14 | **Testes** | `src/lib/tom-figuras.test.ts` l. 63–85; `tom.test.ts` | Mutações na cópia isolada: **5 das 10 leituras qualitativas de `CONTRIBUICOES` podem ser invertidas sem nenhum teste reprovar** (CO 2σ, 2σ\*, 3σ\*; HF σ, σ\*). Também passou um erro de digitação no JSON (O₂ 120,75 → 112,75 pm), em todos os testes de `src/lib/`. As outras 8 mutações foram reprovadas (abaixo). | Fixar cada peso com a página (2σ → O, 2σ\* → C, 1π → O, 3σ → C, 1π\* → C, p. 135–136; HF σ → F, σ\* → H, p. 135–136) e a coluna inteira de comprimentos (CRC) e de OL (Fig. 5.7) no teste. |
| 15 | Polimento | `CenaOrdemDeLigacao.svelte` l. 79–86 | Com o diagrama vazio o selo diz "**diamagnético** (montagem incompleta)". | Mostrar "—" até completar. |
| 16 | Polimento | `GradeDiatomicas.svelte` l. 177 | No modo "Valor" com Cor = magnetismo aparece "para"/"dia" cru. | "para-" / "diamagnético" por extenso ou ícone ↑↑ / ↑↓. |
| 17 | Polimento | `GradeDiatomicas` (cartão a 390 px) | O cartão abre **sobre** a linha da espécie tocada (O₂ ficou coberto). A regra "cartão colado ao item" é atendida no desktop; no celular o item some. | Abrir acima quando o item está na metade de baixo, ou rolar o item para o topo antes. |
| 18 | Polimento (acessibilidade) | `DiagramaEnergia.svelte` l. 210–222 (prop nova `aoTocarRotulo`) | Cada rótulo de OM virou botão: o contrato (§7) dizia "um só ponto de parada no Tab"; agora são 1 + 6 a 8 paradas por diagrama, e a página tem 4 diagramas. Funciona (Tab, Enter, Esc testados). | Aceitável; registrar no contrato ou usar tabindex móvel também nos rótulos. |
| 19 | Polimento (glossário) | `src/data/conceitos.json` | `diagrama-de-om`: "em O₂, F₂ e Ne₂ a ordem **se inverte**" (o livro diz que a ordem "normal" **retorna**, p. 128); `hipervalente`: "como PCl₅ e SF₆" com fonte p. 46, mas a p. 46 traz **ClF₃** e SF₆ (OCR conferido); `homo-lumo`: fonte p. 134–135, a definição está na **p. 136** (vista na imagem); `om-nao-ligante`: só cita a simetria, o livro também cita a energia muito diferente (p. 119–120). | Pedir ao curador de conceitos. |
| 20 | Polimento | `src/lib/tom.ts` l. 298 e 303 | Achado 6 antigo: "em o orbital σ2s". | "no orbital …". |
| 21 | Dúvida de física (baixa) | `magnetismoComFonte` (`tom-figuras.ts` l. 170) | NO: dubleto → "paramagnético" pelo termo ²Π do CRC (p. 9-83, conferido). Está de acordo com o pedido. Ressalva para o Gabriel: o nível ²Π₁/₂ isolado tem momento magnético quase nulo (acoplamento spin-órbita); o NO é paramagnético à temperatura ambiente porque o ²Π₃/₂ está populado. Não muda a tela; pode merecer uma frase se alguém perguntar. | Nenhuma ação obrigatória. |

## 3. Conferência das legendas e janelas (amostragem)

**Todas as afirmações numéricas** e bem mais de 1/3 das conceituais foram abertas na página impressa.

- **Conferido com a fonte:** três condições (p. 118, imagem); CLOA, σ/σ\*, nó, não ligante (p. 118–120); conservação do número de orbitais (p. 120); σ/π pela rotação C₂ e s + p<sub>x</sub> sem OM (p. 120–121); energia e 1s × 2s no N₂ (p. 122, Fig. 5.4); Lewis O₂ diamagnético (p. 122–123); Aufbau/Hund/Pauli (p. 123); OL e g/u (p. 124); mistura s–p (p. 124–125, Fig. 5.6); para/dia (p. 125); momento magnético no cap. 10 (p. 125–126); H₂, H₂⁺ 105,2/74,1 pm, He₂ 0,01 J mol⁻¹ × 436 kJ mol⁻¹ (p. 126–127); Li₂, Be₂, B₂ ("o modelo de pontos de Lewis não pode considerar", p. 127), C₂ sem σ, N₂ 109,8 pm e 942 kJ mol⁻¹ (p. 127); 5,7/8,8/12,4/21,5 eV, "controversa", O₂ no ímã, tabela 2,5/2,0/1,5/1,0 e 111,6/120,8/135/150,4 pm, nota do cátion, "três elétrons", F₂ (p. 128); Fig. 5.8 e "a OL é o fator mais importante" (p. 129); nota VIII (p. 130); Stowasser e Hoffmann (p. 132); Tabela 5.2 inteira (p. 133, OCR batendo com o JSON); CO: lado do O puxado para baixo, 1π abaixo de 3σ, 2σ do 2s do O, 2σ\* do 2s do C, 10–14 eV, 3σ com lóbulo no C, 1π no O e 1π\* no C, OL 3 (p. 135); HF: >26 eV, −18,65 e −13,61 eV, 2p<sub>x,y</sub> não ligantes, "todos inclinados em direção ao flúor" (p. 136, **imagem**); HOMO/LUMO e M–C–O (p. 136–137); FHF⁻ (p. 139–140: grupos 1 e 3, "3 centros, 2 elétrons", grupos 2 e 4 quase não ligantes, 212 × 574 kJ mol⁻¹, 114,5 × 91,7 pm); BF₃ (p. 158–159, 161–162); híbridos, CH₄/NH₃ 106,6°/H₂O 104,5°, duas descrições da água, "com frequência = número estérico" (p. 159–160); "TOM ganhou destaque" (p. 162); p. 46 (d opcional; s e p bastam; "hipervalente"); p. 305 (XeF₂ 3c-4e).
- **CRC (imagem):** F₂ 1,41193 Å ¹Σg⁺, H₂ 0,74144 ¹Σg⁺, HF 0,91681 ¹Σ⁺ (p. 9-82); Li₂ 2,6729 ¹Σg⁺, N₂ 1,09769 ¹Σg⁺, NO 1,15077 ²Π₁/₂, O₂ 1,20752 ³Σg⁻ (p. 9-83). Todos batem com o JSON.
- **`CONTRIBUICOES` (CO, HF):** as 10 leituras **conferem com a fonte** (p. 135–136). A de 3σ\* é inferência pela regra geral da p. 135 e diz isso.
- **Magnetismo por fonte:** O₂, B₂ (livro, "para"); C₂, N₂, F₂, Li₂, Be₂, Ne₂ (livro); CO "dia" pelo singleto do CRC (p. 9-81); **NO "para" pelo ²Π** (p. 9-83); **O₂⁺, O₂⁻ e He₂⁺ "sem dado"**; NO e He₂⁺ sem OL no mapa (só "pelas regras" no cartão). Conforme o pedido.
- **A fonte não diz isso / página errada:** só os itens 1, 4, 7 e 19 acima.
- **Cópia disfarçada:** nenhuma frase próxima demais do livro encontrada nas legendas novas. Nenhuma imagem no módulo (tudo SVG por código; `git status` sem imagem nova; nada de `referencias/`).

## 4. As figuras ensinam o conceito certo? (item c)

| Figura | Veredito |
|---|---|
| Lewis × TOM × ímã (`ContrasteO2`) | Conceito certo: quem prevê "diamagnético" é a estrutura de Lewis, com a ressalva da p. 128 na legenda. Lewis O=O com 2 pares por O; N₂ com 1 par. Defeito de layout a 1280 px (achado 8). |
| sp³d / sp³d² | Só rótulo de geometria, em `<details>`, sem lóbulo d. Conferido. |
| Ordem dos OM | Ordem do Miessler, com o aviso "controversa" no N₂ (p. 128) e o espectro (p. 132) no `DiagramaOM`, no `OrdemDosOM` e na janela. B₂ mostra a troca de magnetismo (testado: M troca para "diamagnético" e avisa "não é a ordem do livro"). Problema só no verbo "some" (achado 4). |
| Energia × distância | Esquema de Morse, "sem unidade e sem valores", dito na figura. Conferido. |
| Ferromagnetismo | Só frase de fronteira (cartão do selo; janelas l. 132 e 230). Três vezes no módulo; aceitável. |
| Cartão do OM | Abre colado ao rótulo, com o **corte** do orbital (π\*2p com 4 lóbulos e os dois planos nodais, como a Fig. 5.2c, p. 119–120), tipo, vagas ocupadas, HOMO/LUMO e fonte; nas heteronucleares, sem corte e com a régua. Esc fecha. |
| Sobreposição | Matemática conferida pelos testes (S exato do 1s, Mulliken 2pσ, S = 0 em p<sub>z</sub>–p<sub>x</sub>). Problemas: convenção de sinal não declarada (2) e tamanhos não normalizados (3). |
| Grade e energias | Combináveis (tamanho, cor, valor) com legenda em espectro, como pediu o Gabriel; "sem dado" nunca vira zero. Problemas: 1, 5, 9, 10, 11. |

## 5. Legendas, termos, cenas e links (item d)

- 9 legendas, de **24 a 39 palavras** (todas ≤ 50).
- 21 `<Termo>` usados; **todos existem** em `conceitos.json`.
- Ids de cena: `ancora`, `hibridizacao`, `limite-da-tlv`, `formacao-de-om`, `mistura-s-p`, `energia-dos-orbitais-atomicos`, `ordem-de-ligacao`, `familia-das-diatomicas`, `heteronucleares` (todos presentes na página renderizada).
- Links: `/inorganica/simetria` e `/inorganica/vsepr` (×2) resolvem.

## 6. Regras do Gabriel (item e)

- Detalhe em **cartão colado ao item**: `DiagramaOM`, `Heteronucleares`, `GradeDiatomicas`, `EnergiaOrbitaisAtomicos`, `Hibridizacao`, `SobreposicaoOA`, `CenaOrdemDeLigacao`. Atendido (ressalva do achado 17 no celular).
- `GradeDiatomicas` e `EnergiaOrbitaisAtomicos` com **tamanho/cor/valor combináveis** e **legenda em espectro**: atendido.
- **Nada de formulário** nas figuras: atendido (botões, toque, setas, M). As questões não mudaram; a Questão 1 continua sendo um conjunto de seletores (já anotado em 28/11; ver dúvidas).
- **Sem imagem gerada por IA**: atendido (só SVG por código e 3D sob demanda).
- **`DiagramaEnergia.svelte`**: as props novas (`aoTocarRotulo`, `marcas`, `realce`) são opcionais e sem efeito quando ausentes; o componente só é usado no módulo 4 (`DiagramaOM`, `OrdemDosOM`, `Heteronucleares`, `ContrasteO2`; `DiagramaCaixas` só cita o tipo). Nada quebrou; testes passam. Ressalva: paradas de Tab (achado 18) e a transição de `top` também roda ao redimensionar a janela (inofensivo).

## 7. Testes (item f)

`npm run testar`: **19 arquivos, 512 testes, tudo passa.** Mutações numa cópia isolada (repositório intocado):

| Mutação | Resultado |
|---|---|
| dubleto vira diamagnético (NO) | reprovada |
| Lewis sem dividir por 2 | reprovada |
| `ordemComFonte` usa o valor derivado | reprovada |
| H₂ ganha termo tripleto no JSON | reprovada ("magnetismo com fonte nunca contradiz as regras") |
| energia 2p do F trocada no JSON | reprovada (em `tom.test.ts`) |
| raio do ponto invertido | reprovada |
| curva antiligante com poço | reprovada |
| p<sub>z</sub> de B sem inverter | reprovada (5 testes) |
| CO 2σ, 2σ\*, 3σ\* invertidos; HF σ, σ\* invertidos | **passaram** (5 de 5) |
| O₂ 120,75 → 112,75 pm no JSON | **passou** (todos os testes de `src/lib/`) |

Conclusão: o `tom-figuras.test.ts` reprova erros de lógica reais, mas **não protege metade das leituras qualitativas nem os números do JSON** (achado 14).

## 8. Navegador

- 390 px, escuro, toque: sem rolagem horizontal da página; tocar no rótulo π\*2p abre o cartão colado (Esc fecha); "Montar o O₂ no diagrama" da grade leva a âncora; tecla M no `OrdemDosOM` troca a ordem e o magnetismo do B₂; Espaço e setas põem elétrons na âncora (contadores atualizam). **Console sem erro** (390 e 1280).
- 1280 px, claro: tudo hidrata; problema de sobreposição no `ContrasteO2` (achado 8).

## 9. Pode publicar?

**Ainda não**, mas falta pouco e nada é crítico de dado (todos os números e páginas conferem). Antes de publicar: corrigir a legenda da grade (1), declarar a convenção de sinal do p<sub>z</sub> (2), normalizar ou avisar os tamanhos da soma/diferença (3), trocar "some" (4), dar cara própria à OL 0 (5), "Lewis × TOM" (6) e os dois problemas de layout (8, 9). O resto pode ir junto ou depois. Testes (14) antes de o conteúdo mudar de novo.

## 10. O que o Gabriel deve ver primeiro

1. **Convenção de sinal (achado 2):** o site diz "soma = ligante" e o seu livro, para p<sub>z</sub>, diz "diferença = ligante". Qual convenção você quer ensinar? (Ponto cego provável: eu e o redator lemos a mesma figura.)
2. **Tamanho do σ\* na sobreposição (achado 3):** olhe a aba s + s; o antiligante parece "pequeno". Pedagogicamente, isso incomoda você?
3. **"Mistura desligada" no O₂ (achado 4):** quer o alternador como "inversão sim/não" em vez de "mistura ligada/desligada"?
4. **Grade das diatômicas (1, 5, 11):** H₂ e Li₂ ficam na escala de tamanho? OL 0 deve chamar atenção (Be₂, Ne₂).
5. **Questão 1 com seletores:** conta como "formulário" pela sua regra?
6. **NO pelo ²Π (achado 21):** só se quiser uma frase de rigor.

## 11. Pedidos a outros agentes ou ao coordenador

- **Construtor de âncora / figuras:** achados 2, 3, 4 (componentes), 5, 6, 8, 9, 10, 11, 13, 15, 16, 17, 18, 20; testes do achado 14.
- **Redator:** achados 1, 4 (MDX l. 171), 7.
- **Bibliógrafo:** achado 12 (termos do CRC de H₂ e HF); trocar "elimina" no JSON l. 158; atualizar o `aviso_de_rigor` (l. 239) para a versão suavizada.
- **Curador de conceitos:** achado 19 e a definição de `om-antiligante` (achado 2).
