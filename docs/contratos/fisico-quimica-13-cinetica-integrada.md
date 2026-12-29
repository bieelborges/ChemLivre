# Contrato do módulo 13 (Físico-Química): cinética integrada (`cinetica-integrada-e-mecanismos-complexos`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/cinetica-integrada-e-mecanismos-complexos.mdx` (`numero: 13`), `src/data/fisico-quimica-13-cinetica-integrada.json`, `src/lib/fisico-quimica-13-cinetica-integrada.ts` e `.test.ts`, `src/components/fisico-quimica-13-cinetica-integrada/`, questões `cinetica-integrada-e-mecanismos-complexos-01..05.json`.

## O que não repetir
Colisões, meia-vida e catalisador (cinética introdutória, Química Geral); teoria do estado de transição, colisões e catálise (módulo seguinte); cinética de polimerização (módulo de polímeros); enzimas (Bioquímica).

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed. em inglês: leis integradas, p. 798–803; relaxação, p. 804–806; passos em sequência, p. 811–815; Lindemann, p. 820–821; cadeias e explosões, p. 830–834; fotoquímica, p. 845–848.

## Cenas e gestos
1. **`TresTanques` (âncora).** Ajustar duas torneiras e parar a reação no pico do intermediário.
2. **`EndireitarCurva`.** Esticar o eixo vertical até os pontos formarem uma reta.
3. **`OSalto`.** Aquecer de repente um equilíbrio e marcar o meio do caminho.
4. **`QuebrarOuEsfriar`.** Apertar um gás e ver de quantas energizadas sobra alguma para quebrar.
5. **`EntreDoisLimites`.** Testar pressões de uma mistura de hidrogênio e oxigênio e mapear onde explode.
6. **`QuatroSaidas`.** Mudar a largura das saídas de um estado excitado e repartir cem fótons.

## Decisões
- Constantes, pressões e tempos das cenas são ilustrativos; as equações são as do livro.
- A régua do eixo usa uma família contínua de potências que passa por [A], ln[A] e 1/[A].
- O terceiro limite de explosão fica só no texto.

## Questões (5)
1. `multipla`: ordem dois. 2. `slider`: tempo do pico. 3. `multipla`: estado estacionário. 4. `slider`: relaxação. 5. `slider`: fótons.

## Conceitos novos
`lei-de-velocidade-integrada`, `intermediario-de-reacao`, `aproximacao-do-estado-estacionario`, `metodos-de-relaxacao`, `mecanismo-de-lindemann`, `ramificacao-de-cadeia`, `rendimento-quantico`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
