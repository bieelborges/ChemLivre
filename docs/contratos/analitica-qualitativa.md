# Contrato do módulo 4 (Analítica): Análise Qualitativa — Separação Sistemática de Cátions e Ânions (`analise-qualitativa`)

> Revisado em 2026-12-14 (revisor-de-docs). Fontes destravadas em 2026-12-21 via **Chemistry LibreTexts (CC BY-NC-SA)** + **CRC Handbook** + **Skoog-Fund8** + **NIST ASD**.

> Escrito em 13/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica (fontes de referência destravadas em 21/12/2026). Família **`acidos` (verde)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-qualitativa.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, módulo 4.

## 0. Fontes já localizadas
- **Chemistry LibreTexts — Analytical Chemistry: Qualitative Analysis** (fonte aberta CC BY-NC-SA 4.0 / Domínio Público):
  - *Supplemental Modules (Analytical Chemistry) — Qualitative Analysis* (James P. Birk, CC BY-NC-SA 4.0): `https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Supplemental_Modules_(Analytical_Chemistry)/Qualitative_Analysis` (`Semimicro_Analytical_Techniques`, `Separations_with_Thioacetamide`, `Confirmatory_Tests`, `Characteristic_Reactions_of_Select_Metal_Ions`, `Properties_of_Select_Nonmetal_Ions`, incluindo `Halide_Ions_(Cl_Br_I)` com limiar $\text{NH}_3\ 6\text{ M}$ vs $15\text{ M}$).
  - *Qualitative Analysis of Common Cations in Water* (Muhammad Arif Malik, Domínio Público na plataforma CC BY-NC-SA): `https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Qualitative_Analysis_of_Common_Cations_in_Water_(Malik)` — Cap. 1 (`1.5`), Cap. 3 (Grupo I: `3.1`–`3.3`), Cap. 4 (Grupo II: `4.1`–`4.3`), Cap. 5 (Grupo III: `5.1`–`5.3`), Cap. 6 (Grupos IV e V: `6.1`–`6.3`).
  - Apoio complementar LibreTexts: *Petrucci Seção 18.9: Qualitative Cation Analysis* (`https://chem.libretexts.org/Bookshelves/General_Chemistry/Map%3A_General_Chemistry_(Petrucci_et_al.)/18%3A_Solubility_and_Complex-Ion_Equilibria/18.9%3A_Qualitative_Cation_Analysis`, CC BY-NC-SA 4.0); *Chem 12 Exp. 8: Qualitative Analysis of Anions Using Spot Plates* (`https://chem.libretexts.org/Ancillary_Materials/Laboratory_Experiments/Wet_Lab_Experiments/General_Chemistry_Labs/Online_Chemistry_Lab_Manual/Chem_12_Experiments/08%3A_Qualitative_Analysis_of_Anions_Using_Spot_Plates_(Experiment)`, CC BY-NC 4.0); *Testing for Halide Ions* (`https://chem.libretexts.org/Courses/Westminster_College/CHE_180_-_Inorganic_Chemistry/14%3A_Chapter_14_-_p-Block_Elements/14.5%3A_Group_17/Chemical_Properties_of_the_Halogens/Testing_for_Halide_Ions`, CC BY-NC 4.0).
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Seções 11A (p. 285–286), 11B (p. 295–297), 11C.2 (p. 304–307, Eq. 11.42), Tab. 12.1 (p. 328), Seção 13F (p. 364), Seções 24D (p. 745) e 28B (p. 863–864), Seção 30A (p. 918–921, Tab. 30.2–30.3), Apêndice 2 ($K_{ps}$, p. A-7 a A-8), Apêndice 3 (p. A-10) e Apêndice 4 ($K_f / \beta$, p. A-11 a A-12).
- **CRC-84 / eletrônico © 2000** (`referencias/autorais e UFSC/crc handbook.pdf`): *Dissociation Constants of Inorganic Acids and Bases* (p. 8-43, PDF p. 1240: $\text{NH}_3, \text{H}_2\text{CO}_3, \text{H}_2\text{S}$; PDF p. 1241: $\text{H}_3\text{PO}_4, \text{H}_2\text{SO}_4$); solubilidade térmica do $\text{PbCl}_2$ (p. 8-117, PDF p. 1311); *Solubility Product Constants* ($K_{sp}$ e $K_{spa}$ em PDF p. 1313–1316, sem numeração impressa `8-xxx` no PDF eletrônico); *Solubility Chart* (p. 8-115 a 8-117, PDF p. 1317–1319).
- **NIST ASD** (`https://www.nist.gov/pml/atomic-spectra-database`) + **Miessler 5ª ed. / Housecroft 2ª ed. / Atkins & Jones / Cotton & Wilkinson**: linhas de emissão atômica ($\text{Na I } 588{,}995/589{,}592\text{ nm}$; $\text{K I } 766{,}49/769{,}90\text{ nm}$ e $404{,}41\text{ nm}$; $\text{Ca I } 422{,}67\text{ nm}$; $\text{Sr I } 460{,}73\text{ nm}$; $\text{Ba I } 553{,}55\text{ nm}$), bandas de chama ($\text{CaOH } \sim 622\text{ nm}$, $\text{SrOH } \sim 606\text{ nm}$, $\text{BaOH}/\text{BaCl } \sim 524\text{ nm}$) e complexos confirmatórios.

