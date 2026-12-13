# Revisão independente: módulo 16, Bioinorgânica (`bioinorganica`)

Revisor: independente (não escreveu, não corrigiu). Data: 13/12/2026. Rodada única. Fontes: Housecroft (impressa = PDF − 37), Cotton & Wilkinson 3ª ed. (PDF − 24; páginas 870 e 871 vistas na imagem), Miessler pt-BR, Grotto 2008. Não rodei testes nem o navegador.

## Números e páginas (resumo)
Conferidos com a fonte: Tab. 28.1 inteira (9 metais, massas e funções; p. 831); elementos a granel e funções (p. 830); Mb 17 000 / 153 resíduos, Hb 64 500 / tetrâmero, His trans ao O₂, Fe(II) spin alto a 40 pm do plano, afinidade do 4º sítio = 300 × a do 1º (p. 837); ν(O–O) 1560 / 1140 / 800 (p. 838) e 1107 / 1103 (p. 839); antiferromagnetismo Fe(III)–O₂⁻ (p. 839); k = 0,037 s⁻¹, "≈ 10⁷" (visto na imagem, é 10 elevado a 7), 260 resíduos, "≈ 1500 pm", Zn²⁺ não redox e ácido de Lewis, ciclo da Fig. 28.22b (p. 854); Box 22.10 (p. 689: indicações, náusea e dano renal, G–G intrafita, anos 1960); Rosenberg no fim dos anos 1960 (Miessler, cap. 1); Fe 4–5 g e 2,5 g na Hb (Grotto, p. 390); Hill n = 1 (hipérbole) e n ≈ 2,8 (Cotton p. 870), "o valor exato depende do pH" (p. 871); Fe 0,7–0,8 Å fora do plano, Fe–N ≈ 2,2 Å, deslocamento 0,75 Å (Cotton p. 871). Aritmética: 2^2,8 = 6,964 e S = 1/(1 + 6,964) = 0,1256 (12,6%, resposta 13 ± 3 confere); n = 1 dá 33%; t½ = ln 2 / 0,037 = 18,7 s; 3,7 × 10⁵ s⁻¹ dá 1,87 µs (a estimativa é declarada como nossa).

## Achados

| Gravidade | Onde | O que a fonte diz | Sugestão |
|---|---|---|---|
| **Importante** | `bioinorganica.mdx` l. 47 ("o Cotton descreve Fe(II) de spin baixo, p. 871"); `bioinorganica.json` `estado_cotton` e `divergencia`; `bioinorganica.ts` l. 127 (nota da forma oxi); questão 03, resolução ("o rótulo ... varia entre os livros"); mapa de fontes, decisão 1 | O Cotton **não** atribui estado de oxidação à forma oxi. Na p. 870 diz que a estrutura do grupo Fe–O₂ "ainda é desconhecida"; na p. 871 só diz que, ao ligar O₂, o Fe passa a spin baixo, com eg vazios, e entra no plano. "Iron(II)" aparece só para a **desoxi**. Também não diz "octaédrico" para a oxi. O Housecroft (p. 839) é quem dá Fe(III) + O₂⁻. | A "divergência" é atribuição nossa. Reescrever: "o Cotton (1972) diz que a estrutura do Fe–O₂ era então desconhecida e descreve só o spin baixo e o Fe no plano; o Housecroft adota Fe(III) + O₂⁻". Corrigir JSON, `FERRO.oxi.nota` e a resolução da questão 03. Hoje a honestidade declarada tem um erro de atribuição. |
| Detalhe | `bioinorganica.mdx` l. 51–53 e `conceitos.json` (efeito-bohr) | O deslocamento para a direita está na Fig. 25-E-2 (p. 870, curva pH 6,8); o texto sobre CO₂ baixando o pH e a Hb soltando mais O₂ está na p. 871. | Citar "p. 870–871" em vez de só "p. 871". |
| Detalhe | `bioinorganica.mdx` l. 70 (cromo) | O texto da p. 830 lista "Cr: essential (see Table 28.1)"; a tabela (p. 831) diz "claimed (not yet proven)". O módulo segue a tabela, que é a leitura mais prudente. | Opcional: uma frase "a p. 830 o livro o lista como essencial remetendo à tabela, que o qualifica". |
| Detalhe | `CisplatinaNoDNA.svelte` (rótulo "os 2 Cl saíram", descrição do estado ligado) | O Box diz só que os N-doadores coordenam ao Pt(II) e que há ligações G–G intrafita. Que os Cl sejam substituídos é inferência razoável, mas o livro não afirma. | Aceitável: o texto já avisa que não mostra como os Cl saem. Não há afirmação sobre qual N, sobre hidrólise nem sobre transplatina (conferido no .mdx, no JSON, no componente e nas questões). |
| Detalhe | Questão 04, dica 3 ("Compare as constantes: sem enzima e com ela") | O livro dá só k sem enzima e o fator 10⁷; não há constante "com enzima" medida. | Trocar por "compare a velocidade sem e com a enzima (fator 10⁷)". |
| Detalhe | Questão 01, dica 2 ("bem baixa, mais que uma hipérbole daria") | Ambígua: parece dizer "mais alta". Pretende-se "mais baixa". | Reescrever: "fica mais baixa do que a hipérbole daria". |
| Detalhe | `bioinorganica.json` `historia` | "Rosenberg, final dos anos 1960" está no Miessler (cap. 1), não no Housecroft; a `fonte` do bloco cita os dois, o que cobre. | Nada a fazer. |

