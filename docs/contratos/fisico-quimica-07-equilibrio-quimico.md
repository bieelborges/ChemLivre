# Contrato do módulo 7 (Físico-Química): equilíbrio químico (`equilibrio-quimico-termodinamico`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md` e `docs/planos/PLANO_FISICO_QUIMICA.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/fisico-quimica/equilibrio-quimico-termodinamico.mdx` (`numero: 7`), `src/data/fisico-quimica-07-equilibrio.json`, `src/lib/fisico-quimica-07-equilibrio.ts` e `.test.ts`, `src/components/fisico-quimica-07-equilibrio/`, questões `equilibrio-quimico-termodinamico-01..05.json`.

## O que não repetir
Sinais de ΔH e ΔS e trabalho máximo (módulo da segunda lei); pilhas (Química Geral e eletroquímica dinâmica); potencial padrão bioquímico e acoplamento com ATP (Bioquímica); Le Chatelier qualitativo e pH (Química Geral). Só o link.

## Fontes conferidas em 29/12/2026
Atkins e de Paula, 8ª ed. (inglês): avanço e inclinação de G, p. 201; mistura e mínimo, p. 203; Q e K, p. 202–206; NH₃, K = 6,1 × 10⁵ a 298 K e 0,18 a 500 K, p. 206 e 214; N₂O₄, K = 0,15 a 298 K, p. 207; compressão e gás inerte, p. 210–211; Boltzmann e níveis, p. 208–209 e 213; van 't Hoff e Ag₂CO₃, p. 212–213; metais e Ellingham, p. 215–216; entalpias e energias de formação, p. 995–1001.

## Cenas e gestos
1. **`ValeDeGibbs` (âncora).** Soltar uma bola na curva G(ξ); puxar a divisória que separa A de B e ver a reta virar vale; levantar ou baixar a ponta (ΔrG°) e o fundo desliza.
2. **`QcontraK`.** Encher três colunas de gás (N₂, H₂, NH₃); a gangorra inclina conforme Q/K; deixar reagir até ela nivelar; mexer de novo.
3. **`SeringaDeNO2`.** Prever e apertar o êmbolo: escurece na hora e clareia depois. Injetar argônio: nada muda.
4. **`FornoDePrata`.** Levar o cadinho de Ag₂CO₃ a quatro fornos, ler a pressão de CO₂ e deitar uma régua sobre os pontos: a inclinação é ΔrH°.
5. **`CarvaoEMinerio`.** Pôr um óxido com carvão e subir a chama até o metal aparecer: CuO, Fe₂O₃, ZnO, Al₂O₃.
6. **`DegrausDeEnergia`.** Aquecer duas escadas de níveis e apertar os degraus de B: mesmo mais alto, B pode ganhar.

## Decisões
- Cena 3: K = 0,15 (p. 207); o problema 7.2(a) dá α de 18,46%, que leva a 0,141. A diferença é de arredondamento e tabela.
- Cena 5: ΔH e ΔS de 298 K usados em toda a faixa; ignora fusão e ebulição. As temperaturas são estimativas, e a tela diz "cerca de".
- Cena 6: modelo de degraus iguais, com energias escolhidas por nós.

## Questões (5)
1. `multipla`: G mínimo e ΔrG = 0. 2. `slider`: K a partir de ΔrG°. 3. `multipla`: gás inerte a volume constante. 4. `arrastar`: perturbação → efeito em K e na composição. 5. `multipla`: por que o ferro pode ser obtido com carvão e o alumínio não.

## Conceitos novos
`avanco-de-reacao`, `energia-de-gibbs-de-reacao`, `quociente-de-reacao`, `constante-de-equilibrio-termodinamica`, `equacao-de-van-t-hoff`, `diagrama-de-ellingham`.

## Pronto quando
Testes reproduzem as contas do livro com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
