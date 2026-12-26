# Mapa de fontes: módulo 13, Mecanismos de reação em complexos (`mecanismos-de-reacao`)

Data: 13/12/2026 · Dados: `src/data/mecanismos.json` (tudo `"revisao": "ia"`).
Conversões: **Miessler 5ª ed. (pt-BR): impressa = PDF − 15** (conferido: PDF 447 mostra "432"; PDF 467 "452"; PDF 468 "453"). **Housecroft 2ª ed.: impressa = PDF − 37** (PDF 810 traz "773"). Conferidas **na imagem**: Tab. 12.1 (p. 432), grade lábil/inerte (p. 433), série do efeito trans (p. 452), efeito/influência trans (p. 453), Fig. 12.13 (p. 452). Não conferido na imagem: Tab. 12.14 (p. 454), Tab. 12.11 (p. 447).
Decisões do Gabriel já aplicadas: (1) efeito × influência trans como o Miessler; (2) só a Tab. 12.1 (sem Helm e Merbach); (3) Marcus fora.

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 | Síntese de cis e trans-[PtCl2(NH3)2] (âncora) | Miessler p. 451–452, Fig. 12.13 (a), (b); cisplatina = cis-Pt(NH3)2Cl2 na p. 8 (cap. 1) | A ordem de adição decide o isômero: o 2º ligante entra trans ao de maior efeito trans (Cl⁻ > NH3). | `sinteses_de_platina` |
| 2 | Lábil × inerte; critério de Taube | Miessler p. 432 (12.2.1) | Lábil: t½ ≤ 1 min; é cinético, diferente de estável (termodinâmico). | `labilidade` |
| 2 | Troca de água | Miessler p. 432, Tab. 12.1 | k varia mais de 13 ordens (Cr³⁺ × Cr²⁺); V³⁺ troca mais rápido que V²⁺ (contra a intuição eletrostática). | `troca_de_agua` |
| 2 | Lábil/inerte × dⁿ e campo cristalino | Miessler p. 432–433 (grade após a Tab. 12.2) | Inertes: d³, d⁴–d⁶ spin baixo (sem eg, EECL alta) e d⁸ de campo forte; rápidos: d¹, d², d⁴–d⁶ spin alto, d⁷, d⁹, d¹⁰. | `labilidade.grade_por_configuracao` |
| 3 | Vias D, A, I (Id, Ia); mecanismo estequiométrico × íntimo | Miessler p. 433 (Tab. 12.2, 12.2.2), p. 434–436 (12.3.1 a 12.3.3) | D passa por NC menor, A por NC maior, I sem intermediário detectável; Id/Ia dizem quem pesa mais no estado de transição. | `mecanismos.vias` (D, I, A) |
| 3 | Perfis de energia | Miessler p. 430 (Fig. 12.1), p. 433 (Fig. 12.3 a, b) | Dissociativo e associativo têm perfis parecidos: distingui-los é difícil. | (esquema, sem número) |
| 3 | Eigen–Wilkins (pré-associação) | Miessler p. 436 (12.3.4); Tab. 12.5 p. 441; **exercício = Problema 12.7, p. 463**; nome do mecanismo: Housecroft p. 772–773 | Par iônico em pré-equilíbrio + troca: 2ª ordem em [Y] baixo, saturação em [Y] alto (imita D). | `via "Eigen–Wilkins"` |
| 4 | Quadrado-plano, lei de dois termos | Miessler p. 448–449 (12.6, Fig. 12.12) | Associativo (Ia); k1 via solvente, k2 via Y direto; retenção da configuração. | `via "Quadrado-planar"` |
| 4 | Efeito trans (cinético) | Miessler p. 451–452 (12.7) e série de Chernyaev p. 452 | Ligante T forte facilita a saída do ligante X trans a ele. | `efeito_trans.serie_efeito_trans` |
| 4 | **Influência trans (termodinâmica)** e a soma σ + π | Miessler p. 453 (12.7.1, Fig. 12.14 e 12.15) | Doador σ forte enfraquece Pt–X no estado fundamental (influência); aceitador π estabiliza o intermediário (efeito). | `influencia_trans`, `aceitacao_pi`, `serie_efeito_trans_geral` |
| 4 (entenda melhor) | Grupos de saída e de entrada | Miessler p. 450 (Tab. 12.12) e p. 451 (Tab. 12.13) | Entrada: PPh3 ≫ … ≫ Cl⁻; saída: ordem quase oposta. | números **não** incluídos no JSON (se a cena precisar, conferir na imagem) |
| 5 | Estereoquímica em Co(III) cis/trans | Miessler p. 444–447 (Tab. 12.9–12.11), p. 447–448 (12.5.2) | Reagentes cis dão mais produto cis; trans dão misturas. | só consulta (OCR) |
| 5 | Isomerização/racemização, torções | Miessler p. 448 (12.5.3, Fig. 12.11); Housecroft p. 776 (Fig. 25.8, Bailar e Ray–Dutt) | Torção trigonal (Bailar) passa por prisma trigonal; tetragonais mantêm um anel fixo. | `estereoquimica.torcoes` |
| 6 | Esfera interna × externa; Taube | Miessler p. 454–455 (12.8.1); Housecroft p. 777 | Interna: ponte (Cl⁻), 3 etapas; externa: tunelamento sem trocar ligantes. | `taube` |
| EM | Marcus | **Não está no Miessler**; Housecroft p. 780–781 (Eq. 25.58–25.60) | k12 relaciona k11, k22 e K12 (esfera externa). | `marcus` |
| EM | Fotoquímica | `[PENDENTE_FONTE]` | — | — |