## 1. Dados: `src/data/analitica-qualitativa.json`
- `grupos_cations`: Grupos I a V com reagente precipitante, condição de pH/tampão, cátions representativos, $K_{ps}$, cor + descrição textual do precipitado e reação confirmatória.
- `sulfetos_vs_ph`: $K_{ps}$ de $\text{CuS}, \text{CdS}, \text{PbS}, \text{ZnS}, \text{FeS}, \text{MnS}$ + $K_{a1}, K_{a2}$ do $\text{H}_2\text{S}$ saturado ($0{,}10\text{ M}$).
- `testes_anions`: matriz de reatividade de $\text{CO}_3^{2-}, \text{SO}_4^{2-}, \text{PO}_4^{3-}, \text{Cl}^-, \text{Br}^-, \text{I}^-, \text{NO}_3^-$ frente a $\text{H}^+$, $\text{Ba}^{2+}$ e $\text{Ag}^+/\text{NH}_3$. Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-qualitativa.ts` + `analitica-qualitativa.test.ts`
- `concentracaoSulfetoLivre(ph, cH2S)` → $[\text{S}^{2-}]$ e `quaisSulfetosPrecipitam(cations, ph, cH2S)` → separação exata Grupo II ($\text{pH } 0{,}5$) × Grupo III ($\text{pH } 9$).
- `aplicarReagenteMarcha(misturaAtual, reagente)` → `{ precipitado, sobrenadante, explicacaoEquilibrio }` (máquina de estados determinística da centrifugação/separação).
- `deduzirIncognitaAnions(observacoes)` → lista filtrada de ânions compatíveis com os ensaios realizados.
- Testes Vitest verificando que a $\text{pH } 0{,}5$ com $[\text{H}_2\text{S}] = 0{,}1\text{ M}$ e $[\text{M}^{2+}] = 0{,}01\text{ M}$, $\text{CuS}$ e $\text{CdS}$ precipitam ($\ge 99{,}9\%$) enquanto $\text{ZnS}$ e $\text{FeS}$ permanecem $100\%$ em solução.

## 3. Componentes, em `src/components/analitica-qualitativa/`
- **Âncora `BancadaMarchaAnalitica.svelte`**: o aluno recebe um tubo com mistura de cátions (modo guiado ou desafio "amostra incógnita"), aplica reagentes na ordem escolhida, centrifuga para separar **precipitado** e **sobrenadante**, e vê a árvore de grupos se iluminar — se pular uma etapa (ex.: jogar $(\text{NH}_4)_2\text{CO}_3$ antes de tirar $\text{Ag}^+$ e $\text{Fe}^{3+}$), vê na hora a coprecipitação caótica que inviabiliza o teste!
- `SeletorPhSulfetos.svelte`: controle deslizante de pH ($0\text{ a }11$) mostrando $[\text{S}^{2-}]$ variar 18 ordens de grandeza e os tubos dos cátions precipitando um a um ao cruzar seu $K_{ps}$.
- `MatrizAnions.svelte`: grade interativa de eliminação lógica por desprendimento de gás, $\text{Ba}^{2+}$ e $\text{Ag}^+$.

## 4. Texto (`src/content/analitica/analise-qualitativa.mdx`)
- 6 cenas (≤ 50 palavras por cena): (1) âncora: por que a ordem dos reagentes importa na marcha sistemática · (2) Grupo I ($\text{Cl}^-$): temperatura e complexação com $\text{NH}_3$ · (3) o interruptor de pH dos sulfetos (Grupos II × III) · (4) anfoterismo ($\text{OH}^-$ em excesso) e aminocomplexos · (5) carbonatos (Grupo IV) e chama dos solúveis (Grupo V) · (6) estratégia de eliminação para ânions.
- Conceitos novos (5): `marcha-analitica`, `reagente-de-grupo`, `mascaramento-e-redissolucao`, `hidroxido-anfotero`, `ensaio-de-chama`.

## 5. Questões (5, em `src/content/questoes/analise-qualitativa-01..05.json`)
1. `diagrama`: completar o fluxograma de separação de uma mistura contendo $\text{Ag}^+$, $\text{Cu}^{2+}$, $\text{Zn}^{2+}$, $\text{Ba}^{2+}$ e $\text{Na}^+$.
2. `slider`: escolher o pH máximo em solução saturada de $\text{H}_2\text{S}$ ($0{,}10\text{ M}$) que precipita $\text{CdS}$ sem iniciar a precipitação de $\text{ZnS}$.
3. `arrastar`: associar 4 observações confirmatórias (dissolve em água quente; escurece com $\text{NH}_3$ formando $\text{Hg}^0$; dissolve em excesso de $\text{NaOH}$; precipitado vermelho-sangue/complexo com $\text{SCN}^-$) ao cátion correspondente.
4. `multipla`: explicar o erro químico de adicionar $(\text{NH}_4)_2\text{CO}_3$ como primeiro reagente da marcha.
5. `multipla`: identificar o ânion de um sal solúvel que não libera gás com $\text{HCl}$, mas dá precipitado branco com $\text{BaCl}_2$ insolúvel em $\text{HNO}_3$ ($\text{SO}_4^{2-}$ vs $\text{PO}_4^{3-}/\text{CO}_3^{2-}$).

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Tioacetamida vs $\text{H}_2\text{S}$:** usar a termodinâmica do $\text{H}_2\text{S(aq)}$ nas contas de equilíbrio e explicar que na prática semimicro o sulfeto é gerado in situ pela hidrólise da tioacetamida. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio (fluxograma SVG + máquina de estados simples + cálculo de $K_{ps}$).
