# Mapa de fontes: módulo 7, Redox, diagramas de Latimer e de Frost (`redox`)

Data: 10/12/2026 · Dados: `src/data/redox.json` (todos `"revisao": "ia"`).
Conversões: **Miessler 5ª ed. (pt-BR): página impressa = página do PDF − 15** (cabeçalhos "=== p. 265 (PDF)" = p. 250, conferidos no texto). **CRC**: o texto indexado traz "© 2000 CRC Press LLC" (não é a 84ª ed. confirmada); a seção "Electrochemical Series" ocupa as páginas **PDF 1218–1227** do arquivo local, **sem numeração impressa no texto**: a página impressa fica `[PENDENTE_FONTE]` (não inferi um número). Bard, Parsons e Jordan (1985), fonte primária do CRC, **não está no acervo**.
**Leitura só no texto indexado (sem abrir PDF).** O Apêndice B-7 do Miessler (Latimer de outros elementos) **não está no texto local**: por isso Cl, Mn e Cr vêm só do CRC.

## Tópicos por cena

| Cena | Tópico | Livro, página impressa | Ideia (palavras próprias) | Dado numérico |
|---|---|---|---|---|
| 1, 3 | Diagrama de Latimer | Miessler p. 250 | Lista, da espécie mais oxidada à mais reduzida, o E° de cada passo de redução. | Latimer do H, do O (ácido e básico) |
| 2 | Por que nE° | Miessler p. 251 (Ex. 8.1) | Potencial não soma, ΔG° soma; por isso soma-se n·E° e divide-se pelo total de elétrons. | O₂/H₂O = 1,23 V (média de 0,695 e 1,763) |
| 3 | Construção do Frost | Miessler p. 251–252 | Parte-se da espécie de estado 0 em (0, 0); cada passo desloca o ponto de (variação de estado de oxidação × E°). | N em ácido, `elementos[N]` |
| 1 | Fig. 8.4 (N em ácido) | Miessler p. 251; gabarito p. 615 (Apêndice, PDF 630) | A inclinação da reta entre duas espécies é o E° do par (eixo x decrescente: E° positivo desce para a direita; "mais íngreme" não significa "mais oxidante"). | 9 pontos de Frost |
| 1, 4 | Ler a inclinação; E° "pulando" | Miessler p. 252 | A inclinação da reta entre dois pontos é o E° do par; N₂O → NH₃OH⁺ dá −0,05 V. | −0,05 V (verificável no JSON) |
| 4 | Desproporcionamento | Miessler p. 251 (H₂O₂ em ácido) e p. 292 (Cl₂ em base, Fig. 8.37) | Espécie acima da reta entre vizinhas se decompõe nelas. | H₂O₂: 0,695 < 1,763, E°(reação) = 1,068 V |
| 4 | Uso: Cu em HNO₃ | Miessler p. 253 (Fig. 8.5, p. 252) | Retas do oxidante mais íngremes que as do metal indicam reação espontânea; "termodinâmico" ≠ "o que sai". | sem número novo |
| 5 | pH muda o diagrama | Miessler p. 250 (H, O); CRC (Cl, Mn) | Em base muda a semirreação (OH⁻ no lugar de H⁺), logo o E° e a forma do Frost. | Cl ácido × básico, Mn ácido × básico |
| 6 | Água como limite | CRC (O₂/H₂O, H⁺/H₂); Miessler p. 250 nota III | O₂/H₂O e H⁺/H₂ caem 0,0592 V por unidade de pH; fora da faixa a água é oxidada ou reduzida. | 1,229 / 0,401 V e 0 / −0,8277 V; inclinação 0,05916 V/pH |
| 6 | Ellingham | `[PENDENTE_FONTE]` | Só menção; o Miessler local não traz o termo. | nenhum |

