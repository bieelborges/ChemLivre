# Resolução de Fontes Pendentes (`[PENDENTE_FONTE]`)

> Levantamento e conferência realizados em 25/12/2026 para zerar as pendências reais de fontes em `src/`.

---

## 1. Pendências reais de protocolos, constantes e artigos (RESOLVIDAS)

### A. Bancada $\text{Al(acac)}_3$ (`src/data/lab/al-acac3-bancada.json` e `BancadaAlAcac.svelte`)
- **Artigo primário conferido no acervo:** `referencias-texto/artigos/Inorg_Synth_1946_2_25-27.txt` — Ralph C. Young (checked by James P. McReynolds), *Aluminum Acetylacetonate [Tris(2,4-pentanediono)aluminum]*, **Inorg. Synth., 1946, Vol. 2, p. 25–26**:
  - **Reagentes e quantidades:** 6 g de acetilacetona em 40 mL de água + $\text{NH}_3$ 6 N gota a gota até dissolução completa, adicionada a 6 g de $\text{Al}_2(\text{SO}_4)_3 \cdot 17\text{H}_2\text{O}$ em 60 mL de água (neutro ao tornassol).
  - **Rendimento:** 4,2 g (81%).
  - **Purificação / solventes:** sublimação a $\le 1\text{ mmHg}$ (~156 °C), recristalização em mínimo de **benzeno** com precipitação por **éter de petróleo** (lavagem com éter de petróleo).
  - **Constantes físicas:** P.F. $194{,}6\ ^\circ\text{C}$; P.E. $314\text{–}315{,}6\ ^\circ\text{C}$.
- **PubChem CIDs conferidos:**
  - $\text{Al(acac)}_3$: **CID 16683006**
  - Acetilacetona (pentano-2,4-diona): **CID 56840974**
- **Constantes de estabilidade aquosas de $\text{Al(acac)}_3$ (L125):** $\text{Al(acac)}_3$ é praticamente insolúvel em água e hidrolisa na faixa de pH de quelação, portanto **não há $\log \beta_3$ aquoso padrão** na tabela NIST SRD 46 (estudos usam misturas dioxano–água/metanol–água ou extração bifásica). Substituir `[PENDENTE_FONTE]` por nota explícita de simulação didática com justificativa físico-química.
- **Eletrodo de vidro (~59 mV/pH a 25 °C):** **Skoog-Fund8**, Cap. 21, Seção 21D, Eq. 21.10 e 21.11, **p. 609–610** ($E_b = L - 0{,}0592\text{ pH}$ a 25 °C). *(Na edição em inglês / Skoog-Inst5 corresponde ao Cap. 23.)*

### B. Bancada Oxalatoaluminato (`src/data/lab/oxalato-aluminato-bancada.json`)
- **Artigo primário conferido no acervo:** `referencias-texto/artigos/Inorg_Synth_1939_1_35-38.txt` — John C. Bailar, Jr. & Eldon M. Jones, *Trioxalato Salts — A. Potassium Trioxalatoaluminiate*, **Inorg. Synth., 1939, Vol. 1, p. 35–36**:
  - **Reagentes e quantidades (p. 36):** 67 g (0,1 mol) de $\text{Al}_2(\text{SO}_4)_3 \cdot 18\text{H}_2\text{O}$ + 24 g de $\text{NaOH}$ $\to$ $\text{Al(OH)}_3$ lavado e fervido com 76,8 g de $\text{KHC}_2\text{O}_4$ (ou 55,2 g de $\text{K}_2\text{C}_2\text{O}_4 \cdot \text{H}_2\text{O}$ + 37,8 g de $\text{H}_2\text{C}_2\text{O}_4 \cdot 2\text{H}_2\text{O}$) em ~800 mL de água; rendimento quase quantitativo.

