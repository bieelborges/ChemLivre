# Contrato do módulo 11 (Físico-Química): átomos multieletrônicos e termos (`atomos-multieletronicos-spin-e-termos`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/atomos-multieletronicos-spin-e-termos.mdx` (`numero: 11`), `src/data/fisico-quimica-11-atomos-e-termos.json`, `src/lib/fisico-quimica-11-atomos-e-termos.ts` e `.test.ts`, `src/components/fisico-quimica-11-atomos-e-termos/`, questões `atomos-multieletronicos-spin-e-termos-01..05.json`.

## O que não repetir
Formas dos orbitais, blindagem e Slater (Inorgânica, estrutura atômica); contagem de microestados e Tanabe–Sugano (Inorgânica, espectroscopia e magnetismo); efeito Zeeman.

## Fontes conferidas em 29/12/2026
Atkins, 8ª ed. em inglês: regras de seleção, p. 335 e 355; Pauli e Slater, p. 338–339; Hund, p. 341; campo autoconsistente, p. 344–345; hélio, p. 347–348; spin-órbita, p. 348–351; termos, p. 352–356; ionização, p. 1010. CRC, 84ª ed., p. 10-105.

## Cenas e gestos
1. **`SomarSetas` (âncora).** Girar as setas de órbita e spin do segundo elétron e encher as seis gavetas de termos.
2. **`OsQueSeEvitam`.** Arrastar um elétron e virar o spin do outro.
3. **`OAcordo`.** Ajustar por turnos o tamanho das duas nuvens do hélio até ninguém querer mudar.
4. **`DoisHelios`.** Derrubar o elétron pelos níveis e gravar as seis linhas visíveis.
5. **`AmareloDuplo`.** Virar o spin e derrubar o elétron do sódio de 3p a 3s.
6. **`AtomosPesados`.** Descer o grupo dos alcalinos, apostar a separação do césio e conferir.

## Decisões
- Correlação de spin mostrada com dois elétrons nos níveis 1 e 2 de uma caixa, sem repulsão; o texto avisa.
- Campo autoconsistente com um parâmetro por elétron (orbital 1s de expoente variável), que converge a 27/16 e dá −77,5 eV contra −79,0 eV medidos.
- Constante do potássio: o texto digitalizado traz 385; adotado 38,5, coerente com a ordem crescente afirmada pelo livro.
- Linhas do hélio com comprimento de onda no ar (CRC); as do sódio são as do Atkins (vácuo).
- Níveis do hélio desenhados fora de escala.

## Questões (5)
1. `multipla`: ler ³D. 2. `slider`: níveis de ³D. 3. `multipla`: 2³S. 4. `slider`: rubídio. 5. `arrastar`: causas das separações.

## Conceitos novos
`correlacao-de-spin`, `principio-de-pauli-antissimetria`, `determinante-de-slater`, `campo-autoconsistente`, `regra-de-selecao-atomica`, `acoplamento-spin-orbita`, `estrutura-fina`, `termo-espectroscopico`, `acoplamento-russell-saunders`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
