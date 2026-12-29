# Contrato do módulo 13 (Orgânica): enóis e enolatos (`enois-enolatos-e-alquilacao-alfa`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/enois-enolatos-e-alquilacao-alfa.mdx` (`numero: 13`), `src/data/organica-13-enois-e-enolatos.json`, `src/lib/organica-13-enois-e-enolatos.ts` e `.test.ts`, `src/components/organica-13-enois-e-enolatos/`, questões `enois-enolatos-e-alquilacao-alfa-01..05.json`.

## O que não repetir
Condensações aldólica e de Claisen, Michael e Robinson (módulo seguinte); Hell–Volhard–Zelinskii (só em desdobramento futuro); mecanismo da SN2.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed. em espanhol: tautomeria, p. 842–844; halogenação, p. 846–848 e 854–855; acidez, p. 849–853; alquilação e sínteses, p. 855–863. Bruice, 3ª ed.: enolato cinético e termodinâmico, p. 467; enol da pentanodiona, p. 484 (exercício 52).

## Cenas e gestos
1. **`DoisLados` (âncora).** Levar uma base larga e fria ou uma pequena e morna a um dos lados da cetona e depois pôr CH₃.
2. **`OHQuePula`.** Levar um H do carbono ao oxigênio da carbonila, na acetona e na 2,4-pentanodiona.
3. **`QuemArranca`.** Levar duas bases a quatro moléculas e contar quantas perdem o H.
4. **`APortaEstreita`.** Mudar bromo e ácido e comparar o tempo da bromação.
5. **`SobEncomenda`.** Escolher o éster e o tamanho da cadeia para atender três pedidos.
6. **`TresIodos`.** Trocar três H por iodo, expulsar o grupo e depois testar três cetonas.

## Decisões
- Endereço da página em português (o plano trazia a palavra em espanhol).
- McMurry não separa cinético de termodinâmico; a cena segue a Bruice. A temperatura de −78 °C com LDA está em McMurry, Cap. 23.
- LDA: pKₐ 40 (aproximado), do próprio McMurry.
- Tempos da porta estreita são ilustrativos; a proporção segue a lei de velocidade.

## Questões (5)
1. `multipla`: enolato cinético. 2. `arrastar`: acidez. 3. `multipla`: bromo. 4. `slider`: malônica. 5. `multipla`: iodofórmio.

## Conceitos novos
`hidrogenio-alfa`, `ion-enolato`, `enolato-cinetico-e-termodinamico`, `halogenacao-alfa`, `sintese-malonica`, `sintese-acetoacetica`, `descarboxilacao`, `reacao-do-halofornio`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
