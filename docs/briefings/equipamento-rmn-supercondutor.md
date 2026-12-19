# Briefing de Equipamento — Espectrômetro de RMN Supercondutor com TF

> **Slug:** `/equipamentos/rmn-supercondutor` · **Onda:** 3 (Trilha 4 — Química Orgânica)  
> **Arquivos a criar/atualizar:** `src/data/equipamentos/rmn-supercondutor.json`, `ferramentas/gerar-rmn.mjs`, `src/pages/equipamentos/rmn-supercondutor.astro`

---

## 1. Fontes conferidas no acervo (não inventar peças)

- **Skoog, Holler & Nieman — *Princípios de Análise Instrumental*, 5ª ed. (`referencias-texto/outros/Analise Instrumental.txt`):**
  - **Cap. 19 (Espectrometria de Ressonância Magnética Nuclear), Seção 19C (Espectrômetros de RMN):**
    - Criostato com dupla camisa isolada a vácuo: reservatório interno de **hélio líquido ($4{,}2\text{ K}$)** envolvendo a bobina supercondutora ($\text{Nb}_3\text{Sn}$ ou $\text{NbTi}$) em modo persistente (campos típicos $B_0 = 7{,}05\text{–}14{,}1\text{ T}$, correspondendo a $300\text{–}600\text{ MHz}$ para $^1\text{H}$), cercado por escudo de **nitrogênio líquido ($77\text{ K}$)** para reduzir evaporação de $\text{He}$;
    - **Bobinas de homogeneização (*shims*)** à temperatura ambiente ao redor do tubo de amostra para atingir uniformidade $\Delta B_0 / B_0 \sim 10^{-9}$;
    - **Turbina pneumática (*spinner*)** girando o tubo de vidro borossilicato de $5\text{ mm}$ ao longo do eixo $z$ para promediar heterogeneidades radiais;
    - **Sonda (probe) de RF** perpendicular a $B_0$: mesma bobina aplica pulso curto de radiofrequência ($\sim 10\ \mu\text{s}$) e capta o decaimento livre de indução (**FID**) + canal de trava de deutério (*lock* $^2\text{H}$) usando o solvente deuterado ($\text{CDCl}_3$, $\text{DMSO-}d_6$).

---

## 2. Peças clicáveis da vista explodida (`ordem_do_fluxo`)

1. `jaqueta_n2_liquido` — Camisa criogênica externa com nitrogênio líquido ($77\text{ K}$) e isolamento a alto vácuo para blindar termicamente o núcleo.
2. `vaso_he_liquido` — Reservatório interno com hélio líquido ($4{,}2\text{ K}$) mantendo a liga supercondutora abaixo da temperatura crítica $T_c$.
3. `solenoide_supercondutor` *(destaque `--destaque`)* — Bobina de liga supercondutora em corrente persistente gerando campo magnético estático intenso $B_0$ ($7{,}05\text{–}14{,}1\text{ T}$).
4. `bobinas_shim` — Conjunto de bobinas corretoras que ajustam gradientes espaciais de $B_0$ para obter picos estreitos ($< 0{,}5\text{ Hz}$).
5. `tubo_5mm_spinner` — Tubo de amostra ($5\text{ mm}$) dissolvida em solvente deuterado, sustentado por fluxo de ar na turbina giratória.
6. `sonda_rf_lock` — Cabeçote abaixo do centro magnético contendo a bobina transmissora/receptora de RF ($^1\text{H}/^{13}\text{C}$) e o canal de referência *lock* $^2\text{H}$.
7. `receptor_fft` — Amplificador de RF em quadratura e Transformada de Fourier (TF) convertendo o FID no domínio do tempo em espectro de deslocamento químico $\delta$ ($\text{ppm}$).

---

## 3. Modelo físico ao vivo (Equação de Larmor e Deslocamento Químico)

- Controles interativos: **Campo magnético $B_0$ ($7{,}05\text{ T} = 300\text{ MHz}$, $9{,}40\text{ T} = 400\text{ MHz}$, $14{,}1\text{ T} = 600\text{ MHz}$)**, **Núcleo ($^1\text{H}$ vs $^{13}\text{C}$)** e **Deslocamento químico $\delta$ ($0{,}0\text{–}12{,}0\text{ ppm}$)**.
- Equação real exibida ao vivo:
  $$\nu_0 = \frac{\gamma B_0}{2\pi}, \qquad \Delta\nu\ (\text{Hz}) = \delta\ (\text{ppm}) \times \nu_{\text{espectrômetro}}\ (\text{MHz})$$
  (mostrando por que um mesmo pico em $\delta = 7{,}26\text{ ppm}$ permanece na mesma posição em $\text{ppm}$, mas ganha separação em $\text{Hz}$ — de $2178\text{ Hz}$ a $300\text{ MHz}$ para $4356\text{ Hz}$ a $600\text{ MHz}$ — aumentando a resolução de multipletos).

## Referência física (19/12/2026)
> Fonte das figuras: Skoog, Holler e Nieman, *Princípios de Análise Instrumental*, 5ª ed. (Bookman), `referencias-texto/outros/Analise Instrumental.txt`. Página impressa = 2 × página do PDF − 6 (esquerda) ou − 5 (direita): conferir qual das duas. As medidas vêm dos manuais em `referencias/manuais/`; no site o aparelho é genérico, sem marca.

- **Figuras:** Fig. 19-21, diagrama de blocos do espectrômetro (p. 420–421); texto sobre ímãs supercondutores perto da linha 29.529 do txt.
- **Carcaça:** dimensões e pesos do ímã e do console em `rmn-bruker-siteplanning-400-700.pdf`, seção "Transport Dimensions and Weights" e Tabela 5.2 (altura do teto). Valores numéricos ainda não extraídos: `[PENDENTE_FONTE]`. Foto de corte para olhar: Commons "Cutaway of NMR magnet".
- **Posição das peças:** criostato cilíndrico alto sobre **pernas antivibração**; de dentro para fora: bobina supercondutora no **hélio líquido**, escudo de radiação e vácuo, reservatório de **nitrogênio líquido**; a **sonda entra por baixo** no furo central à temperatura ambiente; a **amostra desce por cima** com ar comprimido; as bobinas de shim ficam no furo; o **console fica em outro móvel**, afastado do ímã, ligado por cabos.
- **Controles no aparelho:** descer e subir a amostra (ar), girar a amostra; no console, o campo e o núcleo.
