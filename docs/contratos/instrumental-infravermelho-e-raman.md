# Contrato do módulo M16 (Análise Instrumental, posição 7 no menu): Espectrometria Vibracional — Infravermelho (FTIR) e Raman (`infravermelho-e-raman`)

> Revisado em 2026-12-15 (revisor-de-docs).

> Escrito em 14/12/2026 (Antigravity), **sem construção ainda** (a Inorgânica e a Analítica M1–M3 e M5–M9 já estão construídas). Trilha 3 (`instrumental`), módulo M16 (`numero: 7` no frontmatter; a numeração global M10–M21 vale para textos e planos). Família **`elementos` (laranja)**. Formato `visual`. Plano: `docs/planos/PLANO_ANALITICA.md`. Pontes: **Equipamento 4** (`/equipamentos/ftir-michelson`), **M3 da Inorgânica** (simetria) e futura **Trilha 4 (Orgânica — Elucidação Estrutural)**.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002; cópia do acervo em português, com OCR): Cap. 7 Seção 7I (p. 174–180: domínio do tempo × frequência Fig. 7-40, interferômetro de Michelson Fig. 7-42, atraso óptico $\delta = 2(M-F)$, Fellgett p. 174, resolução $\Delta\bar{\nu} = 1/\delta$ Eq. 7-33 e Exemplo 7-4 p. 180; **os epônimos Jacquinot e Connes não aparecem no livro**: manter os nomes na aula, citando as p. 353–356 só para o conteúdo), Cap. 16 (p. 342–362: regra de seleção $\Delta\mu \neq 0$, oscilador harmônico $\bar{\nu} = \frac{1}{2\pi c}\sqrt{k/\mu_m}$ **Eq. 16-14, p. 346**, Exemplo 16-1, anarmonicidade, fontes Globar/Nernst, detector piroelétrico DTGS/MCT e espectrômetro FTIR **Fig. 16-6 e 16-8, p. 355**), Cap. 17 (p. 363–384: pastilha de $\text{KBr}$ p. 366, reflexão total atenuada ATR **Fig. 17-11, p. 378**; a Fig. 17-6 é busca em biblioteca de espectros) e Cap. 18 (p. 385–398: *Espectroscopia Raman* — espalhamento Rayleigh, Stokes e anti-Stokes Fig. 18-1 p. 386, polarizabilidade $\Delta\alpha \neq 0$, complementaridade com IV e vantagem em soluções aquosas).
- **CRC-84** (Seção 9, p. 9-75 e 9-76: *Force Constants for Bond Stretching* e *Fundamental Vibrational Frequencies*): constantes de força em $\text{N/cm}$ ($= 100\text{ N/m}$) e números de onda fundamentais ($\text{CO}, \text{CO}_2, \text{H}_2\text{O}, \text{D}_2\text{O}, \text{HCN/DCN}$).

