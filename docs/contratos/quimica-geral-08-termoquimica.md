# Contrato do módulo 8 (Química Geral): termoquímica (`introducao-a-termoquimica`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/quimica-geral/introducao-a-termoquimica.mdx` (`numero: 8`), `src/data/quimica-geral-08-termoquimica.json`, `src/lib/quimica-geral-08-termoquimica.ts` e `.test.ts`, `src/components/quimica-geral-08-termoquimica/`, questões `introducao-a-termoquimica-01..05.json`.

## O que não repetir
Volume constante × pressão constante, trabalho e Kirchhoff (Físico-Química, primeira lei); curvas de aquecimento (forças intermoleculares); entropia e espontaneidade (segunda lei).

## Fontes conferidas em 29/12/2026
Russell, vol. 1: caloria e bomba, p. 142–147; Hess, p. 148–149; formação, p. 149–152.
Atkins e Jones: altitude e estado, p. 347; calor específico, p. 355–356; regras de Hess, p. 372; combustão, p. 373; formação, p. 377; ligações, p. 380–382.
CRC Handbook: calor específico dos elementos, p. 4-133; entalpia de dissolução, p. 5-103.

## Cenas e gestos
1. **`CopoDeIsopor` (âncora).** Pôr colheradas de três sais num copo isolado e ver o termômetro subir ou descer.
2. **`MetalQuente`.** Mergulhar blocos de mesma massa a 100 °C e comparar quanto a água esquenta.
3. **`UmGramaDeFogo`.** Queimar 1 g de cada combustível sob a mesma água e comparar com o calor por mol.
4. **`DegrauEscondido`.** Mover o patamar do CO até os dois caminhos de C a CO₂ terminarem no mesmo piso.
5. **`DesmontarNosElementos`.** Erguer CH₄ até o nível dos elementos e descer cada pedaço até CO₂ e H₂O.
6. **`QuebrarLigacoes`.** Puxar os átomos de H₂ e Cl₂ até a ligação romper e levar cada H a um Cl.

## Decisões
- Copo com 200 g de água e 0,1 mol por colherada; só a água é aquecida, com entalpias de diluição infinita (declarado na página).
- O LiCl entra no lugar do CaCl₂ da bolsa quente porque a tabela do CRC só traz eletrólitos 1:1.
- Sem limite de solubilidade: 0,4 mol dos três sais em 200 g de água fica bem abaixo da saturação.
- A curva de energia ao puxar os átomos é um esquema; só os valores finais são do livro.
- O modelo reproduz o exemplo 3.4 e o problema paralelo do Russell.

## Questões (5)
1. `multipla`: água que esfria. 2. `slider`: q = mcΔT. 3. `slider`: C → CO. 4. `multipla`: formação do O₂. 5. `arrastar`: quebrar e formar.

## Conceitos novos
`exotermico-e-endotermico`, `calorimetro`, `entalpia-de-dissolucao`, `calor-especifico`, `entalpia-de-combustao`, `entalpia-padrao-de-formacao`, `entalpia-de-ligacao`, `entalpia`, `capacidade-calorifica`, `lei-de-hess`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