## Dados com fonte, conferências e divergências
- **N em ácido (Miessler p. 251, OCR embaralhado nas setas)**: os 8 E° foram reconstruídos pelas posições e conferidos **por soma** contra os pontos de Frost do gabarito do Exercício 8.3 (p. 615): 1,77; 3,36; 4,36; 5,42; 6,22; 1,87; 0,46; −0,815 batem com a soma dos E° (dif. ≤ 0,006 V, arredondamento do livro: 4,356 → "4,36"; 5,426 → "5,42"; 6,229 → "6,22"). **Sem inversão de dígitos detectada**. Também fecha contra o CRC: NO₃⁻/NO (3 e⁻) 0,9563 × 0,957; NO₃⁻/HNO₂ 0,9365 × 0,934; NO/N₂ 1,68 × 1,678; HNO₂/N₂O 1,293 × 1,297.
- **Miessler × CRC (N)**: HNO₂/NO 0,996 × 0,983 (única diferença > 0,01); N₂O/N₂ 1,77 × 1,766; NH₃OH⁺/N₂H₅⁺ 1,41 × 1,42; N₂/NH₃OH⁺ (−1,87) **não achado no CRC local**. Valores do CRC lidos numa coluna separada das reações (texto embaralhado); o alinhamento reação↔valor foi inferido pela ordem crescente das Tabelas 2–3 e pelas somas acima.
- **Cl (CRC, ácido e básico)**: 5 etapas em ácido (1,189; 1,214; 1,645; 1,611; 1,35827) e 5 em base (0,36; 0,33; 0,66; ClO⁻/Cl₂ derivado; 1,35827). Fecham com semirreações diretas do CRC em ≤ 0,02 V (ClO₃⁻/Cl₂ 1,4658 × 1,47; ClO₄⁻/Cl₂ 1,3867 × 1,39; HClO/Cl⁻ 1,4845 × 1,482; ClO₃⁻/Cl⁻ básico 0,610 × 0,62). **Divergência interna do CRC**: ClO⁻/Cl⁻ em base = 0,841 (Tabela 2) e 0,81 (Tabela 1); usei 0,841. **ClO⁻/Cl₂ não existe no CRC local**: derivado (2·0,841 − 1,35827 = 0,3237 V; com 0,81 seria 0,262), marcado `tipo: "derivada"`; o veredito "Cl₂ desproporciona em base" (Miessler p. 292) vale nos dois casos.
- **Mn (CRC)**: ácido: MnO₄⁻/MnO₂ 1,679, MnO₂/Mn²⁺ 1,224, Mn³⁺/Mn²⁺ 1,5415, Mn²⁺/Mn −1,185; MnO₂/Mn³⁺ **derivado** (2·1,224 − 1,5415 = 0,9065). Estado +6 em ácido não existe no CRC local (omitido). **O CRC não fecha perfeito**: MnO₄⁻/Mn²⁺ direto (1,507) × cadeia (1,497) = 0,010 V; no Frost o MnO₄⁻ fica em 5,115 (cadeia) ou 5,165 (direto), diferença 0,05 V em nE°. **Básico: lacuna**: MnO₄⁻/MnO₄²⁻ 0,558, MnO₄²⁻/MnO₂ 0,60, Mn(OH)₃/Mn(OH)₂ 0,15, Mn(OH)₂/Mn −1,56, mas **falta MnO₂ ↔ Mn(OH)₃/Mn(OH)₂** (`[PENDENTE_FONTE]`): o Frost básico do Mn fica em dois segmentos que não estão no mesmo eixo.
- **Cr (alternativa proposta, completa)**: ácido Cr₂O₇²⁻/Cr³⁺ 1,232, Cr³⁺/Cr²⁺ −0,407, Cr²⁺/Cr −0,913 (fecha com Cr³⁺/Cr −0,744: soma −0,744); básico CrO₄²⁻/Cr(OH)₃ −0,13, Cr(OH)₃/Cr −1,48. Todos diretos do CRC.
- **Água (CRC)**: O₂/H₂O 1,229 V (ácido), O₂/OH⁻ 0,401 V (base), H₂O/H₂ −0,8277 V (base; Miessler −0,828). Nernst: 2,303RT/F = 0,05916 V (R e F do CODATA 2018, NIST); conferência: 1,229 − 14·0,0592 = 0,400 (CRC 0,401); −14·0,0592 = −0,829 (CRC −0,8277).
- **H₂O₂ (Miessler p. 250–251)**: ácido O₂ →0,695→ H₂O₂ →1,763→ H₂O; base O₂ →−0,0649→ HO₂⁻ →0,867→ OH⁻. **Divergência com o CRC**: 1,776 (H₂O₂/H₂O, ácido), −0,076 e 0,878 (base). Cada conjunto fecha com O₂/OH⁻ = 0,401 V. E°(2 H₂O₂ → 2 H₂O + O₂) = 1,068 V, ΔG° ≈ −206 kJ por mol da reação escrita (n = 2). Miessler p. 251 só mostra o ΔG° como exercício; o número é cálculo do bibliógrafo.

