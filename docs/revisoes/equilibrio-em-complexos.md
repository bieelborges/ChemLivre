# Revisão independente: módulo 12, Equilíbrio em complexos (13/12/2026)

Escopo: mdx, `equilibrio-complexos.json`, `equilibrio-complexos.ts` (com `FONTES_EXTRAS`), 5 questões, 7 conceitos novos. Não testei no navegador nem rodei a suíte. Não precisei de imagem de página (OCR legível).

## Achados

| Gravidade | Onde | O que a fonte diz | Sugestão |
|---|---|---|---|
| importante | mdx:77 ("Medido × estatístico"), `EscadaDeK.svelte:133`, questão 04 (resolução) | Cotton p. 649 diz: as razões experimentais são "consistentemente menores", o que "mostra que outros fatores também importam". Os fatores são listados **em geral** (estatístico; impedimento estérico se os ligantes forem mais volumosos que H₂O; efeitos coulômbicos, "principalmente em complexos com ligantes carregados"). Cotton **não** diz que estérico e repulsão explicam o Ni²⁺/NH₃ da Tab. 21-3. | Reescrever: "o livro lista, como causas gerais, o impedimento estérico e os fatores coulômbicos". |
| importante | `EscadaDeK.svelte:133` ("repulsão de cargas") | O NH₃ é neutro; Cotton limita o fator coulômbico a ligantes carregados. Aplicar "repulsão de cargas" à escada Cu²⁺/NH₃ induz erro de aluno. | Trocar por "repulsão/impedimento entre ligantes" com a ressalva acima, ou tirar. |
| importante | mdx:79, `EscadaDeK.svelte:129`, questão 04 ("o livro atribui/liga a queda do K₅ ao Jahn–Teller") | Miessler p. 385: o alongamento enfraquece ligações e afeta as constantes, mas "qual fator é a causa e qual é o resultado ainda é incerto". O livro **não** atribui a causa. | Dizer "o livro relaciona o K₅ pequeno à distorção de Jahn–Teller (causa e efeito ainda incertos)". |
| detalhe | mdx:92 e glossário `efeito-quelato` | Miessler p. 350–351 confirma entalpia relevante no Cu²⁺ ("efeito significativo de entalpia", p. 351). Isso apoia o texto. Os "mais de quatro vezes" e "três vezes" do livro são lidos como ordens de grandeza (interpretação declarada). | Nenhuma. |
| detalhe | `CriptandosLogK.svelte:7` (comentário) e cena 5 | A palavra "pré-organização" só aparece em comentário de código. No mdx está marcada como "leitura didática, não citada", como pedido. Housecroft p. 186 não a desenvolve (diz só que a entropia tende a favorecer o macrociclo, que a entalpia nem sempre favorece e que o ΔG° sempre favorece). | Nenhuma. Cuidado só para a figura dos criptandos (encaixe de tamanho) não ser lida como a prova do efeito macrocíclico (comparação aberto × fechado). |
| detalhe | glossário `criptando` ("bicíclico") | Miessler p. 256–257 diz "gaiola", "oito átomos doadores", Fig. 8.6/8.7; "bicíclico" não está nessas páginas. | Trocar por "gaiola tridimensional" ou citar outra fonte. |
| detalhe | questão 01, alternativa 2 | Calculei: α₂ começa a dominar em log[NH₃] ≈ −3,60; o texto diz "por volta de −3,5". | Aceitável; opcional trocar por −3,6. |

## Números conferidos com a fonte

