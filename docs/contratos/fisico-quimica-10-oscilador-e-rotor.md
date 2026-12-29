# Contrato do módulo 10 (Físico-Química): oscilador, rotor e espectro rovibracional (`oscilador-harmonico-rotor-e-rovibracional`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/oscilador-harmonico-rotor-e-rovibracional.mdx` (`numero: 10`), `src/data/fisico-quimica-10-oscilador-e-rotor.json`, `src/lib/fisico-quimica-10-oscilador-e-rotor.ts` e `.test.ts`, `src/components/fisico-quimica-10-oscilador-e-rotor/`, questões `oscilador-harmonico-rotor-e-rovibracional-01..05.json`.

## O que não repetir
Interferômetro, ATR, Raman e efeito da massa na banda (infravermelho e Raman, Instrumental); orbitais atômicos; simetria dos modos.

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed. em inglês: oscilador, p. 290–297; rotor, p. 443–448; Boltzmann e vibração, p. 455; Morse e Birge–Sponer, p. 455–457; ramos, p. 457–459; Tabela 13.2, p. 1013.

## Cenas e gestos
1. **`AlemDoLimite` (âncora).** Baixar o nível de vibração até zero e ver a ligação continuar tremendo.
2. **`EntortarOPoco`.** Puxar a parede direita da parábola até a forma real e ver os degraus encolherem.
3. **`SomarDegraus`.** Subir o HgH um nível por vez, somando os fótons, até a ligação romper.
4. **`MedirSemRegua`.** Esticar a ligação até as linhas calculadas caírem sobre as medidas.
5. **`QuemGiraQuanto`.** Aquecer o gás e ver em que nível de rotação há mais moléculas.
6. **`DoisRamos`.** Levar moléculas do andar v = 0 ao v = 1 e descobrir quais saltos valem.

## Decisões
- Curva de Morse do HCl construída com ν̃ e D₀ da tabela; o valor de xₑ não foi lido no livro e a página avisa.
- Espectro mostrado em distância ao centro da banda, sem o valor absoluto, porque ν̃ da tabela é o harmônico.
- Os níveis de rotação dos dois andares são desenhados lado a lado, não em escala de energia.
- Lotação calculada com os 26 primeiros níveis; a figura mostra até J = 10.

## Questões (5)
1. `multipla`: ponto zero. 2. `slider`: 2B. 3. `multipla`: DCl. 4. `multipla`: buraco central. 5. `arrastar`: medida → informação.

## Conceitos novos
`oscilador-harmonico`, `limite-classico`, `curva-de-morse`, `anarmonicidade`, `rotor-rigido`, `constante-rotacional`, `regra-de-selecao`, `ramos-p-e-r`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
