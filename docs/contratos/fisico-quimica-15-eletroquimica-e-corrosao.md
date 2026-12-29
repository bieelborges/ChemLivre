# Contrato do módulo 15 (Físico-Química): eletroquímica dinâmica e corrosão (`eletroquimica-dinamica-e-corrosao`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/eletroquimica-dinamica-e-corrosao.mdx` (`numero: 15`), `src/data/fisico-quimica-15-eletroquimica-e-corrosao.json`, `src/lib/fisico-quimica-15-eletroquimica-e-corrosao.ts` e `.test.ts`, `src/components/fisico-quimica-15-eletroquimica-e-corrosao/`, questões `eletroquimica-dinamica-e-corrosao-01..05.json`.

## O que não repetir
Pilhas e potenciais-padrão (Química Geral); diagramas de Latimer e Frost (Inorgânica); corrente limite e voltamogramas (Instrumental); modelos da dupla camada (superfícies e coloides).

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed.: transferência de carga, p. 934–940; células a combustível, p. 947–948; corrosão e proteção, p. 948–950. CRC, 84ª ed., seção 5, para o mapa.

## Cenas e gestos
1. **`ATroca` (âncora).** Deslocar o potencial de uma placa até passar corrente, em platina e em chumbo.
2. **`ABarreiraInclina`.** Mudar o potencial e a posição do topo da barreira e comparar ida e volta.
3. **`AReguaDeTafel`.** Apoiar uma régua nos pontos medidos e ler onde ela corta o zero.
4. **`OPregoDecide`.** Mover o potencial de um prego em ácido até as duas correntes se igualarem.
5. **`OMapaDoFerro`.** Mover um ponto no mapa de potencial e pH até o ferro parar de se dissolver.
6. **`ORisco`.** Escolher uma proteção para uma chapa de aço e depois riscá-la.

## Decisões
- α = 0,5 na primeira cena para os dois metais.
- Corrente de troca do ferro ilustrativa, avisada no texto.
- Mapa calculado por mínimo de energia, com Fe, Fe²⁺, Fe³⁺, Fe₃O₄ e Fe₂O₃.
- O ponto de −50 mV fica fora do ajuste de Tafel.

## Questões (5)
1. `multipla`: repouso. 2. `slider`: década por 0,12 V. 3. `multipla`: H⁺ × O₂. 4. `multipla`: lata riscada. 5. `arrastar`: proteções.

## Conceitos novos
`corrente-de-troca`, `equacao-de-butler-volmer`, `coeficiente-de-transferencia`, `grafico-de-tafel`, `potencial-de-corrosao`, `diagrama-de-pourbaix`, `passivacao`, `protecao-catodica`, `anodo-de-sacrificio`, `sobrepotencial`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
