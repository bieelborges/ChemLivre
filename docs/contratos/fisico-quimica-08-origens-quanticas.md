# Contrato do módulo 8 (Físico-Química): origens da mecânica quântica (`origens-e-postulados-quanticos`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/origens-e-postulados-quanticos.mdx` (`numero: 8`), `src/data/fisico-quimica-08-origens-quanticas.json`, `src/lib/fisico-quimica-08-origens-quanticas.ts` e `.test.ts`, `src/components/fisico-quimica-08-origens-quanticas/`, questões `origens-e-postulados-quanticos-01..05.json`.

## O que não repetir
Espectro de linhas do hidrogênio e modelos atômicos (Química Geral), absorção de luz (Análise Instrumental), capacidade calorífica (primeira lei). A partícula na caixa fica para o módulo seguinte.

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed. em inglês: corpo negro, p. 245–247; capacidade calorífica, p. 247–249; fóton e efeito fotoelétrico, p. 250–252; de Broglie, p. 252–253; Schrödinger, p. 254–255; Born, p. 256–257; normalização, p. 258; funções aceitáveis, p. 260; incerteza, p. 269–272; postulados, p. 272; dados de Wien, p. 275.
CRC Handbook: função trabalho, seção 12; rede do ouro, seção 4.

## Cenas e gestos
1. **`FornoComFuro` (âncora).** Puxar a temperatura do forno e o tamanho do pacote de energia, de zero a hν, até a curva teórica cair sobre a medida.
2. **`LuzNaPlaca`.** Puxar a cor e a intensidade da luz e trocar a placa de metal; elétrons saem ou não, e cada metal desenha sua reta.
3. **`AneisDeEletrons`.** Aumentar a tensão do canhão e ver os anéis encolherem; trocar o elétron por uma bola de tênis.
4. **`CacarOEletron`.** Levar um detector sobre a onda e medir 300 vezes; comparar as contagens com ψ².
5. **`ApertarOPacote`.** Apertar as paredes em torno de um elétron e ver a faixa de velocidades se alargar.
6. **`CosturarAOnda`.** Unir as pontas de uma função, alisar a emenda e ajustar o tamanho até a área de ψ² valer 1.

## Decisões
- O tamanho do pacote varia de 0 a hν: em zero, a fórmula de Planck vira a de Rayleigh–Jeans.
- Cada curva do forno está na escala do seu próprio pico; a cor do furo é aproximada.
- Funções trabalho de amostras policristalinas, uma por metal.
- Tensão até 60 mil volts sem correção relativística (erro menor que 3%).
- A onda da cena de Born é inventada, com um lobo negativo de propósito.
- O elétron em 2a₀ dá 547 km/s na conta; o livro arredonda para 500.

## Questões (5)
1. `multipla`: vermelho forte × violeta fraco. 2. `slider`: energia do elétron. 3. `slider`: λ com tensão quádrupla. 4. `multipla`: ψ negativa. 5. `arrastar`: experimento → ideia.

## Conceitos novos
`corpo-negro`, `quantizacao-de-energia`, `foton`, `efeito-fotoeletrico`, `funcao-trabalho`, `relacao-de-de-broglie`, `interpretacao-de-born`, `principio-da-incerteza`, `funcao-de-onda`, `normalizacao`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
