# Laboratório virtual do Chem Livre (guia permanente)

> Origem: `PROMPT_LABORATORIO_VIRTUAL.md` (v2), do Gabriel. Este arquivo é o guia que vale; o prompt fica como histórico.
>
> **Decisões de 26/11/2026 (Gabriel):**
> - **Primeira bancada: síntese do [Co(acac)₃] + espectrofotometria UV-Vis** (fonte original no acervo:
>   H. F. Bauer, W. C. Drinkard, *J. Am. Chem. Soc.* 1960, 82, 5031). A titulação do vinagre fica para depois.
> - **Tecnologia 3D: Svelte + Threlte** (Three.js), já usada no projeto, em vez de React Three Fiber (evita um
>   segundo framework). Física com Rapier via `@threlte/rapier`, só quando for necessária.
> - **Aparelhos e vidraria sem invenção:** cada modelo 3D parte de **normas técnicas** (ISO/ASTM), **catálogos e
>   manuais de fabricantes** (dimensões publicadas) e **descrições de engenharia** do instrumento (livros de análise
>   instrumental, artigos de hardware aberto). Dimensões e arranjos ficam em `docs/moldes/ESPECIFICACOES.md` com a fonte.
>   As fotos e vídeos de laboratório (Apêndice A) são complemento, não pré-requisito.

---

Quero um laboratório virtual de Química em que o aluno **monta, calibra, mede e
descobre**, o mais próximo possível de uma bancada real de graduação. A
dificuldade técnica não é motivo para simplificar: o critério é o que o
estudante precisa para aprender. Quando algo for caro de fazer, proponha como
fazer bem, em etapas, em vez de cortar.

Em Física, o fenômeno é visível. Em Química, a mudança é molecular. Por isso o
laboratório tem **duas camadas sempre ligadas**: a bancada real (o que se vê) e
o **zoom molecular** (o que está acontecendo de fato).

## 1. Conceitos e vocabulário

- **Bancada:** um tema (ex.: "Cromatografia"). Tem a cena 3D com os aparelhos,
  4 lousas na parede, a cena "Na vida real" e o zoom molecular.
- **Experimento (situação):** uma atividade da bancada, sempre baseada num
  roteiro ou num artigo real (seção 8).
- **Etapa pré-laboratório:** preparo, padronização e calibração (seção 6).
- **Modo:** o jeito de fazer o experimento (seção 9).
- **Aparelho:** objeto 3D com estado, controles, leitura e comportamento real.

## 2. 3D realista (padrão do laboratório)

**Tecnologia sugerida (avalie e me explique antes de decidir):**
Three.js com React Three Fiber como ilha do Astro, `drei` para utilidades,
`@react-three/rapier` para física (encaixes, objetos sobre a bancada, quedas),
pós-processamento para foco e destaque, modelos em glTF/GLB comprimidos
(Draco/Meshopt e texturas KTX2).

**Fidelidade visual:**
- Materiais PBR: vidro com transmissão e refração (`MeshPhysicalMaterial`),
  metal escovado, plástico, bancada de laboratório real (granito, fórmica ou
  resina), azulejos, capela, pias, chuveiro e lava-olhos de emergência.
- **Líquidos** com volume real, menisco, cor e turbidez calculadas pelo modelo,
  bolhas, gotas, escoamento ao verter (inclinação controla a vazão).
- **Cor das soluções calculada a partir do espectro**: absorbância por λ
  (Beer-Lambert) convertida em cor pela observação humana (funções CIE 1931).
  Assim indicadores, complexos e diluições têm a cor certa automaticamente.
- Iluminação de laboratório (luz fria de teto), reflexos no vidro, sombras
  suaves.
- Som: bipe da balança, clique da bureta, borbulhar, motor do agitador, bomba
  do HPLC (com botão de mudo).

**Interações reais:**
- Pegar, mover, encaixar, verter, agitar, ligar, ajustar, ler.
- Bureta com torneira de vazão contínua e gota a gota; pipeta com pera ou
  pipetador; ajuste de menisco com **erro de paralaxe** se a câmera não estiver
  na altura dos olhos.
