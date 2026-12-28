# Contrato do módulo 3 (Bioquímica): Enzimas, Cinética de Michaelis–Menten e Inibição (`enzimas-michaelis-menten`)

> Escrito em 14/12/2026 (`revisao: "ia"`), **sem construção** em `src/` até aprovação do mapa mestre e fechamento das trilhas anteriores. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa de fontes: [`docs/fontes/trilha-bioquimica-mapa-mestre.md`](../fontes/trilha-bioquimica-mapa-mestre.md). Plano: `docs/planos/PLANO_BIOQUIMICA.md` (Módulo 5 `cinetica-mecanismos-e-inibicao-enzimatica`). Liga diretamente com a bancada [`docs/arquivo/briefings/bancada-bioquimica-cinetica-enzimatica.md`](../arquivo/briefings/bancada-bioquimica-cinetica-enzimatica.md).

---

## 0. Fontes já localizadas

- **Lehninger-7** (*Principios de Bioquímica*, 7ª ed., Omega):
  - Cap. 6 (*Enzimas*, p. 189–242): cofatores e classificação EC 1–6 (Tab. 6-1 a 6-3, p. 190–191), diagrama de coordenada de reação e invariância de $K'_{\text{eq}}$ / $\Delta G'^\circ$ (Fig. 6-2 e 6-3, p. 193; Tab. 6-4 e 6-5, p. 194–195), energia de ligação $\Delta G_B$ e estabilização do estado de transição (Fig. 6-5 e 6-6, p. 196–197), catálise ácido-base geral, covalente e por íons metálicos (p. 198–200), dedução da equação de Michaelis–Menten no estado estacionário (Eq. 6-9, p. 202–203), gráfico duplo-recíproco de Lineweaver–Burk (Recuadro 6-1, p. 204), valores de $K_m$ (Tab. 6-6, p. 204), número de renovação $k_{\text{cat}}$ (Tab. 6-7, p. 205), eficiência catalítica $k_{\text{cat}}/K_m$ e limite difusional $10^8\text{–}10^9\text{ M}^{-1}\text{ s}^{-1}$ (Tab. 6-8, p. 206), dependência do pH (Fig. 6-15, p. 208), cinética pré-estacionária *stopped-flow* (Fig. 6-16, p. 209), inibição reversível competitiva, incompetitiva e mista (Fig. 6-17, Eq. 6-28 a 6-30, Recuadro 6-2, Tab. 6-9, p. 210–212), inibidores irreversíveis e suicidas (DIFP em $\text{Ser}^{195}$, Fig. 6-18, p. 212; Recuadro 6-3, p. 213), explosão pré-estacionária da quimotripsina com *p*-nitrofenilacetato (Fig. 6-21, p. 216), perfil de pH da quimotripsina (Fig. 6-22, p. 217), mecanismo em duas fases da quimotripsina com tríade `Ser195–His57–Asp102` e buraco do oxiânion (Fig. 6-23, p. 217–219; PDB `7GCH`), lisozima (`1LZE`, p. 223–225) e enzimas reguladoras (alosteria, modificação covalente e zimógenos, Seção 6.5, p. 227–238).
- **McMurry-7** (*Química Orgánica*, 7ª ed., Cengage):
  - Cap. 26, Seções 26.10–26.11 (p. 1040–1048): classes enzimáticas EC 1–6 (Tab. 26.2, p. 1042), coenzimas (Tab. 26.3, p. 1044–1045) e mecanismo orgânico passo a passo da citrato sintase (Fig. 26.10, p. 1046–1047).
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed.):
  - Cap. 29 (*Métodos cinéticos de análisis*, p. 889–901): regimes de pseudo-ordem zero ($[S] \gg K_m$) e primeira ordem ($[S] \ll K_m$, Eq. 29.19–29.21, p. 898–900) e Tab. 29.1 de constantes de Michaelis (p. 901, incluindo fosfatase alcalina + *p*-nitrofenilfosfato $K_m = 0{,}1\text{ mM}$).
- **RCSB PDB (CC0):** `7GCH` (quimotripsina, citado em Lehninger-7 p. 216) e `1LZE` (lisozima, p. 223); resolução e seleção de ligantes/cadeias a confirmar no RCSB (`[PENDENTE_FONTE]`).
- **Componentes e conceitos já existentes para reaproveitar:** `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor`, `Termo`, `QuestaoInterativa`, `Proteina3D` (no clique); conceito `metaloenzima` já existe em `src/data/conceitos.json`.

