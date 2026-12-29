# Contrato do módulo 17 (Físico-Química): polímeros (`ciencia-dos-polimeros`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/ciencia-dos-polimeros.mdx` (`numero: 17`), `src/data/fisico-quimica-17-polimeros.json`, `src/lib/fisico-quimica-17-polimeros.ts` e `.test.ts`, `src/components/fisico-quimica-17-polimeros/`, questões `ciencia-dos-polimeros-01..05.json`.

## O que não repetir
Mecanismo do náilon (ácidos carboxílicos); polimerização radicalar (alquenos e radicais); proteínas e ácidos nucleicos (Bioquímica); taticidade e Ziegler–Natta, só citadas no McMurry.

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed.: médias, p. 653–655; novelo, p. 668–671; entropia e força, p. 671–673; Tg e fusão, p. 673–674; etapas, p. 835–836. McMurry, 7ª ed., p. 1215–1218. Tg: Graham, LibreTexts (valores aproximados).

## Cenas e gestos
1. **`AUltimaMao` (âncora).** Arrastar a fração de mãos unidas e ver o tamanho médio das cadeias.
2. **`DuasMedias`.** Levar cadeias curtas e longas a uma amostra e seguir dois ponteiros.
3. **`ONovelo`.** Agitar uma cadeia flexível e mudar o número de elos.
4. **`EsquentarEncolhe`.** Mudar a temperatura de um elástico que segura um peso.
5. **`OMartelo`.** Escolher a temperatura e bater em três plásticos.
6. **`NosQueSeguram`.** Pôr ligações entre três cadeias, puxar a amostra e soltar.

## Decisões
- Tg dos três plásticos vem de fonte on-line, pois os livros do acervo não trazem números; só os valores foram usados, sem texto.
- Martelada: resposta simplificada (rígido × flexível), com aviso.
- Passeio aleatório desenhado no plano; a lei da raiz de N é a mesma.
- Peso do elástico e curso da puxada são ilustrativos.
- O nome Carothers não aparece no trecho lido do Atkins; a equação sim.

## Questões (5)
1. `slider`: grau de polimerização. 2. `multipla`: médias. 3. `slider`: novelo. 4. `multipla`: Tg. 5. `arrastar`: ligações cruzadas.

## Conceitos novos
`grau-de-polimerizacao`, `massa-molar-media-em-numero`, `massa-molar-media-em-massa`, `dispersidade`, `novelo-aleatorio`, `entropia-conformacional`, `elastomero`, `transicao-vitrea`, `ligacao-cruzada`, `termofixo`, `polimero-de-crescimento-em-etapas`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
