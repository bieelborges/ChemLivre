# Plano de figuras: módulo 4, TLV e Teoria do Orbital Molecular (`tlv-e-tom`)

> Curador de figuras · 09/12/2026 · formato "visual primeiro" (`docs/arquivo/PLANO_VISUAL.md`, seções 4 e 5).
> Regra geral deste módulo: **tudo é redesenhado com código** (SVG + Svelte + KaTeX) a partir de `src/data/tlv-e-tom.json` e de `src/lib/tom-orbitais.ts`.
> **Nenhuma imagem de banco é usada** (nada a registrar em `/creditos` além das bibliotecas já listadas): diagramas de OM são esquemas com dados e não há arquivo livre que sirva sem redesenho.
> Referências em `referencias/` servem só para o construtor se orientar. Nunca publicar. Páginas = impressas (Miessler 5ª ed.; PDF − 15).

## Parâmetros de qualidade (Gabriel, 09/12/2026), aplicados a este módulo
1. **Detalhe abre em cartão colado ao item** (como `Termo`): clicar/Enter num nível do diagrama, numa espécie da grade ou num orbital abre popover ancorado nele, com 2–3 linhas, fonte e página. Nada de painel fixo grande nem janela arrastável.
2. **Mapas de valores** (cena 6 e gráfico da cena 4): tamanho, cor e valor combináveis por botões; variação de tamanho **grande** (área ∝ valor, razão ≥ 6:1); contraste forte; **legenda em espectro** com os valores extremos e o valor lido.
3. **Sem formulário**: só clicar, arrastar e teclado (setas, Espaço/Enter, `[` `]` para o controle de distância).
4. **Sem imagem gerada por IA.** 5. **Redesenhar, nunca copiar do acervo.**
6. **3D só sob demanda**, sempre com versão leve (SVG com corte 2D, já em `tom-orbitais.ts`: `corte`, `caminhoSVG`).
7. **Ferromagnetismo fora**: o magnetismo aqui é de molécula isolada (para/dia). Frase de fronteira no "Entenda melhor" da cena 5, sem figura.
8. Cores nunca sozinhas: fase +/− também por sinal e hachura; ligante/antiligante também por rótulo (σ, σ*).

## Visão geral (ordem de leitura do módulo)
| # | Cena (um conceito) | Figura | Existe? | Esforço | Peso |
|---|---|---|---|---|---|
| ★ | Âncora: monte o diagrama de OM | `DiagramaOM` + `DiagramaEnergia` | sim (ajustes) | baixo | leve |
| 1 | Híbridos: TLV | `Hibridizacao` | sim (ajustes) | baixo | leve |
| 2 | O₂: TLV prevê dia, o ímã diz para | `ContrasteO2` (novo) | não | médio | leve |
| 3 | Dois orbitais se aproximam: σ, π, ligante, antiligante | `SobreposicaoOA` (novo, animado) | não | médio-alto | leve; 3D opcional |
| 4 | Mistura s–p: por que a ordem muda de N₂ para O₂ | `DiagramaOM` com alternador + `EnergiaOrbitaisAtomicos` (novo) | parcial | médio | leve |
| 5 | Ordem de ligação e magnetismo | `FormulaViva` ligada ao diagrama | `FormulaViva` não | médio | leve |
| 6 | Família Li₂ a Ne₂: OL, comprimento, desemparelhados | `GradeDiatomicas` (novo, mapa de valores) | não | médio | leve |
| 7 | Heteronucleares: HF e CO | `DiagramaOM` heteronuclear + coeficientes | parcial | médio-alto | leve |
| 8 | Orbitais de grupo (CO₂/H₂O, só a ideia) | `OrbitaisDeGrupo` (novo) | não | alto | leve |

---