- Balança com nivelamento, tara, deriva e porta da câmara aberta ou fechada.
- Controle de tempo: acelerar processos lentos (aquecimento, eluição) e
  "voltar um passo" (desfazer).

**Desempenho sem limitar o conteúdo:**
- Três presets de qualidade (alta, média, leve), escolhidos automaticamente
  pelo aparelho do usuário e trocáveis pelo usuário. O preset leve reduz
  resolução, sombras e partículas, mas **mantém todos os aparelhos e todas as
  leituras**.
- Carregamento progressivo (a bancada aparece e os detalhes chegam depois),
  com tela de carregamento útil (objetivo e lousa do conceito).

## 3. Fidelidade a partir do laboratório real (UFSC)

Vou pedir a colegas que gravem vídeos e fotos de laboratórios da UFSC
(roteiro de captura no Apêndice A). Use esse material assim:

- **Modelagem dos aparelhos e da vidraria** em Blender a partir de fotos,
  vídeos e medidas reais. Para objetos, avalie fotogrametria (por exemplo, o
  Object Capture da Apple, se o meu Mac for Apple Silicon) e depois limpe e
  otimize a malha.
- **Ambiente da sala:** avalie reconstrução por Gaussian Splatting ou
  fotogrametria a partir dos vídeos panorâmicos, como fundo realista, com a
  bancada interativa em malha 3D na frente.
- **Comportamento:** vídeos de procedimentos (só as mãos) servem para
  cronometrar animações (tempo de escoamento, de estabilização da balança, de
  aquecimento).
- **Cuidados:** não usar rostos, nomes, etiquetas de patrimônio nem logotipos
  (da UFSC ou de fabricantes) sem autorização; os aparelhos 3D são genéricos,
  inspirados nos reais, sem marca. Os vídeos brutos **não vão para o
  repositório** (pasta `referencias/`, no `.gitignore`).

## 4. Zoom molecular (o diferencial da Química)

Uma ferramenta **"Lupa molecular"** que o aluno aponta para qualquer ponto da
bancada (o béquer, a mancha no papel, o interior da coluna, a superfície do
eletrodo, a cubeta) e abre uma **transição contínua de escala**:

1. **Macro:** a bancada.
2. **Micro:** a gota, a fibra do papel, a partícula da fase estacionária, o
   cristal.
3. **Molecular:** moléculas e íons em 3D, solvatação, ligações formando e
   rompendo, adsorção e dessorção, transferência de elétrons.
4. (Quando fizer sentido) **eletrônico:** orbitais, desdobramento d,
   transições que explicam a cor.

**Regras do zoom:**
- A vista molecular é **dirigida pelo mesmo modelo** da bancada: se o pH é
  4,76, metade das moléculas de ácido acético aparece desprotonada; se a fase
  móvel fica mais apolar, as moléculas apolares passam menos tempo na fase
  estacionária. Nunca é uma animação decorativa solta.
- **Vista dividida** opcional: bancada e molecular lado a lado, sincronizadas
  (gota caiu na bancada → íons chegam na vista molecular).
