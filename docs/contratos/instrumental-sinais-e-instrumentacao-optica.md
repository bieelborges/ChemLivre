# Contrato do módulo 4 (Análise Instrumental): Sinais, Ruído e Instrumentação Óptica (`sinais-e-instrumentacao-optica`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 4. Família **`elementos` (laranja)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`. Ponte direta: `/equipamentos` (Espectrofotômetro por dentro, já construído!).

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 5 (p. 100–114: *Sinais e Ruído* — razão $S/R$, ruído térmico/Johnson Eq. 5-2, ruído *shot* Eq. 5-3, ruído *flicker* $1/f$ e ambiental Fig. 5-2; média de conjunto $\sqrt{N}$ Fig. 5-8, *boxcar*, média móvel/Savitzky–Golay e filtragem por FFT Fig. 5-12), Cap. 6 (p. 116–138) e Cap. 7 (p. 139–174: fontes contínuas e de linha, monocromador de rede Czerny–Turner Fig. 7-15, equação da rede $n\lambda = d(\sin i + \sin r)$ Eq. 7-1, dispersão linear recíproca $D^{-1}$ e largura de banda efetiva $\Delta\lambda_{\text{ef}} = w D^{-1}$ Fig. 7-22, fotomultiplicadora PMT e arranjo de diodos PDA/CCD).
- **Skoog-Fund8**: Cap. 25 Seção 25A (p. 753–780, Recuadro 25.5 p. 770).

## 1. Dados: `src/data/instrumental-sinais-optica.json`
- `fontes_opticas`: deutério ($160\text{–}375\text{ nm}$), tungstênio-halogênio ($350\text{–}2500\text{ nm}$), xenônio, cátodo oco e Globar $\text{SiC}$ (Skoog-Inst5 Tab. 7-1, p. 141).
- `materiais_janelas`: quartzo/sílica fundida, vidro silicato, $\text{NaCl}/\text{KBr}$ e $\text{ZnSe}$ com suas janelas de transparência em nm / $\text{cm}^{-1}$ (Fig. 7-25, p. 159).
- `redes_difracao`: densidades típicas de ranhuras ($300, 600, 1200, 2400\text{ linhas/mm}$), distância focal $f$ e ordens de difração $n = 1, 2$. Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-sinais-optica.ts` + `.test.ts`
- `mediaDeConjuntoSR(sinalBase, ruidoUnitario, nVarreduras)` → ganho $S/R = (S/R)_1 \sqrt{N}$ (Eq. 5-4, p. 107) e `suavizacaoMediaMovel(serie, janela)`.
- `equacaoRedeDifracao(linhasPorMm, anguloIncidenciaGraus, anguloReflexaoGraus, ordem = 1)` → $\lambda_{\text{nm}}$ (Eq. 7-1, p. 153), alertando sobreposição de 2ª ordem ($\lambda_2 = \lambda_1 / 2$)!
- `larguraBandaEfetiva(linhasPorMm, focalMm, larguraFendaMm)` → $\{ dReciproca\_nm\_mm, deltaLambda\_nm \}$ (Eq. 7-5 e 7-6, p. 156–158).
- Testes Vitest validando que para melhorar $S/R$ em $10\times$ são necessárias $N = 100$ varreduras, que $600\text{ nm}$ em $n=1$ coincide no mesmo ângulo com $300\text{ nm}$ em $n=2$ (exigindo filtro de ordem!) e o *trade-off* resolução × potência radiante ao estreitar a fenda ($P \propto w^2$).

## 3. Componentes, em `src/components/instrumental-sinais-optica/`
- **Âncora `BancadaSinalRuidoEMonocromador.svelte`**: dividida em dois painéis acoplados — (A) um monocromador Czerny–Turner interativo onde girar a rede seleciona $\lambda$ e abrir/fechar a fenda $w$ mostra simultaneamente dois picos vizinhos se resolvendo (ou fundindo) enquanto a intensidade luminosa cai com $w^2$; (B) o sinal ruidoso no detector sendo limpo ao acumular $N = 1, 4, 16, 64$ varreduras ($\sqrt{N}$).
- `MapaFrequenciaRuido.svelte`: espectro de potência do ruído em função da frequência ($f$), mostrando por que o ruído *flicker* ($1/f$) domina em corrente contínua (0 Hz) e como modular o feixe com um *chopper* desloca o sinal para uma janela limpa longe de 0 Hz e de 60 Hz!
- `TransdutoresFotons.svelte`: comparação visual entre a cascata de dínodos da fotomultiplicadora (PMT, altíssimo ganho em luz fraca, varredura ponto a ponto) e o arranjo de fotodiodos / CCD (espectro inteiro instantâneo em paralelo).

## 4. Texto (`src/content/instrumental/sinais-e-instrumentacao-optica.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: o compromisso entre resolução ($\Delta\lambda$) e razão sinal/ruído ($S/R \propto \sqrt{N}$) · (2) os 4 tipos de ruído (térmico, *shot*, *flicker* $1/f$ e ambiental de 60 Hz) e por que modular o feixe · (3) fontes contínuas × de linha e janelas ópticas (vidro × quartzo × $\text{KBr}$) · (4) monocromador Czerny–Turner, equação da rede e o fantasma da 2ª ordem ($\lambda/2$) · (5) detectores: cascata de dínodos da PMT × arranjo multicanal PDA/CCD · (6) limpeza digital: média de varreduras e filtro polinomial.
- Conceitos novos (6): `razao-sinal-ruido`, `ruido-flicker-e-modulacao`, `monocromador-czerny-turner`, `largura-de-banda-efetiva`, `sobreposicao-de-ordens-difracao`, `tubo-fotomultiplicador-e-pda`.

## 5. Questões (5, em `src/content/questoes/sinais-e-instrumentacao-optica-01..05.json`)
1. `slider`: determinar quantas varreduras ($N$) devem ser promediadas para quadruplicar a razão $S/R$ de um espectro fraco ($N = 16$).
2. `multipla`: explicar por que estreitar demais a fenda de um monocromador deixa de melhorar o espectro quando o sinal cai até o piso de ruído do detector.
3. `arrastar`: escolher o par correto de fonte + recipiente de amostra para 4 regiões espectrais ($220\text{ nm}$ UV, $520\text{ nm}$ Vis, linha atômica de $\text{Cu}$ a $324{,}8\text{ nm}$, $1700\text{ cm}^{-1}$ IV médio).
4. `multipla`: diagnosticar a origem de um pico espúrio aparente em $700\text{ nm}$ quando a amostra só absorve fortemente em $350\text{ nm}$ (difração de 2ª ordem na rede sem filtro corta-altas).
5. `diagrama`: associar na curva de ruído × frequência a região dominada pelo ruído *flicker* ($1/f$), os picos ambientais (60 Hz) e o patamar plano de ruído branco (térmico/*shot*).

## 6. Decisões recomendadas para o Gabriel
1. **Link cruzado com `/equipamentos`:** colocar na Cena 4 um cartão direto *"Abrir o Espectrofotômetro por dentro"* para reaproveitar a vista isométrica já pronta da Fase 4. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