## 1. Dados: `src/data/instrumental-iv-raman.json`
- `ligacoes_lei_hooke`: $\text{C–C}, \text{C=C}, \text{C}\equiv\text{C}, \text{C–H}, \text{C–D}$ (razão $\bar{\nu}_{\text{C–H}}/\bar{\nu}_{\text{C–D}} \approx 1{,}36$ com a mesma $k$, dedução da Eq. 16-14), $\text{O–H}, \text{C=O}$ com massa reduzida $\mu_m$, constante de força $k$ ($\text{N m}^{-1}$) e $\bar{\nu}$ ($\text{cm}^{-1}$) — Skoog-Inst5 p. 346–347 (simples $\approx 3$–$8\times 10^2$, dupla $\approx 10^3$, tripla $\approx 1{,}5\times 10^3\text{ N m}^{-1}$; Exemplo 16-1: $\text{C=O}$ $\approx 1{,}6\times 10^3\text{ cm}^{-1}$) e CRC-84 p. 9-75 (ex.: $\text{C–C}$ $4{,}50$, $\text{O–H}$ em $\text{H}_2\text{O}$ $8{,}45$, $\text{CO}$ $19{,}02\text{ N/cm}$). Não há $k$ tabelado para $\text{C–D}$ isolado.
- `complementaridade_iv_raman`: modos normais do $\text{CO}_2$ ($D_{\infty h}$, centro de inversão: estiramento simétrico $1333\text{ cm}^{-1}$ (CRC-84 p. 9-75; o $1388\text{ cm}^{-1}$ do rascunho é o componente da ressonância de Fermi e não está nos livros: `[PENDENTE_FONTE]`) só Raman; antissimétrico $2349\text{ cm}^{-1}$ e deformação $667\text{ cm}^{-1}$ só IV!) e $\text{H}_2\text{O}$ (forte em IV, fraca em Raman). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-iv-raman.ts` + `.test.ts`
- `numeroDeOndaHooke(k_N_m, m1_u, m2_u)` → $\bar{\nu}_{\text{cm}^{-1}} = \frac{1}{2\pi c}\sqrt{\frac{k}{\mu_m}}$ (Eq. 16-6, p. 346).
- `interferogramaMichelson(fontesCm_1: { nuBar: number; intensidade: number }[], deltaCm)` → $I(\delta) = \sum B(\bar{\nu}) \cos(2\pi \bar{\nu} \delta)$ + `fftInterferogramaParaEspectro(interferograma)`!
- `profundidadePenetracaoATR(lambdaUm, nCristal, nAmostra, tetaGraus)` → onda evanescente $d_p$ em $\mu\text{m}$ ($d_p \propto \lambda$; o Skoog-Inst5 p. 377 descreve os fatores só qualitativamente, **sem equação numerada**: a fórmula fechada é `[PENDENTE_FONTE]` ou entra rotulada como dedução de óptica geral).
- **Reaproveitar, não recriar:** `aleatorioComSemente`/`normaisPadrao` (`src/lib/analitica-estatistica.ts`) para ruído; `fmt`/`cientifico`, `escala`/`marcas` e `GraficoSVG.svelte`; não há FFT no código: escrever uma FFT pequena e testada (ou DFT direta, suficiente para ≤ 1024 pontos).
- Testes Vitest validando deslocamento isotópico $\bar{\nu}(\text{C–H})/\bar{\nu}(\text{C–D}) \approx 1{,}36$, pico central (*burst* em $\delta = 0$) do interferograma policromático e exclusão mútua IV/Raman no $\text{CO}_2$.

## 3. Componentes, em `src/components/instrumental-iv-raman/`
- **Âncora `MichelsonFFTVivo.svelte`**: o aluno move o espelho do interferômetro de Michelson (com 1 laser monocromático → cosseno puro; 2 linhas → batimento; fonte Globar policromática com amostra → *centerburst* em $\delta = 0$) e vê ao lado a **Transformada de Fourier (FFT) reconstruir o espectro de transmitância em $\text{cm}^{-1}$ em tempo real**, percebendo por que maior percurso do espelho ($\Delta\delta_{\max}$) produz picos mais estreitos ($\Delta\bar{\nu} = 1/\Delta\delta_{\max}$)!
- `MolaDeHookeIsotopica.svelte`: oscilador diatômico ligado a `<FormulaViva>` onde trocar ligação simples $\to$ dupla $\to$ tripla ($k$) ou $\text{H} \to \text{D}$ ($\mu_m$) desloca a banda na escala $4000 \to 400\text{ cm}^{-1}$.
- `DueloIVvsRaman.svelte`: vibrações animadas do $\text{CO}_2$ e da $\text{H}_2\text{O}$ mostrando o vetor momento dipolar $\vec{\mu}$ × elipsoide de polarizabilidade $\alpha$, mais linhas Rayleigh, Stokes e anti-Stokes.

## 4. Texto (`src/content/instrumental/infravermelho-e-raman.mdx`)
- Frontmatter: `numero: 7`, `area: elementos`, `estado: em-breve`, `formato: visual`. Legendas ≤ 50 palavras; texto longo e páginas em `<EntendaMelhor>`.
- 6 cenas (≤ 50 palavras): (1) âncora: do interferograma no espelho móvel ao espectro FTIR via FFT · (2) as 3 vantagens do FTIR sobre dispersivos (Fellgett multicanal, Jacquinot sem fendas e Connes laser $\text{He–Ne}$) · (3) Lei de Hooke molecular: força da ligação ($k$) e massa reduzida ($\mu_m$) · (4) amostragem sem água ($\text{KBr}$) e a onda evanescente do cristal ATR · (5) espalhamento Raman (Rayleigh, Stokes e anti-Stokes) e o problema da fluorescência · (6) dipolo ($\Delta\mu \neq 0$) × polarizabilidade ($\Delta\alpha \neq 0$): por que o Raman enxerga em água e complementa o IV.
- Conceitos novos (6; cada um em `src/data/conceitos.json` com `"trilha": "instrumental"`, definição ≤ 40 palavras, fonte com página impressa e `"revisao": "ia"`): `interferometro-de-michelson`, `vantagens-de-fellgett-e-jacquinot`, `reflexao-total-atenuada-atr`, `espalhamento-stokes-e-anti-stokes`, `polarizabilidade-raman`, `exclusao-mutua-iv-raman`.

## 5. Questões (5, em `src/content/questoes/infravermelho-e-raman-01..05.json`)
1. `multipla`: explicar o que acontece com o interferograma e com a resolução espectral ($\text{cm}^{-1}$) quando dobramos o deslocamento máximo do espelho móvel num FTIR.
2. `arrastar`: ordenar $\text{C–O}, \text{C=O}, \text{C–D}$ e $\text{C–H}$ por número de onda crescente usando constante de força $k$ e massa reduzida $\mu_m$.
3. `multipla`: escolher a técnica vibracional adequada para analisar um complexo inorgânico dissolvido diretamente em solução aquosa em cubeta de vidro comum (Raman: água espalha pouco e vidro transmite o laser visível/NIR, enquanto no IV ambos absorvem fortemente!).
4. `diagrama`: classificar os modos vibracionais do $\text{CO}_2$ centrosimétrico como ativos no IV ou ativos no Raman.
5. `multipla`: explicar por que trocar o laser de excitação Raman de $532\text{ nm}$ (verde) para $785\text{ nm}$ ou $1064\text{ nm}$ (NIR) costuma salvar espectros arruinados por fundo intenso de fluorescência.

## 6. Decisões recomendadas para o Gabriel
1. **Eixo horizontal padrão do IV:** plotar de $4000\text{ cm}^{-1}$ (esquerda) a $400\text{ cm}^{-1}$ (direita) e `%T` no eixo vertical, como nas Fig. 16-1 (p. 344) e 17-4 (p. 367) do Skoog. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio.