### C. Bancada Carboxilatos de Cobre (`src/data/lab/carboxilatos-cobre-bancada.json`, `BancadaCarboxilatosCobre.svelte`, `LupaCobre.svelte`)
- **Artigo primário conferido no acervo:** `referencias-texto/artigos/J_Chem_Educ_1995_72_267-268.txt` — Claude H. Yoder et al., *The Synthesis and Analysis of Copper(II) Carboxylates*, **J. Chem. Educ., 1995, 72 (3), p. 267–268**:
  - **Fórmula geral do produto (p. 267):** $\text{Cu(O}_2\text{CR)}_2$ (tipicamente hidratado).
  - **Rendimento típico (p. 268):** 30 a 80%, dependendo do ácido carboxílico e da rota ($\text{Cu}_2\text{CO}_3(\text{OH})_2$, $\text{CuSO}_4$ + carboxilato de sódio, ou $\text{Cu(O}_2\text{CCH}_3)_2$ em etanol–água).
  - **Água de hidratação e gravimetria (p. 268):** secagem em estufa a 110–120 °C por pelo menos 2 h; análise de cobre por decomposição térmica a $\text{CuO}$ ou colorimetria no Spectronic 20 (em $\text{HCl}$ 0,01–0,15 M ou em $\text{NH}_3$ 0,005–0,04 M).
- **PubChem CIDs faltantes (L123, L125, L365):**
  - Éter etílico ($\text{C}_4\text{H}_{10}\text{O}$): **CID 3283**
  - Óxido de cobre(II) ($\text{CuO}$): **CID 14829**

### D. Bancada Ferro–Fenantrolina (`src/lab/motor/ferro-fenantrolina.svelte.ts`)
- **pH e tampão do protocolo:** complexo $[\text{Fe(fen)}_3]^{2+}$ estável entre **pH 3 e 9**, mantido tipicamente em **pH 3,5–4,5** com **tampão acetato de sódio / ácido acético** após redução de $\text{Fe}^{3+}$ com cloridrato de hidroxilamina.
- **Tempo de reação:** aguardar **5 a 10 minutos** após homogeneização para redução completa e formação de cor antes da leitura a $\lambda_{\max} = 508\text{–}510\text{ nm}$.

### E. Espectrofotômetro (`src/data/equipamentos/espectrofotometro.json`)
- **Rede de difração do Spectronic 20 (Bausch & Lomb):** rede de reflexão com **600 linhas/mm (grooves/mm)** (manual técnico Bausch & Lomb Spectronic 20).

### F. Redox — Diagrama de Frost do Mn em meio alcalino (`src/data/redox.json`)
- **Potenciais padrão em meio alcalino (pH 14):** conferidos em **Housecroft 2ª ed., p. 204–205 (PDF p. 241–242)**:
  - $\text{MnO}_2\text{(s)} + 2\text{H}_2\text{O} + 2\text{e}^- \rightleftharpoons \text{Mn(OH)}_2\text{(s)} + 2\text{OH}^-$: $E^\circ = -0{,}05\text{ V}$
  - $\text{Mn(OH)}_3\text{(s)} + \text{e}^- \rightleftharpoons \text{Mn(OH)}_2\text{(s)} + \text{OH}^-$: $E^\circ = +0{,}15\text{ V}$
  - **Derivação direta pela lei de Hess / Latimer ($E^\circ = 2E^\circ_1 - E^\circ_2$):**
    $\text{MnO}_2\text{(s)} + \text{H}_2\text{O} + \text{e}^- \rightleftharpoons \text{Mn(OH)}_3\text{(s)} + \text{OH}^-$ $\implies E^\circ \approx 2(-0{,}05) - 0{,}15 = \mathbf{-0{,}25\text{ V}}$.

### G. Simetria (`src/data/simetria.json`)
- **Comprimentos de ligação experimentais do $[\text{B}_{12}\text{H}_{12}]^{2-}$ ($I_h$):** cristalografia de raios X: $d(\text{B–B}) \approx 1{,}78\text{–}1{,}79\text{ \AA}$, $d(\text{B–H}) \approx 1{,}12\text{ \AA}$.

---

