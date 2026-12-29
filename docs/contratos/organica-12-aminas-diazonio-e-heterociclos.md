# Contrato do módulo 12 (Orgânica): aminas, diazônio e heterociclos (`aminas-diazonio-e-heterociclos`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/aminas-diazonio-e-heterociclos.mdx` (`numero: 12`), `src/data/organica-12-aminas-diazonio-e-heterociclos.json`, `src/lib/organica-12-aminas-diazonio-e-heterociclos.ts` e `.test.ts`, `src/components/organica-12-aminas-diazonio-e-heterociclos/`, questões `aminas-diazonio-e-heterociclos-01..05.json`.

## O que não repetir
Contagem de elétrons e regra de Hückel (conjugação e aromaticidade); mecanismo da imina (aldeídos e cetonas); síntese de peptídeos; roteiro de laboratório com sais de diazônio.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed. em espanhol: inversão, p. 919–920; basicidade, p. 921–926; sínteses, p. 928–935; diazônio, p. 941–945; heterociclos, p. 945–951.

## Cenas e gestos
1. **`QuemPegaPrimeiro` (âncora).** Acidificar a água e ver a ordem em que quatro nitrogênios pegam H⁺.
2. **`GuardaChuva`.** Empurrar o nitrogênio através do plano dos três grupos e depois tentar com carbono.
3. **`PararNaPrimeira`.** Pôr cadeias com bromo num frasco de amônia e num de azida, e depois reduzir.
4. **`OAndaime`.** Escolher a ordem de três reagentes para chegar ao 3,5-dibromotolueno.
5. **`FazerCorante`.** Levar o sal de diazônio a quatro anéis e descobrir quais formam corante.
6. **`CacaAosBasicos`.** Levar H⁺ aos nitrogênios de imidazol, quinolina, indol e purina.

## Decisões
- Quatro cadeias no frasco de amônia, repartidas como no livro (45% e 43%).
- Rota do 3,5-dibromotolueno como quebra-cabeça de ordem.
- Cores dos corantes por comprimento de onda, aproximadas.
- Avisos de segurança sobre azidas e sais de diazônio; sem quantidades nem procedimento.

## Questões (5)
1. `arrastar`: basicidade. 2. `multipla`: p-nitroanilina. 3. `multipla`: octilamina. 4. `slider`: purina. 5. `arrastar`: ordem dos reagentes.

## Conceitos novos
`basicidade-de-aminas`, `inversao-do-nitrogenio`, `sintese-por-azida`, `aminacao-redutiva`, `sal-de-diazonio`, `reacao-de-sandmeyer`, `composto-azo`, `heterociclo-aromatico`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
