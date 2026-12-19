# Contrato do módulo 4 (Físico-Química): Potencial Químico, Equilíbrio de Fases e Clapeyron (`potencial-quimico-e-fases-puras`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até a abertura da coleção `fisico-quimica`. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Plano: `docs/planos/PLANO_FISICO_QUIMICA.md`, módulo 4.

---

## 0. Fontes já localizadas
- **Atkins-FQ8** (*Atkins' Physical Chemistry*, 8ª ed., 2006): Cap. 4 (p. 117–135): Seção 4.1 (estabilidades de fases, p. 117–118), Seção 4.2 (fronteiras de fase, pontos de ebulição/fusão normal e padrão, ponto triplo da água $273{,}16\text{ K}$ e $611\text{ Pa}$, ponto crítico e *Impact 4.1* fluidos supercríticos p. 118–120), Seção 4.3 (diagramas experimentais de $\text{CO}_2$, $\text{H}_2\text{O}$ e $\text{He}$, p. 120–121), Seção 4.4 (critério $\mu_\alpha = \mu_\beta$, p. 122), Seção 4.5 (dependência $\left(\partial\mu/\partial T\right)_p = -S_m$ e $\left(\partial\mu/\partial p\right)_T = V_m$, Exemplo 4.1 gelo vs água líquida a $0\,^\circ\text{C}$ p. 124, efeito Poynting / pressão aplicada sobre líquido Justificativa 4.1 e Ilustração 4.1 p. 125), Seção 4.6 (Equação de Clapeyron Eq. 4.7 p. 126, fronteira sólido–líquido Eq. 4.8–4.9 p. 127, fronteira líquido–vapor Eq. 4.10 e Exemplo 4.2 p. 127, Equação de Clausius–Clapeyron Eqs. 4.11–4.12 e Ilustração 4.2 benzeno p. 128, sublimação p. 129) e Seção 4.7 (classificação de Ehrenfest de transições de 1ª e 2ª ordens, p. 129–131). *Data section*: Tab. 2.3 (entalpias de fusão e vaporização, p. 993) e Tab. 3.2 (p. 1003).
- **CRC-84**: pontos triplos e pressões de vapor (`PDF p. 25–26` e Seção 6).
- **Moore Vol. 1**: `[PENDENTE_FONTE]`.
- Componentes já existentes para reaproveitar: `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor`, `Termo`, `QuestaoInterativa`.

---

## 1. Dados: `src/data/fisico-quimica-04-potencial-quimico-e-fases.json`
- `substancias_puras_fases`: dados de referência conferidos para `H2O`, `CO2`, `C6H6` (benzeno), `C2H5OH` (etanol) e `CH4`:
  - `Tf_normal_K`, `Tb_normal_K`, `T_triplo_K`, `p_triplo_Pa`, `Tc_K`, `pc_Pa` (**Atkins-FQ8** p. 119–121 e Tab. 1.5 p. 991, Tab. 2.3 p. 993).
  - `dH_fus_J_mol`, `dH_vap_J_mol`, `dH_sub_J_mol` (**Atkins-FQ8** Tab. 2.3 p. 993).
  - `densidade_solido_kg_m3`, `densidade_liquido_kg_m3`, `M_kg_mol` (para $\text{H}_2\text{O}$ no Ex. 4.1 p. 124: $\rho_{\text{gelo}} = 917\text{ kg m}^{-3}$, $\rho_{\text{água}} = 999\text{ kg m}^{-3}$; demais substâncias `[PENDENTE_FONTE]` conferir densidades exatas no sólido/líquido no CRC-84 antes de gerar o JSON final).
  - `S_m_relativo` e `V_m` para construção qualitativa/quantitativa das retas $\mu(T)$ e geração consistente das curvas $p(T)$ por Clapeyron/Clausius–Clapeyron.
- Toda entrada leva `fonte` e `"revisao": "ia"`.

---

## 2. Modelo puro: `src/lib/fisico-quimica-04-potencial-quimico-e-fases.ts` + `fisico-quimica-04-potencial-quimico-e-fases.test.ts`
- `variacaoMuPressao(M_kg_mol: number, rho_kg_m3: number, dp_Pa: number): number` → $\Delta\mu = V_m \Delta p = (M/\rho)\Delta p$ em $\text{J mol}^{-1}$ (Eq. 4.2, p. 123–124).
- `inclinacaoClapeyron(dH_trs_J_mol: number, T_K: number, dV_m_m3_mol: number): number` → $\frac{dp}{dT} = \frac{\Delta_{\text{trs}} H}{T\,\Delta_{\text{trs}} V}$ em $\text{Pa K}^{-1}$ (Eq. 4.7, p. 126).
- `fronteiraSolidoLiquido(pStar_Pa: number, TStar_K: number, dH_fus_J_mol: number, dV_fus_m3_mol: number, T_K: number): number` → $p(T) \approx p^* + \frac{\Delta_{\text{fus}} H}{\Delta_{\text{fus}} V} \ln\left(\frac{T}{T^*}\right)$ (Eq. 4.8, p. 127).
- `clausiusClapeyronPressao(pStar_Pa: number, TStar_K: number, dH_vap_J_mol: number, T_K: number): number` → $p(T) = p^* \exp\left[-\frac{\Delta_{\text{vap}} H}{R}\left(\frac{1}{T} - \frac{1}{T^*}\right)\right]$ em $\text{Pa}$ (Eq. 4.12, p. 128).
- `efeitoPoynting(pVapInicial_Pa: number, Vm_liq_m3_mol: number, dp_ext_Pa: number, T_K: number): number` → $p_{\text{vap}} = p_{\text{vap}}^* \exp\left(\frac{V_m(l)\Delta p}{RT}\right)$ (Justificativa 4.1, p. 125).
- `gerarDiagramaPT(substancia): { fusao: { T: number; p: number }[]; vaporizacao: { T: number; p: number }[]; sublimacao: { T: number; p: number }[] }` → integra os três ramos convergindo exatamente em $(T_3, p_3)$, terminando a vaporização em $(T_c, p_c)$.
- **Casos de teste Vitest reproduzindo o livro:**
  1. **Exemplo 4.1 (Atkins-FQ8 p. 124):** aumentando a pressão de $1{,}00\text{ bar}$ para $2{,}00\text{ bar}$ a $0\,^\circ\text{C}$, `variacaoMuPressao` retorna $\Delta\mu(\text{gelo}) \approx +1{,}97\text{ J mol}^{-1}$ e $\Delta\mu(\text{água líquida}) \approx +1{,}80\text{ J mol}^{-1}$, comprovando $\Delta\mu(\text{gelo}) > \Delta\mu(\text{líq})$ e a queda do ponto de fusão da água sob pressão.
  2. **Exemplo 4.2 (Atkins-FQ8 p. 127):** usando a regra de Trouton ($\Delta_{\text{vap}} S \approx 85\text{ J K}^{-1}\text{ mol}^{-1}$) e $V_m(g) \approx 2{,}5\times 10^{-2}\text{ m}^3\text{ mol}^{-1}$, `inclinacaoClapeyron` retorna $dp/dT = 3{,}4\times 10^3\text{ Pa K}^{-1}$ ($dT/dp \approx 29\text{ K atm}^{-1}$).
  3. **Ilustração 4.2 (Atkins-FQ8 p. 128–129):** para benzeno ($T^* = 353\text{ K}$ a $101\text{ kPa}$, $\Delta_{\text{vap}} H^\circ = 30{,}8\text{ kJ mol}^{-1}$), `clausiusClapeyronPressao` a $293\text{ K}$ ($20\,^\circ\text{C}$) retorna $p \approx 12\text{ kPa}$.

---

## 3. Componentes, em `src/components/fisico-quimica-04-potencial-quimico-e-fases/`
- **Âncora `CurvasMuEDiagramaPT.svelte`:** painel duplo acoplado:
  - *Esquerda — Potencial Químico $\mu(T)$:* mostra as três curvas inclinadas de sólido, líquido e gás com $\left(\partial\mu/\partial T\right)_p = -S_m < 0$ ($S_{m,\text{gás}} \gg S_{m,\text{líq}} > S_{m,\text{sól}}$), destacando em linha contínua a fase de **menor $\mu$** (estável) e marcando os cruzamentos $T_{\text{fus}}$ e $T_{\text{eb}}$.
  - *Direita — Diagrama de Fases $p\text{–}T$:* conforme o aluno desliza a pressão $p$ (usando $\left(\partial\mu/\partial p\right)_T = V_m$), as curvas à esquerda deslocam-se verticalmente; na água ($V_{m,\text{sól}} > V_{m,\text{líq}}$), o gelo sobe mais que o líquido, movendo $T_{\text{fus}}$ para a esquerda ($dp/dT < 0$)! Permite alternar entre **Água** (anomalia de fusão), **$\text{CO}_2$** ($p_3 = 5{,}11\text{ atm} > 1\text{ atm}$, sublimação direta a $1\text{ atm}$ e fluido supercrítico acima de $304{,}2\text{ K}$ / $72{,}9\text{ atm}$) e substância típica. Modo prever: *"Se comprimirmos água sólida a $-0{,}5\,^\circ\text{C}$, o cruzamento $\mu_{\text{sól}} = \mu_{\text{líq}}$ se desloca para temperatura maior ou menor?"*.
- `ExploradorClausiusClapeyron.svelte`: ajuste de $\Delta_{\text{vap}} H^\circ$ e visualização simultânea de $p_{\text{vap}} \times T$ e do gráfico linearizado $\ln(p/p^*) \times 1/T$ com inclinação $-\Delta_{\text{vap}} H / R$ (mostrando também a curva mais íngreme de sublimação $\Delta_{\text{sub}} H = \Delta_{\text{fus}} H + \Delta_{\text{vap}} H$).
- `ClassificadorEhrenfest.svelte`: comparação visual das derivadas primeira ($\partial\mu/\partial T = -S_m$, $\partial\mu/\partial p = V_m$) e segunda ($\partial^2\mu/\partial T^2 = -C_{p,m}/T$) para distinguir transições de 1ª ordem (salto em $S_m, V_m$ e pico infinito em $C_p$) de transições de 2ª ordem (continuidade em $S_m, V_m$ e degrau finito em $C_p$, como transição $\lambda$ ou supercondutora).
- Todos operáveis por teclado (`Tab`/setas), com `descricao` acessível e layout empilhado a `390 px`.

---

## 4. Texto (`src/content/fisico-quimica/potencial-quimico-e-fases-puras.mdx`)
- **Convenções declaradas na tela:** para substância pura de um componente, $\mu \equiv G_m$ ($\text{J mol}^{-1}$); ponto de fusão/ebulição *normal* ($1\text{ atm} = 101{,}325\text{ kPa}$) vs *padrão* ($1\text{ bar} = 10^5\text{ Pa}$); $\Delta_{\text{trs}} H = H_{\beta} - H_{\alpha}$ e $\Delta_{\text{trs}} V = V_{\beta} - V_{\alpha}$.
- **6 cenas** (legenda visível $\le 50$ palavras + `<EntendaMelhor>`):
  1. **Âncora:** $\mu = G_m$ como critério universal de estabilidade de fases e o cruzamento das inclinações $-S_m$ e $+V_m$.
  2. Leitura de diagramas $p\text{–}T$: ponto triplo invariante, linha de vaporização terminando no ponto crítico e fluidos supercríticos.
  3. Contrastes reais: $\text{H}_2\text{O}$ (inclinação negativa sólido–líquido), $\text{CO}_2$ (ponto triplo acima de $1\text{ atm}$) e $\text{He}$ (ausência de ponto triplo gás–líquido–sólido e hélio superfluido).
  4. Efeito da pressão aplicada sobre líquidos (Equação de Poynting) e derivação da Equação de Clapeyron ($dp/dT = \Delta S / \Delta V$).
  5. Aproximação de Clausius–Clapeyron ($\ln p \times 1/T$) e comparação das inclinações de sublimação versus vaporização.
  6. Classificação de Ehrenfest (1ª ordem vs 2ª ordem) por meio das descontinuidades nas derivadas de $\mu$.
- **Conceitos novos (7):** `potencial-quimico`, `diagrama-de-fases`, `ponto-triplo`, `fluido-supercritico`, `equacao-de-clapeyron`, `equacao-de-clausius-clapeyron`, `classificacao-de-ehrenfest`.

---

## 5. Questões (5, em `src/content/questoes/potencial-quimico-01..05.json`)
> Enunciados, dados e alternativas **100% inéditos**, com campo `porque` em todas as alternativas.

1. `arrastar` — Ordenar em um gráfico $\mu(T)$ à pressão de $1\text{ bar}$ as três retas/curvas de uma substância pura (sólido, líquido, gás) segundo o módulo crescente da inclinação negativa $|(\partial\mu/\partial T)_p| = S_m$ e identificar qual fase domina nos extremos de baixa, média e alta temperatura.
2. `multipla` — Um composto orgânico sólido (massa molar $120{,}0\text{ g mol}^{-1}$) apresenta temperatura de fusão de $350{,}0\text{ K}$ a $1{,}00\text{ bar}$, $\Delta_{\text{fus}} H = +14{,}0\text{ kJ mol}^{-1}$, densidade do sólido $\rho_s = 1{,}250\text{ g cm}^{-3}$ e do líquido $\rho_l = 1{,}150\text{ g cm}^{-3}$. Se o sistema for comprimido a $501\text{ bar}$ ($\Delta p = +500\text{ bar} = +5{,}00\times 10^7\text{ Pa}$), o que ocorre com a temperatura de fusão?
   - *Alternativa correta (com `porque`):* aumenta em aproximadamente $+10{,}4\text{ K}$ (para $\sim 360{,}4\text{ K}$), pois $V_{m,l} = 1{,}043\times 10^{-4}\text{ m}^3\text{ mol}^{-1} > V_{m,s} = 9{,}600\times 10^{-5}\text{ m}^3\text{ mol}^{-1}$ dá $\Delta_{\text{fus}} V = +8{,}35\times 10^{-6}\text{ m}^3\text{ mol}^{-1} > 0$, logo $dp/dT = \Delta_{\text{fus}} H / (T\Delta_{\text{fus}} V) \approx +4{,}79\times 10^6\text{ Pa K}^{-1}$ e $\Delta T \approx \Delta p / (dp/dT) \approx +10{,}4\text{ K}$.
   - *3 distratores errados (com `porque`):* (i) afirmar que a temperatura de fusão diminui porque "toda pressão derrete sólidos" (falso: isso ocorre apenas em exceções onde $\rho_l > \rho_s$, como a água); (ii) esquecer de converter $\text{cm}^3$ para $\text{m}^3$ ou $\text{kJ}$ para $\text{J}$, errando a ordem de grandeza de $\Delta T$; (iii) aplicar a equação de Clausius–Clapeyron na fusão (falso: Clausius–Clapeyron supõe uma fase gasosa ideal com $\Delta V \approx RT/p$, inválido para sólido–líquido).
3. `slider` — Em um gráfico $\ln(p/\text{kPa}) \times 10^3/T$, ajustar a entalpia de vaporização de um solvente apolar desconhecido até alinhar a reta pelos pontos experimentais em $320\text{ K}$ e $360\text{ K}$ e estimar seu ponto de ebulição normal ($p = 101{,}325\text{ kPa}$).
4. `multipla` — Analisando o diagrama experimental do dióxido de carbono ($\text{CO}_2$, ponto triplo em $216{,}8\text{ K}$ e $5{,}11\text{ atm}$; ponto crítico em $304{,}2\text{ K}$ e $72{,}9\text{ atm}$, **Atkins-FQ8** Fig. 4.4 p. 120), o que acontece ao aquecer $\text{CO}_2$ sólido inicialmente a $180\text{ K}$ mantendo a pressão fixa em $1{,}0\text{ atm}$ até $298\text{ K}$, e depois comprimir isotermicamente a $310\text{ K}$ até $90\text{ atm}$?
   - *Alternativa correta (com `porque`):* a $1{,}0\text{ atm}$ (abaixo de $5{,}11\text{ atm}$), o sólido sublima diretamente a $194{,}7\text{ K}$ sem formar líquido; depois, a $310\text{ K}$ ($> T_c = 304{,}2\text{ K}$), a compressão até $90\text{ atm}$ ($> p_c$) conduz o gás continuamente ao estado de fluido supercrítico sem cruzar fronteira de fase nível líquido–vapor.
   - *3 distratores errados (com `porque`):* (i) afirmar que $\text{CO}_2$ funde a $216{,}8\text{ K}$ mesmo a $1\text{ atm}$ (falso: líquido não existe em equilíbrio abaixo da pressão do ponto triplo); (ii) afirmar que comprimir acima de $p_c$ a $310\text{ K}$ provoca condensação súbita com menisco (falso: acima de $T_c$ não há distinção líquida–vapor nem transição de 1ª ordem); (iii) dizer que a pressão do ponto triplo coincide com o ponto crítico.
5. `diagrama` — Classificar duas assinaturas térmicas ($S_m(T)$ e $C_{p,m}(T)$) nos quadros da classificação de Ehrenfest: salto descontínuo em $S_m$ e pico divergente em $C_p$ (transição de 1ª ordem, com calor latente) versus curva contínua em $S_m$ com degrau finito em $C_p$ (transição de 2ª ordem, sem calor latente).

---

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Densidades para substâncias além da água no JSON:** usar no modelo numérico o Exemplo 4.1 ($\text{H}_2\text{O}$: $917$ e $999\text{ kg m}^{-3}$) e valores hipotéticos didáticos claramente sinalizados na UI ou confirmar densidades reais de benzeno/$\text{CO}_2$ no CRC-84 antes de comitar `src/data/fisico-quimica-04-potencial-quimico-e-fases.json`. **Recomendo confirmar no CRC-84 antes da fase de construção.**
2. **Anomalia da água em destaque:** dedicar interação explícita ao sinal oposto de $dp/dT$ na fusão da água vs substância normal para conectar diretamente $\Delta\mu = V_m\Delta p$ à inclinação do diagrama $p\text{–}T$. **Recomendo aprovar.**

---

## 7. Custo planejado
≈ 0,9 de um módulo médio da Inorgânica (zero 3D; dois gráficos SVG acoplados e integração numérica simples de Clausius–Clapeyron).
