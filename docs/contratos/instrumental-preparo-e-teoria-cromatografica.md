# Contrato do módulo 10 (Análise Instrumental): Preparo de Amostras (ELL, SPE e SPME) e Teoria Cromatográfica (`preparo-e-teoria-cromatografica`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 10. Família **`solidos` (âmbar)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 26 (p. 598–619: *Introdução às Separações Cromatográficas* — eluição, constante de distribuição $K_c$, tempo morto $t_M$ e de retenção $t_R$, fator de retenção $k = (t_R - t_M)/t_M$ Eq. 26-8, fator de seletividade $\alpha = k_B/k_A$ Eq. 26-12, número de pratos $N = 16(t_R/W)^2 = L/H$ Eq. 26-16, equação de van Deemter $H = A + B/u + (C_S + C_M)u$ Tab. 26-2 e Fig. 26-7 p. 605–609, equação mestra da resolução $R_s = \frac{\sqrt{N}}{4}\left(\frac{\alpha - 1}{\alpha}\right)\left(\frac{k_B}{1 + k_B}\right)$ Eq. 26-24 e Fig. 26-10/26-11 p. 610–614).
- **Skoog-Fund8**: Cap. 30 (p. 917–958: extração líquido-líquido com coeficiente de distribuição $D$, fração aquosa remanescente $q^n = \left(\frac{V_{\text{aq}}}{V_{\text{aq}} + D V_{\text{org}}}\right)^n$ Eq. 30.3–30.5 p. 923–925 mostrando por que várias alíquotas pequenas extraem muito mais que uma única grande!) e preparo por extração em fase sólida (SPE) e microextração em fase sólida sem solvente (SPME — Arthur & Pawliszyn, *Anal. Chem.* 1990, 62, 2145).

