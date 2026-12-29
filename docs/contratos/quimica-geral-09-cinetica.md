# Contrato do módulo 9 (Química Geral): cinética introdutória (`cinetica-quimica-introdutoria`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/quimica-geral/cinetica-quimica-introdutoria.mdx` (`numero: 9`), `src/data/quimica-geral-09-cinetica.json`, `src/lib/quimica-geral-09-cinetica.ts` e `.test.ts`, `src/components/quimica-geral-09-cinetica/`, questões `cinetica-quimica-introdutoria-01..05.json`.

## O que não repetir
Leis integradas, mecanismos e estado estacionário (cinética integrada, Físico-Química); Eyring e dinâmica; cinética enzimática.

## Fontes conferidas em 29/12/2026
Atkins e Jones, Cap. 13: velocidade, p. 644–647; ordens, p. 648–652; meia-vida, p. 656–658; Arrhenius, p. 659–661; colisões, p. 662–664; superfície e catálise, p. 675–679.
Atkins FQ, 8ª ed.: barreiras do H₂O₂, p. 839.

## Cenas e gestos
1. **`MirarEBater` (âncora).** Puxar um átomo de cloro para trás e soltar contra uma molécula de HI.
2. **`EsquentarUmPouco`.** Subir o termômetro de 25 a 50 °C e comparar batidas com reações.
3. **`QuemManda`.** Subir uma concentração por vez e ler o velocímetro.
4. **`SempreAMetade`.** Arrastar os dias e ver o mercúrio sair do corpo, metade de cada vez.
5. **`PartirOCubo`.** Puxar o controle e partir um cubo de mármore em 8, 27 e 64 pedaços.
6. **`AtalhoDoCatalisador`.** Pôr iodeto em um de dois frascos com balão e comparar.

## Decisões
- Paginação: página impressa = página do PDF + 382 neste capítulo, conferida na abertura (p. 642–643).
- Cone de 40° e escala de energia relativa no estilingue: escolhas do desenho.
- No quadro das reações, 3 estrelas equivalem à velocidade a 25 °C.
- O tempo do frasco sem iodeto é encurtado e a página avisa.

## Questões (5)
1. `multipla`: orientação. 2. `slider`: ordem total. 3. `slider`: três meias-vidas. 4. `multipla`: barreira e temperatura. 5. `arrastar`: truque → efeito.

## Conceitos novos
`teoria-das-colisoes`, `energia-de-ativacao`, `equacao-de-arrhenius`, `lei-de-velocidade`, `ordem-de-reacao`, `meia-vida`, `velocidade-de-reacao`, `catalisador`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
