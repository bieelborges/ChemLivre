# Briefing de Equipamento — Cromatógrafo Líquido de Alta Eficiência (CLAE / HPLC)

> **Slug:** `/equipamentos/clae-hplc` · **Onda:** 1  
> **Arquivos a criar/atualizar:** `src/data/equipamentos/clae-hplc.json`, `ferramentas/gerar-clae.mjs`, `src/pages/equipamentos/clae-hplc.astro`  
> **Referência visual isométrica pronta (Lote 5):** `docs/ilustracoes/lotes/2026-12-14-lote5-equipamentos/regB-eq10-clae-hplc.svg`

---

## 1. Fontes conferidas no acervo (não inventar peças)

- **Skoog, Holler & Nieman — *Princípios de Análise Instrumental*, 5ª ed. (`referencias-texto/outros/Analise Instrumental.txt`):**
  - **Cap. 28 (Cromatografia Líquida de Alta Eficiência), Seção 28C (Instrumentação para HPLC):**
    - Reservatórios de fase móvel com filtros de $2\ \mu\text{m}$ e **desgaseificação** para evitar bolhas na bomba e no detector (**p. 643–644, Fig. 28-4**);
    - **Fig. 28-6 (p. 646):** bomba recíproca de pistão (êmbolo de safira, duas válvulas de retenção de esfera rubi/safira, pressão até $\sim 400\text{ bar} / 40\text{ MPa}$) + válvula proporcionadora de gradiente;
    - Válvula injetora rotativa de **6 portas com alça (*loop*) de volume fixo** ($5\text{–}20\ \mu\text{L}$), posições *LOAD* e *INJECT* sem interromper o fluxo de alta pressão;
    - Coluna analítica de aço inox empacotada com sílica quimicamente ligada $\text{C}_{18}$ (partículas de $3\text{–}5\ \mu\text{m}$, pré-coluna descartável de proteção) em forno termostatizado;
    - **Fig. 28-9 (p. 650–651):** cela de fluxo em Z de baixo volume interno ($\sim 1\text{–}10\ \mu\text{L}$, caminho $b = 1\text{ cm}$) acoplada ao detector UV/DAD (arranjo de fotodiodos).

---

## 2. Peças clicáveis da vista explodida (`ordem_do_fluxo`)

1. `reservatorios_fase_movel` — Frascos de solvente (ex.: água ultrapura / acetonitrila ou metanol grau HPLC) com pescadores filtrantes de aço inox sinterizado ($2\ \mu\text{m}$).
2. `desgaseificador_vacuo` — Câmara com membrana fluoropolimérica permeável a gases que remove $\text{O}_2$ e $\text{N}_2$ dissolvidos antes da bomba.
3. `valvula_gradiente` — Válvulas solenoides proporcionadoras que misturam os canais A/B em modo isocrático ou gradiente de composição.
4. `bomba_duplo_pistao` — Cabeçote com pistões de safira e válvulas de retenção de esfera dupla operando em oposição de fase para manter vazão constante ($0{,}2\text{–}2{,}0\text{ mL}\cdot\text{min}^{-1}$) e minimizar pulsação.
5. `valvula_injetora_6_portas` — Válvula rotativa de alta pressão (*LOAD* carrega a alça de $20\ \mu\text{L}$ à pressão atmosférica; *INJECT* insere o plugue na linha da coluna).
6. `pre_coluna` — Cartucho curto empacotado com a mesma fase $\text{C}_{18}$ para reter micropartículas e contaminantes fortemente retidos antes da coluna analítica.
7. `coluna_c18` *(destaque `--destaque`)* — Tubo de aço inox $316$ ($150 \times 4{,}6\text{ mm}$, partículas de $5\ \mu\text{m}$ de sílica $\text{C}_{18}$) onde ocorre a partição contínua fase estacionária apolar × fase móvel polar.
8. `forno_coluna` — Bloco termostatizado ($25\text{–}45\,^\circ\text{C}$) que reduz a viscosidade $\eta$ da fase móvel e estabiliza os tempos de retenção $t_R$.
9. `detector_dad_cela_z` — Cela de fluxo óptica em Z ($b = 1{,}0\text{ cm}$, volume $\sim 8\ \mu\text{L}$) + lâmpada $\text{D}_2$ + arranjo de fotodiodos registrando espectros completos em tempo real.

---

## 3. Modelo físico ao vivo (Vazão, Pressão e Retenção)

- Controles interativos na barra do painel: **Vazão $F$ ($0{,}5\text{–}2{,}0\text{ mL}\cdot\text{min}^{-1}$)**, **% Solvente orgânico $\varphi$ ($20\text{–}80\%$)** e **Comutação da válvula (`LOAD` / `INJECT`)**.
- Relações reais exibidas ao vivo:
  $$t_0 = \frac{V_m}{F}, \qquad \log k = \log k_w - S\varphi, \qquad t_R = t_0(1 + k)$$
  (com contrapressão ilustrativa proporcional a $\eta(\varphi)\cdot F$, mostrando que elevar $F$ reduz $t_R$ e aumenta $\Delta P$ em $\text{bar}$, enquanto aumentar $\varphi$ reduz $k$ na fase reversa $\text{C}_{18}$).

## Referência física (19/12/2026)
> Fonte das figuras: Skoog, Holler e Nieman, *Princípios de Análise Instrumental*, 5ª ed. (Bookman), `referencias-texto/outros/Analise Instrumental.txt`. Página impressa = 2 × página do PDF − 6 (esquerda) ou − 5 (direita): conferir qual das duas. As medidas vêm dos manuais em `referencias/manuais/`; no site o aparelho é genérico, sem marca.

- **Figuras:** Fig. 28-6, bomba recíproca (p. 646–647); Fig. 28-7, alça de amostragem (p. 646–647); Fig. 28-9, cela do detector UV (p. 648–649).
- **Carcaça:** módulos empilhados de 396 mm de largura; bomba quaternária 180 A × 396 L × 436 P mm, 17,6 kg; amostrador 320 × 396 × 468 mm, 19 kg; módulo menor 205 × 340 × 370 mm (`clae-agilent-1260-especificacoes.pdf`). Faltam o forno e o detector (baixar o manual completo pelo navegador).
- **Posição das peças:** pilha vertical, de cima para baixo: bandeja de frascos de solvente → desgaseificador e bomba → amostrador ou válvula de injeção → compartimento da coluna (forno, porta frontal) → detector UV; tubos finos entre os módulos pela frente.
- **Controles no aparelho:** girar a válvula de injeção (carregar/injetar), vazão da bomba, temperatura do forno.
