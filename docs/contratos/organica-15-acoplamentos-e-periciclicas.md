# Contrato do módulo 15 (Orgânica): paládio e pericíclicas (`acoplamentos-de-paladio-e-periciclicas`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/acoplamentos-de-paladio-e-periciclicas.mdx` (`numero: 15`), `src/data/organica-15-acoplamentos-e-periciclicas.json`, `src/lib/organica-15-acoplamentos-e-periciclicas.ts` e `.test.ts`, `src/components/organica-15-acoplamentos-e-periciclicas/`, questões `acoplamentos-de-paladio-e-periciclicas-01..05.json`.

## O que não repetir
Contagem de elétrons dos ciclos (Inorgânica); Diels–Alder com substituintes (conjugação); metátese; química de Buchwald–Hartwig.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed.: cuprato, p. 346–348; Diels–Alder e endo, p. 492–497; pericíclicas, p. 1178–1196. Acoplamentos: Shea, LibreTexts, 2.2 (CC BY 4.0), porque os livros do acervo não os tratam.

## Cenas e gestos
1. **`AMesaDePaladio` (âncora).** Levar um haleto, uma base e um composto de boro a um átomo de paládio, na ordem certa.
2. **`AlcenoNaMesa`.** Soltar o par anel e paládio sobre a dupla e escolher o H que sai.
3. **`GirarAsPontas`.** Girar as duas pontas de um trieno ou dieno, com calor ou luz, até cores iguais se encontrarem.
4. **`FaceAFace`.** Descer um alceno sobre um dieno ou outro alceno, com calor ou luz.
5. **`PorBaixo`.** Virar o anidrido maleico e subi-lo até o ciclopentadieno.
6. **`TresETres`.** Tocar na ligação que se rompe e levar uma ponta da molécula à outra.

## Decisões
- Paládio sem ligantes no desenho, avisado no texto.
- Lóbulos calculados pelos coeficientes de Hückel; só as pontas contam.
- Dieno com calor: o texto avisa que na prática se vê a abertura.
- Endo e exo em vista de perfil.

## Questões (5)
1. `multipla`: base de Suzuki. 2. `arrastar`: parceiros. 3. `multipla`: octatrieno. 4. `multipla`: dois alcenos. 5. `slider`: pares no Cope.

## Conceitos novos
`acoplamento-cruzado`, `reacao-de-suzuki`, `transmetalacao`, `reacao-de-heck`, `reacao-periciclica`, `orbitais-de-fronteira`, `reacao-eletrociclica`, `conrotatorio-e-disrotatorio`, `cicloadicao`, `endo-e-exo`, `rearranjo-sigmatropico`, `homo-lumo`, `diels-alder`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
