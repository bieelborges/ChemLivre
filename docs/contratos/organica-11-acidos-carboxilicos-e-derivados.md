# Contrato do módulo 11 (Orgânica): ácidos carboxílicos e derivados (`acidos-carboxilicos-e-derivados-acilicos`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/acidos-carboxilicos-e-derivados-acilicos.mdx` (`numero: 11`), `src/data/organica-11-acidos-carboxilicos-e-derivados.json`, `src/lib/organica-11-acidos-carboxilicos-e-derivados.ts` e `.test.ts`, `src/components/organica-11-acidos-carboxilicos-e-derivados/`, questões `acidos-carboxilicos-e-derivados-acilicos-01..05.json`.

## O que não repetir
Ataque à carbonila e adição (aldeídos e cetonas); enolatos e Claisen; peso molecular de polímeros (Físico-Química); esterificação na bancada.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed. em espanhol: acidez, p. 756–760; escada, p. 789–792; SOCl₂ e Fischer, p. 794–797; saponificação, p. 809–811; amidas, p. 813–814; polímeros, p. 818–821; penicilina, p. 824–825.

## Cenas e gestos
1. **`EscadaDosDerivados` (âncora).** Levar o grupo acila da amida ao éster, descobrindo que não se sobe direto.
2. **`QuemSai`.** Puxar para fora do intermediário o grupo que aceita sair.
3. **`OndeCorta`.** Pôr a tesoura na ligação que se rompe e conferir pela marca de oxigênio 18.
4. **`CloroQueAnda`.** Pendurar um cloro nos carbonos 4, 3 e 2 e ver a acidez mudar.
5. **`AnelApertado`.** Levar penicilinas às enzimas que costuram a parede da bactéria.
6. **`FioDeNailon`.** Juntar diácidos e diaminas pelas pontas até formar um fio só.

## Decisões
- A meta da âncora é amida → éster, que exige passar pelo ácido e pelo cloreto.
- A hidrólise de amida aparece como um passo, com o aviso de que pede condições fortes.
- Marca de ¹⁸O: as duas experiências do livro.
- Parede da bactéria e enzimas em desenho esquemático.

## Questões (5)
1. `multipla`: escada. 2. `arrastar`: ordem. 3. `multipla`: mão única. 4. `slider`: pKₐ. 5. `multipla`: Grignard em éster.

## Conceitos novos
`derivado-de-acido`, `substituicao-nucleofilica-acila`, `intermediario-tetraedrico`, `cloreto-de-acila`, `esterificacao-de-fischer`, `saponificacao`, `beta-lactama`, `polimero-de-crescimento-em-etapas`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
