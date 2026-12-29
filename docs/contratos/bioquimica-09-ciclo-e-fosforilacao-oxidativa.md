# Contrato do módulo 9 (Bioquímica): ciclo do ácido cítrico e fosforilação oxidativa (`ciclo-do-acido-citrico-e-fosforilacao-oxidativa`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-bioquimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/bioquimica/ciclo-do-acido-citrico-e-fosforilacao-oxidativa.mdx` (`numero: 9`), `src/data/bioquimica-09-ciclo-e-fosforilacao-oxidativa.json`, `src/lib/bioquimica-09-ciclo-e-fosforilacao-oxidativa.ts` e `.test.ts`, `src/components/bioquimica-09-ciclo-e-fosforilacao-oxidativa/`, questões `ciclo-do-acido-citrico-e-fosforilacao-oxidativa-01..05.json`.

## O que não repetir
Tabela de potenciais (bioenergética); oxidação de gorduras e aminoácidos (módulo seguinte); fotossíntese; ciclo do glioxilato em detalhe.

## Fontes conferidas em 29/12/2026
Lehninger, 7ª ed. em espanhol: piruvato desidrogenase, p. 619–622; ciclo, p. 622–636; inibidores, p. 713–715; prótons, p. 721–722; acoplamento, p. 726–727; motor, p. 727–733; estequiometria, p. 734–735; gordura marrom, p. 740–741.

## Cenas e gestos
1. **`BracoQueBalanca` (âncora).** Levar o braço da enzima de E1 a E2 e a E3, carregando acetil e elétrons.
2. **`SegueOCarbono`.** Girar a roda do ciclo por duas voltas e ver quais carbonos saem.
3. **`BombearProtons`.** Puxar elétrons do NADH e do succinato até o O₂, contando prótons.
4. **`OndeEntupiu`.** Ler quais transportadores ficaram cheios e pôr a rolha no lugar certo.
5. **`MotorDeAtp`.** Girar o eixo da ATP sintase nos dois sentidos.
6. **`QueimarSemProduzir`.** Pingar frascos numa câmara com mitocôndrias e separar respiração de síntese.

## Decisões
- Carbonos seguidos por regra própria (posição de cada átomo), conferida com a p. 631 e com o acetato marcado da p. 632.
- Na 2ª volta usa-se uma das duas orientações equivalentes do succinato; o resultado (sai um carbono do acetil) é o mesmo nas duas.
- ΔG′° da fumarase: −3,8 kJ/mol; a digitalização lê −23,8, erro de leitura da seta.
- Força próton-motriz: 19 kJ/mol, valor do exemplo do livro.
- Curvas da câmara sem escala.

## Questões (5)
1. `slider`: ATP por acetil. 2. `multipla`: ¹⁴C. 3. `arrastar`: venenos. 4. `multipla`: succinato. 5. `multipla`: gradiente artificial.

## Conceitos novos
`piruvato-desidrogenase`, `canalizacao-de-substrato`, `ciclo-do-acido-citrico`, `reacao-anaplerotica`, `cadeia-respiratoria`, `forca-proton-motriz`, `ubiquinona`, `atp-sintase`, `desacoplador`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