## ★ Âncora: DiagramaOM (monte o diagrama)
- **Conceito:** preencher os OM de uma diatômica com Aufbau, Pauli e Hund; ver OL e magnetismo mudarem em tempo real.
- **Erro que evita:** achar que o antiligante "não existe" ou "tem energia menor"; achar que a ordem σ/π é a mesma de B₂ a F₂.
- **Caminho 1 (código), já existe:** `src/components/tlv-e-tom/DiagramaOM.svelte` sobre `DiagramaEnergia.svelte` e `src/lib/tom.ts`. Ajustes pedidos pelos parâmetros:
  - Clicar/Enter no **rótulo** de um nível (não na vaga) abre **cartão colado ao nível**: tipo (ligante/antiligante/não ligante), forma em corte SVG (`corte(tipo)` de `tom-orbitais.ts`, ~120 px), nota "qualitativo", fonte. Fecha com Esc ou clicando fora. O erro de Pauli/Hund continua como mensagem junto ao nível, com o porquê.
  - Seletor de espécie como linha de botões (H₂ … Ne₂, CO, O₂⁺/O₂⁻), não `<select>` de formulário.
  - Contadores OL e "desemparelhados" sempre visíveis (alimentam a cena 5).
  - Nível de HOMO/LUMO marcado por etiqueta (útil para CO na cena 7).
- **Referência de como se faz bem:** Miessler 5ª, Fig. 5.7, p. 126 (colunas Li₂–Ne₂); Fig. 5.6, p. 125 (efeito da mistura).
- **Inspiração aberta (não embutir):** `inspiracoes.json`, módulo 4: McCreary (CC BY-NC-SA, só inspiração; preenchimento automático) e Blinder/Wolfram (licença não lida). A lacuna que o nosso preenche é o aluno **colocar** os elétrons.
- **Esforço:** baixo (cartão + seletor). **Peso:** leve (SVG). **Fonte/licença:** código próprio MIT; dados `tlv-e-tom.json` (CC BY 4.0), Miessler p. 124–128, CRC p. 9-81 a 9-83.

## Cena 1: Híbridos (TLV)
- **Mostra:** o átomo central mistura s e p em n híbridos equivalentes apontando para os vizinhos; os p que sobram ficam para a π (CO₂ sp, SO₃ sp², CH₄ sp³). Ângulo ideal e número de híbridos = número estérico do VSEPR.
- **Erro que evita:** "híbrido existe na molécula como orbital real" (é modelo); sp³d/sp³d² explicados por orbitais d.
- **Caminho 1:** `Hibridizacao.svelte` (existe; sp/sp²/sp³, projeção ortográfica corrigida). Pedidos: (a) trocar o alternador por três botões de pílula lado a lado; (b) clicar num lóbulo abre **cartão no lóbulo** ("1 de 4 híbridos sp³, 25% s, aponta para o H") ; (c) mostrar **"antes → depois"** (1 s + 3 p em caixas virando 4 caixas iguais) numa faixa fina sob o desenho, em `DiagramaEnergia` simplificado; (d) **sp³d e sp³d² só como rótulo de geometria**, sem desenho de lóbulos d, com a ressalva do contrato (decisão 1 do mapa de fontes, ainda pendente do Gabriel). Se ele não aprovar, ficam fora da figura.
- **Referência:** Miessler 5ª, Fig. 5.34, p. 161; geometrias Fig. 3.8, p. 52.
- **Esforço:** baixo. **Peso:** leve. **Fonte:** próprio; Miessler p. 159–161.