---

## 1. Dados: `src/data/bioquimica-enzimas-michaelis-menten.json`

Toda entrada deve conter `fonte` (obra + página impressa conferida) e `"revisao": "ia"`.

- `classes_ec_1_a_6`: as 6 classes internacionais (oxidorredutases, transferases, hidrolases, liases, isomerases, ligases) com reação-tipo e exemplo bioquímico (Lehninger-7 Tab. 6-3, p. 191; McMurry-7 Tab. 26.2, p. 1042).
- `enzimas_referencia_cinetica`:
  - Valores de $K_m$ (Tab. 6-6, p. 204): hexoquinase cerebral (ATP $0{,}4\text{ mM}$, D-glicose $0{,}05\text{ mM}$, D-frutose $1{,}5\text{ mM}$), anidrase carbônica ($\text{HCO}_3^-\ 26\text{ mM}$), quimotripsina (*N*-benzoiltirosinamida $2{,}5\text{ mM}$), $\beta$-galactosidase (D-lactose $4{,}0\text{ mM}$). *(Conferir linha de treonina desidratase na Tab. 6-6 p. 204 `[PENDENTE_FONTE]` por truncamento de OCR.)*
  - Valores de $k_{\text{cat}}$ (Tab. 6-7, p. 205): catalase ($4{,}0\times 10^7\text{ s}^{-1}$), anidrase carbônica ($4{,}0\times 10^5\text{ s}^{-1}$), acetilcolinesterase ($1{,}4\times 10^4\text{ s}^{-1}$), $\beta$-lactamase ($2{,}0\times 10^3\text{ s}^{-1}$), fumarase ($8{,}0\times 10^2\text{ s}^{-1}$), proteína RecA ($0{,}5\text{ s}^{-1}$).
  - Valores de $k_{\text{cat}}/K_m$ próximos ao limite difusional (Tab. 6-8, p. 206): conferir todas as linhas numéricas da Tab. 6-8 no PDF antes de fechar o JSON (`[PENDENTE_FONTE]`).
  - Fosfatase alcalina + *p*-nitrofenilfosfato: $K_m = 0{,}1\text{ mM}$ (Skoog-Fund8 Tab. 29.1, p. 901), servindo de ponte direta para a bancada espectrofotométrica.
- `modelos_inibicao_reversivel`: parâmetros simbólicos $\alpha = 1 + [I]/K_I$ e $\alpha' = 1 + [I]/K'_I$, fórmulas de $V_{\max}^{\text{ap}}$ e $K_m^{\text{ap}}$ da Tab. 6-9 (Lehninger-7 p. 212) e exemplo do ibuprofeno (p. 212–213 — conferir quadro/problema de ibuprofeno se for usado em dataset de validação `[PENDENTE_FONTE]`).
- `mecanismo_quimotripsina_6_fases`: sequência de intermediários entre $\text{Ser}^{195}$, $\text{His}^{57}$, $\text{Asp}^{102}$ e buraco do oxiânion (`Gly193`/`Ser195` amidas), com código PDB `7GCH` (p. 216–219).

---

## 2. Modelo puro: `src/lib/bioquimica-enzimas-michaelis-menten.ts` + `.test.ts`

