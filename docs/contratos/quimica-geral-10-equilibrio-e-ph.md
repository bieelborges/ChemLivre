# Contrato do módulo 10 (Química Geral): equilíbrio químico e escala de pH (`equilibrio-quimico-e-escala-de-ph`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/quimica-geral/equilibrio-quimico-e-escala-de-ph.mdx` (`numero: 10`), `src/data/quimica-geral-10-equilibrio-e-ph.json`, `src/lib/quimica-geral-10-equilibrio-e-ph.ts` e `.test.ts`, `src/components/quimica-geral-10-equilibrio-e-ph/`, questões `equilibrio-quimico-e-escala-de-ph-01..05.json`.

## O que não repetir
Δ*G* e van’t Hoff (Físico-Química); tampão e titulação (Bioquímica e Analítica); pKa e força de ácidos (Inorgânica).

## Fontes conferidas em 29/12/2026
Atkins e Jones: equilíbrio dinâmico, p. 476; K, p. 480–484; Le Chatelier, p. 495–500; Haber, p. 503; pH, p. 517–520; ácidos fracos, p. 522 e 532; soluções muito diluídas, p. 538–539; valores de pH, p. 553.

## Cenas e gestos
1. **`DoisTanques` (âncora).** Balançar dois baldes até os níveis pararem, depois pingar corante.
2. **`MontarK`.** Levar moléculas para cima, para baixo ou para fora do traço de K.
3. **`FabricaDeAmonia`.** Mexer no pistão, na temperatura e na torneira para encher o tanque.
4. **`ReguaDoCotidiano`.** Pôr seis líquidos na régua de pH e depois medir.
5. **`DezVezesMenos`.** Passar gotas de tubo em tubo e prever o pH do oitavo.
6. **`ForteEFraco`.** Pôr água em dois ácidos de mesma concentração e comparar.

## Decisões
- Constantes da amônia: 6,8 × 10⁵ (298 K), 41 (400 K) e 3,54 × 10⁻² (500 K); acima, extrapolação com ΔH° = −92,22 kJ/mol, avisada na página.
- Rapidez da fábrica: forma ilustrativa, avisada.
- FeSCN²⁺ deixado de fora: nenhum livro do acervo consultado traz a constante.
- pH do limão: 2,3 (p. 553); a p. 520 fala em cerca de 2,5.

## Questões (5)
1. `multipla`: deutério. 2. `slider`: dez vezes. 3. `multipla`: sólido fora de K. 4. `arrastar`: Haber. 5. `slider`: pH de ácido forte.

## Conceitos novos
`equilibrio-dinamico`, `constante-de-equilibrio`, `quociente-de-reacao`, `principio-de-le-chatelier`, `escala-de-ph`, `autoionizacao-da-agua`, `acido-forte-e-fraco`, `constante-de-acidez`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
