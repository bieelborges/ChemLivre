# Contrato do módulo 1 (Analítica): Erros, Estatística e Confiabilidade (`estatistica-analitica`)

> Escrito em 13/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica e abertura da coleção `analitica` na Fase 6. Família **`destaque` (azul)**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa de fontes: `docs/fontes/analitica-estatistica.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, módulo 1.

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 5 (p. 91–106), Cap. 6 (p. 107–144, Tab. 6.2–6.4), Cap. 7 (p. 145–178, Tab. 7.1–7.5, Exemplo 7.11) e Apêndice 9 (p. A-31).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Apêndice 1 (p. 749–768).
- Escopo UFSC (só escopo, nunca citar): `QMC5309 Estatística aplicada à química`.
- Componentes já existentes para reaproveitar: `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor`, `Termo`, `QuestaoInterativa`.

## 1. Dados: `src/data/analitica-estatistica.json`
- `pipetagens_tab_6_3`: os 9 intervalos de volume (`9,969–9,995 mL`) e frequências das 50 calibrações de pipeta de 10 mL (Skoog-Fund8 Tab. 6.3, p. 114).
- `tabela_z` (Tab. 7.1, p. 147), `tabela_t` (Tab. 7.3, p. 150, $\nu = 1\text{ a }30, \infty$, 90/95/99%), `tabela_F_95` (Tab. 7.4, p. 158) e `tabela_Q` (Tab. 7.5, p. 171, $N = 3\text{ a }10$, 90/95/99%).
- `casos_reais`: amostra de calcita do Exemplo 7.11 (`[55.95, 56.00, 56.04, 56.08, 56.23]`, p. 171) + comparação de dois métodos analíticos. Toda entrada com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-estatistica.ts` + `analitica-estatistica.test.ts`
- `estatisticasBasicas(xs: number[])` → `{ media, mediana, s, variancia, cv, amplitude, gl }`.
- `intervaloConfianca(xs: number[], nivel: 90 | 95 | 99)` → `{ media, margem, inferior, superior, t }`.
- `propagarIncerteza(operacao, valores)` → `{ resultado, sResultado, sRelativo, algarismosFormatados }` (regras da Tab. 6.4, p. 130, incluindo $\text{pH} \leftrightarrow [\text{H}^+]$).
- `testeTReferencia(xs, mu0, nivel)`, `testeTDuasMedias(xs1, xs2, nivel)`, `testeF(s1, gl1, s2, gl2)` e `testeQDixon(xs, nivel)` → `{ qExp, qCrit, rejeitar, indiceSuspeito }`.
- Testes Vitest reproduzindo o Exemplo 7.11 da calcita ($Q = 0{,}54 < 0{,}71 \Rightarrow \text{rejeitar: false}$), o IC com $\nu = 2$ ($t = 4{,}30$, p. 150) e propagação logarítmica Eq. 6.14 (p. 134).

## 3. Componentes, em `src/components/analitica-estatistica/`
- **Âncora `AlvoEGaussianaViva.svelte`**: o aluno ajusta viés sistemático ($\Delta\mu$), dispersão aleatória ($s$) e número de replicatas ($N = 3\text{ a }50$, ou carrega as 50 pipetagens da Tab. 6.3), vendo simultaneamente o alvo de impactos, o histograma convergindo para a Gaussiana e a barra do IC de 95% ($\bar{x} \pm t s/\sqrt{N}$). Modo prever: "Dobrando $N$, o intervalo cai pela metade ou por $\sqrt{2}$?".
- `PropagadorDeIncerteza.svelte`: blocos visuais de barra de erro mostrando como incertezas de bureta, pipeta e balança se combinam numa titulação e por que $\pm 0{,}02$ unidades de pH viram $\sim 4{,}6\%$ em $[\text{H}^+]$.
- `DetectorOutlierQ.svelte`: régua de dispersão onde o aluno toca no ponto extremo da série (ex.: calcita) para visualizar a lacuna $|x_q - x_n|$ dividida pela amplitude total $w$ frente à zona crítica $Q_{\text{crit}}$.
- Todos operáveis por teclado (`Tab`/setas), com `descricao` obrigatória e layout empilhado a 390 px.

## 4. Texto (`src/content/analitica/estatistica-analitica.mdx`)
- 6 cenas (cada uma com figura e legenda visível ≤ 50 palavras + `<EntendaMelhor>` com explicação completa e página): (1) âncora: precisão × exatidão e a curva normal · (2) $s$, graus de liberdade e algarismos significativos · (3) propagação de incertezas · (4) intervalo de confiança e o fator $t$ de Student · (5) comparando métodos: testes $F$ e $t$ · (6) ponto fora da curva: Teste $Q$ de Dixon.
- Conceitos novos (8): `erro-sistematico`, `erro-aleatorio`, `exatidao-e-precisao`, `graus-de-liberdade`, `intervalo-de-confianca`, `distribuicao-t-student`, `propagacao-de-incerteza`, `teste-q-dixon`.

## 5. Questões (5, em `src/content/questoes/analitica-estatistica-01..05.json`)
1. `arrastar`: classificar 4 situações reais de bancada (pipeta descalibrada, ruído térmico do detector, paralaxe constante, flutuação de drenagem) em erro sistemático × aleatório.
2. `slider`: estimar o número mínimo de replicatas $N$ para reduzir a margem de erro a um alvo dado ($\propto 1/\sqrt{N}$).
3. `multipla`: propagação de incerteza relativa numa concentração obtida por massa/volume, identificando qual vidraria domina o erro final (com `porque` em todas as alternativas).
4. `multipla`: aplicar o Teste $Q$ de Dixon a 5 replicatas com um valor suspeito e decidir com 95% de confiança se conserva ou descarta.
5. `diagrama`: completar a sequência lógica de comparação entre um método novo e um material de referência certificado (teste $F$ → escolha do teste $t$ → conclusão sobre viés).

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Tabelas estatísticas:** usar os valores impressos de Skoog-Fund8 (Tab. 7.1, 7.3, 7.4 e 7.5) validados contra cálculo exato no Vitest. **Recomendo aprovar.**
2. **Critério de *outlier*:** Teste $Q$ de Dixon na cena 6 (padrão Skoog p. 171), mencionando Grubbs apenas no `<EntendaMelhor>`. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,8 de um módulo médio da Inorgânica (zero 3D; gráficos 2D em SVG + matemática estatística direta).