- `velocidadeMichaelisMenten(s_mM: number, vmax: number, km_mM: number, inibidor?: { conc_mM: number; ki_mM?: number; kiLinha_mM?: number }): { v0: number; vmaxAp: number; kmAp_mM: number; alpha: number; alphaLinha: number; kcatSobreKm?: number }` — implementa a equação unificada (Eq. 6-30, Lehninger-7 p. 212):
  $$v_0 = \frac{V_{\max}[S]}{\alpha K_m + \alpha'[S]}, \quad \alpha = 1 + \frac{[I]}{K_I}, \quad \alpha' = 1 + \frac{[I]}{K'_I}$$
  cobrindo sem inibidor ($\alpha = \alpha' = 1$), competitivo ($\alpha' = 1$), incompetitivo ($\alpha = 1$), misto ($\alpha \neq \alpha'$) e não competitivo puro ($\alpha = \alpha'$).
- `pontosLineweaverBurk(pontos: Array<{ s_mM: number; v0: number }>): { invS: number[]; invV0: number[]; inclinacao: number; interceptoY: number; interceptoX: number; vmaxEstimado: number; kmEstimado: number; r2: number }` — realiza regressão linear em $1/v_0 \times 1/[S]$ (reaproveitando `regressaoLinearMQO` se disponível após Analítica M2, ou cálculo puro isolado), devolvendo interseções $1/V_{\max}$ e $-1/K_m$ (Recuadro 6-1, p. 204).
- `regressaoNaoLinearMM(pontos: Array<{ s_mM: number; v0: number }>): { vmax: number; km_mM: number; residuos: number[] }` — ajuste por mínimos quadrados não lineares (Gauss–Newton / Levenberg–Marquardt simples) para confrontar com a distorção de pesos do duplo-recíproco quando há ruído experimental em $[S]$ baixo.
- `preEstacionarioBurst(t_s: number, eTotal_uM: number, k2_s: number, k3_s: number): { produto_uM: number; acilEnzima_uM: number }` — simula a fase de explosão inicial (*burst*) de amplitude $[E]_T$ seguida da reta estacionária quando $k_2 \gg k_3$ (desacilação limitante, Fig. 6-21 p. 216).
- **Casos de teste Vitest reproduzindo o acervo:**
  1. Exemplo Prático 6-1 (Lehninger-7 p. 206): $k_{\text{cat}} = 600\text{ s}^{-1}$, $[E_T] = 20\text{ nM} \implies V_{\max} = 12\text{ }\mu\text{M s}^{-1}$; em $[S] = 40\text{ }\mu\text{M}$ e $v_0 = 9{,}6\text{ }\mu\text{M s}^{-1} \implies K_m = 10\text{ }\mu\text{M}$.
  2. Inibição competitiva (Exemplo Prático 6-3, p. 212): $\alpha = 2, \alpha' = 1 \implies K_m^{\text{ap}} = 2 K_m$ e $V_{\max}^{\text{ap}} = V_{\max}$.
  3. Inibição incompetitiva ($\alpha = 1, \alpha' = 2 \implies K_m^{\text{ap}} = K_m/2$, $V_{\max}^{\text{ap}} = V_{\max}/2$, mantendo razão $K_m^{\text{ap}}/V_{\max}^{\text{ap}}$ constante e retas paralelas no Lineweaver–Burk).
  4. Invariância da constante de equilíbrio $K'_{\text{eq}}$ independentemente da energia de ativação catalisada $\Delta G^\ddagger_{\text{cat}}$.

---

## 3. Componentes, em `src/components/bioquimica-enzimas-michaelis-menten/`

- **Âncora `LaboratorioMichaelisMenten.svelte`**: componente em largura total exibindo **lado a lado** (empilhados a $390\text{ px}$) a hipérbole $v_0([S])$ e o duplo-recíproco de **Lineweaver–Burk** ($1/v_0 \times 1/[S]$). Controles de posição fixa para $[E]_T$, $k_{\text{cat}}$, $K_m$, seletor de tipo de inibidor (*Nenhum*, *Competitivo*, *Incompetitivo*, *Misto*) e $[I]/K_I$ (ou $[I]/K'_I$), mostrando simultaneamente a curva controle (tracejada) e a curva inibida, além das assíntotas $V_{\max}^{\text{ap}}$, $K_m^{\text{ap}}$ e dos interceptos $-1/K_m^{\text{ap}}$ e $1/V_{\max}^{\text{ap}}$. **Modo prever:** *"Ao adicionar um inibidor competitivo, onde as duas retas de Lineweaver–Burk se cruzam?"*
- `DiagramaEnergiaLigacao.svelte`: perfil de coordenada de reação $G \times \text{progresso}$ comparando reação não catalisada, enzima hipotética complementar ao substrato no estado basal (armadilha termodinâmica!) e enzima real complementar ao estado de transição ($\Delta G_B$ pagando a redução de $\Delta G^\ddagger$, Lehninger-7 Fig. 6-5 e 6-6, p. 196–197).
- `TriadeQuimotripsinaPassoAPasso.svelte`: mecanismo orgânico interativo em 7 passos (fase de acilação + intermediário tetraédrico 1 + acil-enzima + fase de desacilação) com setas curvas vetoriais mostrando a transferência de prótons $\text{Asp}^{102}\text{–His}^{57}\text{–Ser}^{195}$ e a estabilização eletrostática no buraco do oxiânion; botão opcional abre o sítio `7GCH` no componente `Proteina3D` (3D apenas no clique).
- **Acessibilidade e layout (`UX_VISUAL.md`):** todos operáveis por teclado (`Tab`/setas), `descricao` obrigatória, *popovers* colados nos passos mecanísticos e nos pontos de intercepto do gráfico, zero formulários de texto e sem emojis.

---

## 4. Texto (`src/content/bioquimica/enzimas-michaelis-menten.mdx`)

- **6 cenas** (legenda visível $\le 50$ palavras por cena + `<EntendaMelhor>`):
  1. Enzimas reduzem $\Delta G^\ddagger$ sem alterar $K'_{\text{eq}}$: a energia de ligação $\Delta G_B$ estabiliza o estado de transição, não o estado basal.
  2. **Âncora:** hipérbole de Michaelis–Menten ($K_m$, $V_{\max}$, $k_{\text{cat}}$, eficiência $k_{\text{cat}}/K_m$) e leitura linearizada de Lineweaver–Burk.
  3. Diagnóstico cinético de inibição reversível: competitiva ($\alpha$), incompetitiva ($\alpha'$) e mista ($\alpha, \alpha'$) vs inibição irreversível e suicida.
  4. Química orgânica no sítio ativo: tríade catalítica `Ser195–His57–Asp102`, buraco do oxiânion e evidência de explosão pré-estacionária da quimotripsina.
  5. Catálise assistida por metais (`metaloenzima` via `<Termo>`), encaixe induzido na hexoquinase e perfil de atividade em função do pH.
  6. Controle metabólico da atividade enzimática: enzimas alostéricas (curva sigmoide, não Michaelis–Menten), fosforilação reversível e clivagem de zimógenos.
- **Convenções a declarar na tela:** distinção entre $K_m = (k_{-1}+k_2)/k_1$ (constante de Briggs–Haldane no estado estacionário) e $K_s = k_{-1}/k_1$ (constante de dissociação verdadeira apenas quando $k_2 \ll k_{-1}$); unidades explícitas de $k_{\text{cat}}$ ($\text{s}^{-1}$) e $k_{\text{cat}}/K_m$ ($\text{L mol}^{-1}\text{ s}^{-1}$); uso de velocidades iniciais $v_0$ ($[P] \approx 0$) para eliminar reação reversa e inibição pelo produto.
- **Conceitos novos previstos (11):** `sitio-ativo`, `energia-de-ativacao-enzimatica`, `estado-de-transicao-enzimatico`, `complexo-enzima-substrato`, `constante-de-michaelis`, `numero-de-renovacao`, `grafico-lineweaver-burk`, `inibicao-competitiva`, `inibicao-incompetitiva`, `inibicao-mista`, `triade-catalitica`.

---

## 5. Questões (5 questões inéditas em `src/content/questoes/enzimas-michaelis-menten-01..05.json`)

```json
[
  {
    "tipo": "arrastar",
    "modulo": "enzimas-michaelis-menten",
    "enunciado": "Associe cada assinatura cinética observada no gráfico duplo-recíproco de Lineweaver–Burk (ou em ensaio temporal) ao respectivo mecanismo de inibição.",
    "pares": [
      { "item": "Retas cruzam exatamente no eixo 1/v₀; K_m aparente aumenta (αK_m) e V_max não muda", "categoria": "Inibição competitiva" },
      { "item": "Retas paralelas com mesma inclinação K_m/V_max; tanto K_m quanto V_max aparentes caem por α'", "categoria": "Inibição incompetitiva (acompetitiva)" },
      { "item": "Retas interceptam-se fora dos eixos (à esquerda de 1/v₀); α ≠ α' alteram K_m e V_max aparentes", "categoria": "Inibição mista" },
      { "item": "Modificação covalente da Ser¹⁹⁵ por organofosforado; excesso de substrato não restaura V_max", "categoria": "Inibição irreversível" }
    ],
    "porque": "Na inibição competitiva o substrato desloca o inibidor em [S] → ∞ (mesmo intercepto 1/V_max); na incompetitiva o inibidor liga-se só a ES mantendo a inclinação α'K_m/(α'V_max) constante; na mista liga-se a E e ES com afinidades distintas; e na irreversível há ligação covalente permanente ou de dissociação desprezível no sítio ativo.",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 6, Fig. 6-17, Recuadro 6-2 e Tab. 6-9 (p. 210–212)" },
    "revisao": "ia"
  },
  {
    "tipo": "slider",
    "modulo": "enzimas-michaelis-menten",
    "enunciado": "Uma hidrolase segue a cinética de Michaelis–Menten com K_m = 0,25 mmol L⁻¹ e V_max = 120 μmol L⁻¹ min⁻¹. Ajuste a concentração de substrato [S] até o valor em que a velocidade inicial atinge 90 μmol L⁻¹ min⁻¹ (75% de V_max).",
    "min": 0.05,
    "max": 2.00,
    "passo": 0.05,
    "unidade": "mmol L⁻¹",
    "resposta": 0.75,
    "tolerancia": 0.05,
    "porque": "Substituindo na equação de Michaelis–Menten: 90 / 120 = 0,75 = [S] / (0,25 + [S]). Logo, 0,75 × 0,25 + 0,75[S] = [S] ⇒ 0,1875 = 0,25[S] ⇒ [S] = 0,75 mmol L⁻¹ (equivalente a 3·K_m).",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 6 Seção 6.3, Eq. 6-9 (p. 203)" },
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "enzimas-michaelis-menten",
    "enunciado": "Uma enzima com K_m = 0,40 mmol L⁻¹ e V_max = 80,0 μmol L⁻¹ s⁻¹ foi ensaiada com [S] = 0,40 mmol L⁻¹ na presença de um inibidor competitivo em concentração [I] = 6,0 μmol L⁻¹ (K_I = 2,0 μmol L⁻¹). Quais são os valores de K_m aparente, V_max aparente e v₀ nessas condições?",
    "alternativas": [
      {
        "texto": "K_m,ap = 1,60 mmol L⁻¹; V_max,ap = 80,0 μmol L⁻¹ s⁻¹; v₀ = 16,0 μmol L⁻¹ s⁻¹",
        "correta": true,
        "porque": "Correta: para inibição competitiva, α = 1 + [I]/K_I = 1 + 6,0/2,0 = 4,0 e α' = 1,0. Portanto, V_max,ap = V_max = 80,0 μmol L⁻¹ s⁻¹, K_m,ap = α·K_m = 4,0 × 0,40 = 1,60 mmol L⁻¹ e v₀ = (80,0 × 0,40) / (1,60 + 0,40) = 16,0 μmol L⁻¹ s⁻¹."
      },
      {
        "texto": "K_m,ap = 0,10 mmol L⁻¹; V_max,ap = 20,0 μmol L⁻¹ s⁻¹; v₀ = 16,0 μmol L⁻¹ s⁻¹",
        "correta": false,
        "porque": "Incorreta: embora v₀ por coincidência resulte em 16,0 μmol L⁻¹ s⁻¹ exatamente quando [S] = K_m, dividir K_m e V_max por α' = 4,0 descreve um inibidor incompetitivo (que só se liga a ES), e não um inibidor competitivo."
      },
      {
        "texto": "K_m,ap = 0,40 mmol L⁻¹; V_max,ap = 20,0 μmol L⁻¹ s⁻¹; v₀ = 10,0 μmol L⁻¹ s⁻¹",
        "correta": false,
        "porque": "Incorreta: manter K_m constante e dividir V_max por 4 corresponde a inibição não competitiva pura (α = α' = 4,0), situação distinta da competição pelo sítio ativo livre."
      },
      {
        "texto": "K_m,ap = 1,60 mmol L⁻¹; V_max,ap = 80,0 μmol L⁻¹ s⁻¹; v₀ = 40,0 μmol L⁻¹ s⁻¹",
        "correta": false,
        "porque": "Incorreta: 40,0 μmol L⁻¹ s⁻¹ é a velocidade sem inibidor (V_max/2 em [S] = K_m); ao dobrar-quadruplicar K_m aparente para 1,60 mmol L⁻¹, [S] = 0,40 mmol L⁻¹ fica bem abaixo da nova meia-saturação."
      }
    ],
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 6, Eq. 6-28, Tab. 6-9 e Exemplo Prático 6-3 (p. 210–212)" },
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "enzimas-michaelis-menten",
    "enunciado": "Ao acompanhar em fluxo interrompido (stopped-flow) a hidrólise de acetato de p-nitrofenila catalisada por quimotripsina em excesso de substrato, observa-se liberação rápida inicial ('explosão') de p-nitrofenol em quantidade estequiométrica à enzima ([E]_T), seguida de uma fase linear mais lenta no estado estacionário. Qual etapa mecanística explica esse perfil bifásico?",
    "alternativas": [
      {
        "texto": "A fase de acilação (ataque da Ser¹⁹⁵ formando o intermediário acil-enzima covalente e liberando o p-nitrofenol) é muito mais rápida que a etapa subsequente de desacilação hidrolítica que regenera a enzima livre.",
        "correta": true,
        "porque": "Correta: no primeiro ciclo de reação, toda a população enzimática é rapidamente acilada liberando 1 mol de p-nitrofenol por mol de enzima (fase pré-estacionária de explosão). Como a hidrólise do éster acil-enzima (desacilação) é a etapa limitante da velocidade, os ciclos seguintes progridem na taxa estacionária menor."
      },
      {
        "texto": "A Ser¹⁹⁵ sofre fosforilação irreversível pelo substrato logo após o primeiro ciclo, reduzindo a velocidade para zero.",
        "correta": false,
        "porque": "Incorreta: o p-nitrofenilacetato forma um éster acil-enzima transitório hidrolisável (e não um aduto irreversível como o DIFP), de modo que a enzima continua catalisando em estado estacionário linear."
      },
      {
        "texto": "O buraco do oxiânion desestabiliza o intermediário tetraédrico inicial, bloqueando a liberação do primeiro produto até que o pH caia abaixo de 4,0.",
        "correta": false,
        "porque": "Incorreta: as amidas de cadeia principal no buraco do oxiânion formam ligações de H com o oxigênio aniônico, estabilizando — e não desestabilizando — os intermediários tetraédricos em pH ótimo próximo de 8,0."
      },
      {
        "texto": "A Asp¹⁰² atua como nucleófilo covalente direto sobre o carbono carbonílico antes que a Ser¹⁹⁵ seja recrutada na desacilação.",
        "correta": false,
        "porque": "Incorreta: na tríade catalítica, o nucleófilo covalente é o oxigênio da Ser¹⁹⁵; a His⁵⁷ atua como base/ácido geral e a Asp¹⁰² orienta e estabiliza eletrostaticamente o anel imidazólio protonado da His⁵⁷."
      }
    ],
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 6 Seção 6.3–6.4, Figs. 6-21 e 6-23 (p. 216–219)" },
    "revisao": "ia"
  },
  {
    "tipo": "diagrama",
    "modulo": "enzimas-michaelis-menten",
    "enunciado": "Organize a lógica termodinâmica correta da catálise enzimática em um diagrama de coordenada de reação.",
    "nos": [
      "Estado basal E + S: interações fracas iniciais alinham o substrato no sítio ativo",
      "Estado de transição ‡: complementaridade máxima libera energia de ligação ΔG_B e reduz ΔG‡",
      "Equilíbrio final S ⇌ P: ΔG'° e K'_eq permanecem rigorosamente idênticos com ou sem enzima"
    ],
    "porque": "Se a enzima fosse perfeitamente complementar ao substrato no estado basal, estabilizaria ES e aumentaria a barreira até o estado de transição. O ganho catalítico nasce da estabilização seletiva do estado de transição, acelerando igualmente as reações direta e inversa sem deslocar o equilíbrio termodinâmico.",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 6 Seção 6.2, Figs. 6-3, 6-5 e 6-6 (p. 193, 196–197)" },
    "revisao": "ia"
  }
]
```

---

## 6. Decisões recomendadas para o Gabriel antes de construir

1. **Tabelas 6-6 e 6-8 do Lehninger-7:** conferir visualmente no PDF a linha faltante da Tab. 6-6 (treonina desidratase, p. 204) e os valores numéricos exatos da Tab. 6-8 (p. 206) antes de gerar `src/data/bioquimica-enzimas-michaelis-menten.json` (`[PENDENTE_FONTE]`). **Recomendo aprovar.**
2. **Modelo de ajuste não linear vs Lineweaver–Burk:** expor os dois no componente âncora ou usar apenas o duplo-recíproco visual com aviso didático sobre distorção de erro em $1/[S]$ alto? **Recomendo incluir a curva de Michaelis–Menten exata ao lado do gráfico duplo-recíproco de Lineweaver–Burk**, preparando terreno direto para a **Bancada de Cinética Enzimática** (`docs/arquivo/briefings/bancada-bioquimica-cinetica-enzimatica.md`).

---

## 7. Custo planejado

≈ 1,0 de um módulo médio (gráficos 2D acoplados MM + Lineweaver–Burk, diagrama de energia de ligação, passo a passo da quimotripsina e 3D sob clique).
