# Contrato do módulo 2 (Físico-Química): Primeira Lei da Termodinâmica, Entalpia e Termoquímica (`primeira-lei-e-termoquimica`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até a abertura da coleção `fisico-quimica`. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Plano: `docs/planos/PLANO_FISICO_QUIMICA.md`, módulo 2.

---

## 0. Fontes já localizadas
- **Atkins-FQ8** (*Atkins' Physical Chemistry*, 8ª ed., 2006): Cap. 2 (p. 28–75): Seções 2.1–2.2 (trabalho, calor, energia interna $\Delta U = q + w$ pela convenção aquisitiva, Ilustração 2.1, p. 28–32), Seção 2.3 (trabalho de expansão livre, isobárico $w = -p_{\text{ext}}\Delta V$, reversível isotérmico $w = -nRT\ln(V_f/V_i)$, p. 33–37), Seção 2.4 ($C_V$ e calorimetria, p. 37–40), Seção 2.5 (entalpia $H = U + pV$, Exemplo 2.2 $\Delta H - \Delta U$, $C_p(T) = a + bT + c/T^2$ Tab. 2.2 e Exemplo 2.4 p. 40–46, DSC Impact 2.1 p. 46), Seção 2.6 (expansão adiabática reversível $pV^\gamma = \text{const}$ e $C_p - C_V = nR$, p. 47–49 e *Further information* 2.1–2.2 p. 70), Seções 2.7–2.9 (entalpias padrão, Lei de Hess Exemplo 2.5 p. 54, $\Delta_f H^\circ$ Ilustração 2.7 p. 55 e Lei de Kirchhoff p. 56–57) e Seções 2.10–2.12 (diferenciais exatas, pressão interna $\pi_T$ e efeito Joule–Thomson $\mu_{JT}$, p. 57–67). *Data section*: Tab. 2.2 (p. 992), Tab. 2.3 (p. 993), Tab. 2.5 (p. 993–994), Tab. 2.7 (p. 995–1001) e Tab. 2.8 ($\alpha, \kappa_T$, p. 1002).
- **Silva-FQ1** (*Físico-Química*, EdUECE, 2019): Caps. 1, 3 e 4 (p. 7–18, 35–70 — apoio conceitual em pt-BR).
- **CRC-84**: *Standard Thermodynamic Properties of Chemical Substances* (PDF p. 841+).
- **Moore Vol. 1**: `[PENDENTE_FONTE]`.
- Componentes já existentes para reaproveitar: `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor`, `Termo`, `QuestaoInterativa`.

---

## 1. Dados: `src/data/fisico-quimica-02-primeira-lei.json`
- `capacidades_calorificas_polinomiais`: coeficientes $a, b, c$ de $C_{p,m}(T) = a + bT + c/T^2$ (**Atkins-FQ8** Tab. 2.2, p. 992) para `Ar/monoatômico`, `N2`, `O2`, `H2`, `CO2`, `NH3`, `H2O(l)`, `C(grafite)`, `Cu`.
- `entalpias_transicao_e_formacao`: valores padrão a $298{,}15\text{ K}$ e $1\text{ bar}$ ($\Delta_f H^\circ$, $C_{p,m}^\circ$, $\Delta_c H^\circ$, $\Delta_{\text{vap}} H^\circ$, $\Delta_{\text{fus}} H^\circ$) de **Atkins-FQ8** Tab. 2.3, 2.5 e 2.7 (p. 993–1001) para espécies-chave de calibração e termoquímica ($\text{H}_2\text{O}(l/g)$, $\text{CO}_2(g)$, $\text{CH}_4(g)$, $\text{C}_3\text{H}_8(g)$, $\text{C}_3\text{H}_6(g)$, $\text{C}_6\text{H}_6(l)$, $\text{NH}_3(g)$, $\text{N}_2(g)$, $\text{H}_2(g)$, $\text{O}_2(g)$, $\text{C}(\text{grafite/diamante})$).
- `coeficientes_termoelasticos`: $\alpha$ e $\kappa_T$ a $298\text{ K}$ (**Atkins-FQ8** Synoptic Tab. 2.8, p. 62 e Data Section p. 1002).
- Toda entrada leva `fonte` e `"revisao": "ia"`.

---

## 2. Modelo puro: `src/lib/fisico-quimica-02-primeira-lei.ts` + `fisico-quimica-02-primeira-lei.test.ts`
- `trabalhoExpansao({ modo: 'livre' | 'isobarica' | 'multidegraus' | 'isotermica_rev' | 'adiabatica_rev', n, Ti, Vi, Vf, pExt?, degraus?, gamma? }): { w_J: number; q_J: number; dU_J: number; dH_J: number; Tf_K: number; curvaPV: { V: number; p: number }[] }` → convenção IUPAC $\Delta U = q + w$, $w < 0$ na expansão.
- `variacaoEntalpiaPolinomial(coef: { a: number; b: number; c: number }, T1: number, T2: number): number` → integra $\int_{T_1}^{T_2} (a + bT + c/T^2)\,dT$ retornando $\Delta H_m$ em $\text{J mol}^{-1}$ (Eq. 2.25, p. 45).
- `leiDeKirchhoff(dHr_T1: number, deltaCpCoef: { da: number; db: number; dc: number }, T1: number, T2: number): number` → retorna $\Delta_r H^\circ(T_2)$ em $\text{J mol}^{-1}$ pela integração $\Delta_r H^\circ(T_1) + \int_{T_1}^{T_2} \Delta_r C_p^\circ(T)\,dT$ (Seção 2.9, p. 56–57).
- `diferencaEntalpiaEnergiaInterna(dH_J: number, deltaNuGas: number, T: number): number` → $\Delta U = \Delta H - \Delta\nu_{\text{gás}} RT$ (Eq. 2.21, p. 42).
- `coeficienteJouleThomsonVanDerWaals(T: number, Cp_m: number, aSI: number, bSI: number): number` → aproximação de baixa pressão $\mu_{JT} \approx \frac{1}{C_{p,m}}\left(\frac{2a}{RT} - b\right)$ (verificando inversão em $T_i = \frac{2a}{Rb}$).
- **Casos de teste Vitest reproduzindo o livro:**
  1. **Exemplo 2.4 (Atkins-FQ8 p. 45):** aquecimento de $1{,}0\text{ mol}$ de $\text{N}_2(g)$ de $298\text{ K}$ a $373\text{ K}$ usando `a = 28,58`, `b = 3,77e-3`, `c = -0,50e5` retorna $\Delta H_m = +2{,}20\text{ kJ mol}^{-1}$.
  2. **Exemplo 2.5 (Atkins-FQ8 p. 54):** ciclo de Hess para combustão do propeno ($\text{C}_3\text{H}_6(g)$) a partir da hidrogenação ($-124\text{ kJ mol}^{-1}$), combustão do propano ($-2220\text{ kJ mol}^{-1}$) e formação de $\text{H}_2\text{O}(l)$ ($-285{,}83\text{ kJ mol}^{-1}$) retorna $\Delta_c H^\circ \approx -2058\text{ kJ mol}^{-1}$.
  3. **Invariante de reversibilidade:** para mesma expansão isotérmica $V_i \to V_f$ de gás perfeito, $|w_{\text{rev}}| > |w_{\text{multidegraus}}| > |w_{\text{1 degrau}}| > |w_{\text{livre}}| = 0$, e para o processo isotérmico $\Delta U = 0 \Rightarrow q = -w$.

---

## 3. Componentes, em `src/components/fisico-quimica-02-primeira-lei/`
- **Âncora `PistaoTermodinamicoPV.svelte`:** cilindro-pistão animado sincronizado com diagrama $p\text{–}V$ que calcula e preenche a área $-\int p_{\text{ext}} dV$. O aluno alterna entre 5 trajetórias entre o mesmo volume inicial e final (expansão livre no vácuo, 1 degrau contra $p_f$, $N$ degraus configuráveis de $2$ a $20$, isotérmica reversível e adiabática reversível com $\gamma = C_p/C_V$ ajustável entre gás monoatômico $5/3$ e diatômico $7/5$), acompanhando barras vivas de $q$, $w$, $\Delta U$ e $\Delta H$. Modo prever: *"Ao passar de 1 degrau para 5 degraus na expansão isotérmica, a área $|w|$ aumenta ou diminui?"*.
- `ExploradorKirchhoffEHess.svelte`: montador visual de ciclos termoquímicos (inverter/multiplicar etapas observando conservação de $H$) acoplado a um gráfico $\Delta_r H^\circ(T)$ entre $298\text{ K}$ e $1000\text{ K}$ usando $C_{p,m}(T)$ da Tab. 2.2.
- `ValvulaJouleThomson.svelte`: esquema da barreira porosa isentálpica (Fig. 2.27, p. 64) mostrando o sinal de $\mu_{JT} = (\partial T / \partial p)_H$ cruzar de resfriamento ($\mu_{JT} > 0$) para aquecimento ($\mu_{JT} < 0$) acima da temperatura de inversão (explicando por que $\text{H}_2$ e $\text{He}$ aquecem a $298\text{ K}$ na expansão livre de válvula).
- Todos operáveis por teclado (`Tab`/setas), com `descricao` e layout empilhado em `390 px`.

---

## 4. Texto (`src/content/fisico-quimica/primeira-lei-e-termoquimica.mdx`)
- **Convenção declarada em destaque no topo:** **Convenção aquisitiva IUPAC** ($\Delta U = q + w$; calor ou trabalho *que entra* no sistema é positivo; trabalho de expansão realizado *pelo* sistema sobre a vizinhança é $w < 0$).
- **6 cenas** (legenda visível $\le 50$ palavras + `<EntendaMelhor>`):
  1. **Âncora:** trabalho e calor como funções de caminho versus $U$ como função de estado no pistão $p\text{–}V$.
  2. Expansão livre, irreversível em degraus e limite reversível ($w_{\text{máx}}$ em módulo).
  3. Calorimetria a volume constante ($q_V = \Delta U$) versus pressão constante ($q_p = \Delta H = \Delta U + \Delta(pV)$).
  4. Capacidades caloríficas ($C_p - C_V = nR$), polinômios $C_{p,m}(T)$ e expansão adiabática reversível ($pV^\gamma = \text{const}$).
  5. Termoquímica: estado padrão ($1\text{ bar}$), Lei de Hess, $\Delta_f H^\circ$ e variação térmica pela Lei de Kirchhoff.
  6. Diferenciais exatas, pressão interna $\pi_T$ e efeito Joule–Thomson na liquefação de gases.
- **Conceitos novos (10):** `funcao-de-estado`, `energia-interna`, `trabalho-de-expansao`, `processo-reversivel`, `processo-adiabatico`, `entalpia`, `capacidade-calorifica`, `lei-de-hess`, `lei-de-kirchhoff`, `efeito-joule-thomson`.

---

## 5. Questões (5, em `src/content/questoes/primeira-lei-01..05.json`)
> Enunciados, dados e alternativas **100% inéditos**, com campo `porque` em todas as alternativas.

1. `arrastar` — Ordenar quatro expansões isotérmicas de $2{,}00\text{ mol}$ de gás perfeito a $300\text{ K}$ de $10{,}0\text{ dm}^3$ até $40{,}0\text{ dm}^3$ em ordem crescente do módulo do trabalho $|w|$ realizado pelo gás (livre no vácuo $<$ 1 degrau contra $p_f$ $<$ 4 degraus iguais $<$ reversível contínua).
2. `multipla` — Um gás perfeito monoatômico ($n = 1{,}50\text{ mol}$, $C_{V,m} = \frac{3}{2}R$) encontra-se inicialmente a $320\text{ K}$ e $4{,}00\text{ bar}$ e expande-se **adiabaticamente e reversivelmente** até $1{,}00\text{ bar}$ ($\gamma = 5/3$). Qual afirmação descreve corretamente $q$, $w$, $\Delta U$ e a temperatura final $T_f$?
   - *Alternativa correta (com `porque`):* $q = 0$, $T_f = 320\,(1/4)^{2/5} \approx 183{,}8\text{ K}$, $\Delta U = w = n C_{V,m}(T_f - T_i) \approx -2{,}55\text{ kJ}$ (trabalho negativo realizado às custas da energia interna, esfriando o gás).
   - *3 distratores errados (com `porque`):* (i) afirmar que $T_f = 320\text{ K}$ porque $q = 0$ (falso: adiabático não é isotérmico; sem entrada de calor, o trabalho de expansão consome energia cinética translacional e reduz $T$); (ii) usar $w = -nRT \ln(V_f/V_i)$ (falso: essa fórmula exige $T$ constante); (iii) atribuir sinal positivo a $w$ numa expansão (viola a convenção aquisitiva IUPAC $dw = -p_{\text{ext}} dV$).
3. `slider` — Ajustar o fator multiplicador e o sentido de três equações termoquímicas dadas para montar a síntese alvo de $\text{NH}_3(g)$ ou $\text{CO}(g)$ pela Lei de Hess e confirmar $\Delta_r H^\circ$.
4. `multipla` — Na combustão completa de $1{,}00\text{ mol}$ de benzeno líquido ($\text{C}_6\text{H}_6(l)$) em bomba calorimétrica rígida a $298{,}15\text{ K}$, toda a água formada condensa ($\text{H}_2\text{O}(l)$). Sabendo que $\text{C}_6\text{H}_6(l) + \frac{15}{2}\text{O}_2(g) \to 6\,\text{CO}_2(g) + 3\,\text{H}_2\text{O}(l)$ tem $\Delta_c H^\circ = -3268\text{ kJ mol}^{-1}$ (**Atkins-FQ8** Tab. 2.5 p. 993), qual é $\Delta_c U^\circ$ medido na bomba e por que ele difere de $\Delta_c H^\circ$?
   - *Alternativa correta (com `porque`):* como $\Delta\nu_{\text{gás}} = 6 - 7{,}5 = -1{,}5\text{ mol}$, tem-se $\Delta_c U^\circ = \Delta_c H^\circ - \Delta\nu_{\text{gás}} RT = -3268 - (-1{,}5)(8{,}3145\times 10^{-3})(298{,}15) \approx -3264{,}3\text{ kJ mol}^{-1}$; na bomba a volume constante não há trabalho $p\Delta V$ da atmosfera comprimindo o sistema quando o número de mols gasosos cai.
   - *3 distratores errados (com `porque`):* (i) incluir mols de líquidos/sólidos em $\Delta\nu$ (falso: volumes molares condensados são $\sim 10^3\times$ menores que os de gases, tornando $p\Delta V_{\text{cond}}$ desprezível); (ii) somar $+\Delta\nu_{\text{gás}} RT$ com sinal invertido dando $-3271{,}7\text{ kJ mol}^{-1}$; (iii) afirmar que $q_V = q_p$ sempre que $T$ inicial e final forem iguais.
5. `diagrama` — Analisar um gráfico $\mu_{JT} \times T$ e posicionar os regimes de resfriamento ($\mu_{JT} > 0$, expansão usada em processos Linde) e aquecimento ($\mu_{JT} < 0$, acima da temperatura de inversão) para $\text{N}_2$ e $\text{H}_2$ a $298\text{ K}$.

---

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Convenção única IUPAC:** usar exclusivamente $\Delta U = q + w$ em toda a trilha (explicando brevemente em `<EntendaMelhor>` a correspondência com $\Delta U = Q - W$ usada em alguns textos de Física/Engenharia). **Recomendo aprovar.**
2. **Dados da Lei de Kirchhoff:** usar apenas substâncias com polinômios $a, b, c$ completos na Tab. 2.2 (p. 992) para evitar interpolações inventadas. **Recomendo aprovar.**

---

## 7. Custo planejado
≈ 1,0 de um módulo médio da Inorgânica (zero 3D; SVG sincronizado pistão + diagrama $p\text{–}V$ e integrações polinomiais leves).
