# Contrato do módulo 19 (Orgânica): laboratório de elucidação integrada (`laboratorio-de-elucidacao-integrada`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/laboratorio-de-elucidacao-integrada.mdx` (`numero: 19`), `src/data/organica-19-elucidacao-integrada.json`, `src/lib/organica-19-elucidacao-integrada.ts` e `.test.ts`, `src/components/organica-19-elucidacao-integrada/`, questões `laboratorio-de-elucidacao-integrada-01..05.json`.

## O que não repetir
Fundamentos de cada técnica (módulos de UV, IV e massas e de RMN); hardware (Instrumental); HMBC e NOESY.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed.: problemas 17.61 (p. 648), 19.63 e 19.64 (p. 746), 19.67 a e b (p. 747); D₂O, p. 634 e 953; 2-butanona, p. 449. Solomons, vol. 1 (2012): COSY e HETCOR do 1-cloro-2-propanol, p. 425–428.

## Cenas e gestos
1. **`AContaFecha` (âncora).** Tocar em sinais, transformá-los em peças e equilibrar a balança.
2. **`GotaDeAguaPesada`.** Apostar em um sinal e pingar água pesada no tubo.
3. **`MapaDeVizinhos`.** Levar uma mira às manchas de um mapa COSY.
4. **`CadaHNoSeuCarbono`.** Pôr três grupos nas manchas de um mapa de hidrogênio e carbono.
5. **`QuatroIrmaos`.** Levar quatro isômeros aos seus espectros.
6. **`CasoFinal`.** Montar uma cetona com seis carbonos tirados do espectro.

## Decisões
- Problemas do livro usados só pelos dados espectrais; enunciados e soluções têm palavras próprias.
- COSY e HETCOR vêm do Solomons, pois o McMurry do acervo não os traz. HSQC é citado como equivalente em informação, sem fonte própria no acervo.
- A resposta do caso final foi deduzida e testada contra o isômero concorrente.
- Mapas desenhados a partir dos δ e dos acoplamentos descritos, e não copiados.

## Questões (5)
1. `multipla`: pivaldeído. 2. `slider`: insaturações. 3. `multipla`: COSY. 4. `arrastar`: técnicas. 5. `multipla`: D₂O.

## Conceitos novos
`elucidacao-estrutural`, `troca-com-agua-pesada`, `cosy`, `hetcor`, `pico-de-correlacao`, `ressonancia-magnetica-nuclear`, `dept`, `constante-de-acoplamento`, `regra-n-mais-1`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
