# Contrato do módulo 11 (Química Geral): pilhas e eletrólise (`eletroquimica-pilhas-e-eletrolise`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/quimica-geral/eletroquimica-pilhas-e-eletrolise.mdx` (`numero: 11`), `src/data/quimica-geral-11-pilhas-e-eletrolise.json`, `src/lib/quimica-geral-11-pilhas-e-eletrolise.ts` e `.test.ts`, `src/components/quimica-geral-11-pilhas-e-eletrolise/`, questões `eletroquimica-pilhas-e-eletrolise-01..05.json`.

## O que não repetir
Diagramas de Latimer, Frost e Pourbaix (Inorgânica, redox); equação de Nernst e eletrodos de medida (Instrumental, potenciometria); cinética de eletrodo e corrosão (Físico-Química); balanceamento redox (reações em solução).

## Fontes conferidas em 29/12/2026
Atkins e Jones, Princípios de Química: pilha, p. 607–610; potenciais, p. 614–615; eletrólise, p. 629–634. Brady e Humiston, vol. 2: bateria de chumbo, p. 632–633.

## Cenas e gestos
1. **`MontarPilha` (âncora).** Encaixar o fio com a lâmpada e a ponte salina.
2. **`CaboDeGuerra`.** Levar dois metais aos copos e ler a tensão entre eles.
3. **`SeisEmFila`.** Encaixar células de 2 V em série e desvirar a que veio ao contrário.
4. **`EmpurrarDeVolta`.** Aumentar a tensão de uma fonte ligada contra a pilha, passando por 1,10 V.
5. **`FilaDoCatodo`.** Abaixar o potencial do cátodo e ver a ordem em que íons e água recebem elétrons.
6. **`TresTanques`.** Fazer passar elétrons por três banhos ligados em fila e contar os átomos.

## Decisões
- Página impressa do Atkins = página do PDF + 382.
- Endereço da página corrigido em relação ao plano, que trazia erro de digitação.
- Fonte contra a pilha: corrente proporcional à diferença de tensão, só para mostrar o sentido.
- Fila do cátodo com íons a 1 mol/L e água em pH 7; sobrepotencial explicado no texto.
- Avisos de segurança sobre recarga de pilhas e ácido de bateria.

## Questões (5)
1. `multipla`: ferro e prata. 2. `slider`: zinco e chumbo. 3. `multipla`: cátodo na recarga. 4. `slider`: cobre depositado. 5. `arrastar`: ordem de deposição.

## Conceitos novos
`pilha-galvanica`, `anodo-e-catodo`, `ponte-salina`, `potencial-de-celula`, `eletrolise`, `sobrepotencial`, `leis-de-faraday-eletrolise`, `potencial-padrao-de-reducao`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
