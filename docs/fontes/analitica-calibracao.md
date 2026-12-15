# Mapa de fontes: Analítica M2, Amostragem, Padronização e Calibração (`analitica-02-calibracao`)

> Revisado em 2026-12-14 (revisor-de-docs).

Data: 13/12/2026 · Dados previstos: `src/data/analitica-calibracao.json` (tudo `"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 8 (p. 179–228).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 1 Seções 1D–1E (p. 25–31, Tab. 1-3).
- Escopo curricular (só escopo, nunca citar): ementa de disciplina de graduação; sem código nem título interno.

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Curva de calibração externa por mínimos quadrados ($y = mx + b$) e resíduos | Skoog-Fund8 Cap. 8 Seção 8C.2 p. 200–206, Tab. 8.1 e 8.2, Fig. 8.9 | A reta minimiza $\sum (y_i - \hat{y}_i)^2$; o gráfico de resíduos revela curvatura que o $R^2$ alto esconde, e a banda de incerteza é mais estreita perto do centroide $(\bar{x}, \bar{y})$. | Calibração de isooctano por CG (Tab. 8.1 e 8.2, p. 202–205, 5 padrões) |
| 2 | Amostragem × medição: onde mora a incerteza total ($s_o^2 = s_m^2 + s_s^2$) | Skoog-Fund8 Cap. 8 Seção 8B p. 182–188, Eq. 8.1–8.3 (p. 185–186) | Quando $s_m < s_s / 3$, comprar um instrumento mais preciso quase não reduz $s_o$: o gargalo é a heterogeneidade da amostra ($N$ partículas). | Simulação da Eq. 8.1 e massa mínima de partículas (Eq. 8.3) |
| 3 | Incerteza na concentração interpolada ($s_c$) e branco analítico | Skoog-Fund8 p. 198–199 (brancos) e p. 204–206 (Eq. de $s_y$, $s_m$, $s_b$ e $s_c$) | A incerteza $s_c$ depende de $s_y/m$, do número de replicatas $M$ da amostra desconhecida e da distância $(y_c - \bar{y})^2$ ao centro da curva. | Fórmulas exatas de $s_y$, $s_m$, $s_b$ e $s_c$ validadas contra Tab. 8.2 |
| 4 | Efeito de matriz e Método da Adição de Padrão | Skoog-Fund8 Seção 8C.3 p. 207–211; Skoog-Inst5 p. 30 | Quando a matriz suprime ou exalta a sensibilidade ($m_{\text{matriz}} \neq m_{\text{água}}$), a curva externa erra; adicionar alíquotas de padrão dentro da própria amostra corrige a inclinação. | Exemplo numérico de adição de padrão em volume constante e variável |
| 5 | Padrão Interno ($S_A / S_{PI}$) contra flutuações instrumentais | Skoog-Fund8 Seção 8C.4 p. 212–216; Skoog-Inst5 p. 30–31 | Se o volume injetado ou a temperatura da chama oscila na mesma proporção para analito e padrão interno, a razão dos sinais cancela o ruído multiplicativo. | Comparação visual sinal bruto × razão $S_A/S_{PI}$ |
| 6 | Figuras de mérito: sensibilidade ($m$ × $\gamma$), LOD, LOQ e faixa linear | Skoog-Fund8 Seção 8D p. 218–224; Skoog-Inst5 Tab. 1-3 (p. 26) e p. 27–29 | Limite de detecção ($c_m = 3 s_{\text{branco}} / m$), limite de quantificação ($10 s_{\text{branco}} / m$) e limite de linearidade (LOL) delimitam a faixa dinâmica útil do método. | Diagrama de faixa dinâmica (LOQ → LOL, Fig. 1-5 Skoog-Inst5 p. 28) |

## Dados numéricos com fonte
- **Tab. 8.1 e 8.2 (Skoog-Fund8 p. 202–205):** 5 padrões de isooctano (% mol $x_i$ vs área de pico $y_i$; conferir todos os 5 pares na linha 23700–24120 do texto extraído antes de fechar o JSON).
- **Critérios IUPAC / Skoog-Fund8 p. 219–222:** $S_m = \bar{S}_{\text{bl}} + k s_{\text{bl}}$ e $c_m = (S_m - \bar{S}_{\text{bl}})/m = k s_{\text{bl}}/m$ com $k = 3$ para LOD e $k = 10$ para LOQ.
- **Sensibilidade analítica de Mandel ($\gamma = m / s_s$, Skoog-Inst5 Eq. 1-7 p. 27):** distingue inclinação bruta de capacidade real de discriminar concentrações vizinhas.

## ⚠️ Decisões recomendadas para o Gabriel
1. **Extrapolação × diluição constante na Adição de Padrão:** mostrar na âncora/cena 4 as duas variantes clássicas do Skoog — **balões de mesmo volume final** (reta $y \times c_s$, intercepto em $x = -c_x$ para $y = 0$, com alerta da incerteza maior por extrapolação) e **adição de pequenos volumes** — destacando por que balões de volume fixo simplificam a linearidade. **Recomendado.**
2. **Critério de LOD:** usar $k = 3$ ($c_m = 3 s_{\text{bl}} / m$, Skoog-Fund8 p. 221 / IUPAC) como padrão na tela. **Recomendado.**

## Conceito → página (alimenta `conceitos.json`)
- padrão primário × padrão secundário → Skoog-Fund8 p. 196–197
- branco do método / de reagentes → Skoog-Fund8 p. 198–199
- método dos mínimos quadrados → Skoog-Fund8 p. 200–202
- efeito de matriz → Skoog-Fund8 p. 207
- adição de padrão → Skoog-Fund8 p. 207–210
- padrão interno → Skoog-Fund8 p. 212–213
- sensibilidade de calibração × sensibilidade analítica → Skoog-Fund8 p. 219–220; Skoog-Inst5 p. 27
- limite de detecção (LOD) e de quantificação (LOQ) → Skoog-Fund8 p. 220–222; Skoog-Inst5 p. 28
