# Briefing de Equipamento — Espectrômetro de Massas (EI / Quadrupolo)

> **Slug:** `/equipamentos/espectrometro-de-massas` · **Onda:** 3 (Trilha 4 — Química Orgânica)  
> **Arquivos a criar/atualizar:** `src/data/equipamentos/espectrometro-de-massas.json`, `ferramentas/gerar-em.mjs`, `src/pages/equipamentos/espectrometro-de-massas.astro`

---

## 1. Fontes conferidas no acervo (não inventar peças)

- **Skoog, Holler & Nieman — *Princípios de Análise Instrumental*, 5ª ed. (`referencias-texto/outros/Analise Instrumental.txt`):**
  - **Cap. 20 (Espectrometria de Massas Molecular), Seções 20B–20C:**
    - **Fig. 20-3 (p. 448):** fonte de ionização por impacto de elétrons (**EI**, filamento aquecido de $\text{W/Re}$ acelerando elétrons a $70\text{ eV}$ contra o vapor da amostra em alto vácuo, formando o íon radical molecular $M^{+\bullet}$ e fragmentos);
    - **Seção 20C (p. 453–462):** analisador de massas **quadrupolar** (quatro hastes cilíndricas ou hiperbólicas paralelas recebendo potenciais combinados DC $+U$ / $-U$ e radiofrequência $+V\cos(\omega t)$ / $-V\cos(\omega t)$, filtrando apenas uma janela estreita de razão $m/z$ com trajetória estável);
    - **Detectores:** multiplicador de elétrons de dínodo discreto/contínuo em alto vácuo ($10^{-5}\text{–}10^{-6}\text{ torr}$ mantido por bomba turbomolecular) amplificando cada íon em cascata de até $10^6\text{–}10^7$ elétrons.

---

## 2. Peças clicáveis da vista explodida (`ordem_do_fluxo`)

1. `sistema_admissao` — Entrada da amostra (sonda direta ou interface capilar de CG) mantendo pressão reduzida na câmara de ionização.
2. `fonte_ionizacao_ei` — Filamento emissor de elétrons ($70\text{ eV}$), armadilha de elétrons (*trap*) e placa repelente que empurra os cátions gerados para a lente de extração.
3. `lentes_foco` — Placas com aberturas em potenciais crescentes que colimam e aceleram o feixe de íons até a entrada do analisador.
4. `filtro_quadrupolo` *(destaque `--destaque`)* — Quatro hastes paralelas simétricas com campos DC e RF oscilantes; apenas íons com a razão $m/z$ sintonizada atravessam sem colidir com as hastes.
5. `sistema_alto_vacuo` — Bomba turbomolecular + bomba mecânica de apoio mantendo livre caminho médio longo ($< 10^{-5}\text{ torr}$) para evitar colisões íon–molécula.
6. `multiplicador_eletrons` — Cone/dínodos em cascata que convertem o impacto de cada íon selecionado em pulso de corrente mensurável para montar o espectro $I_{\text{rel}} \times m/z$.

---

## 3. Modelo físico ao vivo (Sintonia $m/z$ no Quadrupolo)

- Controles interativos: **Razão $m/z$ sintonizada ($15\text{–}120$)** e **Energia de ionização EI ($15\text{ eV}$ branda vs $70\text{ eV}$ padrão)**.
- Comportamento real exibido ao vivo: ao varrer $m/z$, apenas os íons com trajetória estável no campo $(U, V)$ cruzam o quadrupolo (ex.: $M^{+\bullet}$ vs fragmento tropílio $m/z = 91$ ou metil $m/z = 15$); reduzir a energia de $70\text{ eV}$ para $15\text{ eV}$ preserva o pico do íon molecular e reduz a fragmentação.

## Referência física (19/12/2026)
> Fonte das figuras: Skoog, Holler e Nieman, *Princípios de Análise Instrumental*, 5ª ed. (Bookman), `referencias-texto/outros/Analise Instrumental.txt`. Página impressa = 2 × página do PDF − 6 (esquerda) ou − 5 (direita): conferir qual das duas. As medidas vêm dos manuais em `referencias/manuais/`; no site o aparelho é genérico, sem marca.

- **Figuras:** Fig. 11-1, componentes (p. 236–237); Fig. 11-6, quadrupolo como filtro (p. 240–241); Fig. 20-3, fonte de impacto de elétrons (p. 448–449).
- **Carcaça:** manual de quadrupolo não baixado: `[PENDENTE_FONTE]` (baixar pelo navegador).
- **Posição das peças:** em linha dentro da **câmara de vácuo**: entrada → fonte EI (filamento, câmara de ionização, lentes) → quatro hastes paralelas → multiplicador de elétrons; bombas de vácuo (turbomolecular presa à câmara e mecânica fora); eletrônica ao lado.
- **Controles no aparelho:** filamento (liga/desliga, energia), sintonia RF/CC do quadrupolo.