## Figuras de referência (só modelo; redesenhar)
| Conceito | Onde | Por que funciona |
|---|---|---|
| Frost do N em ácido | Miessler Fig. 8.4, p. 251 | Pontos rotulados e ligados por retas, estado de oxidação no eixo x (decrescente): a inclinação se lê sem cálculo. |
| Frost do Cu | Miessler Fig. 8.5, p. 252 | Série curta e legível para o argumento "Cu em HNO₃"; boa para comparar inclinações de duas figuras. |
| Frost do Cl em ácido × base | Miessler Fig. 8.37, p. 292 | Duas linhas (tracejada e contínua) no mesmo eixo mostram o efeito do pH de uma vez. |
| Latimer | Miessler p. 250 (texto) | Linha única com estados de oxidação em cima e E° sobre as setas: a "legenda" do Frost. |
| Estabilidade da água | nenhuma figura conferida no texto local | Sugerido: faixa horizontal com duas retas inclinadas (−0,0592 V/pH), desenhada a partir de `agua`. Sem imagem livre pesquisada. |

## Conceito → página (para `conceitos.json`)
diagrama de Latimer 250–251; diagrama de Frost 251–252; potencial padrão de redução 250 (nota III); nE° e ΔG° = −nFE° 251; estado de oxidação (já existente); desproporcionamento 251 (H₂O₂), 292 (Cl₂); comproporcionamento: **`[PENDENTE_FONTE]`** (o livro local não o define; o Miessler usa o termo "comproporcionamento" em outro ponto, não localizado); domínio de estabilidade da água e equação de Nernst: CRC (valores), sem página do Miessler; Ellingham `[PENDENTE_FONTE]`.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Miessler, Fischer, Tarr. *Química Inorgânica*, 5ª ed., Pearson, 2014, cap. 8, p. 250–253 e 292 · acervo local · módulo 7.
- CRC Handbook of Chemistry and Physics (texto local, © 2000), "Electrochemical Series" (Vanýsek) · módulo 7. Fonte primária do CRC: Bard, Parsons, Jordan, *Standard Potentials in Aqueous Solutions*, Marcel Dekker, 1985 (comprar/consultar).
- CODATA 2018: R https://physics.nist.gov/cgi-bin/cuu/Value?r · F https://physics.nist.gov/cgi-bin/cuu/Value?f
- A obter: Miessler Apêndice B-7 (Latimer de vários elementos), para fechar Mn em base.

## ⚠️ Decisões para o Gabriel e avisos ao coordenador
1. **Erro no contrato (seção 2, `desproporciona`)**: diz "desproporciona se E° da direita < E° da esquerda". No Latimer (oxidado à esquerda) a regra do Miessler (p. 251) é **E° da direita > E° da esquerda** (H₂O₂: 0,695 < 1,763). Corrigir antes de o construtor escrever o modelo; está também em `convencoes.desproporcionamento` do JSON.
2. **Manganês em base não fecha** com o CRC local (falta MnO₂ ↔ Mn(OH)₃). Opções: (a) trocar o Mn pelo **Cr** nas telas de base (já no JSON como `elementos[Cr]`, com semirreações diretas em ácido e base); (b) manter Mn em ácido e mostrar o Cr só em base; (c) obter o Apêndice B-7 do Miessler.
3. **Cloro em base**: o ponto ClO⁻ usa um valor **derivado** (0,3237 V; 0,262 V se se usar o 0,81 da Tabela 1 do CRC). A tela deve dizer que é calculado.
4. **Edição do CRC** é de 2000 e a numeração das páginas não aparece no texto: a citação ficará "seção Electrochemical Series" até alguém olhar o livro físico ou o PDF (ver pendências).
5. Mn em ácido: sem +6 (ausente no CRC); o ponto MnO₄⁻ tem 0,05 V de incerteza em nE° (CRC inconsistente consigo).

## Pendências
- Página impressa do CRC (Electrochemical Series) e do Apêndice B-7 do Miessler: conferir olhando a imagem (não abri PDF).
- Comproporcionamento (definição com página), Ellingham (página), MnO₂/Mn(OH)₃ em base, N₂/NH₃OH⁺ no CRC.
- Os E° do CRC estão numa coluna desalinhada do texto indexado; o alinhamento foi inferido por ordem crescente e conferido por somas. Conferir na imagem os que foram só inferidos: HNO₂/NO (0,983) e HClO₂/Cl⁻ (1,570).
