# Briefing de Equipamento — Cromatógrafo a Gás (CG-FID)

> **Slug:** `/equipamentos/cromatografo-gasoso` · **Onda:** 2  
> **Arquivos a criar/atualizar:** `src/data/equipamentos/cromatografo-gasoso.json`, `ferramentas/gerar-cg.mjs`, `src/pages/equipamentos/cromatografo-gasoso.astro`  
> **Referência visual isométrica pronta (Lote 5):** `docs/ilustracoes/lotes/2026-12-14-lote5-equipamentos/regB-eq09-cromatografo-gasoso.svg`

---

## 1. Fontes conferidas no acervo (não inventar peças)

- **Skoog, Holler & Nieman — *Princípios de Análise Instrumental*, 5ª ed. (`referencias-texto/outros/Analise Instrumental.txt`):**
  - **Cap. 27 (Cromatografia Gasosa), Seção 27B (Instrumentos para GLC):**
    - **Fig. 27-1 (p. 621–622):** esquema completo de um cromatógrafo a gás (suprimento de gás de arraste, reguladores de pressão/fluxo, porta de injeção aquecida, forno termostatizado com coluna, detector e registrador);
    - **Fig. 27-2 / 27-3 (p. 622–624):** seção transversal do injetor direto/dividido (*split/splitless*) com septo de silicone auto-vedante e *liner* de vidro de vaporização;
    - **Seção 27B-3 (p. 624–626):** colunas capilares abertas de sílica fundida revestidas externamente com poliimida ($15\text{–}60\text{ m}$, diâmetro interno $0{,}25\text{–}0{,}53\text{ mm}$) enroladas em suporte metálico dentro de forno de convecção forçada ($50\text{–}350\,^\circ\text{C}$, programação de temperatura);
    - **Seção 27B-4 (p. 626–628):** detector de ionização em chama (**FID** — mistura $\text{H}_2/\text{ar}$ formando chama que pirolisa hidrocarbonetos em íons $\text{CHO}^+$, coletor cilíndrico polarizado a $\sim 300\text{ V}$ medindo corrente na faixa de $\text{pA}$).

---

## 2. Peças clicáveis da vista explodida (`ordem_do_fluxo`)

1. `regulador_gas_arraste` — Cilindro e controlador de fluxo/pressão para o gás de arraste inerte ($\text{He}$, $\text{N}_2$ ou $\text{H}_2$ de alta pureza).
2. `injetor_split_splitless` — Bloco aquecido ($\sim 250\,^\circ\text{C}$) com septo perfurável pela microsseringa, *liner* de vidro e válvula de divisão de fluxo (*split ratio* ex.: $1:20$).
3. `forno_termostatizado` — Câmara isolada termicamente com resistência elétrica e ventoinha traseira para manter temperatura isotérmica ou rampa linear ($^\circ\text{C}\cdot\text{min}^{-1}$).
4. `coluna_capilar` *(destaque `--destaque`)* — Tubo capilar de sílica fundida enrolado em gaiola metálica (ex.: $30\text{ m} \times 0{,}25\text{ mm}$ com filme interno de polissiloxano).
5. `detector_fid` — Queimador capilar alimentado por $\text{H}_2$ e ar sintético + eletrodo coletor cilíndrico que converte íons orgânicos gerados na chama em corrente elétrica.
6. `eletrômetro_registrador` — Amplificador de baixíssima corrente ($\text{pA}$) exibindo o cromatograma e o tempo de retenção $t_R$.

---

## 3. Modelo físico ao vivo (Temperatura do forno e van Deemter)

- Controles interativos: **Temperatura do forno $T_{\text{forno}}$ ($80\text{–}260\,^\circ\text{C}$)** e **Velocidade linear do gás de arraste $u$ ($10\text{–}80\text{ cm}\cdot\text{s}^{-1}$)**.
- Relações reais exibidas ao vivo:
  - Retenção térmica aproximada $\ln k(T) \approx a + \frac{b}{T(\text{K})}$ (elevar $T$ reduz $k$ e $t_R$, encurtando a análise);
  - Altura de prato $H(u) = A + \frac{B}{u} + C\cdot u$ (mostrando velocidade ótima $u_{\text{opt}} = \sqrt{B/C}$ em $\text{cm}\cdot\text{s}^{-1}$ e $H_{\text{mín}}$ em $\text{mm}$).

## Referência física (19/12/2026)
> Fonte das figuras: Skoog, Holler e Nieman, *Princípios de Análise Instrumental*, 5ª ed. (Bookman), `referencias-texto/outros/Analise Instrumental.txt`. Página impressa = 2 × página do PDF − 6 (esquerda) ou − 5 (direita): conferir qual das duas. As medidas vêm dos manuais em `referencias/manuais/`; no site o aparelho é genérico, sem marca.

- **Figuras:** Fig. 27-1, esquema do CG (p. 622–623); Fig. 27-3, injetor com vaporização (p. 622–623); Fig. 27-6, FID (p. 624–625); Fig. 27-5, efeito da temperatura (p. 624–625).
- **Carcaça:** corpo principal 515 L × 440 A × 530 P mm, 43,5 kg (modelo SPL/FID) (`referencias/manuais/cg-shimadzu-2030-manual.pdf`, especificações). O amostrador automático tem 280 × 280 × 175 mm.
- **Posição das peças:** forno grande na frente, com porta frontal, ocupando a maior parte do corpo; a **coluna capilar enrolada em suporte fica dentro do forno**; o **injetor e o detector ficam no tampo, sobre o forno**, com a coluna ligando os dois por dentro; cilindro de gás e reguladores fora do aparelho; painel e teclado na lateral ou no tampo.
- **Controles no aparelho:** porta do forno (abrir mostra a coluna), botão de temperatura do forno, regulador de vazão do gás.