- **Cotton, 3ª ed., p. 649 (PDF 673):** a fórmula Kₙ₊₁/Kₙ = n(N−n)/[(n+1)(N−n+1)] e a Tab. 21-3 (estatístico 0,417; 0,533; 0,562; coluna "experimental" 0,28; 0,31; 0,36 para o Ni²⁺/NH₃) conferem. Recalculei: 0,4167; 0,5333; 0,5625. A atribuição da frase "medido < estatístico" à p. 649 confere. A atribuição de "estérico e repulsão" ao caso Ni/NH₃ não confere (ver acima).
- **Housecroft p. 181–182 (PDF 218–219):** β₆ = K₁…K₆ e log β = soma dos log K, a água fora de K, o exemplo resolvido 6.6 (p. 182). Confere.
- **Housecroft p. 186:** log K₁ = 23,9 (aberto, 6.22) e 28,0 (macrociclo, 6.23). A frase sobre entropia/entalpia/ΔG° confere. Os 10^4,1 ≈ 1,3 × 10⁴ são derivados e conferem (12 589).
- **Miessler p. 349:** K₁ = 9 × 10² (Fe³⁺/SCN⁻) e a "K₄" = 1 × 10¹³ do Cu/NH₃ (na verdade β₄) conferem. A nota I (água omitida) confere.
- **Miessler p. 350:** Tab. 10.1 (Ag⁺: 2000; 0,68; 1200; 20000. Cu²⁺: 17000; 8; 1,2; 0,9) e as razões ~8,5, ~12, 1000 e 22000 conferem. O Ni(en)₃/Ni(CH₃NH₂)₆ e a regra dos anéis de 5 ou 6 conferem.
- **Miessler p. 351:** Tab. 10.2 (as 4 linhas, ΔH, ΔS, ΔG e K) confere. As erratas declaradas (Cd no lugar de Cu; carga 2+ ausente) são reais no texto.
- **Miessler p. 385:** K₁…K₅ = 20000; 4000; 1000; 200; 0,3, e K₆ "muito pequeno". Confere.
- **Miessler p. 257 (PDF 272):** a tabela de log Kc (criptandos), os raios e as cavidades conferem. A discrepância declarada (texto fala em Cs⁺ para o [3.2.2]; negrito no Rb⁺ 7,30) é real.
- **Miessler p. 432 (PDF 447):** critério de Taube (meia-vida de 1 min ou menos), [Fe(H₂O)₅F]²⁺ estável e lábil, [Co(NH₃)₆]³⁺ instável em ácido e inerte. Confere.
- **Miessler p. 444 (PDF 459):** 12.4.5, efeito quelato cinético. A seção existe; li só o título e a abertura.
- **Peso da entropia no quelato (Tab. 10.2):** recalculei. No Cd²⁺ a diferença de ΔH é +0,8 kJ/mol, a de −TΔS é −24,3 e a de ΔG é −23,5, então a entropia explica ≈100%. No Cu²⁺ a diferença de ΔH é −8,0, a de −TΔS é −9,2 e a de ΔG é −17,2, então são ≈47% e ≈53%. O texto "≈100% / cerca de metade" confere com a Tab. 10.2.

## Questões, contas refeitas

- **01:** α₀…α₅ = 0,0000; 0,0008; 0,0322; 0,3217; 0,6434; 0,0019. A correta (4 NH₃, 64%) está certa. As distratoras (3 NH₃ 0,32; 5 NH₃ 0,002; K₅[L] = 0,003; limite de ~3 mol/L) conferem. Nenhuma alternativa errada é defensável.
- **02:** β₄ = 1,6 × 10¹³ (log 13,20), soma dos K = 2,52 × 10⁴, β₅ = 4,8 × 10¹². Confere.
- **03:** −TΔS passa de +2,39 para −6,86 (diferença −9,24); ΔH diferença −8,0; ΔG diferença −17,2. A correta ("um pouco mais entropia, cerca de −9 contra −8") está certa. Nenhuma errada é defensável.
- **04:** a ordem K₁…K₅ está certa. As razões medidas 0,20; 0,25; 0,20 e K₅/K₄ = 0,0015 conferem. O "entre 0,4 e 0,6" confere. Ver achado sobre "o livro atribui".
- **05:** −RT ln 900 = −16,86 kJ/mol (R = 8,314 ou 8,3145: igual). Resposta −16,9 com tolerância 0,3: ok.
- **Texto (mdx):** os ΔG derivados da cena 6 (−24,5; −20,6; −17,1; −13,1; +3,0) conferem (−24,55; −20,56; −17,12; −13,13; +2,98). O "5,7 kJ/mol por fator 10" confere (5,71).

## Cópia
Texto em palavras próprias, sem frase próxima do livro. Nenhuma imagem de `referencias/` no módulo, e as figuras são redesenhadas em Svelte/SVG. Os dados do Miessler são números de tabela com crédito.

## Pode publicar?
Sim, como `ia` (conferido com a fonte), depois de corrigir os três itens "importante", que são de redação. Nenhum número diverge da fonte.

## As 3 coisas que o Gabriel deve ver primeiro
1. A frase "pesam o impedimento estérico e a repulsão de cargas" (cena 2 e questão 04). Veja se concorda que Cotton só dá isso como causas gerais, não como explicação do Cu²⁺/NH₃, e que "cargas" é inadequado para NH₃ neutro.
2. O "Jahn–Teller explica o K₅". O livro diz que causa e consequência são incertas. Veja se a redação suavizada serve.
3. A leitura de "mais de quatro vezes" e "três vezes" como ordens de grandeza, e o corte ≈100% (Cd²⁺) × ≈metade (Cu²⁺) para a entropia. A conta é nossa (derivada da Tab. 10.2), não do livro. Confirme que o enquadramento "o quelato não é só entropia" está claro como derivado e não como afirmação do Miessler.