## Cena 2: O₂, a TLV erra e a TOM acerta
- **Mostra (lado a lado):** à esquerda, Lewis O=O com todos os elétrons emparelhados (previsão: diamagnético); à direita, o diagrama de OM do O₂ com dois elétrons ↑ ↑ em π*2p degenerados (paramagnético). Embaixo, um ímã e uma "gota" de O₂ líquido: ao clicar em **"ligar o ímã"**, a gota é atraída (animação CSS curta de 0,6 s; cor/linha tracejada, sem som). Botão alterna a mesma pergunta para N₂ (os dois modelos concordam: diamagnético), para o aluno ver que o conflito é só do O₂.
- **Erro que evita:** achar que a TOM contradiz a TLV em geral; a TLV falha **neste** caso porque só tem pares localizados.
- **Caminho 1:** componente novo `ContrasteO2.svelte`, reaproveitando `DiagramaEnergia` (modo só leitura) e dados de `tlv-e-tom.json` (`O2`: OL 2, 2 desemparelhados, tripleto ³Σg⁻ no CRC p. 9-83). A estrutura de Lewis é SVG simples.
- **Referência:** Miessler 5ª, p. 122 e p. 128 (o O₂ líquido entre os polos de um ímã). Nada a copiar: a ilustração do ímã é geométrica.
- **Esforço:** médio. **Peso:** leve. **Fonte:** próprio; Miessler p. 122, 128; CRC 84ª p. 9-83. **Sem suscetibilidade numérica** (não há dado com fonte; não inventar).

## Cena 3: Sobreposição de orbitais (animada): σ, π, ligante, antiligante
- **Mostra:** dois átomos (cortes 2D de 1s, 2s, 2pz de frente, 2px de lado) que se **aproximam** ao longo do eixo da ligação; no mesmo quadro, soma (+/+, ligante, densidade se acumula entre os núcleos) e diferença (+/−, antiligante, plano nodal) com cores de fase **e sinais "+/−" desenhados**. Abas: **s+s (σ)**, **pz+pz (σ)**, **px+px (π)**, **pz+px (não combinam: simetria incompatível, integral nula)**.
- **Erro que evita:** achar que antiligante é "mais fraco"/"o oposto do que existe"; achar que qualquer par de orbitais combina; confundir σ com π (a π tem plano nodal que contém o eixo, p. 121).
- **Caminho recomendado: SVG animado com controle de distância arrastável** (não manim). Por quê: o aluno precisa **controlar** a distância, o que um vídeo não faz, e o SVG pesa poucos KB. O **controle** é um puxador entre os dois átomos (arrastar) com `[` `]`/setas como teclado; botão "reproduzir" faz a mesma coisa sozinho. Respeita "reduzir movimento": começa parado no ponto de ligação.
  - Componente novo `SobreposicaoOA.svelte`. Contornos vêm de `contornoDeFuncao` e `caminhoSVG` (`tom-orbitais.ts`, já testado), com os dois centros deslocados; a soma/diferença é calculada por CLOA, **qualitativa** (o desenho diz isso).
  - Um gráfico fino embaixo: **energia × distância** (curva ligante com mínimo, curva antiligante só repulsiva), desenhado por função de Morse **ilustrativa**, rotulada como "esquema". Só entra se o Gabriel quiser (não há valor numérico com fonte; o eixo fica sem unidade).
  - Clicar num lóbulo ou numa região abre cartão colado ("aqui a função é + e + : soma, densidade alta").
- **Manim (alternativa, opcional):** um vídeo de 12 s "s + s → σ e σ*" só se o Gabriel quiser um recurso para as redes sociais da marca. Não entra no módulo. Se for feito, usar a skill `manim` com os mesmos cortes calculados.
- **3D sob demanda:** botão "Ver em 3D" abre `Orbital3D` (Threlte, já existe) com σ2p/σ*2p/π2p; a versão SVG é completa sem ele.
- **Referência:** Miessler 5ª, Fig. 5.1 (p. 118) e Fig. 5.2 (p. 119). Só para orientar o enquadramento.
- **Inspiração:** simuladores de sobreposição de terceiros (por ex. Orbital Viewer, ChemTube3D): licenças **não conferidas** por mim; [LICENÇA_PENDENTE], só estudar, nunca embutir. Não entram em `inspiracoes.json` até alguém abrir e conferir a página.
- **Esforço:** médio-alto (a mais cara do módulo, mas a de maior valor didático). **Peso:** leve; 3D opcional.
- **Fonte:** próprio; Miessler p. 118–121.

