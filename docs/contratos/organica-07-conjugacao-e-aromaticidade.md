# Contrato do módulo 7 (Orgânica): conjugação e aromaticidade (`conjugacao-e-aromaticidade`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md` e `docs/planos/PLANO_ORGANICA.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/conjugacao-e-aromaticidade.mdx` (`numero: 7`), `src/data/organica-07-aromaticidade.json`, `src/lib/organica-07-aromaticidade.ts` e `.test.ts`, `src/components/organica-07-aromaticidade/`, questões `conjugacao-e-aromaticidade-01..05.json`.

## O que não repetir
Ressonância (módulo de estrutura e ressonância); radical alílico (módulo de alcinos e radicais); lei de Beer (Análise Instrumental); reações do benzeno (módulo de substituição aromática). Diels–Alder como reação pericíclica volta no módulo de pericíclicas; aqui ficam só a forma *s-cis* e a estereoquímica. Só o link.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed.: calores de hidrogenação, Tab. 14.1, p. 484, e benzeno, −118, −230 e −206 kJ/mol, ligação de 139 pm, p. 520–521; HBr e butadieno 71:29 a 0 °C e 15:85 a 40 °C, p. 490–492; Diels–Alder p. 493–497; 217, 258 e 290 nm, p. 502; β-caroteno, 11 duplas, 455 nm, p. 503–504; regra 4n + 2, p. 523–526; por que 4n + 2, p. 530–531; piridina e pirrol, p. 528–529; piridina, pKa 5,25, p. 949; ciclopentadieno, pKa 16, p. 526.

## Cenas e gestos
1. **`EncherAnel` (âncora).** Pôr carbonos num anel (3 a 8) e elétrons nos andares: o polígono apoiado num vértice mostra um andar sozinho embaixo e pares acima. Fechar andares dá aromático; dois meio cheios, não.
2. **`DegrauQueFalta`.** Marcar na escada de energia onde o benzeno deveria estar e levar H₂ a cada anel: o benzeno está 150 kJ/mol abaixo do marcado.
3. **`DoisVales`.** Derramar HBr no dieno e levar o frasco ao gelo ou ao banho morno: as bolinhas caem no vale mais próximo ou acabam no mais fundo.
4. **`GirarOdieno`.** Girar o dieno até *s-cis* e encostar um dienófilo *cis* ou *trans*: a geometria dele fica no produto.
5. **`CorDaCadeia`.** Emendar duplas; a absorção anda do ultravioleta até o azul e a solução ganha cor.
6. **`ParDoNitrogenio`.** Decidir se o par do N entra na conta do anel (piridina e pirrol) e levar H⁺: só a piridina aceita.

## Decisões
- Os andares do anel são os do método de Hückel (E ∝ −cos 2πk/n), conta nossa; o livro mostra os do benzeno e os do ciclopentadienila.
- O ciclo-octatetraeno com 8 elétrons não é antiaromático de verdade: entorta e foge. A tela diz isso.
- Entre 5 e 10 duplas o livro não dá λ; a figura salta de 4 para o β-caroteno.
- As barreiras dos vales são ilustrativas; as proporções são medidas.

## Questões (5)
1. `multipla`: qual íon é aromático. 2. `slider`: calor esperado para o ciclo-hexatrieno. 3. `multipla`: aquecer a mistura fria com HBr. 4. `arrastar`: espécie → classificação. 5. `multipla`: por que o ciclopentadieno é tão ácido.

## Conceitos novos
`conjugacao`, `aromaticidade`, `regra-de-huckel`, `controle-cinetico-e-termodinamico`, `diels-alder`, `heterociclo-aromatico`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
