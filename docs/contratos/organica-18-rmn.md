# Contrato do módulo 18 (Orgânica): elucidação por RMN (`elucidacao-rmn-1h-e-13c`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/elucidacao-rmn-1h-e-13c.mdx` (`numero: 18`), `src/data/organica-18-rmn.json`, `src/lib/organica-18-rmn.ts` e `.test.ts`, `src/components/organica-18-rmn/`, questões `elucidacao-rmn-1h-e-13c-01..05.json`.

## O que não repetir
Hardware do espectrômetro (trilha Instrumental); COSY, HSQC e troca com D₂O (laboratório de elucidação integrada); conformações do ciclo-hexano (alcanos).

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed.: escala e tempo, p. 443–446; ¹³C e DEPT, p. 447–452; equivalência, p. 454–456; Tabelas 13.2 e 13.3, p. 457–458 (conferidas na imagem); integração, p. 459; multiplicidade, p. 460–464; cinamaldeído, p. 465–467.

## Cenas e gestos
1. **`QuemEIgual` (âncora).** Tocar nos grupos de hidrogênio de três moléculas e ver os sinais subirem.
2. **`VizinhoGuloso`.** Trocar o vizinho de um CH3 e ver a nuvem afinar e o sinal andar.
3. **`SetasVizinhas`.** Virar os ímãs dos hidrogênios vizinhos e empilhar as combinações.
4. **`AArvore`.** Abrir dois galhos até casar com o sinal medido do cinamaldeído.
5. **`TresFiltros`.** Carimbar oito sinais de carbono como C, CH, CH2 ou CH3.
6. **`FotoBorrada`.** Esfriar o ciclo-hexano e ver um sinal virar dois.

## Decisões
- δ do 6-metil-5-hepten-2-ol lidos da Fig. 13.10 e arredondados; a cena usa espaçamento igual, com aviso.
- O livro dá 6,73 e, noutra linha, 6,37 para o H do carbono 2 do cinamaldeído; a página não usa o valor.
- Troca da cadeira: forma de linha de dois lugares; separação de 100 Hz e fator A de 10¹³ s⁻¹ são ilustrativos, Ea é do livro.
- A nuvem que afina é um esquema da blindagem.

## Questões (5)
1. `slider`: sinais de ¹³C. 2. `multipla`: C₅H₁₂O. 3. `slider`: septeto. 4. `arrastar`: DEPT. 5. `multipla`: ciclo-hexano no frio.

## Conceitos novos
`ressonancia-magnetica-nuclear`, `hidrogenios-equivalentes`, `integracao-do-sinal`, `deslocamento-quimico`, `nucleo-desprotegido`, `regra-n-mais-1`, `constante-de-acoplamento`, `dept`, `media-no-tempo-em-rmn`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