- Número de moléculas **representativo**, com aviso de escala (ex.: "1 esfera ≈
  10¹⁹ moléculas" ou "proporções em escala, quantidade reduzida").
- Estruturas 3D a partir de dados públicos (PubChem) ou geometrias calculadas;
  cores CPK adaptadas à marca (guia de estilo, registro C); movimento térmico
  com velocidade coerente com a temperatura; colisões efetivas segundo a
  energia de ativação nos experimentos de cinética.
- Desempenho: malhas instanciadas; o preset leve mostra menos moléculas, não
  remove o zoom.

## 5. Modelos químicos (a fonte da verdade)

Nenhum número, cor ou curva aparece sem vir de um modelo com constantes
citadas. Separe modelo, dados e desenho:

```
src/lab/
  motor/          estado, eventos, tutorial, pontuação, modos, tempo
  modelos/        funções puras de química, com testes unitários
    especiacao.ts   solver geral de equilíbrio (balanço de massa e de carga):
                    titulação, tampões, complexação, precipitação
    espectro.ts     absorbância por λ e cor (Beer-Lambert + CIE 1931)
    cromatografia.ts papel/CCD (Rf) e HPLC/CG (retenção, picos, resolução)
    eletroquimica.ts Nernst, Faraday
    termo.ts / cinetica.ts
    incerteza.ts    ruído, deriva, propagação de incertezas
  aparelhos/      modelos 3D + controles + leitura + comportamento
  molecular/      cenas do zoom, dirigidas pelos modelos
  bancadas/<tema>/ cena, lousas, vida real, experimentos (dados)
```

Exemplo de nível de detalhe esperado, **cromatografia**:
- Papel/CCD: Rf de cada componente em função da polaridade da fase móvel e da
  afinidade pela fase estacionária; manchas que se espalham por difusão;
  revelação (UV ou reagente).
- HPLC fase reversa (C18): fator de retenção dependente da hidrofobicidade do
  analito e da fração de solvente orgânico (modelo de força do solvente,
  log k = log k_w − S·φ), tR = t0(1 + k), largura do pico pelo número de pratos
  (σ = tR/√N), resolução, assimetria, ruído e deriva da linha de base. O aluno
  muda composição da fase móvel, vazão, temperatura, coluna e λ do detector, e
  o cromatograma muda na hora.
- Zoom molecular dentro da coluna: as moléculas alternam entre as cadeias C18
  e a fase móvel; as mais polares saem primeiro.

Valide cada modelo contra dados publicados (seção 8): os resultados simulados
devem ficar próximos dos reportados no artigo, e a comparação fica documentada.

## 6. Pré-laboratório: preparo, padronização e calibração

Antes do experimento, como num laboratório real, o aluno pode (e no modo
avaliado, deve) passar por:

- **Segurança:** EPI, capela, FISPQ resumida dos reagentes (pictogramas GHS),
  descarte correto.
- **Preparo de soluções:** pesar, transferir, dissolver, completar o volume no
  balão volumétrico, homogeneizar; cálculo da concentração com algarismos
  significativos.
- **Padronização:** NaOH com biftalato de potássio, HCl com carbonato de sódio
  ou bórax, EDTA com padrão primário; secagem do padrão em estufa e
  dessecador.
- **Calibração de equipamentos:** pHmetro com tampões (pH 4, 7 e 10) e
  verificação da inclinação do eletrodo; balança (nível, tara, verificação com
  massa padrão); vidraria volumétrica por calibração gravimétrica (massa de água
  e densidade na temperatura medida); espectrofotômetro (branco, linha de base);
  HPLC (purga, equilíbrio da coluna, teste de adequação do sistema: pratos,
  fator de cauda, resolução, repetibilidade das injeções).

**Consequência realista:** pular ou errar uma etapa gera **erro sistemático
propagado pelo modelo** (NaOH não padronizada → concentração do vinagre
errada; pHmetro descalibrado → ponto de equivalência deslocado). No fim, o
relatório mostra de onde veio o erro. É assim que o aluno entende por que a
padronização existe.

## 7. A tela da bancada

1. **Cena 3D** com câmera livre e barra de dicas fixa: "Arraste: girar · Botão
   direito: mover · Roda: aproximar · Clique nos aparelhos para usar · L: lupa
   molecular". No toque: um dedo gira, pinça aproxima, toque usa.
2. **Rótulos vivos** presos aos aparelhos, em Geist Mono (`V = 12,40 mL`,
   `pH 4,76`, `tR = 3,42 min`), sempre com unidade e algarismos corretos.
3. **Monitores na cena** com gráficos em tempo real (curva de titulação,
   cromatograma, T × t, A × [c]).
4. **4 lousas na parede** com aparência de quadro escrito à mão (desenhadas,
   nunca fotos): conceito, fórmulas com o significado de cada símbolo, questão
   resolvida estilo concurso, e "Na bancada": a dica prática. Clique amplia
   para projetar. KaTeX + mhchem.
5. **Caderno de laboratório** lateral: dados registrados automaticamente e à
   mão, réplicas, tabela exportável em CSV.
6. **Painel do experimento:** "Situação n", título, aparelhos, os 4 botões de
   modo, a referência (roteiro ou artigo) e o botão "Preparar a bancada".
7. **Botões "Na vida real"** e **"Lupa molecular"**.

## 8. Experimentos baseados em fontes reais

- Cada experimento vem de **um artigo científico ou procedimento original**
  (de preferência de acesso aberto) que mostra a técnica aplicada a um problema
  real. Os roteiros de aula prática do meu acervo (`referencias/`) servem
  **só para escolher quais experimentos fazer**: o texto nunca parte deles.
- Priorize periódicos abertos e em português, como Química Nova, Química Nova
  na Escola, Revista Virtual de Química e Eclética Química (SciELO), além de
  artigos de acesso aberto em inglês. Confira a licença (de preferência CC BY).
- **Nunca invente referência.** Para cada experimento, registre em
  `referencias.bib` (ou JSON): autores, título, periódico, ano, DOI, link,
  licença, e quais dados foram usados (condições, constantes, resultados). Eu
  confiro cada referência antes de publicar.
- Use do artigo as **condições e os resultados** (coluna, fase móvel, λ,
  concentrações, tempos de retenção, curvas), reescrevendo o procedimento com
  suas palavras. Figuras e trechos do artigo não são copiados.
- Roteiros de aula prática do acervo: **nunca cite a disciplina nem o
  professor**, nem copie a numeração, o texto ou as tabelas deles. Ache o
  artigo ou procedimento original do experimento, cite-o com link e reescreva
  com suas palavras. Se não achar a fonte original, me avise antes de seguir.
- Mostre ao aluno, no fim do experimento, "**Na pesquisa real**": o que o
  artigo encontrou, comparado com o resultado da bancada.

## 9. Modos de cada experimento

1. **Com tutorial:** passo a passo; o aparelho da vez brilha (contorno em
   `--destaque`), um balão explica o que fazer, o passo só avança quando a
   condição é cumprida. O guia é o mascote do Chem Livre (a definir).
2. **Sozinho:** só o objetivo. "Pedir ajuda" mostra o próximo passo. ★★★ sem
   ajuda, ★★ com até 2 ajudas, ★ com mais.
3. **Perguntas:** rodada de 5, metade "só responde quem faz" (resposta conferida
   pelo estado ou pela leitura da bancada; botões "Esconder e testar",
   "Mostrar onde", "Preparar a bancada") e metade de conceito, estilo concurso.
4. **Bancada livre:** tudo à mão, sem roteiro.

## 10. Errar faz parte (e ensina)

- Erros de técnica com consequência visível e explicação curta: passar do ponto
  de viragem, bolha na bureta, digital na cubeta, aplicar a amostra abaixo do
  nível do solvente no papel, coluna sem equilibrar, pico saturado no detector.
- Erros de **segurança** (água no ácido concentrado, aquecer sistema fechado,
  solvente fora da capela) param o experimento com alerta explicando o risco
  real e o procedimento certo, sem espetacularizar acidentes.

## 11. Nível superior

- Ruído, deriva e incerteza realistas; algarismos significativos corretos.
- Réplicas, média, desvio padrão, teste de rejeição de dados quando cabível.
- Tratamento de dados na bancada: curva de calibração com regressão e R²,
  limites de detecção e quantificação, 1ª e 2ª derivadas da titulação,
  Arrhenius, cálculo de resolução cromatográfica.
- Botão **Relatório**: objetivo, procedimento executado, dados, gráficos,
  cálculos com incerteza, fontes de erro e referência do artigo.

## 12. Professor, estudante e turma

- **Estudante:** estrelas, XP e níveis via `src/lib/progresso.ts`; seletor de
  cenário "e se?" por bancada (temperatura do laboratório, água destilada ×
  torneira, outra coluna, outro solvente).
- **Professor (TV/datashow):** duas equipes com as cores da marca, placar, vez,
  sorteio por número de chamada (sem nomes), "Esconder opções".
- **Enviar para a turma:** link e QR code de uma bancada e modo; configuração no
  próprio link; nenhum dado de aluno guardado.

## 13. "Na vida real"

Cena estilizada com missão e rótulos vivos, ligada ao experimento: controle de
qualidade do vinagre (titulação), cafeína em bebidas energéticas (HPLC),
corantes de alimentos (cromatografia em papel), ferro na água de um rio
(espectrofotometria), proteção de cascos de navio (eletroquímica), compressas
instantâneas (calorimetria), geladeira e alimentos (cinética), fogos de
artifício (espectros atômicos), água dura (precipitação).

## 14. Bancadas planejadas

| # | Bancada | Pré-lab | Experimentos | Zoom molecular |
|---|---|---|---|---|
| 1 | Titulação | padronizar NaOH com biftalato; calibrar pHmetro | ácido forte; ácido acético no vinagre; escolha do indicador | protonação/desprotonação, indicador mudando de forma |
| 2 | Cromatografia em papel e CCD | preparar fase móvel; aplicar amostra | corantes alimentícios; efeito da polaridade da fase móvel | partição entre celulose/água e solvente |
| 3 | HPLC | purga, equilíbrio, adequação do sistema | cafeína em bebidas; efeito de % orgânico, vazão e coluna | analitos entre C18 e fase móvel |
| 4 | Espectrofotometria UV-Vis | branco, linha de base, curva de calibração | KMnO₄; amostra desconhecida; ferro com fenantrolina | absorção de fóton e transição eletrônica |
| 5 | Química de coordenação | preparo de soluções | [Cu(H₂O)₆]²⁺ → [Cu(NH₃)₄]²⁺; série espectroquímica | troca de ligantes, desdobramento d e cor |
| 6 | Equilíbrio químico | — | [Co(H₂O)₆]²⁺ ⇌ [CoCl₄]²⁻ com Cl⁻ e temperatura | deslocamento do equilíbrio em tempo real |
| 7 | Eletroquímica | polir e limpar eletrodos | pilha de Daniell; Nernst; eletrólise e Faraday | transferência de elétrons na interface |
| 8 | Calorimetria | calibrar o calorímetro (constante) | neutralização; dissolução | quebra e formação de interações |
| 9 | Cinética | calibração do espectrofotômetro | cristal violeta + OH⁻; efeito da temperatura | colisões e energia de ativação |
| 10 | Espectros atômicos | — | teste de chama; espectroscópio | excitação e emissão |
| 11 | Precipitação e gravimetria | calcinação e peso constante do cadinho | Kps; gravimetria | nucleação e crescimento do cristal |
| 12 | Síntese inorgânica | — | [Cu(NH₃)₄]SO₄·H₂O e rendimento | formação do complexo e do cristal |

Ordem de construção (decisão de 26/11/2026): primeiro a bancada de **síntese do [Co(acac)₃] + UV-Vis**; depois a **Titulação**.

## 14b. Bancada 2 (Inorgânica): K₃[Al(C₂O₄)₃] + permanganometria

- **Rota:** `/laboratorio/oxalato-aluminato` · dados `src/data/lab/oxalato-aluminato-bancada.json` · motor `src/lab/motor/oxalato.svelte.ts` · modelos `src/lab/modelos/{oxalato-sintese,permanganometria,formula-hidratacao}.ts` · tela `src/components/lab/bancada/BancadaOxalato.svelte`.
- **Etapas:** síntese (passos em ordem) → rendimento (limitante calculado) → padronização do KMnO₄ com Na₂C₂O₄ (3+ massas; reta V × massa) → previsão antes de ver (slider) → titulação do produto (duplicata, curva E × V) → água de hidratação (massa constante) → fórmula proposta (n e x) → segurança GHS e resíduos (obrigatória, ao final).
- **Química:** 5 C₂O₄²⁻ + 2 MnO₄⁻ + 16 H⁺ → 10 CO₂ + 2 Mn²⁺ + 8 H₂O; E° do MnO₄⁻/Mn²⁺ vem de `src/lib/redox.ts`/`redox.json` (cadeia do Latimer); autocatálise só qualitativa.
- **Dados provisórios:** quantidades, tempos e temperaturas são `[PENDENTE_FONTE]` (trocar pelo artigo primário, Bailar e Jones, *Inorg. Synth.* 1, 36); E°(CO₂/H₂C₂O₄), CIDs do PubChem e grau de hidratação também. Constantes da simulação (c verdadeira do KMnO₄, rendimento, razão de secagem) ficam no bloco `simulacao` e não são dados da literatura.
- **Zoom molecular:** versão leve em SVG girável (octaedro, três oxalatos bidentados, Δ/Λ); 3D pesado (3Dmol) ainda não incluído.
- **Demonstração testada:** `src/lab/motor/oxalato.test.ts` (R² > 0,99 na reta de padronização, erro < 5%, fórmula confere).

## 14c. Bancada I-1 (Inorgânica): [Al(acac)₃]

- **Rota:** `/laboratorio/al-acac3` · dados `src/data/lab/al-acac3-bancada.json` · motor `src/lab/motor/al-acac.svelte.ts` · modelos `src/lab/modelos/al-acac-{sintese,equilibrio,comparacao}.ts` · tela `src/components/lab/bancada/BancadaAlAcac3.svelte`.
- **Etapas:** prever o pH sem base → síntese em ordem (inclui gotejar NH₃ até pH 7–8 lendo o papel) → volume do salto de pH (3 mol de base por mol de Al) → rendimento (limitante calculado) → pH × fração de complexo (menor pH com 99%) → comparação d⁰ × d⁶ com o [Co(acac)₃] (dados da bancada 1) → segurança GHS e resíduos. Recristalização opcional só no modo livre.
- **Química:** Al³⁺ + 3 Hacac ⇌ [Al(acac)₃] + 3 H⁺; modelo de duas espécies de Al (livre e ML₃) com balanço de cargas para o pH; ignora hidrólise, Al(OH)₃ e ML/ML₂.
- **Dados provisórios:** quantidades e passos (`[PENDENTE_FONTE]`, trocar por Boita e Jones, *Inorg. Synth.* 2, 25); pKa do Hacac e log β₃ ainda sem fonte (a simulação usa valores didáticos do bloco `simulacao`); CIDs do PubChem (só o do Hacac e do [Co(acac)₃] conferidos); solvente de recristalização e do teste de pureza.
- **Zoom molecular:** SVG girável (AlO₆, três quelatos de 6 membros, Δ/Λ, eixos C₃ e C₂ da simetria D₃); 3Dmol não incluído.
- **Demonstração testada:** `src/lab/motor/al-acac.test.ts` (salto com erro < 5%, rendimento, etapas completas) e `src/lab/modelos/al-acac.test.ts` (reta volume do salto × massa de sal com R² > 0,99).

## 14d. Bancada I-3 (Inorgânica): carboxilatos de cobre(II)

- **Rota:** `/laboratorio/carboxilatos-cobre` · dados `src/data/lab/carboxilatos-cobre-bancada.json` · motor `src/lab/motor/cobre.svelte.ts` · modelos `src/lab/modelos/cobre-carboxilato.ts` · tela `src/components/lab/bancada/BancadaCarboxilatosCobre.svelte`.
- **Etapas:** síntese em ordem (neutralizar o ácido cítrico, juntar ao Cu²⁺, resfriar, filtrar, lavar, secar) → prever o volume de base (3 H⁺) → pesar o produto → água de hidratação (massa constante) → gravimetria de Cu como CuO (3+ massas, cada cadinho até massa constante; reta m(CuO) × m(amostra), F = M(Cu)/M(CuO), % Cu) → fórmula Cu_n(C₆H₍₈₋₂ₙ₎O₇)·xH₂O contra % Cu e % água → rendimento (limitante com a fórmula confirmada) → segurança GHS e resíduo de cobre (precipitar, segregar como metal pesado; nunca na pia).
- **Dados provisórios:** quantidades, temperaturas (estufa, mufla) e tempos `[PENDENTE_FONTE]` (trocar por Yoder et al., *J. Chem. Educ.* 1995, 72, 268, fora do acervo); versão com acetato e fórmulas reais dos produtos também. Fórmula escondida (2 Cu por citrato, 2 H₂O) e rendimento ficam no bloco `simulacao`: valores didáticos, não da literatura.
- **Zoom molecular:** SVG girável (Cu²⁺ tetragonal alongado com carboxilato κO; dímero de acetato com quatro pontes μ). Sem escala; distância Cu–Cu `[PENDENTE_FONTE]`.
- **Demonstração testada:** `src/lab/motor/cobre.test.ts` (R² > 0,99 na reta do CuO, erro de %Cu < 5%, fórmula confere, rendimento, etapas completas) e `src/lab/modelos/cobre-carboxilato.test.ts`.

## 15. Requisitos gerais

- Funciona com mouse, toque e teclado; acessibilidade com leituras anunciadas
  (`aria-live`) e cores nunca como única informação.
- `prefers-reduced-motion` respeitado (zoom sem transição longa, sem rastros).
- Funcionar offline depois (PWA), com a estrutura pronta desde já.
- Química em português, IUPAC, SI.
- Modo professor de programação: explique cada etapa e atualize
  `GLOSSARIO.md` e `DIARIO.md`.

## 16. Primeira tarefa

1. Proponha a stack 3D e me explique as opções e o custo de cada uma em
   desempenho e esforço.
2. Proponha o formato de dados de um experimento com o exemplo completo da
   **titulação de ácido acético no vinagre com NaOH padronizada**: pré-lab,
   estado inicial, parâmetros, passos do tutorial, dicas, 5 perguntas, 4 lousas,
   cena do zoom molecular e a referência (roteiro do acervo ou artigo aberto,
   com DOI, para eu conferir).
3. Implemente `especiacao.ts` e `espectro.ts` com testes.
4. Construa uma bancada mínima de titulação em 3D (bureta, erlenmeyer, pHmetro,
   agitador) com rótulos vivos e curva em tempo real, e um primeiro protótipo
   da lupa molecular. Espere minha aprovação antes de continuar.

---

## Apêndice A — Roteiro de captura no laboratório (para os colegas)

Peça autorização ao responsável pelo laboratório antes de gravar.

**Sala**
- Vídeo panorâmico lento de cada sala, a partir de 3 pontos diferentes, com a
  câmera na altura dos olhos e girando devagar.
- Bancadas, capelas, pias, chuveiro de emergência, estufa, dessecador, armários.

**Cada equipamento e vidraria**
- Fotos de 6 lados (frente, trás, laterais, cima, três-quartos) e closes de
  painéis, visores, botões, conectores e escalas.
- Uma referência de tamanho na foto (régua ou folha A4) e, se possível, as
  medidas com trena.
- Vídeo curto do equipamento funcionando, com o som.

**Procedimentos (só as mãos)**
- Titulação, uso da pipeta e da bureta, pesagem, calibração do pHmetro,
  preparo de solução, aplicação de amostra na cromatografia, injeção no HPLC.
- Filme do início ao fim, sem cortes, para eu cronometrar cada etapa.

**Cuidados**
- Sem rostos, nomes, crachás ou etiquetas de patrimônio no enquadramento.
- Celular na horizontal, boa luz, sem zoom digital; vídeo em 4K se der.
- Os arquivos ficam só comigo, para referência; não serão publicados.
