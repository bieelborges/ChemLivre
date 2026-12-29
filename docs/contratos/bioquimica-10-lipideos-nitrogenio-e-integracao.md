# Contrato do módulo 10 (Bioquímica): metabolismo de lipídeos, nitrogênio e integração (`metabolismo-de-lipideos-nitrogenio-e-integracao`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-bioquimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/bioquimica/metabolismo-de-lipideos-nitrogenio-e-integracao.mdx` (`numero: 10`), `src/data/bioquimica-10-lipideos-nitrogenio-e-integracao.json`, `src/lib/bioquimica-10-lipideos-nitrogenio-e-integracao.ts` e `.test.ts`, `src/components/bioquimica-10-lipideos-nitrogenio-e-integracao/`, questões `metabolismo-de-lipideos-nitrogenio-e-integracao-01..05.json`.

## O que não repetir
Biossíntese passo a passo de ácidos graxos, colesterol e eicosanoides; degradação aminoácido a aminoácido; cascatas de sinalização; conselhos de dieta.

## Fontes conferidas em 29/12/2026
Lehninger, 7ª ed. em espanhol: carnitina, p. 650–652; β-oxidação, p. 653–657; corpos cetônicos, p. 667–668; transaminação, p. 677–679; ureia, p. 681–687; hormônios, p. 922–926; jejum, p. 927–929.

## Cenas e gestos
1. **`CorteDeDoisEmDois` (âncora).** Levar FAD, água, NAD⁺ e CoA ao carbono 3, na ordem certa, e depois puxar as outras voltas.
2. **`PassaporteCarnitina`.** Trocar CoA por carnitina para atravessar a membrana e depois travar a enzima com malonil-CoA.
3. **`GanchoDeNitrogenio`.** Levar aminoácidos ao gancho da enzima e entregar o nitrogênio ao α-cetoglutarato.
4. **`MontarUreia`.** Montar a ureia no braço da ornitina, escolhendo a origem de cada nitrogênio.
5. **`DoisHormonios`.** Tirar a glicose da faixa com refeição ou horas de jejum e trazê-la de volta.
6. **`DespensaDoCorpo`.** Arrastar o relógio do jejum e ver as três reservas e o combustível do cérebro.

## Decisões
- Primeiro corte à mão, com a ordem descoberta por tentativa; os outros por tração.
- Ciclo da ureia em três gestos; o argininossuccinato fica no texto.
- Glicose do sangue por degraus, sem número inventado; só a faixa e o limite do livro.
- Consumo diário no jejum ajustado aos três meses do livro, com 90% de gordura; declarado como modelo.
- Setas do cérebro ilustrativas.

## Questões (5)
1. `multipla`: cortes. 2. `slider`: ATP do estearoil. 3. `arrastar`: ordem. 4. `multipla`: nitrogênios da ureia. 5. `multipla`: corpos cetônicos.

## Conceitos novos
`beta-oxidacao`, `lancadeira-da-carnitina`, `transaminacao`, `piridoxal-fosfato`, `ciclo-da-ureia`, `corpos-cetonicos`, `insulina`, `glucagon`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
