# Mapa de fontes: módulo 12, Equilíbrio em complexos (`equilibrio-em-complexos`)

Data: 13/12/2026 · Dados: `src/data/equilibrio-complexos.json` (tudo `"revisao": "ia"`).
Conversão: **Miessler 5ª ed. (pt-BR): página impressa = página do PDF − 15** (conferido: "=== p. 365 (PDF)" traz "350"; "=== p. 272 (PDF)" traz "257"; "=== p. 459 (PDF)" traz "444"). Texto em `referencias-texto/outros/…Miessler.txt`. Tabelas 10.1, 10.2 e Fig. 8.7 **conferidas na imagem** (o OCR embaralha a Tab. 10.2). Decisões do Gabriel já aplicadas: números só do Miessler; planilha `Distribuição ácidos` não usada; tudo em concentração (declarar na tela).

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1, 2 | K por etapa × β global; constante de formação/estabilidade | Miessler p. 349 (10.1.1) | Constantes de estabilidade (= de formação) medem a competição do ligante com a água; a água fica fora da expressão de K. | Fe³⁺/SCN⁻ K₁ = 9×10²; β₄ do Cu/NH₃ = 1×10¹³ (o livro chama de K₄) |
| 1 | Sistema completo Cu²⁺/NH₃ (âncora) | Miessler p. 385 (Jahn–Teller, já conferido no módulo 10) | Cada NH₃ seguinte entra mais difícil; a 5ª só com K₅ < 1. | K₁…K₅ (`cobre_amonia`); β derivados |
| 2 | Mesmo ligante, metais diferentes (dureza) | Miessler p. 349–350, Tab. 10.1 | Ag⁺ (mole) prefere Cl⁻/Br⁻; Cu²⁺ (limítrofe) prefere NH₃ e F⁻: a ordem de afinidade depende do metal. | `tabela_10_1` |
| 3 | Por que K₁ > K₂ > … | **Miessler não explica o fator estatístico nem o eletrostático na 10.1.1** (só mostra a série K₁…K₄ na p. 385) | — | `[PENDENTE_FONTE]` para o texto estatístico/eletrostático; ver decisão 3 |
| 4 | Efeito quelato (termodinâmico) | Miessler p. 350–351, Tab. 10.2 | Trocar ligantes monodentados por um bidentado libera mais partículas: ΔS vira positivo e ΔG fica bem mais negativo, com ΔH quase igual. | `tabela_10_2` (4 linhas) |
| 4 | Tamanho do anel (5 ou 6) e Ni(en)₃ × Ni(CH₃NH₂)₆ | Miessler p. 350 | Anéis de 5–6 átomos favorecem; menores são tensos, maiores se contorcem. | `efeito_quelato_regras` |
| 4 (entenda melhor) | Efeito quelato cinético | Miessler p. 444 (12.4.5) | O quelato solta mais devagar e religa rápido: a aquação é mais lenta. | texto, sem número |
| 5 | Criptandos: encaixe cavidade × íon (efeito macrocíclico, pré-organização) | Miessler p. 256–257, Fig. 8.6–8.7 | O melhor ligante é o de cavidade do tamanho do íon: cada criptando tem um cátion preferido. | `criptandos` (log K_c, 20 valores) |
| 5 | Efeito macrocíclico (definição) | **O Miessler não usa o termo nem o explica** (só criptandos e éteres-coroa, p. 256–257) | — | `[PENDENTE_FONTE]` para a definição; ver decisão 2 |
| 6 | ΔG° = −RT ln K; ΔG = ΔH − TΔS | Miessler p. 350–351 (ΔH, ΔS, ln K × 1/T; colunas ΔG e K) | A tabela já traz ΔG, ΔH, ΔS e K do mesmo sistema: conferir a ponte é conta de 1 linha. | derivado: conferência em `erratas_do_livro` |
| extra | Estável × lábil | Miessler p. 432 (12.2.1) | Estabilidade é termodinâmica (K); labilidade é cinética (ativação). [Fe(H₂O)₅F]²⁺ é estável e lábil; [Co(NH₃)₆]³⁺ é instável em ácido e inerte. Critério de Taube: t½ ≤ 1 min = lábil. | `labil_inerte`; link para o módulo 13 |

## Dados numéricos com fonte
- **Tab. 10.1 (p. 350):** K de Ag⁺ e Cu²⁺ com NH₃, F⁻, Cl⁻, Br⁻. Razões do texto (8,5; 12; 1000; 22000) conferem com os valores.
- **Tab. 10.2 (p. 351):** ΔH, ΔS, ΔG, K de Cd²⁺ (CH₃NH₂ × en) e Cu²⁺ (NH₃ × en).
- **Cu²⁺/NH₃ (p. 385):** K₁ = 20 000; K₂ = 4 000; K₃ = 1 000; K₄ = 200; K₅ = 0,3; K₆ sem número.
- **Fig. 8.7 (p. 257):** log K_c de 4 criptandos × 5 cátions alcalinos, raios dos íons e da cavidade.
- **Constantes físicas:** T = 298,15 K (livro: 25 °C); R = 8,314462618 J mol⁻¹ K⁻¹ (CODATA, derivada de valores exatos do SI), https://physics.nist.gov/cgi-bin/cuu/Value?r

