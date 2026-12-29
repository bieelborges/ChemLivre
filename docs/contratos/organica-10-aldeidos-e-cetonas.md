# Contrato do módulo 10 (Orgânica): aldeídos e cetonas (`aldeidos-e-cetonas-adicao-nucleofilica`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/aldeidos-e-cetonas-adicao-nucleofilica.mdx` (`numero: 10`), `src/data/organica-10-aldeidos-e-cetonas.json`, `src/lib/organica-10-aldeidos-e-cetonas.ts` e `.test.ts`, `src/components/organica-10-aldeidos-e-cetonas/`, questões `aldeidos-e-cetonas-adicao-nucleofilica-01..05.json`.

## O que não repetir
Substituição em ácidos e derivados (módulo seguinte); enolatos, aldol e Michael; proteção em sínteses longas (grupos protetores).

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed. em espanhol: oxidação, p. 701; ataque e reatividade, p. 702–704; hidratos, p. 705–707; Grignard, p. 709; iminas e enaminas, p. 710–714; acetais, p. 717–719; Wittig, p. 720–722; adição conjugada, p. 725–729.

## Cenas e gestos
1. **`AnguloDeAtaque` (âncora).** Levar o nucleófilo até o carbono por um caminho livre.
2. **`MergulharNaAgua`.** Trocar os vizinhos do C=O por H, CH₃ ou CCl₃ e ver quanto vira hidrato.
3. **`NemAcidoNemBase`.** Arrastar o pH até a formação da imina ficar mais rápida.
4. **`TirarAAgua`.** Pôr ácido e mover gotas de água para levar o equilíbrio de um lado a outro.
5. **`DuplaNoLugar`.** Levar um ilureto ou um Grignard até a ciclo-hexanona e comparar os produtos.
6. **`DoisAlvos`.** Levar três reagentes ao carbono 2 ou ao 4 de uma enona.

## Decisões
- Ângulo: o livro dá 75° com o plano; a página usa 105° do oxigênio e não cita Bürgi–Dunitz com 107°, que não está no livro.
- Folga de 15° na âncora: escolha do desenho.
- Acetaldeído sem porcentagem: o livro só dá a tendência.
- Equilíbrio do acetal com K = 1: ilustrativo, e a página avisa.

## Questões (5)
1. `multipla`: ataque no plano. 2. `arrastar`: reatividade. 3. `multipla`: enamina. 4. `multipla`: acetal. 5. `multipla`: cuprato.

## Conceitos novos
`adicao-nucleofilica-a-carbonila`, `hidrato-de-carbonila`, `imina`, `enamina`, `acetal`, `hemiacetal`, `reacao-de-wittig`, `adicao-conjugada`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
