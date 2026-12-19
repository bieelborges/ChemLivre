# Mapa de fontes: módulo 5, Ácidos e bases (`acidos-e-bases`)

Data: 09/12/2026 · Dados: `src/data/acidos-e-bases.json` (todos `"revisao": "ia"`).
Conversões: **Miessler 5ª ed. (pt-BR): página impressa = página do PDF − 15** (conferido: PDF 184 traz o cabeçalho "169"). **CRC**: o texto indexado (`autorais e UFSC__crc handbook.txt`, preface diz 84ª ed., mas o rodapé das páginas diz "© 2000 CRC Press LLC") traz a tabela de constantes inorgânicas em PDF 1240–1241; pela sequência (a página anterior termina em "8-43") são **8-44 e 8-45**. Ver decisão 3.
Leitura feita só no texto indexado (sem abrir PDF); números de tabela conferidos entre si (h = (I−A)/2 etc.), mas **não olhados na imagem**.

## Tópicos por cena

| Cena | Tópico | Livro, página impressa | Ideia (palavras próprias) | Dado numérico |
|---|---|---|---|---|
| 1, 8 | HSAB (âncora e Pearson) | Miessler p. 199–202 (Tab. 6.14 e 6.15, p. 202) | Espécies polarizáveis ("moles") preferem parceiras moles; pequenas e pouco polarizáveis ("duras") preferem duras. | Classes por espécie em `especies` |
| 1, 8 | Exemplos que motivam | Miessler p. 199–201 | Haletos de prata e de lítio, SCN⁻ e CH₃Hg⁺ mostram a regra e a sua exceção aparente (LiF). | Ksp dos AgX; Tab. 6.13 (p. 201) |
| 8 | Classe (a)/(b) na tabela periódica | Miessler p. 200 (Fig. 6.14) | Íons de classe (b) ficam na parte inferior direita dos metais de transição. | sem número |
| 8 | Dureza absoluta | Miessler p. 203–205 (Tab. 6.16, p. 205; Fig. 6.15–6.16) | Dureza = metade da distância HOMO–LUMO; duro = lacuna grande. Diagrama pode enganar: o caráter iônico duro–duro não aparece (p. 203). | `dureza_absoluta_ev` |
| 8 | Drago E/C | Miessler p. 205–207 (Tab. 6.17, p. 206) | Duas parcelas (eletrostática e covalente) somam a entalpia do aduto. | `drago_kcal_mol` |
| 8 | Duro/mole não basta | Miessler p. 203 | Força de Brønsted também conta (n-BuLi + PhBr). | pKa ~50 (n-butano) e ~43 (benzeno) |
| 2, 3 | Brønsted–Lowry, par conjugado | Miessler p. 169 | Ácido doa H⁺, base recebe; o equilíbrio favorece o ácido e a base mais fracos. | sem número |
| 3 | pKa em água | CRC 8-44/8-45; Miessler p. 181 (oxiácidos), p. 182 (Tab. 6.8) | Tabelas de pKa inorgânicos e Ka de cátions aquosos. | `acidos_pka`, `oxiacidos_cloro`, `cations_aquosos_ka` |
| 4 | Nivelamento | Miessler p. 170–171 | Ácido mais forte que H₃O⁺ vira H₃O⁺ em água; em ácido acético glacial a ordem aparece (HClO₄ > HCl > H₂SO₄ > HNO₃). | sem número |
| 5 | Solventes anfotéricos | Miessler p. 169 (Tab. 6.2) | Cada solvente anfótero tem o seu cátion ácido e ânion básico; o pKíon marca o tamanho da janela. | `solventes` |
| 5 | Não anfotéricos | Miessler p. 170–171 | Sem reação com o soluto: sem nivelamento (LiAlH₄, NaH em Et₂O). | sem número |
| 5 (Entenda melhor) | Superácidos, H₀ | Miessler p. 171–172 (Tab. 6.3, p. 172) | Soluções mais ácidas que H₂SO₄ 100%; H₀ mais negativo = mais ácido. | `superacidos_h0` |
| 6 | Lewis, aduto, covalente coordenada | Miessler p. 182–183 (Fig. 6.6–6.8) | Base doa par, ácido aceita; HOMO da base com LUMO do ácido (BF₃·NH₃). | sem número |
| 6 | Escala de afinidade por BF₃ | Miessler p. 189–190 (Tab. 6.10, p. 190) | Ordena bases de Lewis por entalpia de formação do aduto com BF₃. | `afinidade_bf3_kj_mol` |
| 7 | Hidretos binários | Miessler p. 180 (Fig. 6.4–6.5) | Desce no grupo: mais ácido (H₂Se > H₂S > H₂O); cruza o período: NH₃ < H₂O < HF. | Fig. 6.4 só em escala (ΔH sem tabela) |
| 7 | Oxiácidos | Miessler p. 181 | Mais O terminal, base conjugada mais deslocalizada, ácido mais forte; cada ionização sobe ≈ 5 unidades de pKa. | `oxiacidos_cloro`, H₃PO₄ 2,15 / 7,20 / 12,37 |
| 7 | Cátions aquosos | Miessler p. 181–182 | Quanto maior a carga e menor o raio, mais ácido o aqua-íon. | `cations_aquosos_ka` |

