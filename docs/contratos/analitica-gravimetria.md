# Contrato do módulo 5 (Analítica): Análise Gravimétrica e Coloides (`gravimetria`)

> Revisado em 2026-12-14 (revisor-de-docs).

> **Mudanças na construção (15/12/2026):** (1) a âncora `CamaraVonWeimarn` foi RENOMEADA para `CamaraDeSobresaturacao`, e o texto usa só "sobresaturação relativa" (Eq. 12.1), por decisão do projeto. (2) O termograma do oxalato é a Fig. 31-5 do Inst5 (p. 707; a Fig. 31-2 é de carvão): temperaturas 100/226/346/420/660/840/980 °C lidas na figura; os 500 e 900 °C do contrato são pontos DENTRO dos patamares, não limites. (3) A Tab. 12.1 traz H2S e CO3²⁻ (não S²⁻). (4) Construídos 6 componentes: além dos 3 do contrato, `MecanismosCoprecipitacao`, `PrecipitacaoHomogenea` e `QuelantesSeletivos`. (5) Molécula 3D do Ni(DMG)2 NÃO feita (sem SDF conferido); fica o esquema 2D.

> Escrito em 13/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Família **`solidos` (âmbar)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-gravimetria.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, módulo 5.

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 12 (p. 317–340: sobresaturação relativa, Eq. 12.1, p. 319–320; dupla camada, coagulação e peptização Fig. 12.2–12.4 p. 321–326; coprecipitação p. 326–328; precipitação homogênea Tab. 12.1 p. 328; curvas TG Fig. 12.6 p. 328–329; fator gravimétrico e quelantes orgânicos DMG/oxina p. 329–336).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 31 Seção 31A (p. 704–706, Fig. 31-2 termograma estequiométrico do $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O}$).
- **CRC-84** (*CRC Handbook*, 84ª ed.): massas atômicas padrão IUPAC (p. 1-12 a 1-14, já em `src/data/estrutura-atomica.json`) e $K_{sp}$ (p. 8-117).
- Escopo curricular (só escopo, nunca citar): ementa de disciplina de graduação; sem código nem título interno.
- **Nota de fonte (revisor):** o nome "von Weimarn" não aparece no Skoog-Fund8 (a grandeza é "sobresaturação relativa", Eq. 12.1). Atribuição histórica sem página no acervo: `[PENDENTE_FONTE]`; se mantida em `CamaraVonWeimarn`/legenda, citar fonte primária; senão usar só "sobresaturação relativa".