## Distinção do livro (decisão 1)
Miessler p. 452–453: **efeito trans** = efeito **cinético** (velocidade; soma de doação σ e retroligação π; ordem de Chernyaev p. 452). **Influência trans** = efeito **termodinâmico** no estado fundamental, só da doação σ (ordem própria, p. 453; difere da do efeito trans sobretudo em CO e CN⁻). Declarar na tela. Observação: as duas séries de efeito trans do livro (p. 452 e a "geral" p. 453) diferem em detalhes (PH3 ~ SH2 × PR3 ~ H⁻); o módulo usa a de Chernyaev (p. 452) nos exercícios de síntese.

## Pontos de atenção (para o redator e o construtor)
- O Miessler **não usa** os nomes "cisplatina"/"transplatina" no cap. 12 (Fig. 12.13 e Exerc. 12.3 e 12.4 só trazem as fórmulas). O nome vem do cap. 1 (p. 8). A síntese da **transplatina** a partir de [Pt(NH3)4]²⁺ + Cl⁻ está na Fig. 12.13 (a).
- O Miessler **não** escreve k_obs para Eigen–Wilkins (forma derivada aqui, marcada no JSON); o termo "Eigen–Wilkins" só no Housecroft.
- O Miessler **não** usa "Ray–Dutt" (só torções trigonal e tetragonais); o nome vem do Housecroft.
- Tab. 12.1: limites ">" (Cr²⁺ > 10⁸, Zn²⁺ > 10⁷) estão com `maior_que: true`; não plotar como ponto exato. A nota do livro: configurações assumem octaedro regular, mesmo com Jahn–Teller (Cr²⁺, Cu²⁺).
- Problema 12.7 (p. 463) fornece números do experimento do Co(III)/DMSO (limite k a [X⁻] alto: Cl⁻ 5,0 e NO₂⁻ 12,0; SCN⁻ ≈ 1; todos ×10⁻⁵ s⁻¹; troca de DMSO 30×10⁻⁵ s⁻¹), mas o gráfico é uma figura (valores intermediários só de leitura).

## Figuras de referência (só modelo; redesenhar)
| Conceito | Onde | Por que funciona |
|---|---|---|
| Síntese cis/trans com efeito trans | Miessler p. 452, Fig. 12.13 | Sequência (a)–(h) lado a lado com setas e reagentes sobre elas: lê-se a ordem de adição de uma vez. |
| Lábil/inerte por dⁿ | Miessler p. 433 (grade após a Tab. 12.2) | Três colunas de velocidade: a configuração cai numa delas. |
| Perfil D × A | Miessler p. 433, Fig. 12.3 | Curvas lado a lado com o intermediário rotulado (NC menor/maior). |
| Efeito trans: σ × π | Miessler p. 453, Fig. 12.14 (a–c) | Três perfis com mesma escala: mostra o que muda (estado fundamental × estado de transição). |
| Torções | Miessler p. 448, Fig. 12.11; Housecroft p. 776, Fig. 25.8 | Prisma trigonal de transição com a face que gira destacada. |
| Taube | Miessler p. 455 (equações 1–3) | Três linhas com a ponte Cl⁻ marcada. |
Banco livre: não procurado (as figuras acima são redesenháveis a partir de fórmulas e dados).

## Conceito → página (alimenta `conceitos.json`)
lábil / inerte: Miessler 432 · estável × instável (termodinâmico): 432 · mecanismo dissociativo (D): 434 · de troca (I, Id, Ia): 435 · associativo (A): 435 · estado estacionário: 434 · complexo de pré-associação / par iônico: 436 · Eigen–Wilkins: Housecroft 772 · efeito quelato cinético: 444 · torção de Bailar: 448 · substituição em quadrado-planar: 448 · efeito trans: 451 · influência trans: 453 · esfera interna / esfera externa: 454 · ponte de ligante (Taube): 455 · Marcus: Housecroft 780.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Miessler, Fischer, Tarr, *Química Inorgânica*, 5ª ed. (pt-BR), cap. 12, p. 429–463: troca de água (Tab. 12.1, p. 432), vias D/I/A (p. 433–436), quadrado-planar e efeito trans (p. 448–453), Taube (p. 454–455).
- Housecroft & Sharpe, *Inorganic Chemistry*, 2ª ed., cap. 25, p. 772–781: Eigen–Wilkins, torções de Bailar/Ray–Dutt, Taube, Marcus–Hush.
- Jordan, R. B., *Reaction Mechanisms of Inorganic and Organometallic Systems*, 3ª ed., Oxford, 2007, p. 84 (origem dos dados da Tab. 12.1; citada pelo Miessler).

## Pendências
- `[PENDENTE_FONTE]`: fotoquímica (bandas d–d e de transferência de carga).
- Tab. 12.14 e Tab. 12.11 (OCR, não conferidas na imagem); Tab. 12.12 e 12.13 ficaram fora do JSON.

## Cuidados (vindos do briefing de 13/12/2026)
- k_obs = k₂K₁[Y]/(1+K₁[Y]) é forma derivada: o Miessler não a escreve assim. As Tab. 12.11 e 12.14 não foram conferidas na imagem: não usar números delas.
