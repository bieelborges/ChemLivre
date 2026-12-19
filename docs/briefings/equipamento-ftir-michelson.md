# Briefing de Equipamento — Espectrômetro FTIR (Interferômetro de Michelson + ATR)

> **Slug:** `/equipamentos/ftir-michelson` · **Onda:** 1  
> **Arquivos a criar/atualizar:** `src/data/equipamentos/ftir-michelson.json`, `ferramentas/gerar-ftir.mjs`, `src/pages/equipamentos/ftir-michelson.astro`  
> **Referência visual isométrica pronta (Lote 5):** `docs/ilustracoes/lotes/2026-12-14-lote5-equipamentos/regB-eq06-ftir-michelson.svg`

---

## 1. Fontes conferidas no acervo (não inventar peças)

- **Skoog, Holler & Nieman — *Princípios de Análise Instrumental*, 5ª ed. (`referencias-texto/outros/Analise Instrumental.txt`):**
  - **Cap. 7 (Componentes de instrumentos ópticos), Seção 7I:** **Fig. 7-42 (p. 176–178)** (diagrama completo do interferômetro de Michelson: divisor de feixe, espelho fixo, espelho móvel com retardo óptico $\delta = 2\Delta x$, equação de modulação $f = 2v\tilde{\nu}$).
  - **Cap. 16 (Espectrometria no Infravermelho), Seção 16C:** **Fig. 16-6 (p. 354)** e **Fig. 16-8 (p. 356)** (arranjo de espectrômetro FTIR de feixe simples com laser $\text{He–Ne}$ de referência), fontes térmicas **Globar ($\text{SiC}$ a $\sim 1200\text{–}1500\text{ K}$)**, divisor $\text{KBr}$ revestido de $\text{Ge}$ para IV médio ($4000\text{–}400\text{ cm}^{-1}$), detectores piroelétricos **DTGS** e técnica de **Refletância Total Atenuada (ATR)** com cristal de alto índice ($\text{ZnSe}$ ou diamante).
- **Diretriz de rigor:** distâncias internas exatas da bancada óptica não são publicadas — declarar no aviso da tela que a ordem e os componentes seguem Skoog Figs. 7-42 e 16-8.

---

## 2. Peças clicáveis da vista explodida (`ordem_do_feixe`)

1. `fonte_globar` — Bastão de carbeto de silício ($\text{SiC}$) aquecido eletricamente ($\sim 1300\text{ K}$), emitindo radiação IV contínua sem janela (ou com purga seca).
2. `espelho_colimador` — Espelho parabólico fora de eixo revestido em ouro/alumínio que transforma o feixe divergente em feixe paralelo sem absorção vítrea.
3. `divisor_feixe_kbr` *(destaque `--destaque`)* — Placa de $\text{KBr}$ (higroscópica, exige dessecante/purga) com filme fino de $\text{Ge}$ a $45^\circ$, dividindo 50% para o espelho fixo e 50% para o móvel.
4. `espelho_fixo` — Espelho plano estacionário que reflete metade do feixe de volta ao divisor após caminho fixo $L_1$.
5. `espelho_movel_mancal` — Espelho plano sobre mancal pneumático/linear sem atrito, deslocando-se por $\pm \Delta x$ para gerar diferença de caminho óptico $\delta = 2\Delta x$.
6. `laser_hene` — Laser de $\text{He–Ne}$ ($632{,}8\text{ nm}$, $\tilde{\nu} = 15802\text{ cm}^{-1}$) que percorre o mesmo interferômetro em paralelo para disparar a amostragem exata do interferograma a cada franja.
7. `cristal_atr` *(destaque `--destaque`)* — Elemento de reflexão interna (diamante/ZnSe) com prensa de torque; a onda evanescente penetra $\sim 0{,}5\text{–}2\ \mu\text{m}$ na amostra sem preparo de pastilha de $\text{KBr}$.
8. `detector_dtgs` — Detector piroelétrico de sulfato de triglicina deuterado (resposta rápida às frequências de áudio moduladas pelo interferômetro).
9. `processador_fft` — Conversor A/D + Transformada Rápida de Fourier (FFT), convertendo o interferograma $I(\delta)$ no espectro $T(\tilde{\nu})$ em $4000\text{–}400\text{ cm}^{-1}$.

---

## 3. Modelo físico ao vivo (Interferômetro de Michelson)

- Controle interativo: **Deslocamento do espelho móvel $\Delta x$ ($-0{,}25$ a $+0{,}25\text{ mm}$, retardo $\delta = 2\Delta x$)** e seletor didático de modo (**Fonte monocromática** vs **Bandpass multi-frequência**).
- Equação real exibida ao vivo:
  $$\delta = 2\Delta x, \qquad I(\delta) = I_0\left[1 + \cos(2\pi\,\tilde{\nu}\,\delta)\right]$$
- Mostra em tempo real quando ocorre **interferência construtiva** ($\delta = n\lambda$) ou **destrutiva** ($\delta = (n+\tfrac{1}{2})\lambda$) e a explosão da tampa/divisor $\text{KBr}$ ao abrir o equipamento.

## Referência física (19/12/2026)
> Fonte das figuras: Skoog, Holler e Nieman, *Princípios de Análise Instrumental*, 5ª ed. (Bookman), `referencias-texto/outros/Analise Instrumental.txt`. Página impressa = 2 × página do PDF − 6 (esquerda) ou − 5 (direita): conferir qual das duas. As medidas vêm dos manuais em `referencias/manuais/`; no site o aparelho é genérico, sem marca.

- **Figuras:** Fig. 16-6, interferômetros do FTIR (p. 354–355); Fig. 16-8, FTIR de feixe simples (p. 354–355); Fig. 16-4, fonte (p. 350–351).
- **Carcaça:** aparelho de bancada compacto com compartimento de amostra ou ATR em cima (`ftir-thermo-nicolet-is5-userguide.pdf`, `ftir-thermo-nicolet-is50-booklet.pdf`). As dimensões não constam nesses PDFs: `[PENDENTE_FONTE]`.
- **Posição das peças:** fonte, interferômetro (divisor de feixe, espelho fixo e espelho móvel no carro) e laser de referência num bloco selado; o feixe sai para o compartimento de amostra ou cristal de ATR e volta ao detector; tudo em caixa fechada com dessecante.
- **Controles no aparelho:** braço de pressão do ATR (girar para apertar), espelho móvel (arrastar = Δx).
