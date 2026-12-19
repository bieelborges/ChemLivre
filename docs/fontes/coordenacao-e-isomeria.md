# Mapa de fontes: módulo 9, Compostos de coordenação e isomeria (`coordenacao-e-isomeria`)

Data: 10/12/2026 · Dados: `src/data/coordenacao.json` (tudo `"revisao": "ia"`).
Conversões: **Miessler 5ª ed. (pt-BR): página impressa = PDF − 15** (cabeçalho "=== p. 330 (PDF)" = p. 315, conferido). **IUPAC Brief guide (Hartshorn et al., Pure Appl. Chem. 2015, 87, 1039–1049): impressa = 1038 + página do PDF** (PDF p. 4 = 1042). Leitura só no texto indexado, sem abrir PDF; tabelas 9.3 e 9.4 do Miessler têm OCR embaralhado (dentição e átomo doador conferidos na imagem das p. 312–313 pela revisão de 10/12/2026).
**Red Book completo ausente** do acervo: o que não está no Miessler nem no artigo é `[PENDENTE_FONTE]`.

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1, 6, 7 | Fluxograma dos isômeros | Miessler p. 316 (Fig. 9.7) | Mesmas ligações entre os mesmos átomos? Sim: estereoisômeros (diastereômeros ou enantiômeros); não: estruturais. | árvore em `isomeria.arvore` |
| 2 | Geometrias por NC | Miessler p. 330–338 (9.4) | A forma resulta de vários fatores (RPECV, ocupação d, estérica, cristal); d¹⁰ linear, d⁸ plano-quadrado, etc. | `geometrias` (NC 2–6; 7 e 8 citados) |
| 3 | Ligantes, quelatos, dentição | Miessler p. 311–313 (Tab. 9.2–9.4) | Ligantes com dois ou mais pontos de fixação são quelantes; anéis de 5–6 átomos são os comuns. | `ligantes` (21) |
| 4 | Nomenclatura | Miessler p. 314–315 (regras 1–9); IUPAC p. 1042–1043 | Ligantes em ordem alfabética (prefixo não conta), -o/-ido, número de oxidação, -ato com radical latino. | `nomenclatura.regras` (11) |
| 5 | Hidrato, ionização, coordenação, ligação | Miessler p. 324–327 | Mesma fórmula, ligantes ou íons trocando de lugar (ou átomo doador diferente). | `isomeria.tipos` |
| 6 | cis/trans, fac/mer | Miessler p. 314, 316–317; IUPAC p. 1048 | Quadrado plano MA₂B₂ e octaedro MA₄B₂: cis/trans; MA₃B₃: fac/mer. | `isomeria.contagens` |
| 6, 1 | Contagem de estereoisômeros | Miessler p. 318–320 (Tab. 9.5–9.6, Ex. 9.1–9.2) | Método de Bailar: fixar um par trans, variar os outros dois, depois remover duplicatas e testar o espelho. | 21 contagens |
| 7 | Quiralidade Δ/Λ | Miessler p. 317, 320–322 | Quiral = sem eixo impróprio Sₙ; hélice de três anéis: anti-horário Λ, horário Δ. | convenção em `convencoes.delta_lambda` |
| Entenda melhor | Werner | Miessler p. 307–309 (Tab. 9.1) | Blomstrand propôs cadeias de NH₃; Werner, seis ligantes diretos ao Co; o número de íons em solução decidiu. | íons: 4, 3, 2, 0 (conferido na imagem, Tab. 9.1, p. 308) |

## Contagens de isômeros do livro (para o teste do modelo)
Miessler **Tabela 9.6, p. 319** (estereoisômeros / pares enantioméricos): MA₆ 1/0 · MA₅B 1/0 · **MA₄B₂ 2/0** · **MA₃B₃ 2/0** · MA₄BC 2/0 · MA₃BCD 5/1 · MA₂BCDE 15/6 · **MABCDEF 30/15** (texto p. 318: 15 diastereoisômeros, cada um com enantiômero) · **MA₂B₂C₂ 6/1** (Ex. 9.1, p. 320: 4 aquirais + 1 par) · MA₂B₂CD 8/2 · MA₃B₂C 3/0 · M(AA)(BC)de 10/5 · M(AB)(AB)cd 11/5 · M(AB)(CD)ef 20/10 · M(AB)₃ 4/2 · M(ABA)cde 9/3 · M(ABC)₂ 11/5 · M(ABBA)cd 7/3 · M(ABCBA)d 7/3. **M(AA)(BB)cd = 5 (2 pares + 1 aquiral)**: Ex. 9.2, p. 320. **M(AA)₃ = 2 (Δ e Λ) NÃO está na Tabela 9.6**: vem do texto de p. 320–321 (marcado `derivada` no JSON).
**Conferência por força bruta** (24 rotações do octaedro, bidentado só em sítios cis, espelho testado): as 19 linhas monodentadas e bidentadas acima + M(AA)₃ + M(AA)(BB)cd batem todas com o livro (as de tri/tetra/pentadentados, ABA, ABC, ABBA, ABCBA, não foram recontadas). **Nenhuma inversão de dígitos do OCR.**

