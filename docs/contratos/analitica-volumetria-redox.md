# Contrato do módulo 9 (Analítica): Equilíbrio Eletroquímico e Volumetria Redox (`volumetria-redox`)

> Revisado em 2026-12-14 (revisor-de-docs).

> **Decisão do projeto (15/12/2026):** o conceito `reagente-de-karl-fischer` **sai do M9** e fica para o M11 (coulometria). O módulo cria 4 conceitos novos (`potencial-formal`, `indicador-redox`, `redutor-de-jones-e-walden`, `iodimetria-e-iodometria`).
> **Construção (15/12/2026):** ver as DIVERGÊNCIAS no comentário de `src/content/analitica/volumetria-redox.mdx`. Resumo: a Tab. 19.2 do livro é em H₂SO₄ 1 M (E_PE = 1,06 V; o 1,23 V do texto abaixo não é dela); Tab. 20.1 está na p. 570; ECS 0,244 V e Ag/AgCl 0,199 V (25 °C, p. 600), não 0,241/0,197; formais só existem para Fe e Ce; o CRC não foi usado.

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Família **`redox` (roxo)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-volumetria-redox.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, Trilha 2, módulo 9 (fecha a Trilha de Química Analítica).

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Caps. 18, 19 e 20 (p. 497–596) e Apêndice 5 (p. A-13).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Apêndice 3 (p. 772–774).
- **CRC-84** (*CRC Handbook*, 84ª ed.): *Electrochemical Series* (PDF 1218–1227 do arquivo local; página impressa `[PENDENTE_FONTE]`, como em `docs/fontes/redox.md`).
- Ponte direta: Módulo 7 da Inorgânica (`src/lib/redox.ts` e `src/data/redox.json`). Reaproveitável: `FARADAY`, `INCLINACAO_NERNST`; `redox.ts` NÃO tem curva de titulação nem $E_{PE}$ (escrever no modelo novo).

## 1. Dados: `src/data/analitica-volumetria-redox.json`
- `pares_redox_formais`: potenciais-padrão $E^\circ$ (**CRC-84**, *Electrochemical Series*; página impressa `[PENDENTE_FONTE]`) e potenciais formais $E^{\circ\prime}$ em $\text{HCl } 1\text{ M}$, $\text{H}_2\text{SO}_4\ 1\text{ M}$ e $\text{HClO}_4\ 1\text{ M}$ para $\text{Fe}^{3+}/\text{Fe}^{2+}$, $\text{Ce}^{4+}/\text{Ce}^{3+}$, $\text{MnO}_4^-/\text{Mn}^{2+}$, $\text{Cr}_2\text{O}_7^{2-}/\text{Cr}^{3+}$, $\text{I}_3^-/\text{I}^-$ e $\text{S}_4\text{O}_6^{2-}/\text{S}_2\text{O}_3^{2-}$ (Skoog-Fund8 Ap. 5 p. A-13 / Skoog-Inst5 Ap. 3 p. 772).
- `indicadores_redox` (ferroína, difenilamina sulfonato, azul de metileno, amido) e `redutores_auxiliares_tab_20_1` (Walden × Jones, p. 571). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-volumetria-redox.ts` + `.test.ts`
- `potencialEquivalenciaSimetricoOuAssimetrico(parAnalito, parTitulante, ph)` → $E_{\text{PE}}$ (incluindo dependência de $[\text{H}^+]$ quando $\text{MnO}_4^-$ ou $\text{Cr}_2\text{O}_7^{2-}$ participa!).
- `curvaTitulacaoRedox(analito, titulante, cAnalito, vAnalito, cTitulante, ph)` → curva completa $E \times V$ via equação mestra inversa (Skoog Recuadro 19.3, p. 555).
- `constanteEquilibrioRedox(e1, e2, nMMC)` → $\log K_{\text{eq}} = \frac{n (E_{\text{ox}}^\circ - E_{\text{red}}^\circ)}{0{,}05916}$ a $25\ ^\circ\text{C}$.
- Testes Vitest validando a Tabela 19.2 ($\text{Fe}^{2+}$ com $\text{Ce}^{4+}$ em $\text{HClO}_4\ 1\text{ M}$, $E_{\text{PE}} = 1{,}23\text{ V}$) e a assimetria $1:5$ de $\text{Fe}^{2+}$ com $\text{MnO}_4^-$ ($E_{\text{PE}} = \frac{1 \cdot E_{\text{Fe}} + 5 \cdot E_{\text{Mn}}}{6}$, deslocado para perto de $E_{\text{MnO}_4^-}^{\circ\prime}$!).

## 3. Componentes, em `src/components/analitica-volumetria-redox/`
- **Âncora `CurvaRedoxNernstViva.svelte`**: o aluno escolhe o analito ($\text{Fe}^{2+}$, $\text{U}^{4+}$), o oxidante ($\text{Ce}^{4+}$, $\text{MnO}_4^-$, $\text{Cr}_2\text{O}_7^{2-}$) e o meio ácido ($\text{HClO}_4$, $\text{H}_2\text{SO}_4$, $\text{H}_3\text{PO}_4$), observando (a) a curva $E \times V$ independendo da diluição inicial antes/após o PE, (b) o deslocamento assimétrico do ponto de inflexão quando $n_A \neq n_B$ e (c) a janela de viragem da ferroína vs difenilamina.
- `ComparadorJonesWalden.svelte`: duas colunas redutoras lado a lado ($\text{Zn(Hg)}$ vs $\text{Ag(s)}/\text{HCl}$) mostrando quais íons duma mistura ($\text{Fe}^{3+} + \text{TiO}^{2+}$) são reduzidos em cada coluna (Tab. 20.1, p. 571).
- `CicloIodometricoAmido.svelte`: esquema visual diferenciando iodimetria direta de iodometria indireta com $\text{S}_2\text{O}_3^{2-}$, mostrando por que o amido entra só no amarelo-palha final.

## 4. Texto (`src/content/analitica/volumetria-redox.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: curva $E \times V$, independência da diluição e assimetria de $n_A \neq n_B$ · (2) potencial formal $E^{\circ\prime}$: como o meio ácido ($\text{H}_2\text{SO}_4/\text{H}_3\text{PO}_4$) redesenha o salto · (3) indicadores redox verdadeiros (ferroína) × específicos ($\text{MnO}_4^-$, amido) · (4) pré-redução seletiva: colunas de Walden e Jones · (5) permanganimetria, cerimetria e dicromatometria (e o tratamento do resíduo de $\text{Cr(VI)}$) · (6) iodimetria × iodometria com tiossulfato e o método de Winkler.
- Conceitos novos (4): `potencial-formal`, `indicador-redox`, `redutor-de-jones-e-walden`, `iodimetria-e-iodometria` (o `reagente-de-karl-fischer` foi para o M11).