## 1. Dados: `src/data/instrumental-teoria-cromatografica.json`
- `extracao_particao`: exemplos com $D = 2, 5, 10, 40$ comparando $1 \times 100\text{ mL}$ vs $5 \times 20\text{ mL}$.
- `etapas_spe_spme`: 4 etapas do cartucho SPE (*Condicionamento* → *Carga da amostra* → *Lavagem de interferentes* → *Eluição concentrada*) + fibra de sílica revestida (PDMS/poliacrilato) do SPME em *headspace* vs imersão direta.
- `parametros_van_deemter`: curvas típicas de $H(u)$ para CG ($\text{He}$ vs $\text{N}_2$, $D_M$ alto $\Rightarrow B/u$ relevante) × CLAE ($D_M$ $10^4\times$ menor em líquido $\Rightarrow u_{\text{ótimo}}$ baixo e partículas $d_p$ de $5 \to 1{,}7\ \mu\text{m}$ derrubando $A$ e $C_M$!). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-teoria-cromatografica.ts` + `.test.ts`
- `fracaoRestanteExtracao(vAq, vOrgTotal, nExtracoes, coefDistribuicao)` → $\{ qUnitario, fracaoRestante: q^n, percentualExtraido \}$ (Eq. 30.5, Skoog-Fund8 p. 924).
- `vanDeemter(u, A, B, Cs, Cm)` → $\{ H, termoCaminhosMultiplos: A, termoDifusaoLongitudinal: B/u, termoTransferenciaMassa: (Cs+Cm)*u, uOtimo: \sqrt{B/(Cs+Cm)}, hMinimo \}$.
- `resolucaoCromatografica(N, alfa, kB)` → $\{ Rs, termoEficiencia, termoSeletividade, termoRetencao \}$ (Eq. 26-24, Skoog-Inst5 p. 610) + geração de dois picos gaussianos $g_A(t), g_B(t)$ para visualização de coeluição ($R_s = 0{,}75$), separação quase completa ($R_s = 1{,}0$, $4\%$ sobreposição) e linha de base ($R_s \ge 1{,}5$, $<0{,}3\%$ sobreposição).
- Testes Vitest validando ganho de $5 \times 20\text{ mL}$ sobre $1 \times 100\text{ mL}$ (Exemplo 30.1 do Skoog, p. 925), mínimo analítico $u_{\text{ótimo}} = \sqrt{B/C}$ de van Deemter e impacto desproporcional de $\alpha$ vs $\sqrt{N}$ na resolução $R_s$.

## 3. Componentes, em `src/components/instrumental-teoria-cromatografica/`
- **Âncora `ColunaVivaEVanDeemter.svelte`**: animação leve em SVG de duas populações de moléculas migrando pelos poros da coluna enquanto o cromatograma e a curva de van Deemter $H(u)$ se desenham juntos! O aluno mexe na vazão $u$ e no diâmetro de partícula $d_p$, vendo as três parcelas ($A$ caminhos múltiplos em recheio, $B/u$ difusão longitudinal em vazão muito lenta e $C u$ atraso de sorção/dessorção em vazão rápida) alargarem a zona.
- `DecompositorResolucaoMestra.svelte`: `<FormulaViva>` de $R_s = \frac{\sqrt{N}}{4}\frac{\alpha-1}{\alpha}\frac{k}{1+k}$ ligada a dois picos gaussianos: mostra por que dobrar o comprimento da coluna ($N \times 2$) só melhora $R_s$ em $\sqrt{2}$ (dobrando o tempo!), por que $k > 10$ quase não melhora $\frac{k}{1+k}$ (janela ótima $1 \le k \le 5$) e como mudar $\alpha$ de $1{,}05$ para $1{,}15$ resolve tudo rápido.
- `PreparoEllSpeSpme.svelte`: comparador interativo entre funil de separação ($n$ alíquotas $q^n$), cartucho SPE em 4 passos (limpeza + fator de pré-concentração) e agulha retrátil de SPME sem solvente orgânico.

## 4. Texto (`src/content/instrumental/preparo-e-teoria-cromatografica.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: alargamento de banda na coluna e os 3 termos físicos de van Deemter ($A + B/u + C u$) · (2) antes de injetar: por que $5\times 20\text{ mL}$ vencem $1\times 100\text{ mL}$ na extração líquido-líquido ($q^n$) · (3) preparo limpo e pré-concentração: cartuchos SPE (4 etapas) e microextração SPME sem solvente · (4) lendo o cromatograma: $t_M$, $t_R$, fator de retenção $k$, seletividade $\alpha$ e pratos $N$ · (5) a equação mestra da resolução ($R_s \ge 1{,}5$): eficiência $\sqrt{N}$ × retenção $k$ × seletividade $\alpha$ · (6) o problema geral da eluição em misturas complexas.
- Conceitos novos (7): `extracao-em-fase-solida-spe`, `microextracao-em-fase-solida-spme`, `fator-de-retencao`, `seletividade-cromatografica`, `prato-teorico-e-altura-h`, `equacao-de-van-deemter`, `resolucao-cromatografica`.

## 5. Questões (5, em `src/content/questoes/preparo-e-teoria-cromatografica-01..05.json`)
1. `slider`: escolher em quantas porções dividir $60\text{ mL}$ de solvente extrator ($D = 4$) para extrair mais de $98\%$ do analito de $30\text{ mL}$ de água.
2. `diagrama`: colocar na ordem correta e identificar o objetivo químico das 4 etapas de uma extração em fase sólida (SPE: condicionamento, aplicação da amostra, lavagem de interferentes, eluição do analito).
3. `multipla`: explicar por que o termo $A$ (caminhos múltiplos / difusão turbilhonar) da equação de van Deemter desaparece ($A = 0$) numa coluna capilar tubular aberta WCOT de cromatografia gasosa.
4. `multipla`: diagnosticar qual parâmetro da equação mestra deve ser alterado quando dois picos coeluem com $\alpha = 1{,}00$ (aumentar $N$ para o infinito continua dando $R_s = 0$ — é obrigatório mudar a química da fase estacionária/móvel ou temperatura para fazer $\alpha > 1$!).
5. `arrastar`: associar valores de $k$ ($k < 0{,}5$; $2 \le k \le 5$; $k = 25$) e de $R_s$ ($R_s = 0{,}8$; $R_s = 1{,}5$) ao diagnóstico prático do cromatograma.

## 6. Decisões recomendadas para o Gabriel
1. **Nomenclatura IUPAC 1993:** usar $k$ (sem apóstrofo, informando uma vez que textos antigos escreviam $k'$) e $t_M$ para tempo morto (retenção da espécie não retida). **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio.
