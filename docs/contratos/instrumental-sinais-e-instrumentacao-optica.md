# Contrato do módulo M13 (Análise Instrumental, posição 4 no menu): Sinais, Ruído e Instrumentação Óptica (`sinais-e-instrumentacao-optica`)

> Revisado em 2026-12-15 (revisor-de-docs).

> Escrito em 14/12/2026 (Antigravity), **sem construção ainda** (a Inorgânica e a Analítica M1–M3 e M5–M9 já estão construídas). Trilha 3 (`instrumental`), módulo M13 (`numero: 4` no frontmatter; a numeração global M10–M21 vale para textos e planos). Família **`elementos` (laranja)**. Formato `visual`. Plano: `docs/planos/PLANO_ANALITICA.md`. Ponte direta: `/equipamentos` (Espectrofotômetro por dentro, já construído; hoje a página é única, sem rota por aparelho).

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002; cópia do acervo em português, com OCR): Cap. 5 (p. 100–114: *Sinais e Ruído* — razão $S/R$, ruído térmico/Johnson **Eq. 5-3** p. 101, ruído *shot* **Eq. 5-5** p. 102, ruído *flicker* $1/f$ e ambiental **Fig. 5-3** p. 103; modulação com *chopper* Fig. 5-6 e *lock-in* Fig. 5-8; média de conjunto $\sqrt{N}$ **Eq. 5-7 a 5-10 e Fig. 5-9**, p. 107; *boxcar*, média móvel/Savitzky–Golay e filtragem por FFT Fig. 5-12 a 5-15, p. 108–113) e Cap. 7 (p. 139–174: janelas Fig. 7-2 p. 141; monocromador Czerny–Turner **Fig. 7-16** p. 152; equação da rede $n\lambda = d(\sin i + \sin r)$ **Eq. 7-6** p. 153; dispersão linear recíproca **Eq. 7-10** p. 155; largura de banda efetiva $\Delta\lambda_{\text{ef}} = w D^{-1}$ **Eq. 7-17** p. 158 e Fig. 7-22/7-23; Tab. 7-1 p. 157; PMT Fig. 7-29 p. 163, PDA Fig. 7-31 p. 165 e CCD Fig. 7-35 p. 168). Os números de equação/figura do rascunho (Eq. 5-2/5-3/5-4, Eq. 7-1, Fig. 7-15) estavam trocados.
- **Skoog-Fund8** (cópia local em ESPANHOL com OCR): Cap. 25 Seção 25A (p. 753–780; Tab. 25.1 de fontes p. 756; Recuadro 25.5 *Señales, ruido y relación señal/ruido* p. 770).