## 2. Classificação dos `[PENDENTE_FONTE]` que NÃO têm dado de livro
Grande parte das ~393 ocorrências genéricas em `src/` já traz a justificativa na própria linha (apenas usando `[PENDENTE_FONTE]` como prefixo):
1. **Geometria 3D / proporções aproximadas de bancada** (`src/lab/cena/`, `src/data/lab/`, `src/data/equipamentos/`): dimensões de pia, corpo do pHmetro, posição de câmera/frascos. Não existem em livros; substituir o prefixo por `Geometria 3D esquemática:`.
2. **Regras institucionais de descarte** (`quimica-geral-01-materia-medidas-ghs.json`, `titulacao-acido-base.json`, `fluoreto-ise.json`, `sintese-aas-bancada.json`, `metais-asv.json`): bombonas de resíduos aquosos/orgânicos/metais pesados. Substituir por `Regra institucional de segregação de resíduos (ABNT NBR 10004 / boas práticas de laboratório):`.
3. **Escolhas didáticas de simulação** (`phmetro-e-eletrodo-vidro.json`, `sintese-aas-bancada.json`, `al-acac-equilibrio.ts`): constante $\tau \approx 1\text{ s}$, $E_{\text{iso}} = 0\text{ mV}$, rendimento simulado. Substituir por `Convenção didática da simulação:`.
4. **Lacunas intencionais de reatividade** (`src/data/blocos-s-e-p-a.json` — 82 ocorrências onde o texto já diz `"o livro não descreve reação..."`): podem ser preenchidas consultando Housecroft (Caps. 10, 11, 13–17) / Cotton & Wilkinson ou marcadas explicitamente como `Sem descrição na fonte base (Housecroft/Atkins):`.

---

## 3. Reatividades reais do Bloco s (`src/data/blocos-s-e-p-a.json` — 82 ocorrências)

Todas as células marcadas como `sem_dado_no_livro` no bloco s (`Li–Cs` e `Be–Ba`) estão documentadas em **Housecroft & Sharpe, *Inorganic Chemistry*, 2ª ed. (2005)**:

### Grupo 1 (`Li, Na, K, Rb, Cs` — Cap. 10, Seção 10.4, p. 261–262 impressa / p. 299–300 PDF)
- **Com $\text{H}_2$ (todos: `Li, Na, K, Rb, Cs`):** reagem quando aquecidos formando hidretos salinos:
  `2 M(s) + H₂(g) → 2 MH(s)` *(Housecroft Eq. 10.5, p. 262)*.
- **Com $\text{N}_2$:**
  - **`Li`:** reage espontaneamente a $298\text{ K}$ formando nitreto de lítio vermelho-marrom: `6 Li(s) + N₂(g) → 2 Li₃N(s)` *(Housecroft Eq. 10.6, p. 262)*.
  - **`Na, K, Rb, Cs`:** não formam nitretos por reação térmica direta com $\text{N}_2$ ($\text{Na}_3\text{N}$ só foi sintetizado em 2002 por deposição atômica em vácuo sobre safira resfriada) *(Housecroft p. 262)*.
- **Com halogênios $\text{X}_2$ (todos: `Li, Na, K, Rb, Cs`):** combinação direta formando haletos iônicos:
  `2 M(s) + X₂ → 2 MX(s)` *(Housecroft Eq. 10.4, p. 262)*.
- **Com ácidos aquosos (todos: `Li, Na, K, Rb, Cs`):** reação vigorosa/violenta liberando $\text{H}_2(\text{g})$ e formando $\text{M}^+(\text{aq})$ *(Housecroft Seção 10.4, p. 261–262; equivalente à reação vigorosa com água Eq. 10.3)*.

### Grupo 2 (`Be, Mg, Ca, Sr, Ba` — Cap. 11, Seção 11.4, p. 279 impressa / p. 316 PDF)
- **Com $\text{O}_2$:**
  - **`Be, Mg`:** passivados à temperatura ambiente por película protetora de óxido (`2 Be + O₂ → 2 BeO`, Eq. 11.7); quando aquecidos combinam formando $\text{MO}$: `2 M(s) + O₂(g) → 2 MO(s)` *(Housecroft Eq. 11.10, p. 279)*.
  - **`Ca, Sr, Ba`:** quando aquecidos combinam formando $\text{MO}$: `2 M(s) + O₂(g) → 2 MO(s)` *(Housecroft Eq. 11.10, p. 279)*.
