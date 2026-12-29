# Contrato do módulo 16 (Orgânica): grupos protetores e retrossíntese (`grupos-protetores-e-retrossintese`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/grupos-protetores-e-retrossintese.mdx` (`numero: 16`), `src/data/organica-16-protecao-e-retrossintese.json`, `src/lib/organica-16-protecao-e-retrossintese.ts` e `.test.ts`, `src/components/organica-16-protecao-e-retrossintese/`, questões `grupos-protetores-e-retrossintese-01..05.json`.

## O que não repetir
Formação do acetal (aldeídos e cetonas); mecanismos de Claisen e Michael (condensações); benzil e outros protetores fora do acervo; síntese em fase sólida.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed.: retrossíntese, p. 275–278; Grignard em álcoois, p. 616; TMS, p. 626–628; acetal, p. 717–719; aspártico, p. 1026; Boc e éster, p. 1034–1035.

## Cenas e gestos
1. **`OCapuz` (âncora).** Levar quatro frascos a uma molécula, na ordem que salva o reagente de Grignard.
2. **`CadaCapuzUmaChave`.** Levar fluoreto, ácido ou base a uma molécula com quatro grupos cobertos.
3. **`DeTrasParaAFrente`.** Escolher, a cada passo, a molécula que vinha antes do alvo.
4. **`ATesoura`.** Cortar ligações de um álcool terciário e ler os dois reagentes de cada corte.
5. **`OsSinaisCasam`.** Mudar a distância entre duas carbonilas, cortar e comparar os sinais das pontas.
6. **`FilaOuRamos`.** Cortar uma molécula de oito peças, em qualquer ordem, e ver quanto material sobra.

## Decisões
- O ácido forte abre silício, acetal e Boc, e poupa o éster, como na síntese do dipeptídeo do livro.
- Rendimento de 80% por etapa é ilustrativo.
- Umpolung é explicado por casos do McMurry (Grignard e bromoacetato), pois o acervo não traz o termo.

## Questões (5)
1. `multipla`: por que proteger. 2. `arrastar`: chaves. 3. `slider`: três cortes. 4. `multipla`: posição 1,4. 5. `slider`: rendimento em fila.

## Conceitos novos
`grupo-protetor`, `eter-silil`, `protecao-ortogonal`, `retrossintese`, `desconexao`, `umpolung`, `sintese-convergente`, `acetal`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
