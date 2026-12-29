# Contrato do módulo 6 (Orgânica): alcinos e reações radicalares (`alquinos-e-reacoes-radicalares`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/alquinos-e-reacoes-radicalares.mdx` (`numero: 6`), `src/data/organica-06-alquinos-radicais.json`, `src/lib/organica-06-alquinos-radicais.ts` e `.test.ts`, `src/components/organica-06-alquinos-radicais/`, questões `alquinos-e-reacoes-radicalares-01..05.json`.

## O que não repetir
Ligação tripla e hibridização sp (módulo de estrutura e ressonância); adição de HX e X₂ e hidroboração em alcenos (módulo de alcenos); SN2 e E2 (módulo de substituição). Só o link.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed.: hidratação com Hg²⁺ e tautomeria p. 264–266; hidroboração p. 266–267; Lindlar e calores −176 e −137 kJ/mol p. 268; Li/NH₃ p. 269–270; acidez p. 270–272 (pKa do etino 25, da água 15,7); amônia 36, Apêndice B; alquilação só com haleto primário p. 272–273; energias de ligação Tab. 5.3 p. 156; cadeia radicalar p. 335–336; reatividade 1 : 3,5 : 5 p. 337; bromação > 99% e ΔH −42 e +24 p. 338; NBS p. 339–340; radical alila p. 341. Solomons, 10ª ed., p. 470 (seletividade).

## Cenas e gestos
1. **`DuasCascas` (âncora).** O 4-octino sai do meio e vai para a placa de paládio ou para a cuba azul de amônia. Na placa, os dois H entram pela mesma face: *cis*. Na cuba, o aluno entrega e⁻, H⁺, e⁻, H⁺, e a molécula se dobra para lados opostos: *trans*. Cada passo recusa a peça fora de ordem, com o motivo.
2. **`EnolVira`.** Prever com a etiqueta "OH?" em que carbono o oxigênio entra; derramar o frasco de Hg²⁺/água ou o de borano; puxar o H do oxigênio até o carbono vizinho e ver a carbonila aparecer.
3. **`RoubarProton`.** Levar bases ao H do etino. A balança de pKa pende; só o amideto leva o próton. O acetileto formado se arrasta até um brometo: primário alonga a cadeia, cíclico secundário elimina.
4. **`CadeiaRadicalar`.** Tocar a lâmpada quebra o Cl₂; o radical passa de molécula em molécula e as voltas se contam; juntar dois radicais encerra.
5. **`QuemPerdeOH`.** Prever com um marcador a parte de produto terciário; arrastar Cl• ou Br• até o 2-metilpropano; cem moléculas mostram 35 : 65 ou 99 : 1, com os dois perfis de energia.
6. **`PuxarHidrogenio`.** Puxar cada tipo de H do ciclo-hexeno com um dinamômetro até a ligação ceder (360, 400 ou 445 kJ/mol); o radical alílico se espalha e o Br entra em qualquer ponta.

## Decisões
- Nomes na tela: **alceno** e **alcino** (o slug usa "alquinos"), como no módulo 5.
- Bromação: o livro dá "mais de 99%"; a figura desenha 99 de 100 e diz "mais de 99%".
- Energia de cada passo da cadeia calculada com a Tab. 5.3: +6 e −108 kJ/mol.

## Questões (5)
1. `multipla`: reagente para *trans*-5-deceno. 2. `slider`: % do produto terciário na monocloração do 2-metilbutano. 3. `arrastar`: passo da cadeia → nome. 4. `multipla`: por que NaOH não forma acetileto. 5. `multipla`: produto da hidratação do 1-hexino com Hg²⁺.

## Conceitos novos
`tautomeria-ceto-enolica`, `reducao-de-alcino`, `acetileto`, `reacao-em-cadeia-radicalar`, `seletividade-radicalar`, `radical-alila`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
