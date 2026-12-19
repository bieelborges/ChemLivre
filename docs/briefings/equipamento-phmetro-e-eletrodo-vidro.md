# Briefing de Equipamento — Eletrodo Combinado de Vidro e pHmetro

> **Slug:** `/equipamentos/phmetro-e-eletrodo-vidro` · **Onda:** 1  
> **Arquivos a criar/atualizar:** `src/data/equipamentos/phmetro-e-eletrodo-vidro.json`, `ferramentas/gerar-phmetro.mjs`, `src/pages/equipamentos/phmetro-e-eletrodo-vidro.astro`  
> **Referência visual isométrica pronta (Lote 5):** `docs/ilustracoes/lotes/2026-12-14-lote5-equipamentos/regB-eq01-phmetro-eletrodo.svg`

---

## 1. Fontes conferidas no acervo (não inventar peças)

- **Skoog, Holler & Nieman — *Princípios de Análise Instrumental*, 5ª ed. (`referencias-texto/outros/Analise Instrumental.txt`):**
  - **Cap. 23 (Potenciometria), Seção 23D (Eletrodos indicadores de membrana de vidro):** Fig. 23-2 (sistema vidro/calomelano), **Fig. 23-4 (p. 532)** (diagrama da célula de medição de pH), **Fig. 23-15 (p. 548)** (eletrodo combinado com junção e referência interna), resistência interna do vidro de $10^7\text{–}10^9\ \Omega$ (p. 533–536) e necessidade de amplificador de altíssima impedância ($> 10^{12}\ \Omega$).
- **Skoog, West, Holler & Crouch — *Fundamentos de Química Analítica*, 8ª ed.:**
  - **Cap. 21 (Potenciometria), p. 599–624 (Recuadro 21.5):** equilíbrio de troca iônica $\text{H}^+/\text{Na}^+$ nas camadas de gel hidratado ($\sim 10\text{ nm}$ externa e interna), potencial de junção líquida ($E_j$) e erro alcalino / erro ácido.
- **Proporções externas genéricas (sem marca):** corpo do eletrodo combinado cilíndrico ($\varnothing\ 12\text{ mm} \times 120\text{ mm}$ de comprimento útil, padrão universal de conector BNC), bulbo hemisférico de vidro sensível ao pH ($\varnothing\ 8\text{–}10\text{ mm}$), medidor de bancada inclinado com braço articulado porta-eletrodo e béquer de $100\text{ mL}$ (ISO 3819).

---

## 2. Peças clicáveis da vista explodida (`ordem_do_fluxo`)

1. `bulbo_vidro` *(destaque `--destaque`)* — Membrana fina de vidro silicato ($\sim 0{,}05\text{–}0{,}1\text{ mm}$) com camadas hidratadas externa/interna onde ocorre troca $\text{H}^+$.
2. `solucao_interna_hcl` — Solução tampão interna de $\text{HCl } 0{,}10\text{ mol}\cdot\text{L}^{-1}$ (atividade de $\text{H}^+$ fixa na face interna do bulbo).
3. `eletrodo_interno_agcl` — Fio de $\text{Ag}$ recoberto com $\text{AgCl(s)}$ imerso na solução interna (referência interna constante).
4. `camara_referencia_kcl` — Câmara anelar externa preenchida com $\text{KCl}$ saturado (ou $3\text{ mol}\cdot\text{L}^{-1}$), contendo o segundo elemento $\text{Ag/AgCl}$.
5. `juncao_porosa` — Diafragma cerâmico poroso que fecha o circuito iônico com a amostra mantendo $E_j$ pequeno e estável ($\text{K}^+$ e $\text{Cl}^-$ têm mobilidades próximas).
6. `sonda_temperatura` — Termistor $\text{NTC}$ / $\text{Pt100}$ paralelo para compensação automática do fator $\frac{2{,}303\,RT}{F}$ com a temperatura $T$.
7. `cabo_bnc_blindado` — Cabo coaxial blindado contra ruído eletrostático de $50/60\text{ Hz}$ (essencial pela resistência de dezenas de $\text{M}\Omega$ do vidro).
8. `amplificador_alta_impedancia` — Estágio seguidor de tensão FET/CMOS ($R_{\text{in}} > 10^{12}\ \Omega$) para medir $E_{\text{cél}}$ sem drenar corrente nem polarizar o eletrodo.
9. `mostrador_calibracao` — Leitor digital exibindo $\text{pH}$, $\text{mV}$, $T$ ($^\circ\text{C}$) e inclinação da reta de calibração (tampões $\text{pH } 4{,}01 / 7{,}00 / 10{,}01$).

---

## 3. Modelo físico ao vivo (Nernst)

- Controles interativos na legenda/barra: **$\text{pH}$ da solução ($0{,}00\text{–}14{,}00$)** e **Temperatura ($10{,}0\text{–}50{,}0\,^\circ\text{C}$)**.
- Equação real (com `pH_iso = 7,00` e potencial isopotencial `0 mV`):
  $$S(T) = \frac{2{,}303\,R\,(T_{\text{C}} + 273{,}15)}{F} \times 1000\ \text{mV/pH}, \qquad E_{\text{mV}} = -S(T)\cdot(\text{pH} - 7{,}00)$$
- A $25{,}0\,^\circ\text{C}$, $S = 59{,}16\text{ mV/pH}$: em $\text{pH } 4{,}01 \Rightarrow +176{,}9\text{ mV}$; em $\text{pH } 7{,}00 \Rightarrow 0{,}0\text{ mV}$; em $\text{pH } 10{,}01 \Rightarrow -178{,}1\text{ mV}$.

## Referência física (19/12/2026)
> Fonte das figuras: Skoog, Holler e Nieman, *Princípios de Análise Instrumental*, 5ª ed. (Bookman), `referencias-texto/outros/Analise Instrumental.txt`. Página impressa = 2 × página do PDF − 6 (esquerda) ou − 5 (direita): conferir qual das duas. As medidas vêm dos manuais em `referencias/manuais/`; no site o aparelho é genérico, sem marca.

- **Figuras:** Fig. 23-3, sistema de eletrodo típico (p. 532–533); Fig. 23-4, célula de medida de pH (p. 532–533); Fig. 23-5, estrutura do vidro (p. 532–533); Fig. 23-1, eletrodos de referência (p. 528–529).
- **Carcaça:** manual de pHmetro de bancada não baixado: `[PENDENTE_FONTE]`.
- **Posição das peças:** medidor de bancada com mostrador e botões; braço articulado segurando o eletrodo combinado; bulbo de vidro na ponta, com junção porosa acima dele e a referência Ag/AgCl no corpo; sensor de temperatura junto; béquer com agitador embaixo.
- **Controles no aparelho:** botões CAL e MEDIR, mergulhar o eletrodo, pôr soluto ou ácido no béquer (o mostrador muda), aquecer (a temperatura muda a inclinação).