## ⚠️ Decisões para o Gabriel
1. **Erros de impressão na Tab. 10.2:** a 2ª metade traz "[Cd(H₂O)₆]²⁺" como reagente, mas é Cu²⁺ (produtos e texto); [Cu(NH₃)₂(H₂O)₄] sem carga. O JSON corrige o reagente e registra o erro. O texto (p. 351) fala em "mais de quatro vezes" e "três vezes" para K: pelos números são ordens de grandeza (~10⁴ e ~10³). Na tela, falar em ordens de grandeza. Os ΔG de duas linhas diferem 0,2–0,3 kJ/mol de −RT ln K (arredondamento do livro): declarar ou usar os valores do livro como estão. **Recomendo usar o livro e mostrar a tolerância.**
2. **Efeito macrocíclico:** o Miessler 5ª ed. não define nem usa o termo (só criptandos/éteres-coroa). Opções: (a) cena 5 só com criptandos e "encaixe/pré-organização", sem rotular como "efeito macrocíclico"; (b) incluir o termo com fonte externa a escolher (Housecroft e Cotton & Wilkinson estão no acervo em texto: posso procurar, se aprovar). **Recomendo (b) para o termo, com Housecroft ou Cotton, sempre com página.**
3. **Por que K₁ > K₂ (fator estatístico e eletrostático):** o Miessler (cap. 10) não explica. Mesma opção: procurar em Housecroft/Cotton & Wilkinson (N3) antes de escrever a cena 3, ou limitar a cena a mostrar a escada de K do Cu²⁺/NH₃ sem a explicação.
4. **Divergências de K entre páginas:** K₁ do Cu/NH₃ = 20 000 (p. 385) × 17 000 (Tab. 10.1); β₄ = 1,6×10¹³ (produto) × 1×10¹³ (p. 349); β₂ = 8×10⁷ × 4,5×10⁷ (Tab. 10.2). Mesma ordem, fontes distintas. Proposta: gráfico com os K da p. 385; Tab. 10.1 só para comparar Ag⁺ × Cu²⁺; avisar.
5. **K₅ e K₆:** K₆ não tem número; o modelo pode ir até n = 5 (K₅ = 0,3) ou parar em n = 4. Para o béquer simples, n = 4 basta; n = 5 mostra o efeito de Jahn–Teller (módulo 10).
6. **Fig. 8.7:** o negrito de C322 está em Rb⁺ (7,30), mas o texto fala em Cs⁺ para o maior criptando; usar a tabela e dizer isso no "entenda melhor" ou omitir a frase.
7. **Atividade × concentração:** tudo em concentração, declarado na tela (já decidido).

## Figuras de referência (só modelo; redesenhar com código a partir do JSON)
- **Distribuição de espécies × log[L]** (cena 1): Miessler **não traz** o gráfico. Modelo no próprio site: a distribuição do módulo 5 (`src/lib/acidos-e-bases.ts`, `GraficoSVG`). Sem figura externa necessária.
- **Béquer de partículas / efeito quelato** (cena 4): Miessler **p. 351** (Tab. 10.2) só traz a tabela; a ideia visual (2 monodentados → 1 bidentado e mais partículas livres) é do aluno ver contando. Procurar banco livre se o construtor quiser um quadro modelo: **[PENDENTE: figura em CC0/CC BY]**.
- **Criptandos** (cena 5): **Miessler p. 256–257, Fig. 8.6–8.7** funcionam bem: estruturas em 2D ao lado da tabela cavidade × íon, mostrando o melhor encaixe em negrito. Redesenhar a tabela como mapa de calor (cavidade × raio do íon) com o máximo marcado.
- **Mecanismo do quelato cinético** (extra): Miessler **p. 444** tem o esquema (1)–(4) com setas lento/rápido; modelo para uma figura em passos.
- **Escada de K** (cena 3): sem figura no livro além dos números da p. 385; barras em escala log.

## Conceito → página (alimenta `conceitos.json`)
- constante de formação / de estabilidade → Miessler p. 349
- constante global β → p. 349 (exemplo β₄ = 10¹³, que o livro chama K₄); definição formal `[PENDENTE_FONTE]`
- função de formação (n̄) → `[PENDENTE_FONTE]` (não consta no Miessler 5ª ed. lido)
- efeito quelato → p. 350 (definição em negrito) e 351 (ΔS)
- efeito quelato cinético → p. 444
- criptando (criptato) → p. 256–257
- efeito macrocíclico → `[PENDENTE_FONTE]`
- complexo lábil / inerte → p. 432
- estável × instável (termodinâmica) → p. 432

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Miessler 5ª ed. (pt-BR), cap. 10 p. 349–351 (Tab. 10.1 e 10.2), p. 385 (Cu²⁺/NH₃); cap. 8 p. 256–257 (Fig. 8.6–8.7); cap. 12 p. 431–432 e 444 · uso: módulo 12.
- Smith e Martell, *Critical Stability Constants*, v. 4 (1976) e Ciampolini et al., J. Chem. Soc. 1960, 4553 · só como fonte primária citada pelo Miessler (não consultada).
- CODATA/NIST, constante R: https://physics.nist.gov/cgi-bin/cuu/Value?r

## Pendências
- Definição de β, função de formação n̄, efeito macrocíclico e explicação estatística/eletrostática de K₁ > K₂: sem fonte N3 com página ainda (ver decisões 2 e 3).
- Figura livre para o béquer de efeito quelato (opcional).

## Fontes achadas depois (vindas do briefing de 13/12/2026)
- **Housecroft e Sharpe, 2ª ed.:** p. 181–182 (K por etapa, β e tendência); p. 186 (efeito macrocíclico, log K₁ = 23,9 × 28,0).
- **Cotton e Wilkinson, cap. 21:** fator estatístico Kₙ₊₁/Kₙ = (N−n)/(n+1), Tab. 21-3, Ni²⁺/NH₃; página impressa não anotada.
- O K₁ do Cu²⁺/NH₃ diverge no Miessler: 20 000 (p. 385) × 17 000 (Tab. 10.1); a Tab. 10.2 (p. 351) tem erros de impressão corrigidos no JSON.
