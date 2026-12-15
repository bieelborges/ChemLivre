# Mapa de fontes: Instrumental M13, Sinais, Ruído e Instrumentação Óptica (`sinais-e-instrumentacao-optica`)

> Revisado em 2026-12-15 (revisor-de-docs).

Data: 14/12/2026 · Dados previstos: `src/data/instrumental-sinais-optica.json` (tudo `"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): `referencias-texto/outros/Analise Instrumental.txt` (Cap. 5, p. 100–114, Fig. 5-2 a 5-15, Eq. 5-3 a 5-11; Cap. 6, p. 116–138; Cap. 7, p. 139–174, Tab. 7-1, Fig. 7-2 a 7-35, Eq. 7-4 a 7-18; Cap. 13 Seção 13D-1 p. 291–293; Cap. 16 p. 350 e Cap. 17 p. 364–365).
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): `referencias-texto/livros/Fundamentos de Quimica Analitica 8a Ed - Skoog.txt` (Cap. 25 Seção 25A, p. 753–774, Tab. 25.1 p. 756, Fig. 25.2 a 25.8, Recuadro 25.5 p. 771–772).

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Compromisso resolução espectral ($\Delta\lambda_{\text{ef}}$) × razão sinal/ruído ($S/R \propto \sqrt{N}$) | Skoog-Inst5 Cap. 5 Seção 5C-2, p. 107–108, Fig. 5-9–5-10 e Eq. 5-7–5-10; Cap. 7 Seção 7C-3, p. 157–159, Fig. 7-22 a 7-24 e Eq. 7-17; Skoog-Fund8 p. 762 | Estreitar as fendas do monocromador reduz $\Delta\lambda_{\text{ef}} = w D^{-1}$ e resolve linhas vizinhas quando $\Delta\lambda_{\text{ef}} \le \Delta\lambda / 2$, porém derruba drasticamente a potência radiante que atinge o detector; em sinais fracos, somar $N$ varreduras por promediação de conjunto melhora a razão $S/R$ com $\sqrt{N}$ porque o sinal cresce com $N$ e o ruído aleatório com $\sqrt{N}$. | `redes_difracao` ($300, 600, 1200, 2400\text{ linhas/mm}$; exemplo convencional $1200\text{ linhas/mm}$, $f = 0{,}5\text{ m}$, $D^{-1} = 1{,}6\text{ nm/mm}$ da Tab. 7-1 p. 157) e Exemplo 7-2 ($\text{Na}$ $589{,}0/589{,}6\text{ nm}$, p. 158) |
| 2 | Fontes de ruído instrumental (térmico, *shot*, *flicker* $1/f$, ambiental) e modulação com *chopper* | Skoog-Inst5 Cap. 5 Seção 5B-2 e 5C-1, p. 101–106, Eq. 5-3 e 5-5, Fig. 5-3 e 5-6 a 5-8; Skoog-Fund8 Recuadro 25.5, p. 771–772 | Ruídos térmico/Johnson ($v_{\text{rms}} = \sqrt{4kTR\Delta f}$) e *shot* ($i_{\text{rms}} = \sqrt{2Ie\Delta f}$) formam o piso plano de ruído branco; já o ruído *flicker* ($1/f$) e a deriva dominam abaixo de $\sim 100\text{ Hz}$, enquanto picos ambientais surgem em $60\text{ Hz}$ e harmônicos. Modular o feixe óptico com um *chopper* (ex.: $400\text{ Hz}$) e usar amplificador *lock-in* desloca a medida para uma janela espectral limpa. | Espectro de potência do ruído com regiões quietas ($3\text{–}60\text{ Hz}$ e $1\text{–}500\text{ kHz}$, Fig. 5-3 p. 103) e fluxo de modulação/demodulação (Fig. 5-6 p. 105 e Fig. 5-8 p. 107) |
| 3 | Fontes ópticas (contínuas × de linha) e janelas/cubetas transparentes | Skoog-Inst5 Cap. 7 Seção 7B e 7D, p. 140–142 e 159, Fig. 7-2a e 7-3a; Cap. 16 p. 350 e Cap. 17 p. 364; Skoog-Fund8 Seção 25A, p. 755–757, Fig. 25.2 e Tab. 25.1 | Lâmpadas de deutério fornecem contínuo no UV ($160\text{–}380\text{ nm}$), tungstênio/halogênio cobrem o visível e IV próximo ($240\text{–}2500\text{ nm}$), arco de xenônio cobre $250\text{–}600\text{ nm}$, Globar ($\text{SiC}$) emite no IV médio ($1200\text{–}40\,000\text{ nm}$) e cátodo oco emite linhas atômicas estreitas; cada faixa exige janela transparente (quartzo $< 350\text{ nm}$, vidro $350\text{–}2000\text{ nm}$, $\text{NaCl}/\text{KBr}$ no IV). | `fontes_opticas` (Tab. 25.1 p. 756) e `materiais_janelas` (Fig. 7-2a p. 141, p. 159 / Fig. 25.2 p. 755; nota sobre $\text{ZnSe}$ abaixo) |
| 4 | Monocromador Czerny–Turner, equação da rede e sobreposição de 2ª ordem ($\lambda/2$) | Skoog-Inst5 Cap. 7 Seção 7C-2, p. 151–156, Fig. 7-16, 7-17 e 7-19, Eq. 7-6 e 7-10; Skoog-Fund8 Seção 25A, p. 761–763, Fig. 25.6 | A montagem Czerny–Turner colima o feixe sobre uma rede de reflexão e focaliza o espectro disperso linearmente ao longo do plano focal segundo $n\lambda = d(\sin i + \sin r)$; como o mesmo ângulo satisfaz $n=1$ para $\lambda$ e $n=2$ para $\lambda/2$, filtros de corte (como vidro abaixo de $350\text{ nm}$) são necessários para bloquear ordens superiores espúrias. | Equação da rede (Eq. 7-6 p. 153), dispersão linear recíproca $D^{-1} = d\cos r / (nF)$ (Eq. 7-10 p. 155) e exemplo $900/450/300\text{ nm}$ (p. 153) |
| 5 | Transdutores de fótons: tubo fotomultiplicador (PMT) × arranjo de fotodiodos (PDA) e CCD | Skoog-Inst5 Cap. 7 Seção 7E-2 e 7E-3, p. 161–167, Fig. 7-25 e 7-29 a 7-35 | Na PMT, fotoelétrons são acelerados através de uma cascata de dinodos a passos de $\sim 90\text{ V}$, multiplicando cada fóton em $10^6\text{–}10^7$ elétrons com altíssima sensibilidade UV-Vis em varredura sequencial; já os arranjos de fotodiodos (PDA, $64\text{–}4096$ elementos) e CCD/CID posicionam-se no plano focal para integrar todo o espectro simultaneamente (multicanal). | Resposta espectral relativa de detectores (Fig. 7-25 p. 161), esquema de 9 dinodos da PMT (Fig. 7-29 p. 163), PDA ($190\text{–}1100\text{ nm}$, Fig. 7-31 p. 165) e CCD $512 \times 320$ (Fig. 7-35 p. 168) |
| 6 | Limpeza digital de sinais: média móvel, filtro polinomial de Savitzky–Golay e filtragem por FFT | Skoog-Inst5 Cap. 5 Seção 5C-2, p. 108–113, Fig. 5-11 a 5-15 | Além de *boxcar averaging* e média de conjunto, ruídos de alta frequência podem ser atenuados por janela móvel simples, por convolução polinomial por mínimos quadrados (Savitzky–Golay, que reduz ruído com menor distorção de picos) ou multiplicando a transformada de Fourier do sinal por um filtro passa-baixo digital antes da transformada inversa. | Inteiros quadráticos/cúbicos de 5 pontos de Savitzky–Golay (Fig. 5-14 p. 111), espectro de tartrazina (Fig. 5-15 p. 112) e fluxo FFT (Fig. 5-12 p. 110) |

## Dados numéricos com fonte
- **Equações de ruído e $S/R$ (Skoog-Inst5 Cap. 5, p. 101–108):**
  - Ruído térmico / Johnson: **Eq. 5-3 (p. 101)** $v_{\text{rms}} = \sqrt{4kTR\Delta f}$ ($k = 1{,}38 \times 10^{-23}\text{ J K}^{-1}$);
  - Ruído *shot*: **Eq. 5-5 (p. 102)** $i_{\text{rms}} = \sqrt{2Ie\Delta f}$ ($e = 1{,}60 \times 10^{-19}\text{ C}$);
  - Promediação de conjunto: **Eq. 5-7 a 5-10 (p. 107)** demonstrando $S/N \propto \sqrt{n}$ (p. 108; nota: o contrato citou "Eq. 5-2", "Eq. 5-3" e "Eq. 5-4", que correspondem a passos anteriores no texto).
- **Tab. 25.1 (Skoog-Fund8, p. 756) e Cap. 7 / 13 / 16 (Skoog-Inst5):**
  - Lâmpadas $\text{H}_2$ e $\text{D}_2$: $160\text{–}380\text{ nm}$ (p. 757: $160\text{–}375\text{ nm}$);
  - Lâmpada de tungstênio-halogênio: $240\text{–}2500\text{ nm}$ (tungstênio comum: $350\text{–}2200\text{ nm}$, distribuição $320\text{–}2500\text{ nm}$);
  - Lâmpadas de arco de xenônio: $250\text{–}600\text{ nm}$;
  - Globar ($\text{SiC}$, $1300\text{–}1500\text{ K}$, Skoog-Inst5 p. 350): $1200\text{–}40\,000\text{ nm}$;
  - Cátodo oco de $\text{Cu}$: linha atômica em $324{,}7\text{ nm}$ (Skoog-Fund8 p. 749; $324{,}8\text{ nm}$ usual na literatura).
- **Materiais de janelas e cubetas (Skoog-Inst5 Fig. 7-2a p. 141 e Seção 7D p. 159; Skoog-Fund8 Fig. 25.2 p. 755):**
  - Quartzo / sílica fundida: $< 350\text{ nm}$ no UV até $3\ \mu\text{m}$ no IV;
  - Vidro de silicato: $350\text{ a }2000\text{ nm}$;
  - $\text{NaCl}$ e $\text{KBr}$: região do IV médio (Skoog-Inst5 p. 364–365);
  - **$\text{ZnSe}$:** não aparece listado nem em `Skoog-Inst5` nem em `Skoog-Fund8` — `[PENDENTE_FONTE]` para o intervalo exato de transparência de $\text{ZnSe}$ antes de preencher `materiais_janelas`.
- **Redes de difração e fendas (Skoog-Inst5 Eq. 7-6 p. 153, Eq. 7-10 p. 155, Tab. 7-1 p. 157, Eq. 7-17 p. 158; Skoog-Fund8 p. 762):**
  - Densidades típicas UV-Vis: $300\text{ a }2000\text{ sulcos/mm}$ (mais comuns $1200\text{ a }1400\text{/mm}$, Skoog-Fund8 p. 762); monocromador convencional da Tab. 7-1: $f = 0{,}5\text{ m}$, $1200\text{ linhas/mm}$, $D^{-1} = 1{,}6\text{ nm/mm}$ ($16\text{ Å/mm}$);
  - Relação $P \propto w^2$: Skoog-Inst5 (p. 159) e Skoog-Fund8 (p. 762) tratam a queda acentuada de potência radiante ao estreitar a fenda de forma qualitativa; o escalamento quadrático $P \propto w^2$ resulta diretamente de $P \propto w_{\text{entrada}} \cdot \Delta\lambda_{\text{ef}} = w^2 D^{-1}$ para fendas iguais iluminadas por fonte contínua.

## ⚠️ Decisões recomendadas para o Gabriel
> Revisor (15/12): os números do item 1 (Eq. 5-3, 5-5, 7-6, 7-10, 7-17; Fig. 5-3, 7-2a, 7-16; Tab. 25.1 do Fund8) foram **aplicados** ao contrato; o `ZnSe` virou `[PENDENTE_FONTE]`. Conferido no acervo: Eq. 5-3 p. 101 ✓; Eq. 7-6 p. 153 ✓; Eq. 7-10 p. 155 ✓; Eq. 7-17 p. 158 ✓; Fig. 7-2 p. 141 ✓; Fig. 7-16 p. 152 ✓; Fig. 7-31 p. 165 ✓; Fig. 7-35 p. 168 ✓; Fund8 Recuadro 25.5 p. 770 pelo sumário (o mapa diz 771–772).

1. **Correção de numeração de figuras/equações nos comentários de fonte:** ao implementar `src/data/instrumental-sinais-optica.json` e `src/lib/instrumental-sinais-optica.ts`, usar os números conferidos no **Skoog-Inst5**: **Eq. 5-3** (térmico), **Eq. 5-5** (*shot*), **Fig. 5-3** (espectro de ruído, p. 103), **Eq. 7-6** (equação da rede, p. 153), **Fig. 7-16** (Czerny–Turner, p. 152), **Eq. 7-17** ($\Delta\lambda_{\text{ef}} = w D^{-1}$, p. 158), **Fig. 7-2a** (janelas, p. 141) e **Tab. 25.1 do Skoog-Fund8** (fontes contínuas, p. 756). **Recomendado.**
2. **Transparência de $\text{ZnSe}$:** confirmar faixa nominal de $\text{ZnSe}$ ($\approx 0{,}5\text{–}20\ \mu\text{m}$) em referência óptica/ATR externa (`[PENDENTE_FONTE]`) ou manter apenas quartzo, vidro silicato e $\text{NaCl}/\text{KBr}$ no JSON se quisermos 100% lastreado em Skoog. **Recomendado.**
3. **Link cruzado com `/equipamentos`:** colocar na Cena 4 um cartão direto *"Abrir o Espectrofotômetro por dentro"* para reaproveitar a vista isométrica já pronta da Fase 4 (decisão do contrato). **Recomendado.**

## Conceito → página (alimenta `conceitos.json`)
- razão sinal/ruído (`razao-sinal-ruido`) → Skoog-Inst5 p. 100 e 107–108; Skoog-Fund8 p. 771–772
- ruído *flicker* e modulação (`ruido-flicker-e-modulacao`) → Skoog-Inst5 p. 102–107 (Fig. 5-3, 5-6 e 5-8)
- monocromador Czerny–Turner (`monocromador-czerny-turner`) → Skoog-Inst5 p. 151–152 (Fig. 7-16); Skoog-Fund8 p. 761 (Fig. 25.6)
- largura de banda efetiva (`largura-de-banda-efetiva`) → Skoog-Inst5 p. 158–159 (Eq. 7-17, Fig. 7-22 e 7-23)
- sobreposição de ordens de difração (`sobreposicao-de-ordens-difracao`) → Skoog-Inst5 p. 153–154 (Eq. 7-6)
- tubo fotomultiplicador e PDA (`tubo-fotomultiplicador-e-pda`) → Skoog-Inst5 p. 163–165 (Fig. 7-29 e 7-31)