## Dados e divergências (registradas, não resolvidas)
- **pKa × livro**: HClO₄ CRC −1,6 (20 °C) × Miessler (−10), entre parênteses; HClO₂ 1,94 × 2; HClO 7,40 × 7,2; H₃PO₄ 2,16 × 2,15. Entram os dois campos (`fonte` + `outra_fonte`); o CRC é o valor de referência.
- **Água**: Miessler pKíon 14,0; CRC pKa(H₂O) 13,995. Mesmo equilíbrio (só muda a convenção de concentração); usar 14,0 na figura.
- **Drago, dietilsulfeto**: EB 0,399 na tabela, 0,339 no exemplo. Marcado em `a_conferir`.
- **Classe de Cl⁻**: Tabela 6.14 o coloca na coluna dura, texto o chama "menos duro" que F⁻ (p. 201). Mantido `duro`.
- **Ácidos duros que "não se encaixam"**: Cr³⁺, Fe³⁺ estão na coluna dura, mas o texto avisa (p. 201). O pareamento deve cuidar disso.
- **Cu²⁺, Zn²⁺, Ni²⁺**: intermediários na Tab. 6.15; o texto usa Zn²⁺ como "duro" e Cu²⁺ aparece em classe (b) (p. 200). Boa discussão no cartão: decisão 1 do contrato (intermediário = "depende").

## Figuras de referência (só modelo; redesenhar)
| Conceito | Onde | Por que funciona |
|---|---|---|
| HSAB, classes na periódica | Miessler Fig. 6.14, p. 200 | Colore a tabela periódica por classe de uma vez. |
| HOMO–LUMO duro×mole | Miessler Fig. 6.15, p. 204 | Dois diagramas lado a lado mostram a lacuna. (Lembrar a ressalva da p. 203.) |
| Dureza dos halogênios | Miessler Fig. 6.16, p. 205 | Níveis HOMO/LUMO por elemento com h e χ marcados. |
| BF₃·NH₃ | Miessler Fig. 6.6–6.7, p. 183 | Orbitais de fronteira e diagrama de energia juntos. |
| Hidretos binários | Miessler Fig. 6.4–6.5, p. 180 | Grade da periódica com as duas setas (acidez × eletronegatividade). |
| Nivelamento / janela | nenhuma figura boa no Miessler; `autorais e UFSC__AULAS 09 E 10 TEORIAS ÁCIDO BASE enviada 180721.txt` e `Distribuição ácidos.txt` tratam o tema (texto indexado, slides não olhados) | Sugerido: eixo vertical de pKa com a janela de cada solvente (dados em `solventes`). Sem imagem livre pesquisada. |

## Conceito → página (para `conceitos.json`)
hsab 199, classe (a)/(b) 200, dureza absoluta 203, Brønsted–Lowry 169, base conjugada 169, efeito nivelador 170–171, solvente anfótero 169, superácido/H₀ 171–172, ácido de Lewis 182, orbitais de fronteira 183, aduto 182, ligação covalente coordenada 182, polarizabilidade 199.

