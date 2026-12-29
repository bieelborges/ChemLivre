# Contrato do módulo 6 (Bioquímica): ácidos nucleicos (`acidos-nucleicos-e-quimica-da-informacao`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-bioquimica-mapa-mestre.md` e `docs/planos/PLANO_BIOQUIMICA.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/bioquimica/acidos-nucleicos-e-quimica-da-informacao.mdx` (`numero: 6`), `src/data/bioquimica-06-acidos-nucleicos.json`, `src/lib/bioquimica-06-acidos-nucleicos.ts` e `.test.ts`, `src/components/bioquimica-06-acidos-nucleicos/`, questões `acidos-nucleicos-e-quimica-da-informacao-01..05.json`.

## O que não repetir
Ligação de hidrogênio (água e tampões), aromaticidade das bases (conjugação e aromaticidade), tautomeria (alcinos), lei de Beer (Análise Instrumental). Só o link.

## Fontes conferidas em 29/12/2026
Lehninger, 7ª ed. (espanhol): hidrólise do RNA, p. 285; empilhamento e 260 nm, p. 286; pares e ligações de hidrogênio, p. 287–288; Chargaff, p. 287–288; hélice de 10,5 pares e 36 Å por volta, p. 288–289; formas A, B e Z, p. 290; desnaturação e *t*m, p. 296–298; exemplo das bactérias X e Y, p. 298; desaminação e timina, p. 298–299; PCR, p. 300–301; Sanger, p. 303–304; replicação semiconservativa, p. 980–982.
Marmur e Doty, *J. Mol. Biol.* 5, 1962, p. 109–118: *T*m = 69,3 + 0,41 (G+C), em NaCl 0,15 M e citrato 0,015 M; com pouco sal (fosfato 0,01 M), reta paralela 20 °C abaixo.

## Cenas e gestos
1. **`MontarHelice` (âncora).** Encaixar bases numa fita: pinos e furos das ligações de hidrogênio e largura do par decidem. Depois, torcer a escada até virar hélice, com os dois sulcos.
2. **`DerreterODNA`.** Fincar uma bandeira na temperatura prevista e aquecer: a fita abre primeiro onde há A e T, e a absorbância em 260 nm sobe. Trocar o DNA; diluir o sal.
3. **`OHqueCorta`.** Levar HO⁻ ao RNA e ao DNA; puxar o O⁻ até o fósforo: só o RNA se parte.
4. **`CiclosDePCR`.** Mover o tubo entre três blocos; as cópias dobram e as fitas originais continuam sendo duas.
5. **`LerOGel`.** Aplicar quatro tubos no gel e ler as faixas de baixo para cima.
6. **`PorQueTimina`.** A citosina perde NH₃ e vira uracila; achar o erro num DNA com T e num DNA com U.

## Decisões
- As ligações de hidrogênio são mostradas como escolha do par; a estabilidade vem do empilhamento e dos cátions (p. 289). A tela separa as duas coisas.
- A largura da transição e a altura do salto de absorbância são ilustrativas; *T*m é a de Marmur e Doty.
- PCR sem temperaturas em número: o livro não as traz no texto.

## Questões (5)
1. `multipla`: qual DNA é da bactéria termófila. 2. `slider`: porcentagem de G a partir de A. 3. `multipla`: por que a base corta RNA e não DNA. 4. `slider`: cópias após 10 ciclos. 5. `arrastar`: técnica ou fenômeno → princípio.

## Conceitos novos
`pareamento-de-bases`, `empilhamento-de-bases`, `temperatura-de-fusao-do-dna`, `efeito-hipercromico`, `pcr`, `sequenciamento-de-sanger`, `replicacao-semiconservativa`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
