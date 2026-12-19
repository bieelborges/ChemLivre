# Briefing de Equipamento — Espectrômetro de Absorção Atômica em Chama (FAAS)

> **Slug:** `/equipamentos/absorcao-atomica` · **Onda:** 2  
> **Arquivos a criar/atualizar:** `src/data/equipamentos/absorcao-atomica.json`, `ferramentas/gerar-faas.mjs`, `src/pages/equipamentos/absorcao-atomica.astro`  
> **Referência visual isométrica pronta (Lote 5):** `docs/ilustracoes/lotes/2026-12-14-lote5-equipamentos/regB-eq07-absorcao-atomica-faas.svg`

---

## 1. Fontes conferidas no acervo (não inventar peças)

- **Skoog, Holler & Nieman — *Princípios de Análise Instrumental*, 5ª ed. (`referencias-texto/outros/Analise Instrumental.txt`):**
  - **Cap. 9 (Espectrometria de Absorção Atômica e de Fluorescência Atômica):**
    - **Fig. 9-1 (p. 194–195):** processos na chama (nebulização $\to$ dessolvatação $\to$ volatilização $\to$ dissociação em átomos livres neutros no estado fundamental);
    - **Fig. 9-5 (p. 196):** queimador de fluxo laminar com fenda longa ($5\text{–}10\text{ cm}$, chama ar–acetileno $\sim 2300\,^\circ\text{C}$ ou $\text{N}_2\text{O}$–acetileno $\sim 2900\,^\circ\text{C}$), câmara de mistura prévia com esfera de impacto/defletor (*spoiler*) e dreno em U;
    - **Seção 9B-1 / Fig. 9-13 (p. 201–204):** lâmpada de cátodo oco (**HCL**) preenchida com $\text{Ne}$ ou $\text{Ar}$ ($1\text{–}5\text{ torr}$), emitindo linhas atômicas estreitas específicas do elemento do cátodo; **modulação por *chopper* rotativo** para que o amplificador síncrono rejeite a emissão contínua da própria chama.
- **Skoog — *Fundamentos de Química Analítica*, 8ª ed.:** Cap. 28, p. 870–877 (lei de Beer na atomização em chama).

---

## 2. Peças clicáveis da vista explodida (`ordem_do_feixe`)

1. `lampada_catodo_oco` — Tubo selado com janela de quartzo, ânodo de tungstênio e cátodo cilíndrico revestido com o metal analito (ex.: $\text{Cu}$, emitindo linha estreita em $324{,}8\text{ nm}$).
2. `chopper_modulador` — Disco rotativo com setores abertos que modula o feixe da lâmpada em frequência alternada, distinguindo-o da radiação térmica constante da chama.
3. `nebulizador_camara` — Capilar de aspiração por efeito Venturi + câmara de pré-mistura com defletor (*spoiler*) que descarta gotículas grandes pelo dreno sifonado.
4. `queimador_fenda_laminar` — Cabeça de titânio com fenda estreita de $10\text{ cm}$ de caminho óptico ($b = 10{,}0\text{ cm}$) alimentada por ar–acetileno.
5. `chama_atomizadora` *(destaque `--destaque`)* — Zona laminar onde os íons da amostra são convertidos em nuvem de átomos livres neutros ($M^0$) que absorvem a linha ressonante da HCL.
6. `monocromador` — Fendas e rede de difração que isolam a linha analítica selecionada das demais linhas de emissão do cátodo e da matriz.
7. `fotomultiplicadora_pmt` — Detector sensível sintonizado na frequência do *chopper* via amplificador *lock-in*, convertendo a atenuação $I_0 \to I$ em absorbância $A$.

---

## 3. Modelo físico ao vivo (Absorção ressonante e *Chopper*)

- Controles interativos: **Concentração de $\text{Cu}^{2+}$ aspirada ($0{,}0\text{–}5{,}0\text{ mg}\cdot\text{L}^{-1}$)**, **Comprimento da fenda $b$ ($5{,}0$ ou $10{,}0\text{ cm}$)** e **Chave do *chopper* (`Ligado` / `Desligado`)**.
- Lei de Beer atômica na chama: $A = \varepsilon_{\text{ef}} \cdot b \cdot c$ (ex.: $1{,}0\text{ mg}\cdot\text{L}^{-1}\text{ Cu}$ em $324{,}8\text{ nm}$ com fenda $10\text{ cm}$ gerando $A \approx 0{,}10$ e $T \approx 79{,}4\%$; desligar o *chopper* mostra interferência aditiva do fundo da chama).

## Referência física (19/12/2026)
> Fonte das figuras: Skoog, Holler e Nieman, *Princípios de Análise Instrumental*, 5ª ed. (Bookman), `referencias-texto/outros/Analise Instrumental.txt`. Página impressa = 2 × página do PDF − 6 (esquerda) ou − 5 (direita): conferir qual das duas. As medidas vêm dos manuais em `referencias/manuais/`; no site o aparelho é genérico, sem marca.

- **Figuras:** Fig. 9-5, queimador de fluxo laminar com nebulizador (p. 196–197); Fig. 9-11, lâmpada de cátodo oco (p. 202–203); Fig. 9-13a e b, instrumentos de feixe simples e duplo (p. 202–203).
- **Carcaça:** modelo só de chama (iCE 3300) 575 L × 510 A × 595 P mm, 33 kg; com forno de grafite (iCE 3400/3500) 788 × 527 × 595 mm, 54 kg (`aa-thermo-ice3500-manual.pdf`, especificações). Fenda do queimador de N₂O: largura máx. 0,47 mm (`aa-agilent-240fs-userguide.pdf`).
- **Posição das peças:** torre de lâmpadas à esquerda; o feixe atravessa o **compartimento de amostra no centro, passando ao comprido pela chama, logo acima da fenda do queimador**; nebulizador e câmara de mistura sob o queimador, com o capilar que vem da amostra e o dreno embaixo; monocromador e detector à direita; chaminé de exaustão sobre a chama; porta de vidro na frente do compartimento.
- **Controles no aparelho:** altura do queimador, válvulas de gás (acetileno e ar), porta da lâmpada, chopper.