Nenhum erro conceitual em figura, legenda ou alternativa de questão. Alternativas erradas das questões 02, 04 e 05 não são defensáveis. Na questão 05, "Fe" poderia lembrar a hemeritrina, mas o alvo "hemocianina" é só do Cu, e a dica 3 resolve. Cópia: frases reescritas, sem trecho próximo do livro; nenhum arquivo de `referencias/` no site (a lista do `git status` não os traz).

## Os pontos ⚠️
1. **Oxi-Hb:** o texto escolhe o Housecroft e declara a divergência, mas a metade "Cotton diz Fe(II) spin baixo" não tem base na página (ver achado importante). A geometria (Fe entra no plano, His puxada) vale nos dois livros.
2. **Frases sem fonte aberta:** efeito Bohr qualitativo, conferido no Cotton (p. 870–871). "Cr alegado, não provado", conferido na Tab. 28.1. Cooperatividade, conferida (p. 837). t½ ≈ 1,9 µs é declarada como estimativa nossa na tela, no texto e no código; a conta confere.
3. **P₅₀ de desenho:** declarado em todos os lugares ("curva ilustrativa, sem P₅₀ medido"). O truncamento do eixo antes do cruzamento é explicado. O Cotton (p. 871) diz que a Hb é "quase tão boa quanto a Mb" em pressão alta, ou seja, as curvas reais se encontram perto de 100%. Isso é coerente com a figura, mas não está na legenda.

## Pode publicar?
**Sim, como `em-breve` (nível de partida "ia"), depois de corrigir o achado importante**: é uma frase de atribuição e uma nota de dados. Os números conferem, os limites estão declarados na tela e não há afirmação sobre qual N da guanina, transplatina ou hidrólise.

## As 3 coisas que o Gabriel deve ver primeiro
1. **A atribuição ao Cotton do Fe(II) de spin baixo na oxi-Hb** (mdx l. 47, JSON, questão 03): é a única afirmação que a fonte não sustenta. Vale confirmar na p. 870–871 do próprio livro.
2. **A comparação 40 pm × 70–80 pm** e a escolha do Housecroft para o desenho: é decisão de convenção sua (figura "fora de escala" com 40 pm escrito). Confira se concorda com o rótulo.
3. **A cena das curvas de Hill:** o P₅₀ é de desenho (Mb = 0,1, Hb = 1), e a questão 01 (12,6%) depende dele. Confira se a etiqueta "ilustrativa" aparece bem visível no gráfico e se a questão não parece pedir um dado real.