## Cena 4: Mistura s–p (por que B₂ difere de O₂)
- **Mostra:** o diagrama de OM com **alternador "mistura s–p: ligada/desligada"** (botão, ou `M`): os níveis σ2s, σ2p e σ*… sobem/descem com **transição animada de 400 ms**, e o par π2p/σ2p **troca de posição**. Ao lado, o **gráfico de energias dos OA** (Tabela 5.2, p. 133): pontos 2s e 2p de Li a Ne, mostrando que a lacuna 2s–2p cresce (5,7 eV em B; 21,5 eV em F, p. 128). Clicar num ponto abre cartão: "O 2s, −32,38 eV; fonte".
- **Erro que evita:** "a ordem dos OM é fixa"; "N₂ tem a mesma ordem do O₂".
- **Caminho 1:** `DiagramaOM` já tem a prop `mistura`; adicionar animação nas posições (transição CSS). Gráfico novo `EnergiaOrbitaisAtomicos.svelte` (SVG com `d3-scale`), em **modo mapa de valores**: tamanho do ponto, cor e valor combináveis em três botões (tamanho = |energia|, cor = espectro da lacuna 2s–2p, valor impresso), **legenda em espectro** com os extremos (energias de −5,39 a −48,47 eV; extremos da lacuna calculados dos dados, não digitados). Variação de tamanho grande (raio de 6 a 30 px).
- **Aviso de rigor:** a ordem de N₂ é "controversa" no livro (p. 128, 132); a tela diz "ordem do Miessler, apoiada na espectroscopia fotoelétrica (Fig. 5.10–5.11, p. 130–132)". Decisão 2 do mapa de fontes ainda aguarda o Gabriel.
- **Referência:** Miessler 5ª, Fig. 5.6, p. 125; Fig. 5.12, p. 132.
- **Esforço:** médio. **Peso:** leve. **Fonte:** Miessler Tabela 5.2, p. 133 (Mann, Meek, Allen, JACS 2000, 122, 2780: link [PENDENTE_FONTE]).

## Cena 5: Ordem de ligação e magnetismo
- **Mostra:** a fórmula **OL = ½ (e⁻ ligantes − e⁻ antiligantes)** em `FormulaViva`: cada símbolo é clicável e **realça os níveis correspondentes no diagrama** (ligantes em um contorno, antiligantes em outro); os números mudam conforme o aluno ou a espécie. Ao lado, um selo "paramagnético / diamagnético" que acende segundo os desemparelhados; cartão no selo: "atraído/levemente repelido por um campo".
- **Erro que evita:** contar elétrons totais em vez de valência; achar que OL maior sempre significa distância menor sem o contexto da série; confundir para/dia com ferro/ímã (frase: "ferromagnetismo é de sólido, não de molécula isolada").
- **Caminho 1:** `FormulaViva.svelte` é nova (biblioteca visual, tijolo compartilhado por todos os módulos: **dependência de infraestrutura**, ver módulo 1); fórmula em KaTeX; dados por `ordemDeLigacao` e `magnetismo` de `src/lib/tom.ts`. Nesta cena o diagrama é o `DiagramaOM` em modo guiado (reaproveitado, sem novo código além da ligação).
- **Referência:** Miessler 5ª, p. 124–125.
- **Esforço:** médio (se `FormulaViva` ainda não existir; baixo se existir). **Peso:** leve. **Fonte:** Miessler p. 124–125.

## Cena 6: A família Li₂ a Ne₂ numa só olhada (mapa de valores)
- **Mostra:** uma **fileira de 10–12 espécies** (Li₂, Be₂, B₂, C₂, N₂, O₂⁺, O₂, O₂⁻, F₂, Ne₂ e H₂) como círculos. **Três botões combináveis**: tamanho, cor e valor.
  - tamanho = comprimento de ligação (CRC; quando só há Miessler, usa-o e avisa; sem dado, círculo tracejado "sem dado");
  - cor = ordem de ligação (espectro sequencial forte, 0 a 3) ou magnetismo (duas cores + padrão: sólido = diamagnético, listrado = paramagnético);
  - valor = número escrito dentro/abaixo do círculo.
  Legenda em **espectro** com os valores extremos da grandeza escolhida. Variação de tamanho de 1 para ~4 (diâmetro) para o contraste que o Gabriel pediu (área ≥ 6:1).
