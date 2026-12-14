# Contrato do módulo 5 (Análise Instrumental): Espectrometria de Absorção Molecular UV-Vis (`espectrofotometria-uv-vis`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 5. Família **`elementos` (laranja)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`. Pontes: **Bancada 1** ($\text{[Co(acac)}_3\text{]}$), **Bancada 4** ($\text{Fe}^{2+}$-fenantrolina) e **M11 da Inorgânica**.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 13 (p. 276–299: Lei de Beer e aditividade p. 277–278; limitações reais, químicas e instrumentais — radiação policromática Eq. 13-8 e luz espúria Eq. 13-9 p. 278–281; efeito do ruído instrumental na incerteza relativa $\sigma_c/c$ Tab. 13-1 e Fig. 13-4 p. 281–285; arquiteturas feixe simples × feixe duplo no espaço/tempo × multicanal PDA Fig. 13-15 a 13-20 p. 286–296) e Cap. 14 (p. 300–321: transições $\sigma\to\sigma^*, n\to\pi^*, \pi\to\pi^*$, transferência de carga e $d\text{–}d$ p. 300–308; efeito de solvente; análise de misturas multicomponentes p. 313–314; titulações fotométricas Fig. 14-8 p. 315–316).
- **Skoog-Fund8**: Caps. 24 e 26 (p. 727–742, 795–821).

## 1. Dados: `src/data/instrumental-uv-vis.json`
- `especies_modelo`: $\text{[Co(acac)}_3\text{]}$ (reaproveitando `src/data/co-acac3.json`, Barnum 1961), $\text{[Fe(phen)}_3]^{2+}$ ($\lambda_{\max} = 510\text{ nm}, \varepsilon = 1{,}11\times 10^4\text{ L mol}^{-1}\text{ cm}^{-1}$, Skoog-Fund8 Seção 37I) e um par de complexos com espectros sobrepostos para resolução $2\times 2$ (Skoog-Inst5 Exemplo 14-1, p. 313).
- `regimes_ruido_tab_13_1`: Caso I ($\sigma_T$ constante, térmico no IR/antigos $\Rightarrow$ mínimo de $\sigma_c/c$ em $T = 0{,}368, A = 0{,}434$), Caso II ($\sigma_T \propto \sqrt{T^2 + T}$, *shot* em PMT $\Rightarrow$ faixa ótima ampla $A \approx 0{,}4\text{ a }2{,}0$) e Caso III ($\sigma_T \propto T$, *flicker* da fonte) — Skoog-Inst5 Tab. 13-1 e Fig. 13-4, p. 282–284. Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-uv-vis.ts` + `.test.ts`
- `absorbanciaComDesvios({ c, b, eps1, eps2, p1, p2, fracaoLuzEspuria })` → $A_{\text{aparente}} = -\log\left(\frac{P_1 10^{-\varepsilon_1 b c} + P_2 10^{-\varepsilon_2 b c} + P_s}{P_1 + P_2 + P_s}\right)$ (unifica Eq. 13-8 e Eq. 13-9, p. 280–281!).
- `desvioQuimicoCromatoDicromato(cTotalCr, ph)` → mostra a curvatura de $A(c)$ sem tampão e a restauração da linearidade em meio básico ($\text{OH}^-$) ou ácido tamponado (p. 279).
- `incertezaRelativaConcentracao(absorbancia, casoRuido)` → $\sigma_c / c$ (Tab. 13-1, p. 282).
- `resolverMisturaDoisComponentes(aLambda1, aLambda2, b, matrizEps)` → `{ cX, cY, condicionamento }`.
- Testes Vitest validando teto assintótico da luz espúria ($1\%$ de luz espúria trava $A_{\max} = 2{,}00$ mesmo para $c \to \infty$!), mínimo clássico de Ringbom/Caso I em $A = 0{,}434$ ($36{,}8\%\ T$) e sistema linear $2\times 2$ de Beer aditivo.

## 3. Componentes, em `src/components/instrumental-uv-vis/`
- **Âncora `SimuladorBeerEDesvios.svelte`**: feixe atravessando a cubeta de caminho óptico $b$ (com conversão logarítmica $T \to A$ ao vivo) acoplado à curva $A \times c$. O aluno injeta (1) **luz espúria** ($0{,}1\text{ a }5\%$), (2) **banda larga fora do topo do pico** ($\varepsilon_1 \neq \varepsilon_2$) ou (3) **equilíbrio químico não tamponado** ($\text{CrO}_4^{2-}/\text{Cr}_2\text{O}_7^{2-}$), vendo exatamente por que a reta entorta e como corrigir!
- `CurvaErroFotometrico.svelte`: gráfico de $\sigma_c/c \times A$ (Fig. 13-4, p. 283) explicando visualmente a regra de ouro do laboratório: diluir amostras com $A > 1{,}5\text{–}2{,}0$ e evitar leituras rasas com $A < 0{,}1$.
- `DesconvolucaoDoisComponentes.svelte`: dois espectros sobrepostos $X$ e $Y$ + espectro soma $X+Y$; o aluno posiciona os cursores $\lambda_1$ e $\lambda_2$ nos máximos de cada espécie para resolver o sistema $2\times 2$ (e vê o erro explodir se colocar $\lambda_1 \approx \lambda_2$!).

## 4. Texto (`src/content/instrumental/espectrofotometria-uv-vis.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: atenuação exponencial ($T$) × linearidade de Beer ($A = \varepsilon b c$) e seus 3 desvios · (2) por que medir no topo plano da banda ($\lambda_{\max}$) e o teto da luz espúria · (3) janela ótima de leitura: onde $\sigma_c/c$ é mínima ($A \approx 0{,}2\text{–}1{,}5$) · (4) cromóforos orgânicos ($n\to\pi^*, \pi\to\pi^*$) × transferência de carga ($\varepsilon > 10^4$) × bandas $d\text{–}d$ · (5) feixe simples × feixe duplo × arranjo de diodos (DAD) · (6) aditividade de Beer em misturas ($2\times 2$) e titulações fotométricas.
- Conceitos novos (6): `lei-de-beer-lambert`, `luz-espuria`, `desvio-quimico-e-policromatico`, `erro-fotometrico-relativo`, `feixe-simples-vs-feixe-duplo`, `titulacao-fotometrica`.

## 5. Questões (5, em `src/content/questoes/espectrofotometria-uv-vis-01..05.json`)
1. `multipla`: diagnosticar por que uma curva de calibração achata num patamar exato em $A = 2{,}0$ em altas concentrações ($1\%$ de radiação espúria no monocromador).
2. `arrastar`: classificar 4 causas de não-linearidade (associação dímero-monômero, solução sem tampão de pH, fenda mais larga que a banda de absorção, índice de refração mudando acima de $0{,}01\text{ M}$) em desvio real, químico ou instrumental.
3. `slider`: diluir uma amostra concentrada ($A$ fora de escala) escolhendo o fator de diluição que traz a leitura para o centro da janela de mínimo erro fotométrico ($A \approx 0{,}4\text{–}0{,}9$).
4. `multipla`: escolher a geometria instrumental obrigatória para registrar um espectro contínuo de varredura sem precisar refazer o branco a cada comprimento de onda (feixe duplo ou PDA com branco memorizado).
5. `diagrama`: prever o formato da curva de titulação fotométrica ($A \times V$) quando apenas o produto absorve em $\lambda$ vs quando apenas o titulante absorve.

## 6. Decisões recomendadas para o Gabriel
1. **Reaproveitar `co-acac3.json`:** usar o espectro real já revisado da Bancada 1 como um dos exemplos vivos do módulo. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
