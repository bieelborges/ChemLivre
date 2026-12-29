# Contrato do módulo 6 (Físico-Química): diagramas de fases binários e ternários (`diagramas-de-fases-binarios-e-ternarios`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/diagramas-de-fases-binarios-e-ternarios.mdx` (`numero: 6`), `src/data/fisico-quimica-06-diagramas.json`, `src/lib/fisico-quimica-06-diagramas.ts` e `.test.ts`, `src/components/fisico-quimica-06-diagramas/`, questões `diagramas-de-fases-binarios-e-ternarios-01..05.json`.

## O que não repetir
Diagrama de uma substância só (módulo de potencial químico e fases puras); lei de Raoult, solução regular e gelo com sal (módulo de misturas). A titulação que constrói a curva do sistema ternário fica na bancada do diagrama ternário. Só o link.

## Fontes conferidas em 29/12/2026
Atkins e de Paula, *Physical Chemistry*, 8ª ed.: regra das fases p. 174–176; alavanca p. 181–182; destilação e pratos p. 182–183; azeótropos p. 183–184; líquidos parcialmente miscíveis p. 185–188; nicotina e água 61–210 °C p. 187; eutético e parada eutética p. 189–190; dados medidos: 1-butanol e clorobenzeno, probl. 6.1, N,N-dimetilacetamida e heptano, probl. 6.2, e nitrogênio e oxigênio, probl. 6.3, p. 197. CRC, 84ª ed.: Pb–Sn, 61,9% de Sn, 183 °C, p. 15-23; fusões 327,46 e 231,93 °C; 1-butanol ferve a 390,88 K. Água, ácido acético e acetato de etila: Madeira, *Eclética Química* 44 (3), 2019, p. 43–49 (os mesmos dados da bancada).

## Cenas e gestos
1. **`ColunaDePratos` (âncora).** Coluna de ar líquido enriquecido em O₂. O aluno finca a bandeira no prato em que espera 98% de N₂, depois leva a bolha de prato em prato; a escada se desenha no diagrama T–x.
2. **`AlavancaDasFases`.** Vaso com nitrogênio e oxigênio (o par octano e metilbenzeno, também medido no livro, tem curvas tão próximas que a viga mal aparece). Puxar o termômetro ferve ou condensa; a viga equilibra quanto há de líquido e de vapor; mover o apoio troca a proporção.
3. **`TopoPreso`.** Prever numa régua a composição que sai no topo; mover a composição do balão; ligar o fogo. De qualquer lado, o topo para no azeótropo.
4. **`DuasCamadas`.** Pingar heptano ou DMA num tubo e aquecer: as camadas crescem, encolhem e somem na temperatura crítica.
5. **`EsfriarLiga`.** Pôr lingotes de chumbo e estanho no cadinho, tirar do fogo: a curva de resfriamento se desenha com quebra e parada em 183 °C.
6. **`TresLiquidos`.** Verter água, ácido acético ou acetato de etila num funil; o ponto anda para o canto do frasco usado e as camadas viram uma.

## Decisões
- **Solda:** o Atkins dá "cerca de 67%" de estanho; o CRC dá 61,9%. Usado o CRC. As linhas de solidificação são retas e os sólidos, tratados como puros; na liga real cada um dissolve um pouco do outro. Avisado na página.
- Entre pontos medidos, a curva é interpolada em linha reta. O topo da curva do DMA com heptano (310 K, x = 0,50) é uma estimativa nossa, logo acima do último ponto medido (309,82 K).
- Linhas de amarração ternárias: as três publicadas têm, na fase orgânica, cerca de 0,9 do ácido da fase aquosa; as outras usam essa razão.

## Questões (5)
1. `slider`: alavanca com hexano e nitrobenzeno. 2. `multipla`: etanol 96%. 3. `multipla`: graus de liberdade no eutético. 4. `arrastar`: trecho da curva de resfriamento → o que acontece. 5. `slider`: pratos da coluna de ar.

## Conceitos novos
`regra-das-fases`, `regra-da-alavanca`, `prato-teorico`, `azeotropo`, `temperatura-critica-de-solucao`, `mistura-eutetica`, `diagrama-ternario`.

## Pronto quando
Testes reproduzem os exemplos do livro com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
