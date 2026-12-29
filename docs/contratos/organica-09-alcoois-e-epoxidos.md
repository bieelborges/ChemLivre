# Contrato do módulo 9 (Orgânica): álcoois, fenóis, éteres e epóxidos (`alcoois-fenois-eteres-e-epoxidos`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/alcoois-fenois-eteres-e-epoxidos.mdx` (`numero: 9`), `src/data/organica-09-alcoois-e-epoxidos.json`, `src/lib/organica-09-alcoois-e-epoxidos.ts` e `.test.ts`, `src/components/organica-09-alcoois-e-epoxidos/`, questões `alcoois-fenois-eteres-e-epoxidos-01..05.json`.

## O que não repetir
S_N2, S_N1, E1 e E2 em geral (substituição e eliminação); hidratação e hidroboração (alquenos); Grignard e hidretos (aldeídos e cetonas); proteção com silila (grupos protetores).

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed. em espanhol: acidez, p. 603–605; tosilatos e haletos, p. 618–619; oxidação, p. 623–625; Williamson, p. 654–655; quebra ácida, p. 658; epóxidos, p. 660–665; coroas, p. 666.

## Cenas e gestos
1. **`AbrirEpoxido` (âncora).** Levar cloreto (em ácido) ou etóxido às costas de um dos carbonos do epóxido e ver o anel abrir.
2. **`FunilDeSeparacao`.** Subir o pH da fase aquosa e ver cada composto descer quando perde o próton.
3. **`GuardaChuva`.** Trocar OH por OEt passando por tosilato ou por brometo e comparar o lado final.
4. **`OxidarAlcool`.** Pingar PCC ou CrO₃ em água sobre álcoois primário, secundário e terciário.
5. **`CortarOEter`.** Escolher de que lado cortar o éter terc-butil metílico e tentar refazê-lo.
6. **`CoroaDoIon`.** Esticar a coroa de 4 a 6 oxigênios e encaixar lítio, sódio ou potássio.

## Decisões
- As proporções da abertura ácida são as do livro para HCl em éter; em base, 0/100 significa produto único.
- No funil, o álcool usa o pKa do etanol, e a partição é ideal (declarado na página).
- O etóxido em 2-octanol via brometo e via tosilato segue a Figura 17.5.
- O carbono terciário não perde CH₃ em nenhuma condição da cena.
- Tamanhos dos íons e das coroas sem escala; os pares íon–coroa são os do livro.

## Questões (5)
1. `multipla`: epóxido em base. 2. `slider`: pH = pKa. 3. `multipla`: PCC. 4. `slider`: número de inversões. 5. `arrastar`: álcool → produto.

## Conceitos novos
`epoxido`, `abertura-de-epoxido`, `fenol`, `alcoxido`, `tosilato`, `oxidacao-de-alcoois`, `pcc`, `sintese-de-williamson`, `eter-coroa`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
