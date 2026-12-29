# Contrato do módulo 14 (Físico-Química): dinâmica, Eyring e catálise (`dinamica-de-reacao-eyring-e-catalise`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/dinamica-de-reacao-eyring-e-catalise.mdx` (`numero: 14`), `src/data/fisico-quimica-14-dinamica-eyring-e-catalise.json`, `src/lib/fisico-quimica-14-dinamica-eyring-e-catalise.ts` e `.test.ts`, `src/components/fisico-quimica-14-dinamica-eyring-e-catalise/`, questões `dinamica-de-reacao-eyring-e-catalise-01..05.json`.

## O que não repetir
Energia e orientação na colisão e catalisador como atalho (cinética introdutória); leis integradas (módulo anterior); enzimas (Bioquímica); isotermas de várias camadas e tensão superficial (superfícies e coloides); teoria de Marcus.

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed.: colisões, p. 870–875; difusão, p. 876–879; Eyring, p. 880–884; superfícies de energia, p. 887–890; adsorção, p. 916–919; catálise, p. 927–929.

## Cenas e gestos
1. **`Arpao` (âncora).** Aproximar um átomo de metal de um halogênio até o elétron saltar.
2. **`Gaiola`.** Mudar a barreira e a viscosidade do solvente e ver qual delas altera a velocidade.
3. **`ASela`.** Levar um ponto de um vale ao outro no mapa de energia de três átomos de hidrogênio.
4. **`APassagem`.** Ajustar altura e largura de uma passagem de montanha até a reta cair sobre os pontos.
5. **`OsLugares`.** Comprimir o gás com um êmbolo e ver os lugares de uma superfície se encherem.
6. **`ADisputa`.** Aumentar a pressão de um gás que divide a superfície com outro.

## Decisões
- O mapa de energia usa um modelo LEPS só para a forma; alturas são dadas em relação à sela.
- Em solução, kd vem do livro; a separação do par e o fator de reação são ilustrativos.
- Pontos de Eyring recalculados a partir de A e Ea; estado-padrão de 1 mol/L.
- A disputa usa pressões reduzidas, sem gás específico.

## Questões (5)
1. `multipla`: fator maior que 1. 2. `multipla`: difusão. 3. `slider`: meia ocupação. 4. `multipla`: inclinação de Eyring. 5. `arrastar`: disputa.

## Conceitos novos
`fator-esterico`, `mecanismo-do-arpao`, `efeito-gaiola`, `controle-por-difusao`, `superficie-de-energia-potencial`, `ponto-de-sela`, `equacao-de-eyring`, `entropia-de-ativacao`, `isoterma-de-langmuir`, `mecanismo-de-langmuir-hinshelwood`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