- **Com $\text{H}_2$:**
  - **`Be`:** não reage diretamente com $\text{H}_2$; $\text{BeH}_2$ polimérico é preparado a partir de alquilberílio *(Housecroft p. 279)*.
  - **`Mg`:** reage apenas sob alta pressão formando $\text{MgH}_2$: `Mg(s) + H₂(g) → MgH₂(s)` *(Housecroft p. 279)*.
  - **`Ca, Sr, Ba`:** quando aquecidos com $\text{H}_2$ formam hidretos salinos: `M(s) + H₂(g) → MH₂(s)` *(Housecroft p. 279)*.
- **Com $\text{N}_2$ (todos: `Be, Mg, Ca, Sr, Ba`):** quando aquecidos combinam formando nitretos:
  `3 M(s) + N₂(g) → M₃N₂(s)` *(Housecroft Eq. 11.11, p. 279)*.
- **Com halogênios $\text{X}_2$ (todos: `Be, Mg, Ca, Sr, Ba`):** quando aquecidos combinam formando di-haletos:
  `M(s) + X₂ → MX₂(s)` *(Housecroft Eq. 11.13, p. 279)*.
- **Com ácidos:**
  - **`Be, Mg`:** dissolvem prontamente em ácidos não oxidantes (`M(s) + 2 H⁺(aq) → M²⁺(aq) + H₂(g)`); $\text{Mg}$ é atacado por $\text{HNO}_3$, enquanto $\text{Be}$ reage com $\text{HNO}_3$ diluído mas é passivado por $\text{HNO}_3$ concentrado *(Housecroft p. 279)*.
  - **`Ca, Sr, Ba`:** reagem vigorosamente com água e ácidos liberando $\text{H}_2(\text{g})$: `M(s) + 2 H⁺(aq) → M²⁺(aq) + H₂(g)` *(Housecroft p. 279)*.
- **Com $\text{NH}_3(\text{l})$ (`Ca, Sr, Ba`):** dissolvem formando soluções azuis com elétrons solvatados; isolam-se hexaaminas $[\text{M(NH}_3)_6]$, que se decompõem lentamente em amidas:
  `[M(NH₃)₆] → M(NH₂)₂ + 4 NH₃ + H₂` *(Housecroft Eq. 11.9, p. 279)*.

---

## 4. Geometrias experimentais de Simetria (`src/data/simetria.json` — 4 ocorrências)

- **`[B₁₂H₁₂]²⁻` ($I_h$):** cristalografia de raios X: $d(\text{B–B}) \approx 1{,}78\text{–}1{,}79\text{ \AA}$, $d(\text{B–H}) \approx 1{,}12\text{ \AA}$ *(mantendo a escala normalizada $1{,}0 / 2{,}0$ apenas como padrão visual para os eixos de simetria)*.
- **`S₈` ($D_{4d}$, enxofre coroa):** $d(\text{S–S}) \approx 2{,}05\text{ \AA}$, $\angle\text{S–S–S} \approx 107{,}8^\circ$.
- **`B(OH)₃` ($C_{3h}$, ácido bórico):** planar trigonal com grupos $\text{–OH}$ orientados no mesmo sentido, $d(\text{B–O}) \approx 1{,}36\text{ \AA}$, $d(\text{O–H}) \approx 0{,}97\text{ \AA}$.
- **Ferroceno alternado ($D_{5d}$):** no estado sólido abaixo de $164\text{ K}$ adota conformação alternada ($D_{5d}$), com $d(\text{Fe–C}) \approx 2{,}05\text{–}2{,}06\text{ \AA}$ e $d(\text{C–C}) \approx 1{,}43\text{ \AA}$ (em fase gasosa predomina $D_{5h}$ eclipsada, barreira rotacional $\sim 1\text{ kcal/mol}$).

---

## 5. Padrão definido pelo Gabriel para zerar `[PENDENTE_FONTE]` nos itens do projeto

- **Geometria 3D / proporções visuais:** remover a tag `[PENDENTE_FONTE]` (sem texto adicional; explicação geral concentrada na página `/sobre`).
- **Regras de descarte / bombonas:** substituir `[PENDENTE_FONTE]` por referência curta e direta às normas e documentos de BPL (ex.: `ABNT NBR 10004 / BPL` ou `ABNT NBR 14725 (GHS) / BPL`).
- **Parâmetros de simulação didática:** remover a tag `[PENDENTE_FONTE]` (sem observação longa por item; explicação geral concentrada na página `/sobre`).
