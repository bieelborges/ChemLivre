# Contrato do módulo 3 (Físico-Química): Entropia, Segunda e Terceira Leis e Energia de Gibbs (`segunda-lei-entropia-e-gibbs`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até a abertura da coleção `fisico-quimica`. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Plano: `docs/planos/PLANO_FISICO_QUIMICA.md`, módulo 3.

---

## 0. Fontes já localizadas
- **Atkins-FQ8** (*Atkins' Physical Chemistry*, 8ª ed., 2006): Cap. 3 (p. 76–116): Seções 3.1–3.2 (dispersão de energia, $dS = dq_{\text{rev}}/T$, ciclo de Carnot p. 82–86, eficiência $\varepsilon = 1 - T_c/T_h$ Eq. 3.10, desigualdade de Clausius p. 86–87), Seção 3.3 (variação de entropia em expansão/aquecimento/transição de fase, Regra de Trouton Synoptic Tab. 3.2 p. 88, Ilustração 3.3 p. 89, Exemplo 3.2 p. 90), Seção 3.4 (Terceira Lei, teorema de Nernst e entropias residuais, p. 92–94), Seções 3.5–3.6 (energias de Helmholtz $A = U - TS$ e de Gibbs $G = H - TS$, trabalho máximo de não-expansão Exemplo 3.4 e 3.5 p. 98–99, Ilustração 3.7 p. 100), Seções 3.7–3.9 (equação fundamental $dU = TdS - pdV$, $dG = Vdp - SdT$ Eq. 3.49 p. 106, relações de Maxwell, Gibbs–Helmholtz p. 107–108) e *Further information* 3.2 (fugacidade, p. 111–112). Cap. 16 Seções 16.1 e 16.4 (p. 561–564, 575–576: peso estatístico $W$ e fórmula de Boltzmann $S = k_B \ln W$). *Data section*: Tab. 2.5, 2.7 (p. 993–1001), Tab. 3.2 (entropias de vaporização, p. 1003) e Tab. 3.6 (fugacidade do $\text{N}_2$, p. 1003).
- **Silva-FQ1** (*Físico-Química*, EdUECE, 2019): Caps. 5 e 6 (p. 71–110 — apoio conceitual em pt-BR).
- **CRC-84**: dados termodinâmicos padrão (PDF p. 841+).
- **Moore Vol. 1**: `[PENDENTE_FONTE]`.
- Componentes já existentes para reaproveitar: `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor`, `Termo`, `QuestaoInterativa`.

---

## 1. Dados: `src/data/fisico-quimica-03-segunda-e-terceira-leis.json`
- `entropias_vaporizacao_tab_3_2`: 12 líquidos da **Atkins-FQ8** Tab. 3.2 (p. 1003) com $\Delta_{\text{vap}} H^\circ$, $\theta_b / ^\circ\text{C}$ e $\Delta_{\text{vap}} S^\circ$ (destacando líquidos não associados próximos a $+85\text{ J K}^{-1}\text{ mol}^{-1}$ vs associados como $\text{H}_2\text{O}$ $+109{,}1$, etanol $+110{,}0$ e metanol $+104{,}1\text{ J K}^{-1}\text{ mol}^{-1}$).
- `dados_termodinamicos_298K`: $\Delta_f H^\circ$, $\Delta_f G^\circ$, $S_m^\circ$ e $C_{p,m}^\circ$ a $298{,}15\text{ K}$ (**Atkins-FQ8** Tab. 2.5 e 2.7, p. 993–1001) para reações modelo (combustão de metano/glicose, síntese da amônia, decomposição de $\text{CaCO}_3$ ou $\text{NH}_4\text{NO}_3$).
- `fugacidade_n2_273K`: tabela de pressão $1\text{ a }1000\text{ atm}$ e $\phi$ (**Atkins-FQ8** Tab. 3.6, p. 1003).
- Toda entrada leva `fonte` e `"revisao": "ia"`.

---

## 2. Modelo puro: `src/lib/fisico-quimica-03-segunda-e-terceira-leis.ts` + `fisico-quimica-03-segunda-e-terceira-leis.test.ts`
- `cicloCarnot(Th: number, Tc: number, n: number, V1: number, V2: number, gamma: number): { eficiencia: number; qh_J: number; qc_J: number; wLiquido_J: number; dS_ciclo: number; pontosPV: { V: number; p: number; etapa: number }[]; pontosTS: { S: number; T: number }[] }` → valida $T_h > T_c > 0$, calcula $\eta = 1 - T_c/T_h$ e verifica $\oint dS = 0$.
- `entropiaBoltzmann(N: number, nA: number): { W: number; S_JK: number; S_normalizado: number }` → calcula $W = \frac{N!}{n_A!(N - n_A)!}$ (em log-fatorial seguro para $N$ até $200$) e $S = k_B \ln W$ (com $k_B = 1{,}380649\times 10^{-23}\text{ J K}^{-1}$).
- `variacaoEntropiaGasPerfeito(n: number, CVm: number, Ti: number, Tf: number, Vi: number, Vf: number): { dS_vol: number; dS_temp: number; dS_total: number }` → $\Delta S = n R \ln(V_f/V_i) + n C_{V,m} \ln(T_f/T_i)$ (Eq. 3.13 + Eq. 3.17, p. 87–90).
- `energiaGibbsReacao(dH_J: number, dS_JK: number, T: number): { dG_J: number; espontanea: boolean; temperaturaInversao_K?: number }` → $\Delta G = \Delta H - T\Delta S$ a $T, p$ constantes; calcula $T_{\text{inv}} = \Delta H / \Delta S$ quando $\Delta H$ e $\Delta S$ têm o mesmo sinal.
- `gibbsHelmholtz(dG_T1: number, dH_T1: number, T1: number, T2: number): number` → integra a forma aproximada de $\Delta H$ constante: $\frac{\Delta G(T_2)}{T_2} = \frac{\Delta G(T_1)}{T_1} + \Delta H \left(\frac{1}{T_2} - \frac{1}{T_1}\right)$.
- **Casos de teste Vitest reproduzindo o livro:**
  1. **Exemplo 3.4 e 3.5 (Atkins-FQ8 p. 98–99):** para oxidação da glicose a $310\text{ K}$ ($\Delta_r H^\circ = -2808\text{ kJ mol}^{-1}$, $\Delta_r S^\circ = +182{,}4\text{ J K}^{-1}\text{ mol}^{-1}$), `energiaGibbsReacao` retorna $\Delta_r G^\circ \approx -2865\text{ kJ mol}^{-1}$ (trabalho máximo de não-expansão $|w_{\text{ad,máx}}| = 2865\text{ kJ}$).
  2. **Ilustração 3.7 / Self-test 3.9 (Atkins-FQ8 p. 100):** combustão padrão do $\text{CH}_4(g)$ a $298\text{ K}$ pela Tab. 2.5 ($\Delta_f G^\circ$: $\text{CH}_4(g) = -50{,}72$, $\text{CO}_2(g) = -394{,}36$, $\text{H}_2\text{O}(l) = -237{,}13\text{ kJ mol}^{-1}$) retorna $\Delta_r G^\circ = -394{,}36 + 2(-237{,}13) - (-50{,}72) = -817{,}90 \approx -818\text{ kJ mol}^{-1}$.
  3. **Invariante de Carnot:** $\oint dq_{\text{rev}}/T = 0$ (erro numérico $< 10^{-12}$) e $\eta = |w_{\text{líq}}| / q_h = 1 - T_c/T_h$.

---

## 3. Componentes, em `src/components/fisico-quimica-03-segunda-e-terceira-leis/`
- **Âncora `MaquinaCarnotEBoltzmann.svelte`:** componente com duas abas integradas no mesmo painel âncora:
  - *Aba 1 — Máquina de Carnot ($p\text{–}V$ e $T\text{–}S$):* dois gráficos sincronizados ($p\text{–}V$ à esquerda, retângulo $T\text{–}S$ à direita) com controle passo a passo ou contínuo dos 4 tempos reversíveis ($1 \to 2$ isotérmica $T_h$; $2 \to 3$ adiabática $T_h \to T_c$; $3 \to 4$ isotérmica $T_c$; $4 \to 1$ adiabática $T_c \to T_h$). Mostra $q_h$, $q_c$, $w_{\text{líq}}$ e $\eta = 1 - T_c/T_h$.
  - *Aba 2 — Microestados de Boltzmann ($S = k_B \ln W$) e Painel $\Delta G = \Delta H - T\Delta S$:* caixa dividida em dois compartimentos com $N$ partículas distribuídas ($n_A$ à esquerda), plotando $W(n_A)$ e $S(n_A)$ com pico acentuado no equilíbrio ($n_A = N/2$), mais seletores dos 4 quadrantes de sinais $(\Delta H, \Delta S)$ variando $T$ até cruzar $T_{\text{inv}} = \Delta H/\Delta S$. Modo prever: *"Se $T_c$ cair pela metade com $T_h$ fixo, o rendimento $\eta$ dobra sempre ou depende da razão $T_c/T_h$?"*.
- `ExploradorTroutonETerceiraLei.svelte`: gráfico de barras $\Delta_{\text{vap}} S^\circ$ dos 12 líquidos da Tab. 3.2 (destacando a linha de referência $+85\text{ J K}^{-1}\text{ mol}^{-1}$ e por que água/álcoois superam $+100\text{ J K}^{-1}\text{ mol}^{-1}$ pela ordenação prévia via ligações de H no líquido) + curva $C_{p,m}/T$ de $0\text{ K}$ a $298\text{ K}$ integrando a entropia calorimétrica da Terceira Lei.
- Todos operáveis por teclado (`Tab`/setas), com `descricao` acessível e layout empilhado a `390 px`.

---

## 4. Texto (`src/content/fisico-quimica/segunda-lei-entropia-e-gibbs.mdx`)
- **Convenções declaradas na tela:** $S$ como grandeza extensiva ($\text{J K}^{-1}$) e $S_m$ molar ($\text{J K}^{-1}\text{ mol}^{-1}$); critério de espontaneidade $\Delta S_{\text{tot}} \ge 0$ (sistema isolado) equivalendo a $\Delta A \le 0$ ($T, V$ constantes) e $\Delta G \le 0$ ($T, p$ constantes, sem trabalho de não-expansão); estado padrão $1\text{ bar}$.
- **6 cenas** (legenda visível $\le 50$ palavras + `<EntendaMelhor>`):
  1. **Âncora:** direção espontânea, dispersão de energia/matéria ($S = k_B \ln W$) e o ciclo reversível de Carnot.
  2. Desigualdade de Clausius ($dS \ge dq/T$) e cálculo de $\Delta S$ em expansões, aquecimentos e transições de fase (Regra de Trouton).
  3. Terceira Lei da Termodinâmica, integração de $C_p/T$ e origem da entropia residual (ex.: $\text{CO}$ ou gelo).
  4. Foco no sistema: energias de Helmholtz ($\Delta A = w_{\text{máx}}$) e de Gibbs ($\Delta G = w_{\text{ad,máx}}$).
  5. Os 4 cenários de $\Delta G = \Delta H - T\Delta S$ e a equação de Gibbs–Helmholtz.
  6. Equação fundamental $dG = Vdp - SdT$, dependência de $G(p,T)$ e introdução à fugacidade ($f = \phi p$).
- **Conceitos novos (10):** `processo-espontaneo`, `entropia`, `ciclo-de-carnot`, `desigualdade-de-clausius`, `regra-de-trouton`, `terceira-lei-da-termodinamica`, `energia-de-helmholtz`, `energia-de-gibbs`, `equacao-de-gibbs-helmholtz`, `fugacidade`.

---

## 5. Questões (5, em `src/content/questoes/segunda-lei-01..05.json`)
> Enunciados, dados e alternativas **100% inéditos**, com campo `porque` em todas as alternativas.

1. `slider` — Ajustar as temperaturas dos reservatórios de uma máquina térmica reversível (fixado $T_c = 300\text{ K}$) para elevar o rendimento de Carnot de $40\%$ para $60\%$, determinando o novo $T_h$ ($750\text{ K}$).
2. `multipla` — Um composto farmacêutico cristalino sublima ou sofre decomposição endotérmica ($\Delta_r H^\circ = +96{,}0\text{ kJ mol}^{-1}$) com ganho entrópico de $\Delta_r S^\circ = +240\text{ J K}^{-1}\text{ mol}^{-1}$ (valores supostos constantes com $T$). Em que faixa de temperatura o processo torna-se espontâneo a $1\text{ bar}$?
   - *Alternativa correta (com `porque`):* acima de $T_{\text{inv}} = \Delta_r H^\circ / \Delta_r S^\circ = 96{,}0\times 10^3 / 240 = 400\text{ K}$ ($126{,}85\,^\circ\text{C}$), pois o termo $-T\Delta_r S^\circ$ negativo passa a superar $+\Delta_r H^\circ$, tornando $\Delta_r G^\circ < 0$.
   - *3 distratores errados (com `porque`):* (i) afirmar que é espontâneo em qualquer temperatura porque $\Delta_r S^\circ > 0$ (falso: ignora a penalidade entálpica $\Delta_r H^\circ > 0$ em temperaturas baixas); (ii) esquecer de converter $\text{kJ}$ para $\text{J}$, obtendo $0{,}40\text{ K}$; (iii) afirmar que abaixo de $400\text{ K}$ o processo é espontâneo por ter $\Delta_r G^\circ > 0$.
3. `arrastar` — Classificar quatro líquidos em relação à Regra de Trouton ($\Delta_{\text{vap}} S^\circ \approx 85\text{ J K}^{-1}\text{ mol}^{-1}$): cicloexano e dissulfeto de carbono (seguem Trouton, líquido desordenado) vs etanol e água (desvio positivo $> 100\text{ J K}^{-1}\text{ mol}^{-1}$ por associação por ligações de hidrogênio no estado líquido).
4. `multipla` — Considere um sistema fechado de composição fixa em equilíbrio interno descrito por $dG = Vdp - SdT$. Comparando o comportamento isotérmico de um mesmo mol de $\text{N}_2(g)$, $\text{H}_2\text{O}(l)$ e $\text{NaCl}(s)$ quando a pressão cresce de $1\text{ bar}$ para $100\text{ bar}$ a $298\text{ K}$, qual conclusão é termodinamicamente rigorosa?
   - *Alternativa correta (com `porque`):* para todas as substâncias puras $V_m > 0$, logo $G_m$ cresce com $p$ em todas elas, mas o aumento $\Delta G_m = \int V_m dp$ é ordens de grandeza maior no gás ($\text{N}_2$, $V_m \approx 24{,}8\text{ dm}^3\text{ mol}^{-1}$, crescendo $\sim RT\ln(100) \approx 11{,}4\text{ kJ mol}^{-1}$) do que no líquido ou sólido ($V_m \sim 18\text{–}27\text{ cm}^3\text{ mol}^{-1}$, variação $< 0{,}3\text{ kJ mol}^{-1}$).
   - *3 distratores errados (com `porque`):* (i) afirmar que $G_m$ diminui com o aumento de pressão porque $dG = -SdT$ (falso: $-SdT$ é a variação com $T$, enquanto $(\partial G/\partial p)_T = +V > 0$); (ii) dizer que sólido e líquido têm variação exatamente nula por serem incompressíveis (falso: $\Delta G_m \approx V_m\Delta p > 0$, apenas pequena em valor absoluto); (iii) aplicar $\Delta G_m = RT\ln(p_2/p_1)$ ao $\text{NaCl}(s)$ (falso: essa integral só vale para gás perfeito).
5. `diagrama` — Completar o mapa conceitual ligando o estado microscópico ($W = \frac{N!}{\prod n_i!}$) e o ciclo macroscópico ($\oint dq_{\text{rev}}/T = 0$) aos critérios de equilíbrio em sistemas isolados ($\Delta S_{\text{tot}} \ge 0$), de volume constante ($\Delta A \le 0$) e de pressão constante ($\Delta G \le 0$).

---

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Combinar macroscópico e estatístico no M3:** manter a aba de microestados de Boltzmann ($S = k_B \ln W$, Cap. 16.4 p. 575) dentro da âncora do M3 para que a entropia não pareça uma fórmula abstrata de máquina térmica. **Recomendo aprovar.**
2. **Fugacidade como ponte opcional:** apresentar o conceito e a tabela do $\text{N}_2$ (Tab. 3.6, p. 1003) na Cena 6 / `<EntendaMelhor>`, deixando cálculos extensos de fugacidade de misturas para o M5. **Recomendo aprovar.**

---

## 7. Custo planejado
≈ 1,1 de um módulo médio da Inorgânica (zero 3D; dois gráficos SVG sincronizados no Carnot + simulação discreta leve de partículas nos microestados).