- Clicar na espécie abre **cartão colado ao círculo**: OL, desemparelhados, comprimento, mini-diagrama de OM (só leitura) e fonte. Duplo clique/botão "levar ao diagrama" muda a âncora para essa espécie (rolagem suave ao topo).
- **Erro que evita:** achar que OL decide sozinha o comprimento (curva em "V" até N₂, p. 129); esquecer que C₂ tem duas π e nenhuma σ; achar que O₂⁻ é "mais forte".
- **Caminho 1:** `GradeDiatomicas.svelte` nova (SVG), dados `especies` do JSON (`comprimento_de_ligacao_pm`, `_miessler_pm`, `ordem_de_ligacao`, magnetismo). Reutiliza o padrão tamanho/cor/valor da `TabelaPeriodica.svelte` do módulo 1 (mesmos botões e legenda; extrair para um módulo compartilhado se o construtor concordar).
- **Referência:** Miessler 5ª, Fig. 5.7 (p. 126), Fig. 5.8 (p. 129), Tabela 5.1 (p. 130). Só orientar.
- **Esforço:** médio. **Peso:** leve. **Fonte:** CRC 84ª p. 9-81 a 9-83; Miessler Tabela 5.1 p. 130 e p. 128. **Pendências do mapa de fontes** (Be₂, Ne₂, He₂⁺, NO sem comprimento ou OL do livro): mostrar como "sem dado", nunca inventar.

## Cena 7: Heteronucleares (HF e CO)
- **Mostra:** diagrama com os OA de **alturas diferentes** (energias da Tabela 5.2) e o OM mais "inclinado" para o átomo mais eletronegativo: cada OM tem barra de coeficientes (quanto do orbital A e do B), clicável. HF: 2s do F fica não ligante (>26 eV abaixo do 1s do H), σ ligante e σ* só com 2pz, 2px/2py não ligantes (Exemplo 5.3, p. 136). CO: 3σ como HOMO com lóbulo grande no C, 1π* como LUMO (p. 134–135). Toggle **HF ↔ CO**.
- **Erro que evita:** "o OM é compartilhado igualmente"; e a ideia de que a polaridade é "mágica" (é desigualdade de coeficientes); no CO, por que o carbono se liga ao metal (ponte para o módulo 14).
- **Caminho 1:** `DiagramaOM` em modo heteronuclear (colunas laterais com alturas diferentes já suportadas por `coluna` no `DiagramaEnergia`) + novo `BarraCoeficientes` (mini SVG empilhado dentro do cartão do nível). **Aviso na tela:** coeficientes são **qualitativos** (o livro só dá a ideia; cálculo numérico não é feito aqui). Sem coeficiente numérico inventado.
- **NO:** não há diagrama no livro. **Fica de fora** da figura até haver fonte (pendência do mapa), só comprimentos em cena 6.
- **Referência:** Miessler 5ª, Fig. 5.13, p. 134; Exemplo 5.3, p. 136.
- **Esforço:** médio-alto. **Peso:** leve. **Fonte:** Miessler Tabela 5.2 p. 133, p. 132–136.

## Cena 8: Orbitais de grupo (só a ideia, CO₂ e H₂O)
- **Mostra:** os dois O do CO₂ **somados e subtraídos** em "orbitais de grupo" (SALC) por simetria; cada combinação é então ligada ao orbital do C de mesma simetria (cartão em cada seta: "2s do C combina com a soma; 2px com a diferença"). Animação curta de **fusão** (SVG, 800 ms, desligável).
- **Erro que evita:** achar que se combinam átomo a átomo (par a par) em poliatômicas; confundir com híbridos da cena 1 (diferença de método, mesmo resultado qualitativo).
- **Caminho 1:** `OrbitaisDeGrupo.svelte` novo, parte de `OperacoesSimetria` do módulo 3 (vínculo cruzado, `Termo` "orbital de grupo" apontando ao módulo 3). Só CO₂ (linear) e H₂O (angular, só os H₂ em a₁ e b₂). **Sem cálculo numérico**: a figura é de **simetria**, não de energia. Se o tempo for curto, é a primeira cena a cortar.
- **Referência para construir:** Miessler 5ª, §5.4, Fig. 5.15–5.29 (p. 138–159); artigos abertos citáveis (Baibich, Quím. Nova 2012; Johnson, J. Chem. Educ. 2013), ainda não lidos a fundo [conferir antes].
- **Esforço:** alto. **Peso:** leve. **Fonte:** Miessler p. 138–159.

