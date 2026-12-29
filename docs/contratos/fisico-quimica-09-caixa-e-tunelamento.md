# Contrato do módulo 9 (Físico-Química): partícula na caixa e tunelamento (`particula-na-caixa-e-tunelamento`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/particula-na-caixa-e-tunelamento.mdx` (`numero: 9`), `src/data/fisico-quimica-09-caixa-e-tunelamento.json`, `src/lib/fisico-quimica-09-caixa-e-tunelamento.ts` e `.test.ts`, `src/components/fisico-quimica-09-caixa-e-tunelamento/`, questões `particula-na-caixa-e-tunelamento-01..05.json`.

## O que não repetir
Origens e postulados (módulo anterior); cor de polienos (conjugação); vibração e rotação (módulo seguinte); efeito isotópico em detalhe (cinética).

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed. em inglês: caixa, p. 278–280; ponto zero e β-caroteno, p. 281; probabilidade e correspondência, p. 282; duas dimensões, p. 283–286; túnel, p. 286–288; microscopia, p. 289–290.
CODATA: massas do próton e do dêuteron.

## Cenas e gestos
1. **`OndaQueCabe` (âncora).** Puxar a energia até a ponta da onda cair no zero da parede; cada acerto vira um degrau.
2. **`ApertarMudaACor`.** Encolher a caixa e ver o salto entre níveis mudar de infravermelho a violeta.
3. **`OndeElaFica`.** Subir n de 1 a 30 e comparar a mancha do elétron com uma bola que vai e volta.
4. **`PlacaQuadrada`.** Puxar o canto de uma placa e ver dois níveis iguais se separarem.
5. **`AtravessarOMuro`.** Afinar uma barreira e trocar elétron por próton e dêuteron para ver a chance de atravessar.
6. **`AgulhaDeStm`.** Regular a altura de uma ponta e varrer uma fila de átomos lendo a corrente.

## Decisões
- O livro escreve L = 0,294 nm para o β-caroteno, mas a conta e as 21 ligações de 140 pm pedem 2,94 nm: usado 2,94.
- A página diz com clareza que o modelo erra a cor do β-caroteno.
- O salto 1 → 2 cobre o visível entre 0,60 e 0,80 nm; a faixa da alça foi escolhida para isso.
- Barreira com E = 1 eV e V = 3 eV; T pela equação 9.20a.
- No microscópio, a corrente soma uma janela de 0,15 nm sob a ponta; valores relativos.

## Questões (5)
1. `multipla`: ponto zero. 2. `slider`: salto 2 → 3. 3. `slider`: L pela metade. 4. `multipla`: H por D. 5. `arrastar`: observação → ideia.

## Conceitos novos
`particula-na-caixa`, `numero-quantico`, `no-da-funcao-de-onda`, `energia-de-ponto-zero`, `principio-da-correspondencia`, `degenerescencia`, `tunelamento`, `microscopia-de-tunelamento`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
