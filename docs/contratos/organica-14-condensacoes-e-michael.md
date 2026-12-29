# Contrato do módulo 14 (Orgânica): condensações e adição de Michael (`condensacoes-carbonilicas-e-michael`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/condensacoes-carbonilicas-e-michael.mdx` (`numero: 14`), `src/data/organica-14-condensacoes-e-michael.json`, `src/lib/organica-14-condensacoes-e-michael.ts` e `.test.ts`, `src/components/organica-14-condensacoes-e-michael/`, questões `condensacoes-carbonilicas-e-michael-01..05.json`.

## O que não repetir
Formação e escolha do enolato (módulo anterior); escolha entre os dois alvos da enona (aldeídos e cetonas); aldolase (glicólise); roteiro de bancada (aldólica cruzada, no laboratório).

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed. em espanhol: aldólica, p. 877–884; mistas, p. 885–886; intramolecular, p. 886–888; Claisen, p. 888–893; Michael, p. 894–896; Stork, p. 896–898; Robinson, p. 899–900.

## Cenas e gestos
1. **`DoaERecebe` (âncora).** Tirar o H certo de um acetaldeído, levá-lo ao carbono certo do outro e aquecer.
2. **`QuantosProdutos`.** Escolher duas carbonilas e contar os pares doador e receptor possíveis.
3. **`AMordidaDaCobra`.** Levar o carbono 1 ou o 3 à carbonila da outra ponta e ver que anel resiste.
4. **`ATrava`.** Juntar dois ésteres e tirar o H do meio antes que a ligação se desfaça.
5. **`SeisCarbonosUmAnel`.** Atacar a ponta da dupla de uma enona e depois fechar o anel.
6. **`OndeFoiASolda`.** Tocar na ligação C–C que a reação criou em quatro moléculas prontas.

## Decisões
- A cetona é tratada como só doadora na grade; o texto avisa que é simplificação.
- O relógio da trava é recurso de cena; o texto explica o equilíbrio.
- Stork e Dieckmann entram só no aprofundamento.
- A 2,6-heptanodiona aceita duas respostas, por simetria.

## Questões (5)
1. `multipla`: quem ataca. 2. `slider`: quatro produtos. 3. `multipla`: base da Claisen. 4. `slider`: tamanho do anel. 5. `arrastar`: padrões.

## Conceitos novos
`reacao-aldolica`, `condensacao-aldolica`, `aldolica-mista`, `condensacao-de-claisen`, `reacao-de-michael`, `anelacao-de-robinson`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