---

## Itens transversais
- **`FormulaViva`** (cenas 5 e outras): se o módulo 1 ainda não a entregou, o construtor do módulo 4 pode fazer a versão mínima (KaTeX + símbolos clicáveis ligados a classes CSS no diagrama).
- **Cartão colado ao item**: um único componente de popover (reuso da lógica de `Termo.astro`, `visuais/`), usado por todas as figuras; **não existe** versão em Svelte hoje: o construtor deve criar `CartaoItem.svelte` com a mesma regra (ancora no elemento, Esc fecha, foco volta ao item). **Pedir ao coordenador que decida quem o faz** (afeta os 16 módulos).
- **Descrição (`descricao`)** em texto para toda figura, incluindo a lista oculta por teclado do diagrama.
- **Créditos**: nenhuma imagem de terceiros. Para `/creditos` e `inspiracoes.json`: nada novo. Para `src/data/creditos-imagens.json`: não existe necessidade neste módulo.

## Ordenação por impacto visual ÷ esforço
1. **★ Âncora (DiagramaOM) + cartão**: impacto máximo, esforço baixo (já existe).
2. **Cena 1 Híbridos**: bom impacto, esforço baixo.
3. **Cena 4 Mistura s–p**: o alternador já existe; o gráfico adiciona o mapa de valores. Médio.
4. **Cena 2 O₂ (TLV × TOM)**: impacto alto (é o gancho do módulo), esforço médio. **Sugestão: colocá-la como a primeira cena depois da âncora**, ou logo depois da cena 1.
5. **Cena 6 Grade da família**: impacto alto e atende ao parâmetro 2, esforço médio.
6. **Cena 5 Fórmula viva**: impacto médio, esforço médio (cai se `FormulaViva` existir).
7. **Cena 3 Sobreposição animada**: o maior impacto didático, mas o esforço é o maior das cenas de base; vale a pena fazer **cedo**, porque dá sentido ao resto.
8. **Cena 7 Heteronucleares**: médio-alto/médio-alto.
9. **Cena 8 Orbitais de grupo**: impacto médio, esforço alto; cortar primeiro se faltar tempo.

**Âncora do módulo: `DiagramaOM`** (já existente), com o cartão colado ao nível e os botões de espécie. Sequência de leitura proposta: ★ → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8.

## Pendências e dúvidas
- **Para o Gabriel:** (a) sp³d/sp³d²: manter só como rótulo de geometria, sem lóbulos d? (b) ordem dos OM do Miessler como padrão do site (controvérsia de N₂)? (c) quer um vídeo manim da cena 3 para a marca (opcional, fora do módulo)? (d) o gráfico de curva de energia × distância (cena 3) entra como esquema sem unidade?
- **Dados sem fonte (não desenhar valor):** NO (OL, ordem dos OM), He₂⁺, comprimentos de Be₂/Ne₂/He₂⁺, magnetismo explícito de H₂⁺/He₂/O₂⁺/O₂⁻/CO/HF (derivado), link da Mann et al. 2000.
- **Licenças:** nenhuma imagem externa escolhida; `[LICENÇA_PENDENTE]` só nos simuladores de terceiros da cena 3 (inspiração, não embutir). Não consultei a página de nenhum banco (Wikimedia, Bioicons) neste plano porque redesenhar é mais seguro e todo diagrama de OM precisa ser dirigido por dados do JSON.