## Conceitos de glossário sugeridos (definição ≤ 40 palavras; não editei `conceitos.json`)
1. `acido-bronsted` — Espécie com tendência a doar H⁺; a base é a que recebe. Cada ácido gera uma base conjugada, e o equilíbrio favorece os dois mais fracos. (Miessler p. 169)
2. `par-conjugado` — Ácido e base que diferem só de um próton (H₃O⁺/H₂O; NH₄⁺/NH₃). Em cada par, quanto mais forte um, mais fraco o outro. (p. 169)
3. `efeito-nivelador` — Em um solvente, nenhum ácido é mais forte que o cátion do próprio solvente (H₃O⁺ em água); HCl, HNO₃ e HClO₄ parecem igualmente fortes. Outro solvente os diferencia. (p. 170–171)
4. `solvente-anfotero` — Solvente que pode ceder e receber H⁺ (água, NH₃, ácido acético). Seu pKíon dá a janela de acidez em que ácidos e bases se distinguem. (p. 169–170)
5. `superacido` — Meio mais ácido que H₂SO₄ 100% (H₀ < −11,9); protona até hidrocarbonetos. Ex.: HSO₃F–SbF₅. (p. 171–172)
6. `acido-lewis` — Aceitador de par de elétrons; a base de Lewis o doa. Os dois formam um aduto por ligação covalente coordenada. Inclui H⁺, BF₃ e íons metálicos. (p. 182)
7. `orbitais-de-fronteira` — HOMO da base e LUMO do ácido: a doação do par ocorre entre eles, e a formação do aduto estabiliza os elétrons do HOMO doador. (p. 182–183)
8. `hsab` — Ácidos e bases moles (polarizáveis) preferem parceiros moles; duros (pequenos, pouco polarizáveis) preferem duros. É guia qualitativo, com casos intermediários. (p. 199–202)
9. `polarizabilidade` — Facilidade com que a nuvem eletrônica se deforma sob um campo vizinho. Cresce com tamanho e número de elétrons, e define a "maciez". (p. 199, 201–202)
10. `dureza-absoluta` — h = (I − A)/2, metade da diferença entre energia de ionização e afinidade eletrônica; espécie dura tem lacuna HOMO–LUMO grande. (p. 203)

## Sugestão de linhas para `docs/regras/REFERENCIAS.md`
- Miessler et al., Química Inorgânica, 5ª ed., Pearson, 2014, cap. 6 (p. 163–209): acervo local; página = PDF − 15.
- CRC Handbook of Chemistry and Physics, tabela "Dissociation Constants of Inorganic Acids and Bases" (Perrin, 1982): acervo local; edição a confirmar (decisão 3).
- Pearson, J. Am. Chem. Soc. 1963, 85, 3533; J. Chem. Educ. 1968, 45, 581 e 643; Inorg. Chem. 1988, 27, 734 (citados pelo Miessler; artigos não abertos).
- Drago, J. Chem. Educ. 1974, 51, 300; Laurence e Gal, Lewis Basicity and Affinity Scales, Wiley, 2010 (via Miessler).

## ⚠️ Decisões para o Gabriel
1. **Classes duro/mole vêm só do Miessler** (Pearson 1968 via livro). Pearson 1963 e 1988 não foram abertos; se quiser mais espécies (Pb²⁺, Sn²⁺, SCN⁻, H⁻), abrir o artigo pela UFSC.
2. **HClO₄: −1,6 (CRC) × −10 (Miessler)**: qual mostrar na escala de nivelamento? Sugestão: o CRC, com o −10 no "Entenda melhor".
3. **Edição do CRC**: o arquivo indexado diz 84ª ed. na apresentação, mas as páginas têm "© 2000". Conferir (se é outra edição, mudar o nome nas fontes).
4. **NH₃ líquida**: o livro dá pKíon 27 sob "25 °C", embora ferva a −33,4 °C; usar 27 com a nota "dado do livro".

## Pendências
- `[PENDENTE_FONTE]`: pKa de HCl, HBr, HI, HNO₃ (para o eixo do nivelamento: representar como "forte, nivelado" sem número).
- Raios iônicos para a TabelaHsab (não buscados; pedir nova rodada ao bibliógrafo).
- Conferência na imagem: Tab. 6.16, 6.17, 6.13 (OCR; recomendo ao revisor). O estado `ia` vale só como "conferido com o texto".
