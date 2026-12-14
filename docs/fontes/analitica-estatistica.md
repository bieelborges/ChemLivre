# Mapa de fontes: Analítica M1, Erros, Estatística e Confiabilidade (`analitica-01-estatistica`)

Data: 13/12/2026 · Dados previstos: `src/data/analitica-estatistica.json` (tudo `"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): `referencias-texto/livros/Fundamentos de Quimica Analitica 8a Ed - Skoog.txt` (Caps. 5, 6 e 7, p. 91–178; Apêndice 9, p. A-31).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): `referencias-texto/outros/Analise Instrumental.txt` (Apêndice 1, p. 749–768).
- Escopo de curso UFSC (só escopo, não citar): `QMC5309 Estatística aplicada à química` (teste $t$ pareado, ANOVA).

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Histograma de replicatas → curva normal de Gauss; erro sistemático × aleatório | Skoog-Fund8 Cap. 5 p. 93–98; Cap. 6 p. 111–116, Tab. 6.2 e 6.3, Fig. 6.3 | Erros aleatórios espalham os resultados simetricamente em torno da média ($s$); erros sistemáticos deslocam a média inteira em relação ao valor verdadeiro ($\mu_0$). | 50 calibrações de pipeta de 10 mL (`9,969–9,995 mL`, Tab. 6.2/6.3, p. 113–114) |
| 2 | Média, desvio-padrão amostral $s$, graus de liberdade ($N-1$) e CV | Skoog-Fund8 Cap. 6 p. 117–126, Recuadro 6.3 (p. 118) e Recuadro 6.4 ($s_{\text{agrupado}}$, p. 126) | Com $N < 20$, $s$ estima $\sigma$ com $N-1$ graus de liberdade; o coeficiente de variação ($\text{CV} = 100 s/\bar{x}$) normaliza a dispersão. | Fórmulas exatas e curva de convergência $s \to \sigma$ |
| 3 | Propagação de incertezas em operações e em $\text{pH} = -\log[\text{H}^+]$ | Skoog-Fund8 Cap. 6 Seção 6C p. 129–135, Tab. 6.4 (p. 130) e Eq. 6.14 (p. 134); Ap. 9 p. A-31 | Somas propagam variâncias absolutas ($s_y^2 = s_a^2 + s_b^2$); produtos propagam variâncias relativas; no logaritmo, $s_y = 0{,}434\, s_a / a$. | `tabela_propagacao` (6 regras da Tab. 6.4) |
| 4 | Intervalo de confiança ($\text{IC} = \bar{x} \pm t s / \sqrt{N}$) | Skoog-Fund8 Cap. 7 Seção 7A p. 146–151, Tab. 7.1 ($z$, p. 147), Tab. 7.2 (efeito de $N$, p. 148), Tab. 7.3 ($t$ de Student, p. 150) | Dobrar $N$ estreita o intervalo só por $\sqrt{2}$; com poucas replicatas, o fator $t$ alarga as caudas em relação a $z$. | `tabela_z` (80%, 90%, 95%, 99%) e `tabela_t` ($\nu = 1\text{ a }\infty$) |
| 5 | Testes de significância: $t$ (média × referência e duas médias) e teste $F$ | Skoog-Fund8 Cap. 7 Seção 7B p. 152–162 (Tab. 7.4 valores críticos de $F$) e Seção 7C p. 163 (ANOVA, conceito) | O teste $F = s_1^2 / s_2^2$ compara precisões; o teste $t$ decide se a diferença entre médias supera a flutuação aleatória esperada. | `tabela_F_95` e caso de comparação de dois métodos |
| 6 | Erros grosseiros (*outliers*) e Teste $Q$ de Dixon | Skoog-Fund8 Cap. 7 Seção 7D p. 170–173, Eq. 7.17, Exemplo 7.11 e Tab. 7.5 (p. 171) | Só se descarta um ponto suspeito quando $Q_{\text{exp}} = |x_q - x_n|/w > Q_{\text{crit}}$; descartar sem critério vicia a precisão aparente. | Calcita (`55,95; 56,00; 56,04; 56,08; 56,23% CaO`, $Q = 0{,}54 < 0{,}71$ a 95%) e `tabela_Q` ($N = 3\text{ a }10$) |

## Dados numéricos com fonte
- **Tab. 6.3 (p. 114):** distribuição de frequências das 50 pipetagens de 10 mL em 9 faixas de `0,003 mL` (`9,969–9,971` até `9,993–9,995 mL`, média $\bar{x} = 9{,}982\text{ mL}$, $s = 0{,}0056\text{ mL}$).
- **Tab. 7.1 (p. 147):** $z = 1{,}28$ (80%), $1{,}64$ (90%), $1{,}96$ (95%), $2{,}58$ (99%).
- **Tab. 7.3 (p. 150) / Skoog-Inst5 Tab. A1-4 (p. 758):** distribuição $t$ bicaudal para 90%, 95% e 99% ($\nu = 1\text{ a }30, \infty$; ex.: $\nu = 2, 95\% \Rightarrow t = 4{,}30$; $\nu = 4, 95\% \Rightarrow t = 2{,}78$).
- **Tab. 7.5 (p. 171):** valores críticos de $Q$ de Dixon (90%, 95%, 99% para $N = 3\text{ a }10$; ex.: $N = 5, 95\% \Rightarrow Q_{\text{crit}} = 0{,}71$).

## ⚠️ Decisões recomendadas para o Gabriel
1. **Tabelas estatísticas ($t$, $F$, $Q$):** usar os valores impressos de **Skoog-Fund8** (Tab. 7.1, 7.3, 7.4 e 7.5), cruzados com a fórmula exata no teste Vitest para evitar qualquer erro de OCR. **Recomendado.**
2. **Teste de *outlier*:** focar no **Teste $Q$ de Dixon** (padrão do Skoog 8ª ed., p. 171) na cena interativa e citar o critério de Grubbs apenas numa nota de `<EntendaMelhor>` se houver fonte N1/N3 conferida. **Recomendado.**
3. **Algarismos significativos:** incluir a regra do primeiro dígito incerto de $s$ governando o arredondamento de $\bar{x}$ (Seção 6D, p. 135–138) diretamente na leitura dinâmica das fórmulas vivas. **Recomendado.**

## Conceito → página (alimenta `conceitos.json`)
- erro sistemático (determinado) → Skoog-Fund8 p. 95–96
- erro aleatório (indeterminado) → Skoog-Fund8 p. 95 e 107
- exatidão × precisão → Skoog-Fund8 p. 93–94
- graus de liberdade ($\nu = N - 1$) → Skoog-Fund8 p. 118
- intervalo de confiança → Skoog-Fund8 p. 146
- distribuição $t$ de Student → Skoog-Fund8 p. 149–150
- propagação de incerteza → Skoog-Fund8 p. 129–130
- teste $Q$ de Dixon → Skoog-Fund8 p. 171
