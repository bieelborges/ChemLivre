# Contrato do módulo 4 (Analítica): Análise Qualitativa — Separação Sistemática de Cátions e Ânions (`analise-qualitativa`)

> Revisado em 2026-12-14 (revisor-de-docs).

> Escrito em 13/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Família **`acidos` (verde)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-qualitativa.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, módulo 4.

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Seção 11C (p. 304–307), Seção 30A (p. 918–921) e Apêndices 2 e 4 (p. A-7 e A-11).
- **CRC-84** (*CRC Handbook*, 84ª ed.): $K_{sp}$ de cloretos, sulfetos, hidróxidos e carbonatos (p. 8-117 a 8-119) e $pK_a$ de $\text{H}_2\text{S}$, $\text{NH}_4^+$, $\text{H}_2\text{CO}_3$ (p. 8-44).
- **NIST ASD** (https://physics.nist.gov/asd) + **Miessler 5ª ed. / Housecroft 2ª ed.**: comprimentos de onda de ensaio de chama e complexos confirmatórios.

- **Aviso de fonte (revisor, 14/12/2026):** Skoog-Fund8 Seção 30A (p. 918–921, conferida) cobre separação por controle de acidez, sulfetos, cloreto/sulfato e precipitantes orgânicos, mas **não** traz o esquema dos 5 grupos (Grupos IV e V, $(\text{NH}_4)_2\text{CO}_3$) nem a marcha de ânions. Esses trechos, as cores dos precipitados e os $K_{ps}$ de cada grupo ficam `[PENDENTE_FONTE]` até haver página de livro de qualitativa no acervo (ou página conferida de Housecroft/Miessler).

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