## 1. Dados: `src/data/instrumental-sinais-optica.json`
- `fontes_opticas`: deutério ($160\text{–}375\text{ nm}$), tungstênio-halogênio ($240\text{–}2500\text{ nm}$), xenônio ($250\text{–}600\text{ nm}$), cátodo oco e Globar $\text{SiC}$ ($1200\text{–}40\,000\text{ nm}$, $1300\text{–}1500\text{ K}$, Skoog-Inst5 p. 350) — **Skoog-Fund8 Tab. 25.1, p. 756** (a Tab. 7-1 do Inst5 é de monocromadores, p. 157, não de fontes).
- `materiais_janelas`: quartzo/sílica fundida, vidro silicato e $\text{NaCl}/\text{KBr}$ com suas janelas de transparência (Skoog-Inst5 Fig. 7-2a p. 141, p. 159 e p. 364–365; Fund8 Fig. 25.2 p. 755). O $\text{ZnSe}$ **não aparece** nos dois livros: faixa `[PENDENTE_FONTE]` ou fora do JSON.
- `redes_difracao`: densidades típicas de ranhuras ($300$ a $2000\text{ sulcos/mm}$, mais comuns $1200$–$1400$: Fund8 p. 762; o monocromador da Tab. 7-1 p. 157 tem $1200\text{ linhas/mm}$, $f = 0{,}5\text{ m}$, $D^{-1} = 1{,}6\text{ nm/mm}$), distância focal $f$ e ordens de difração $n = 1, 2$. Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-sinais-optica.ts` + `.test.ts`
- `mediaDeConjuntoSR(sinalBase, ruidoUnitario, nVarreduras)` → ganho $S/R = (S/R)_1 \sqrt{N}$ (Eq. 5-7 a 5-10, p. 107) e `suavizacaoMediaMovel(serie, janela)`.
- **Reaproveitar, não recriar:** gerador de ruído com semente `aleatorioComSemente`/`normaisPadrao` (`src/lib/analitica-estatistica.ts`) ou `geradorAleatorio`/`normal` (`src/lab/modelos/instrumento.ts`); `fmt`/`cientifico` (`src/lib/analitica-atividade.ts`); `escala`/`marcas` e `GraficoSVG.svelte` para os eixos; os dados e a ilustração do espectrofotômetro em `src/data/equipamentos/espectrofotometro.json` e `src/components/equipamentos/EspectrofotometroPorDentro.astro`.
- `equacaoRedeDifracao(linhasPorMm, anguloIncidenciaGraus, anguloReflexaoGraus, ordem = 1)` → $\lambda_{\text{nm}}$ (Eq. 7-6, p. 153), alertando sobreposição de 2ª ordem ($\lambda_2 = \lambda_1 / 2$)!
- `larguraBandaEfetiva(linhasPorMm, focalMm, larguraFendaMm)` → $\{ dReciproca\_nm\_mm, deltaLambda\_nm \}$ (Eq. 7-10, p. 155, e Eq. 7-17, p. 158).
- Testes Vitest validando que para melhorar $S/R$ em $10\times$ são necessárias $N = 100$ varreduras, que $600\text{ nm}$ em $n=1$ coincide no mesmo ângulo com $300\text{ nm}$ em $n=2$ (exigindo filtro de ordem!) e o *trade-off* resolução × potência radiante ao estreitar a fenda ($P \propto w^2$: os livros tratam a queda de forma qualitativa; o escalamento quadrático é dedução NOSSA de $P \propto w_{\text{entrada}}\,\Delta\lambda_{\text{ef}}$ — rotular assim).

## 3. Componentes, em `src/components/instrumental-sinais-optica/`
- **Âncora `BancadaSinalRuidoEMonocromador.svelte`**: dividida em dois painéis acoplados — (A) um monocromador Czerny–Turner interativo onde girar a rede seleciona $\lambda$ e abrir/fechar a fenda $w$ mostra simultaneamente dois picos vizinhos se resolvendo (ou fundindo) enquanto a intensidade luminosa cai com $w^2$; (B) o sinal ruidoso no detector sendo limpo ao acumular $N = 1, 4, 16, 64$ varreduras ($\sqrt{N}$).
- `MapaFrequenciaRuido.svelte`: espectro de potência do ruído em função da frequência ($f$), mostrando por que o ruído *flicker* ($1/f$) domina em corrente contínua (0 Hz) e como modular o feixe com um *chopper* desloca o sinal para uma janela limpa longe de 0 Hz e de 60 Hz!
- `TransdutoresFotons.svelte`: comparação visual entre a cascata de dínodos da fotomultiplicadora (PMT, altíssimo ganho em luz fraca, varredura ponto a ponto) e o arranjo de fotodiodos / CCD (espectro inteiro instantâneo em paralelo).

## 4. Texto (`src/content/instrumental/sinais-e-instrumentacao-optica.mdx`)
- Frontmatter: `numero: 4`, `area: elementos`, `estado: em-breve`, `formato: visual`. Legendas ≤ 50 palavras; texto longo e páginas em `<EntendaMelhor>`.
- 6 cenas (≤ 50 palavras): (1) âncora: o compromisso entre resolução ($\Delta\lambda$) e razão sinal/ruído ($S/R \propto \sqrt{N}$) · (2) os 4 tipos de ruído (térmico, *shot*, *flicker* $1/f$ e ambiental de 60 Hz) e por que modular o feixe · (3) fontes contínuas × de linha e janelas ópticas (vidro × quartzo × $\text{KBr}$) · (4) monocromador Czerny–Turner, equação da rede e o fantasma da 2ª ordem ($\lambda/2$) · (5) detectores: cascata de dínodos da PMT × arranjo multicanal PDA/CCD · (6) limpeza digital: média de varreduras e filtro polinomial.
- Conceitos novos (6; cada um em `src/data/conceitos.json` com `"trilha": "instrumental"`, definição ≤ 40 palavras, fonte com página impressa e `"revisao": "ia"`): `razao-sinal-ruido`, `ruido-flicker-e-modulacao`, `monocromador-czerny-turner`, `largura-de-banda-efetiva`, `sobreposicao-de-ordens-difracao`, `tubo-fotomultiplicador-e-pda`.

## 5. Questões (5, em `src/content/questoes/sinais-e-instrumentacao-optica-01..05.json`)
1. `slider`: determinar quantas varreduras ($N$) devem ser promediadas para quadruplicar a razão $S/R$ de um espectro fraco ($N = 16$).
2. `multipla`: explicar por que estreitar demais a fenda de um monocromador deixa de melhorar o espectro quando o sinal cai até o piso de ruído do detector.
3. `arrastar`: escolher o par correto de fonte + recipiente de amostra para 4 regiões espectrais ($220\text{ nm}$ UV, $520\text{ nm}$ Vis, linha atômica de $\text{Cu}$ a $324{,}8\text{ nm}$, $1700\text{ cm}^{-1}$ IV médio).
4. `multipla`: diagnosticar a origem de um pico espúrio aparente em $700\text{ nm}$ quando a amostra só absorve fortemente em $350\text{ nm}$ (difração de 2ª ordem na rede sem filtro corta-altas).
5. `diagrama`: associar na curva de ruído × frequência a região dominada pelo ruído *flicker* ($1/f$), os picos ambientais (60 Hz) e o patamar plano de ruído branco (térmico/*shot*).

## 6. Decisões recomendadas para o Gabriel
1. **Link cruzado com `/equipamentos`:** colocar na Cena 4 um cartão direto *"Abrir o Espectrofotômetro por dentro"* (link `url('/equipamentos')`, a rota única de hoje) para reaproveitar a vista isométrica já pronta da Fase 4. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
