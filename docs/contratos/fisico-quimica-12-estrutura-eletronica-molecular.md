# Contrato do módulo 12 (Físico-Química): estrutura eletrônica molecular (`estrutura-eletronica-molecular-quantica`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/estrutura-eletronica-molecular-quantica.mdx` (`numero: 12`), `src/data/fisico-quimica-12-estrutura-eletronica-molecular.json`, `src/lib/fisico-quimica-12-estrutura-eletronica-molecular.ts` e `.test.ts`, `src/components/fisico-quimica-12-estrutura-eletronica-molecular/`, questões `estrutura-eletronica-molecular-quantica-01..05.json`.

## O que não repetir
Diagramas de diatômicas, ordem de ligação e magnetismo (TLV e TOM, Inorgânica); regra de Hückel por contagem e cor de polienos (conjugação, Orgânica); equações de Hartree–Fock–Roothaan em detalhe.

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed. em inglês: Born–Oppenheimer, p. 362–363; H₂⁺, p. 368–372; HF e variacional, p. 379–384; Hückel, p. 387–392; métodos computacionais, p. 392–396.

## Cenas e gestos
1. **`OPoco` (âncora).** Arrastar um próton até o ponto de menor energia, com um elétron para os dois.
2. **`UmPicometro`.** Apostar quanto anda o núcleo enquanto o elétron cruza mil picometros.
3. **`OndeCola`.** Levar um elétron pelo espaço e pintar onde ele une e onde separa dois prótons.
4. **`OPalpite`.** Dividir a nuvem entre H e F até achar a menor energia.
5. **`QuatroSinais`.** Virar orbitais p do butadieno até achar os quatro níveis.
6. **`FecharOuNao`.** Dobrar cadeias de quatro e de seis carbonos até virarem anel.

## Decisões
- Curva de H₂⁺ calculada pelas integrais do livro; o eixo do gráfico coincide com o da molécula.
- Mapa de forças com elétron pontual, avisado no detalhe.
- HF sem sobreposição, β = −1,0 eV, como no exemplo do livro.
- Na dobra do anel, a troca entre as pontas cai com a distância por uma exponencial nossa; só os extremos são dados.

## Questões (5)
1. `multipla`: Born–Oppenheimer. 2. `slider`: H₂⁺. 3. `multipla`: variacional. 4. `arrastar`: butadieno. 5. `slider`: benzeno.

## Conceitos novos
`aproximacao-de-born-oppenheimer`, `curva-de-energia-potencial-molecular`, `combinacao-linear-de-orbitais-atomicos`, `integral-de-sobreposicao`, `principio-variacional`, `aproximacao-de-huckel`, `energia-de-deslocalizacao`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
