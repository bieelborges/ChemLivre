# Contrato do módulo 7 (Análise Instrumental): Espectrometria Vibracional — Infravermelho (FTIR) e Raman (`infravermelho-e-raman`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 7. Família **`elementos` (laranja)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`. Pontes: **Equipamento 4** (`/equipamentos/ftir-michelson`), **M3 da Inorgânica** (simetria) e futura **Trilha 4 (Orgânica — Elucidação Estrutural)**.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 7 Seção 7I (p. 174–179: domínio do tempo × frequência, interferômetro de Michelson, atraso óptico $\delta = 2x$, vantagens de Jacquinot, Fellgett e Connes), Cap. 16 (p. 342–362: regra de seleção $\Delta\mu \neq 0$, oscilador harmônico $\bar{\nu} = \frac{1}{2\pi c}\sqrt{k/\mu_m}$ Eq. 16-6 p. 346, anarmonicidade, fontes Globar/Nernst, detector piroelétrico DTGS/MCT e espectrômetro FTIR Fig. 16-12 p. 353), Cap. 17 (p. 363–384: pastilha de $\text{KBr}$, reflexão total atenuada ATR Fig. 17-6 p. 376) e Cap. 18 (p. 385–398: *Espectroscopia Raman* — espalhamento Rayleigh, Stokes e anti-Stokes Fig. 18-1 p. 386, polarizabilidade $\Delta\alpha \neq 0$, complementaridade com IV e vantagem em soluções aquosas).
- **CRC-84** (Seção 9): constantes de força e números de onda fundamentais ($\text{CO}, \text{HCl}, \text{CO}_2, \text{H}_2\text{O}$).

## 1. Dados: `src/data/instrumental-iv-raman.json`
- `ligacoes_lei_hooke`: $\text{C–C}, \text{C=C}, \text{C}\equiv\text{C}, \text{C–H}, \text{C–D}$ (efeito isotópico $\sqrt{2}$!), $\text{O–H}, \text{C=O}$ com massa reduzida $\mu_m$, constante de força $k$ ($\text{N m}^{-1}$) e $\bar{\nu}$ ($\text{cm}^{-1}$) — Skoog-Inst5 p. 346–347.
- `complementaridade_iv_raman`: modos normais do $\text{CO}_2$ ($D_{\infty h}$, centro de inversão: estiramento simétrico $1388\text{ cm}^{-1}$ só Raman; antissimétrico $2349\text{ cm}^{-1}$ e deformação $667\text{ cm}^{-1}$ só IV!) e $\text{H}_2\text{O}$ (forte em IV, fraca em Raman). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-iv-raman.ts` + `.test.ts`
- `numeroDeOndaHooke(k_N_m, m1_u, m2_u)` → $\bar{\nu}_{\text{cm}^{-1}} = \frac{1}{2\pi c}\sqrt{\frac{k}{\mu_m}}$ (Eq. 16-6, p. 346).
- `interferogramaMichelson(fontesCm_1: { nuBar: number; intensidade: number }[], deltaCm)` → $I(\delta) = \sum B(\bar{\nu}) \cos(2\pi \bar{\nu} \delta)$ + `fftInterferogramaParaEspectro(interferograma)`!
- `profundidadePenetracaoATR(lambdaUm, nCristal, nAmostra, tetaGraus)` → onda evanescente $d_p$ em $\mu\text{m}$ (Skoog-Inst5 Eq. 17-1, p. 376, mostrando $d_p \propto \lambda$!).
- Testes Vitest validando deslocamento isotópico $\bar{\nu}(\text{C–H})/\bar{\nu}(\text{C–D}) \approx 1{,}36$, pico central (*burst* em $\delta = 0$) do interferograma policromático e exclusão mútua IV/Raman no $\text{CO}_2$.

## 3. Componentes, em `src/components/instrumental-iv-raman/`
- **Âncora `MichelsonFFTVivo.svelte`**: o aluno move o espelho do interferômetro de Michelson (com 1 laser monocromático → cosseno puro; 2 linhas → batimento; fonte Globar policromática com amostra → *centerburst* em $\delta = 0$) e vê ao lado a **Transformada de Fourier (FFT) reconstruir o espectro de transmitância em $\text{cm}^{-1}$ em tempo real**, percebendo por que maior percurso do espelho ($\Delta\delta_{\max}$) produz picos mais estreitos ($\Delta\bar{\nu} = 1/\Delta\delta_{\max}$)!
- `MolaDeHookeIsotopica.svelte`: oscilador diatômico ligado a `<FormulaViva>` onde trocar ligação simples $\to$ dupla $\to$ tripla ($k$) ou $\text{H} \to \text{D}$ ($\mu_m$) desloca a banda na escala $4000 \to 400\text{ cm}^{-1}$.
- `DueloIVvsRaman.svelte`: vibrações animadas do $\text{CO}_2$ e da $\text{H}_2\text{O}$ mostrando o vetor momento dipolar $\vec{\mu}$ × elipsoide de polarizabilidade $\alpha$, mais linhas Rayleigh, Stokes e anti-Stokes.

## 4. Texto (`src/content/instrumental/infravermelho-e-raman.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: do interferograma no espelho móvel ao espectro FTIR via FFT · (2) as 3 vantagens do FTIR sobre dispersivos (Fellgett multicanal, Jacquinot sem fendas e Connes laser $\text{He–Ne}$) · (3) Lei de Hooke molecular: força da ligação ($k$) e massa reduzida ($\mu_m$) · (4) amostragem sem água ($\text{KBr}$) e a onda evanescente do cristal ATR · (5) espalhamento Raman (Rayleigh, Stokes e anti-Stokes) e o problema da fluorescência · (6) dipolo ($\Delta\mu \neq 0$) × polarizabilidade ($\Delta\alpha \neq 0$): por que o Raman enxerga em água e complementa o IV.
- Conceitos novos (6): `interferometro-de-michelson`, `vantagens-de-fellgett-e-jacquinot`, `reflexao-total-atenuada-atr`, `espalhamento-stokes-e-anti-stokes`, `polarizabilidade-raman`, `exclusao-mutua-iv-raman`.

## 5. Questões (5, em `src/content/questoes/infravermelho-e-raman-01..05.json`)
1. `multipla`: explicar o que acontece com o interferograma e com a resolução espectral ($\text{cm}^{-1}$) quando dobramos o deslocamento máximo do espelho móvel num FTIR.
2. `arrastar`: ordenar $\text{C–O}, \text{C=O}, \text{C–D}$ e $\text{C–H}$ por número de onda crescente usando constante de força $k$ e massa reduzida $\mu_m$.
3. `multipla`: escolher a técnica vibracional adequada para analisar um complexo inorgânico dissolvido diretamente em solução aquosa em cubeta de vidro comum (Raman: água espalha pouco e vidro transmite o laser visível/NIR, enquanto no IV ambos absorvem fortemente!).
4. `diagrama`: classificar os modos vibracionais do $\text{CO}_2$ centrosimétrico como ativos no IV ou ativos no Raman.
5. `multipla`: explicar por que trocar o laser de excitação Raman de $532\text{ nm}$ (verde) para $785\text{ nm}$ ou $1064\text{ nm}$ (NIR) costuma salvar espectros arruinados por fundo intenso de fluorescência.

## 6. Decisões recomendadas para o Gabriel
1. **Eixo horizontal padrão do IV:** plotar de $4000\text{ cm}^{-1}$ (esquerda) a $400\text{ cm}^{-1}$ (direita) e `%T` no eixo vertical, conforme convenção universal IUPAC/Skoog. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio.