## 5. Questões (5, em `src/content/questoes/volumetria-redox-01..05.json`)
1. `multipla`: calcular/identificar por que o potencial no ponto de equivalência de $5\text{Fe}^{2+} + \text{MnO}_4^- + 8\text{H}^+$ fica muito mais próximo de $E^\circ(\text{MnO}_4^-/\text{Mn}^{2+})$ do que da média simples dos dois potenciais.
2. `arrastar`: associar cada aditivo de bancada ($\text{H}_3\text{PO}_4$ em Zimmermann–Reinhardt; amido adicionado apenas no fim; fervura e filtração prévia do $\text{KMnO}_4$; coluna de $\text{Ag}/\text{HCl}$) à sua função química exata.
3. `multipla`: escolher a estratégia que permite dosar seletivamente $\text{Fe}$ na presença de $\text{Ti}$ usando a diferença entre os redutores de Walden e de Jones (Tab. 20.1).
4. `slider`: determinar a concentração de $\text{ClO}^-$ (água sanitária) por iodometria indireta a partir do volume gasto de $\text{Na}_2\text{S}_2\text{O}_3$ padronizado ($1\text{ mol ClO}^- \equiv 1\text{ mol I}_3^- \equiv 2\text{ mol S}_2\text{O}_3^{2-}$).
5. `diagrama`: selecionar o indicador redox cuja faixa $E_{\text{In}}^\circ \pm 0{,}059\text{ V}$ cai integralmente dentro do salto vertical da titulação em meio sulfúrico.

## 6. Decisões recomendadas para o Gabriel
1. **Convenção de sinal e referência:** exibir todos os potenciais em Volts versus **EPH** (Eletrodo Padrão de Hidrogênio), com nota de conversão rápida para $\text{Ag/AgCl}$ ($+0{,}197\text{ V}$) e ECS ($+0{,}241\text{ V}$) fazendo a ponte direta para o M10 `potenciometria` (1º módulo da Trilha 3, Análise Instrumental). **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
