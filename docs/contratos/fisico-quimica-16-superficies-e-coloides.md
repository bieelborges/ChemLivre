# Contrato do módulo 16 (Físico-Química): superfícies e coloides (`superficies-interfaces-e-coloides`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/superficies-interfaces-e-coloides.mdx` (`numero: 16`), `src/data/fisico-quimica-16-superficies-e-coloides.json`, `src/lib/fisico-quimica-16-superficies-e-coloides.ts` e `.test.ts`, `src/components/fisico-quimica-16-superficies-e-coloides/`, questões `superficies-interfaces-e-coloides-01..05.json`.

## O que não repetir
Capilaridade e pele da água (forças intermoleculares); isoterma de Langmuir (dinâmica e catálise); peptização (gravimetria); bicamadas (lipídeos). Isoterma BET fica para depois.

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed.: Laplace, p. 643; ângulo de contato, p. 644–645; Kelvin, p. 645; coloides e DLVO, p. 682–684; micelas, p. 685; monocamadas, p. 687–688 e Fig. 19.45, conferida na imagem da página.

## Cenas e gestos
1. **`ORioEOMar` (âncora).** Empurrar uma partícula contra a outra e mudar o sal da água.
2. **`QuantasGotas`.** Pingar três sais em três copos turvos até a água clarear.
3. **`DuasBolhas`.** Mudar o tamanho de uma bolha e abrir a válvula que a liga a outra.
4. **`NascerDaNuvem`.** Escolher o raio de uma gota, soltá-la no ar úmido e testar um grão de poeira.
5. **`OTabuleiro`.** Empurrar uma barreira que comprime um filme de uma molécula de espessura.
6. **`AGotaSeEspalha`.** Levar porções de sabão e depois óleo a uma gota sobre uma folha encerada.

## Decisões
- Constantes A e B da curva DLVO, limite do empurrão e concentração das gotas são ilustrativos; a espessura da dupla camada é calculada (eq. 19.46).
- Schulze–Hardy é representada só pela força iônica, com aviso.
- Os números do sabão são ilustrativos; o ângulo segue a relação do livro.
- Isotermas dos filmes lidas da figura do livro.

## Questões (5)
1. `multipla`: foz do rio. 2. `slider`: Laplace. 3. `multipla`: gota que evapora. 4. `slider`: moléculas por cm². 5. `arrastar`: destino do sabão.

## Conceitos novos
`dupla-camada-eletrica`, `potencial-zeta`, `teoria-dlvo`, `regra-de-schulze-hardy`, `equacao-de-laplace`, `equacao-de-kelvin`, `monocamada`, `pressao-superficial`, `micela`, `concentracao-micelar-critica`, `angulo-de-contato`, `suspensao-coloidal`, `tensao-superficial`, `forca-ionica`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