## 1. Dados: `src/data/analitica-gravimetria.json`
- `precipitacao_homogenea_tab_12_1`: reagentes geradores, reação lenta de hidrólise, espécie precipitante liberada ($\text{OH}^-$, $\text{SO}_4^{2-}$, $\text{C}_2\text{O}_4^{2-}$, $\text{PO}_4^{3-}$, $\text{S}^{2-}$) e cátions precipitados (Skoog-Fund8 Tab. 12.1, p. 328).
- `sistemas_gravimetricos`: pares forma precipitada → forma de pesagem ($\text{AgCl}$, $\text{BaSO}_4$, $\text{Fe(OH)}_3\cdot x\text{H}_2\text{O} \to \text{Fe}_2\text{O}_3$, $\text{MgNH}_4\text{PO}_4 \to \text{Mg}_2\text{P}_2\text{O}_7$, $\text{Ni}^{2+} \to \text{Ni(DMG)}_2$, $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O} \to \text{CaCO}_3 / \text{CaO}$), coeficientes estequiométricos $(a, b)$ e temperaturas de secagem/calcinação.
- `termograma_oxalato`: patamares de massa (%) × temperatura ($^\circ\text{C}$) de $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O}$ (Skoog-Fund8 Fig. 12.6 p. 328–329 + Skoog-Inst5 Fig. 31-2 p. 705). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-gravimetria.ts` + `analitica-gravimetria.test.ts`
- `supersaturacaoRelativa(q, s)` → `{ ssr, regime: 'cristalino' | 'transicao' | 'coloidal' }`.
- `fatorGravimetrico(mmAnalito, mmPesada, coefAnalito, coefPesada)` → `fg` e `teorPercentual(massaPesada, massaAmostra, fg)` → `percentual`.
- `perdaMassaOxalatoCalcio(tempC)` → `{ especieDominante, fracaoMassaRestante }` reproduzindo as perdas estequiométricas de $\text{H}_2\text{O}$, $\text{CO}$ e $\text{CO}_2$.
- Testes Vitest validando fatores gravimétricos clássicos ($\text{Fe}_3\text{O}_4 / \text{Fe}_2\text{O}_3$, $\text{P} / \text{Mg}_2\text{P}_2\text{O}_7$, $\text{Ni} / \text{Ni(DMG)}_2$) e as perdas percentuais exatas do $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O}$.

## 3. Componentes, em `src/components/analitica-gravimetria/`
- **Âncora `CamaraDeSobresaturacao.svelte`** (antes `CamaraVonWeimarn`): o aluno controla 3 variáveis práticas — concentração dos reagentes ($Q$), temperatura/pH da solução ($S$) e modo de adição (jato rápido × gotejamento sob agitação × geração homogênea com ureia) — vendo a barra $\text{SSR} = (Q-S)/S$ e o resultado microscópico no béquer SVG (nuvem coloidal turva que atravessa os poros do filtro × poucos cristais grandes bem formados).
- `DuplaCamadaEPeptizacao.svelte`: zoom na partícula coloidal de $\text{AgCl}\cdot\text{Ag}^+ \mid \text{NO}_3^-$; ao lavar com água pura a camada difusa expande e dispersa o sólido (peptização), enquanto lavar com $\text{HNO}_3$ diluído mantém o coágulo e volatiliza na estufa.
- `TermogramaEFatorGravimetrico.svelte`: curva termogravimétrica interativa do oxalato de cálcio acoplada à `<FormulaViva>` do fator gravimétrico $\text{FG} = \frac{a}{b}\frac{\text{MM}_A}{\text{MM}_P}$, mostrando como escolher o patamar de $\text{CaCO}_3$ ($500\ ^\circ\text{C}$) ou $\text{CaO}$ ($900\ ^\circ\text{C}$) muda a forma de pesagem e o FG.

## 4. Texto (`src/content/analitica/gravimetria.mdx`)
- 6 cenas (≤ 50 palavras por cena): (1) âncora: a regra de von Weimarn $(Q-S)/S$ e o tamanho de partícula · (2) coloides, dupla camada elétrica e por que lavar $\text{AgCl}$ com $\text{HNO}_3$ evita peptização · (3) os 4 tipos de coprecipitação e a digestão na água-mãe · (4) precipitação homogênea com ureia · (5) patamares térmicos (TG) e o fator gravimétrico · (6) quelantes orgânicos seletivos ($\text{Ni(DMG)}_2$ e 8-hidroxiquinolina).
- Conceitos novos (8): `supersaturacao-relativa`, `nucleacao-e-crescimento`, `suspensao-coloidal`, `peptizacao`, `digestao-gravimetrica`, `coprecipitacao`, `precipitacao-homogenea`, `fator-gravimetrico`.

## 5. Questões (5, em `src/content/questoes/gravimetria-01..05.json`)
1. `arrastar`: associar 4 práticas de bancada (lavar $\text{AgCl}$ com $\text{HNO}_3$ diluído, hidrolisar ureia a quente, manter $\text{BaSO}_4$ aquecido na água-mãe, reprecipitar um óxido hidratado) ao fenômeno que cada uma corrige (peptização, excesso local de $Q$, área superficial/oclusão, adsorção de cátions estranhos).
2. `multipla`: escolher a condição experimental que minimiza $(Q-S)/S$ e maximiza o tamanho de cristal.
3. `slider`: calcular a porcentagem em massa de $\text{Ni}^{2+}$ numa liga a partir da massa seca de $\text{Ni(DMG)}_2$ usando o fator gravimétrico.
4. `diagrama`: identificar as 3 etapas químicas perdidas ($\text{H}_2\text{O}$, $\text{CO}$, $\text{CO}_2$) e os patamares nos degraus do termograma de $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O}$.
5. `multipla`: explicar por que um quelante orgânico de alta massa molar como a dimetilglioxima reduz o erro relativo de pesagem de pequenas quantidades de metal.

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Termograma do oxalato de cálcio:** combinar Skoog-Fund8 Fig. 12.6 (p. 328–329) com as perdas estequiométricas detalhadas em Skoog-Inst5 Fig. 31-2 (p. 705). **Recomendo aprovar.**
2. **Molécula 3D sob demanda na cena 6:** incluir botão leve "Ver $\text{[Ni(DMG)}_2\text{]}$ em 3D" (se coordenadas SDF do PubChem forem conferidas pelo construtor), mantendo diagrama SVG 2D das ligações de hidrogênio como padrão instantâneo. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio (SVG esquemático de partículas/dupla camada + curva TG; sem 3D obrigatório).
