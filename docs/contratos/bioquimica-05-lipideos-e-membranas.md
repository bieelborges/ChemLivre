# Contrato do módulo 5 (Bioquímica): lipídeos, membranas e transporte (`lipideos-membranas-e-transporte-biologico`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-bioquimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/bioquimica/lipideos-membranas-e-transporte-biologico.mdx` (`numero: 5`), `src/data/bioquimica-05-lipideos.json`, `src/lib/bioquimica-05-lipideos.ts` e `.test.ts`, `src/components/bioquimica-05-lipideos/`, questões `lipideos-membranas-e-transporte-biologico-01..05.json`.

## O que não repetir
Efeito hidrofóbico (módulo de água e tampões); síntese e degradação de ácidos graxos (módulo de metabolismo de lipídeos); ATP sintase (módulo de fosforilação oxidativa). Só o link ou uma frase.

## Fontes conferidas em 29/12/2026
Lehninger, 7ª ed.: pontos de fusão, Tab. 10-1, p. 360, e série de 18 carbonos, probl. 3, p. 384; triacilgliceróis p. 362; cunha e cilindro, micela e bicapa p. 390; estados da bicapa e *E. coli* a 10–40 °C, Tab. 11-2, p. 398; *flip-flop* e flipases p. 398–399; água de hidratação e transportador p. 406–407; ΔG de transporte, Eq. 11-3 e 11-4, p. 412–413; bomba de Na⁺/K⁺, Fig. 11-36, p. 415–416; simporte de Na⁺ e glicose, ex. 11-3, p. 422; canal de K⁺ (raios 1,33 e 0,95 Å; 10⁴ vezes; 10⁸ íons/s) p. 426.

## Cenas e gestos
1. **`JuntarLipideos` (âncora).** Soltar na água lipídeos de uma cauda (cunha) ou de duas (cilindro): os primeiros fecham uma micela; os outros, uma lâmina dupla que se fecha em vesícula.
2. **`DobrarCauda`.** Encaixar dobras *cis* numa cadeia de 18 carbonos e aquecer a panela: o bloco derrete em 69,6; 13,4; −5 ou −11 °C.
3. **`MembranaNoFrio`.** Mudar a temperatura da cultura e tocar nas caudas para dobrá-las ou esticá-las; "Conferir" compara com o que a *E. coli* faz.
4. **`FiltroDoPotassio`.** Prever qual íon passa, o menor ou o maior; levar K⁺ ou Na⁺ à bicapa ou ao canal; os oxigênios do filtro tomam o lugar da água só no K⁺.
5. **`BombaDeSodio`.** Girar o ciclo peça a peça: 3 Na⁺ de dentro, ATP, 2 K⁺ de fora. O medidor de concentração e o de voltagem respondem.
6. **`CaronaDoSodio`.** Roldana: pendurar Na⁺ que desce faz subir glicose. Com um ou dois, comparar a altura em kJ/mol e a razão máxima de concentrações.

## Decisões
- A série de 18 carbonos usa os pontos do problema 3 (69,6; 13,4; −5; −11 °C), coerentes com a Tab. 10-1.
- Na cena da bomba, cada volta anda um quarto do caminho até as concentrações da célula: ritmo do site, não da natureza. Avisado na página.
- Razão máxima com 2 Na⁺ calculada por nós com os dados do exemplo 11-3 (cerca de 6 mil); a prática fica abaixo.

## Questões (5)
1. `multipla`: por que a manteiga é sólida e o óleo não. 2. `slider`: custo de subir 10 vezes, 5,7 kJ/mol. 3. `arrastar`: tipo de passagem → exemplo. 4. `multipla`: por que o Na⁺, menor, não passa no canal de K⁺. 5. `multipla`: veneno que para a bomba e o efeito na glicose.

## Conceitos novos
`bicapa-lipidica`, `acido-graxo`, `fluidez-de-membrana`, `canal-ionico`, `transporte-ativo-primario`, `transporte-ativo-secundario`, `potencial-eletroquimico-de-membrana`.

## Pronto quando
Testes reproduzem os exemplos do livro com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
