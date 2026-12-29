# Contrato do módulo 17 (Orgânica): elucidação por UV, infravermelho e massas (`elucidacao-uv-iv-e-espectrometria-de-massas`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/elucidacao-uv-iv-e-espectrometria-de-massas.mdx` (`numero: 17`), `src/data/organica-17-uv-iv-e-massas.json`, `src/lib/organica-17-uv-iv-e-massas.ts` e `.test.ts`, `src/components/organica-17-uv-iv-e-massas/`, questões `elucidacao-uv-iv-e-espectrometria-de-massas-01..05.json`.

## O que não repetir
Instrumentos de IV e Raman (Instrumental); electrospray (cromatografia líquida); cor por conjugação (conjugação); RMN (módulo seguinte).

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed.: insaturação, p. 174–175; massas, p. 409–417; IV, p. 422–429; isótopos e regra do N, p. 434–435; UV, p. 500–503. Fig. 12.4 e Tabela 14.2 conferidas na imagem.

## Cenas e gestos
1. **`OIma` (âncora).** Tocar em ligações do hexano ionizado e ver em que massa cai cada pedaço.
2. **`OsPares`.** Montar uma molécula com cloro ou bromo até reproduzir os picos de um frasco.
3. **`FaltamHidrogenios`.** Engrossar ligações ou fechar um anel até a fórmula bater.
4. **`AProcura`.** Prever onde cada ligação absorve e soltar o marcador para conferir.
5. **`ACarbonilaAfina`.** Trocar os vizinhos de uma C=O para levar a banda a um número pedido.
6. **`OBraco`.** Cortar ao lado de uma C=O ou levar um hidrogênio até o oxigênio.
7. **`DuplasJuntas`.** Mudar uma dupla de lugar num anel até o espectro de UV coincidir.

## Decisões
- Sete cenas, porque o plano pede UV, infravermelho e massas.
- Hexano: só os quatro fragmentos da Fig. 12.5 e o íon molecular (14%, lido da figura).
- Larguras e profundidades das bandas de IV são ilustrativas; posições vêm do livro.
- 2-pentanona: sem alturas, porque a fonte não as dá.

## Questões (5)
1. `multipla`: bromo. 2. `slider`: insaturação. 3. `arrastar`: bandas. 4. `multipla`: isômeros. 5. `slider`: McLafferty.

## Conceitos novos
`ion-molecular`, `pico-base`, `padrao-isotopico`, `regra-do-nitrogenio`, `deficiencia-de-hidrogenio`, `numero-de-onda`, `regiao-de-impressao-digital`, `clivagem-alfa`, `rearranjo-de-mclafferty`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
