# Contrato do módulo 8 (Bioquímica): glicólise, gliconeogênese e pentoses (`glicolise-gliconeogenese-e-pentoses`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-bioquimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/bioquimica/glicolise-gliconeogenese-e-pentoses.mdx` (`numero: 8`), `src/data/bioquimica-08-glicolise-e-pentoses.json`, `src/lib/bioquimica-08-glicolise-e-pentoses.ts` e `.test.ts`, `src/components/bioquimica-08-glicolise-e-pentoses/`, questões `glicolise-gliconeogenese-e-pentoses-01..05.json`.

## O que não repetir
Estrutura dos açúcares (carboidratos); ATP, fosfatos e NAD (bioenergética); ciclo do ácido cítrico (módulo seguinte); glicogênio e hormônios em detalhe (integração do metabolismo).

## Fontes conferidas em 29/12/2026
Lehninger, 7ª ed. em espanhol: passos, p. 534–544; fermentação, p. 552–555; Tabela 14-2, p. 558; gliconeogênese, p. 558–563; pentoses, p. 564–568; frutose 2,6-bisfosfato, p. 591–592.

## Cenas e gestos
1. **`CortarOAcucar` (âncora).** Arrastar o C=O e a tesoura até o açúcar partir em duas metades iguais.
2. **`InvestirEReceber`.** Andar pelos dez passos sobre o gráfico do saldo de ATP e ver a molécula mudar.
3. **`SemOxigenio`.** Pôr glicose na via até o NAD⁺ acabar e levar o piruvato a uma das saídas.
4. **`SubirAsCachoeiras`.** Arrastar o piruvato ladeira acima e pôr o desvio certo em cada queda.
5. **`OFigadoDecide`.** Puxar a glicose do sangue e ver duas rodas opostas trocarem de velocidade.
6. **`TrocarPedacos`.** Mover dois ou três carbonos entre açúcares até transformar 5 + 5 + 5 em 6 + 6 + 3.

## Decisões
- Dez passos numa cena só (saldo), sem lista de estruturas: a química detalhada fica no corte e nos textos.
- Altura da escada com ΔG real de eritrócitos; os passos reversíveis são desenhados planos.
- Os açúcares da cena de troca não mostram grupos OH nem fosfato: contam só carbonos e a posição do C=O.
- Concentrações de substrato da cena do fígado escolhidas para o desenho (campo próprio nos dados).

## Questões (5)
1. `multipla`: por que virar frutose. 2. `slider`: saldo a partir de G6P. 3. `multipla`: lactato. 4. `slider`: ciclo fútil. 5. `arrastar`: necessidade → produto.

## Conceitos novos
`glicolise`, `corte-retroaldolico`, `fosforilacao-no-substrato`, `fermentacao`, `gliconeogenese`, `ciclo-de-substrato`, `frutose-2-6-bisfosfato`, `via-das-pentoses`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