## Divergências entre fontes (também em `divergencias` do JSON)
1. **NH₃ como ligante**: livro "amino" (regra 5, p. 314) e "amina" (Tab. 9.2 cont., p. 312); com prefixo alterna "tetramino" (regras 2, 4, 6, 8) e "tetra-amino" (regra 7, p. 314), "penta-aqua" e "tetraidroxi" (p. 616); IUPAC 2015 "ammine", sem elisão e sem hífen ("tetraaqua", p. 1042–1043). Site: hífen entre vogais iguais (regra 7); h cai depois do prefixo (p. 616).
2. **Aniônicos**: livro "cloro, bromo, ciano" (-o); IUPAC 2015 "chlorido, bromido" (-ido) (p. 1043).
3. **Estado de oxidação em sais**: regra 1 do livro (p. 314) escreve "hexacianoferrato de potássio(III)"; o Exercício 9.2c (p. 315) e o IUPAC põem o número junto ao metal.
4. **Radicais latinos**: livro cita Fe, Ag, Au, Pb, Sn; IUPAC acrescenta Cu (cuprato).
5. Tabela 9.5 do livro usa a notação ⟨ab⟩ (trans) e numeração octaédrica 1–6 (axiais 1 e 6).

## Figuras de referência (só modelo; redesenhar com código)
| Conceito | Onde | Por que funciona |
|---|---|---|
| Fluxograma de isômeros | Miessler Fig. 9.7, p. 316 | Duas perguntas (mesmas ligações? igual ao espelho?) levam a todos os tipos. |
| fac/mer | Miessler Fig. 9.9, p. 317 | Os mesmos [Co(NH₃)₃Cl₃] vistos de modo a mostrar face versus plano. |
| Enantiômeros de [M⟨ab⟩⟨cd⟩⟨ef⟩] | Miessler Fig. 9.12, p. 318 + Tab. 9.5, p. 319 | Octaedro numerado 1–6; os 15 pares organizados em quadros 1×3 de pares trans. |
| Hélice Δ/Λ | Miessler Fig. 9.13–9.15, p. 320–321 | Compara com hélice de barco/parafuso (analogia) e depois mostra o giro da face. |
| Método de Bailar passo a passo | Miessler Ex. 9.1, p. 320 | Isômeros desenhados em linhas A/B com a marcação "quiral/sem quiralidade". |
| Distorções do octaedro | Miessler Fig. 9.31, p. 335; Fig. 9.32, p. 336 | Alongado × comprimido; prisma × antiprisma (60°). |
| Nomes por camadas | IUPAC Tab. 5–6, p. 1042–1044 | Estrutura → ligantes → ligantes com nome → nome montado, em linhas alinhadas. |
Imagem livre (CC0/CC BY): **não pesquisada** (sem acesso à rede neste fluxo); o `construtor-de-visuais` pode redesenhar tudo a partir de `coordenadas_idealizadas` e das tabelas.

## Conceito → página (alimenta `conceitos.json`)
número de coordenação 330 · ligante/quelato/dentição 312 · esfera de coordenação 314 · isomeria geométrica 314 e 316 · fac/mer 317 · quiralidade/enantiômero 316–317 · Δ/Λ 321 · hidrato 324–325 · ionização 325 · coordenação 325–326 · ligação (ambidentado) 326–327 · Werner 307–309.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Miessler, Fischer, Tarr. *Química Inorgânica*, 5ª ed., Pearson, 2014, cap. 9, p. 307–340 · acervo local · módulo 9.
- Hartshorn et al. *Brief guide to the nomenclature of inorganic chemistry*. Pure Appl. Chem. 2015, 87, 1039–1049. DOI 10.1515/pac-2014-0718 (acesso aberto) · módulo 9.
- A obter: IUPAC *Nomenclature of Inorganic Chemistry, Recommendations 2005* (Red Book), RSC, ISBN 0-85404-438-8.

## ⚠️ Decisões para o Gabriel
1. **Nome da NH₃ (amin/amino/ammine) e sufixo -o × -ido**: o livro e o IUPAC divergem. Sugestão: seguir o Miessler pt-BR (contrato) mas declarar a divergência e **sem elisão** de vogais; confirmar a forma em português adotada no Brasil (SBQ).
2. **M(AA)₃ = 2**: o livro só traz isso no texto; manter na tela como "derivado do texto, p. 320–321".
3. A "dentição" do EDTA é 6 (p. 312); anéis dos aminoácidos etc. ficam fora.

## Pendências
- Red Book: ordem de fórmulas (IUPAC seção 2.7, p. 1046, não lida), ligantes em ponte complexos, organometálicos η: `[PENDENTE_FONTE]`.
- Ângulos do prisma trigonal e das geometrias NC 7–8: `[PENDENTE_FONTE]` (o livro não os dá).
- Conferidos na imagem (revisão de 10/12/2026): carga do EDTA (−4, hexadentado, p. 312), átomos doadores das Tabelas 9.3–9.4, íons de Werner 4/3/2/0 (p. 308). "dicianourato" (p. 315) é erro de impressão do livro, corrigido para "aurato" pela tabela da mesma regra.
- "cromato": exemplo na p. 463 (Problema 12.3). "niquelato": sem exemplo no livro nem no artigo IUPAC `[PENDENTE_FONTE]`.
- Os termos lel/ob não estão no livro: o site usa a notação da p. 323 (Δλλλ, Δδδδ).
- Grupos de ponto das geometrias (Oh, Td, D4h…): geometria idealizada; `simetria.json` só tem SF₆ (Oh) entre os octaedros; nenhum complexo ainda.
