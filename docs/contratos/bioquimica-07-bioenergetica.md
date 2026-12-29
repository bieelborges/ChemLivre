# Contrato do módulo 7 (Bioquímica): bioenergética, ATP e coenzimas (`bioenergetica-atp-e-coenzimas`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-bioquimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/bioquimica/bioenergetica-atp-e-coenzimas.mdx` (`numero: 7`), `src/data/bioquimica-07-bioenergetica.json`, `src/lib/bioquimica-07-bioenergetica.ts` e `.test.ts`, `src/components/bioquimica-07-bioenergetica/`, questões `bioenergetica-atp-e-coenzimas-01..05.json`.

## O que não repetir
Segunda lei e energia de Gibbs (Físico-Química); bomba de sódio e potássio (membranas); cadeia respiratória e ATP sintase (ciclo do ácido cítrico e fosforilação oxidativa); etapas da glicólise (glicólise).

## Fontes conferidas em 29/12/2026
Lehninger, 7ª ed. em espanhol: estado padrão bioquímico, p. 497; ΔG real, p. 499; reações acopladas, p. 500–501; bases químicas da hidrólise do ATP, p. 508; hemácia, p. 508–509; Tabla 13-6, p. 511; barreira de ativação, p. 513; fosfocreatina, p. 516; potenciais, p. 520–521; NAD, p. 522–524; flavinas, p. 525; NADH até O₂, p. 720.

## Cenas e gestos
1. **`EixoAcoplado` (âncora).** Puxar o peso de ATP e pôr o pino da hexoquinase que trava as duas roldanas no mesmo eixo.
2. **`BateriaDaCelula`.** Gastar o ATP de uma hemácia e seguir o ponteiro de ΔG até zerar no equilíbrio.
3. **`JuntarOFosfato`.** Empurrar um fosfato contra o ADP até travar e depois soltar com uma enzima.
4. **`EscadaDeFosfatos`.** Arrastar um fosfato de composto em composto; só desce, e as enzimas cobram passagem pelo ATP.
5. **`HidretoNoAnel`.** Levar o hidreto do etanol ao anel do NAD⁺ e ver a cubeta escurecer em 340 nm.
6. **`QuedaDeEletrons`.** Levar dois elétrons do NADH ao oxigênio, de uma vez ou por degraus, e ver a energia sair em porções.

## Decisões
- As duas roldanas têm raios na razão 13,8 : 30,5, para que uma volta do eixo respeite as duas energias.
- As constantes do livro (3,9 × 10⁻³ e 2,0 × 10⁵) são reproduzidas pelo modelo a menos de 10%.
- A curva de repulsão é um esquema em 1/r, declarado na página.
- O texto extraído da Tabla 13-7 perdeu a coluna dos valores mais altos; o do O₂ foi conferido na p. 720, e o do citocromo c (+0,254 V) deve ser conferido no livro.
- O espectro do NAD tem bandas gaussianas; só o ε em 340 nm é do livro.
- A cena dos elétrons não conta ATP: isso depende de prótons e fica para o módulo da respiração.

## Questões (5)
1. `multipla`: −52 × −30,5. 2. `slider`: fosfocreatina → ADP. 3. `slider`: NADH pela absorbância. 4. `multipla`: favorável e lento. 5. `arrastar`: carregadores.

## Conceitos novos
`acoplamento-de-reacoes`, `energia-livre-padrao-bioquimica`, `potencial-de-fosforilacao`, `atp`, `transferencia-de-fosforila`, `nad`, `fad`, `desidrogenase`, `potencial-de-reducao-bioquimico`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
