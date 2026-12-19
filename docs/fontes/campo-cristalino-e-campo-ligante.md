# Mapa de fontes: módulo 10, Teoria do campo cristalino e do campo ligante (`campo-cristalino-e-campo-ligante`)

Data: 10/12/2026 · Dados: `src/data/campo-cristalino.json` (tudo `"revisao": "ia"`).
Conversões: **Miessler 5ª ed. (pt-BR): página impressa = PDF − 15** (cabeçalho "=== p. 380 (PDF)" traz "365"; "=== p. 399 (PDF)" traz "384"; conferido). Leitura no texto indexado (`referencias-texto/…Miessler.txt`, linhas 27089–29630) e **conferência na imagem** das páginas (revisão independente de 10/12/2026: p. 353, 365, 366, 372, 375, 379–382, 384–385; construtor, 11/12/2026: p. 357 e 359, Tab. 10.4, Γσ e Fig. 10.5).
**Lever e Shriver ausentes** do acervo: Δo e P só do Miessler. kJ/mol são **derivados** (cm⁻¹ ÷ 83,5935; NIST/CODATA, https://physics.nist.gov/cuu/Constants/energy.html).

## Correção ao contrato (numeração das tabelas)
- A **Tabela 10.5 (p. 364)** é só o diagrama de preenchimento spin alto × baixo (d¹–d¹⁰), **sem números**.
- A tabela de **EECC (EECL), pares (Pc) e trocas (Pe) é a Tabela 10.7, p. 366**. O JSON usa a 10.7.
- Série espectroquímica: **p. 379–380** (10.4.4). Jahn–Teller: **p. 384–385**. Δt: **p. 372**.

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1, 4 | Δo e P, spin alto × baixo | Miessler p. 363–365 (10.3.2, Tab. 10.5–10.6) | Se a separação Δo supera o custo de emparelhar (P), os elétrons se emparelham em t2g (spin baixo); se não, ocupam eg (spin alto). | `delta_o.ions_aquosos` (15 íons) |
| 1, 6 | Δo de complexos de um mesmo metal | Miessler p. 382 (Tab. 10.12) | No Cr³⁺, trocar o ligante muda Δo de ~9 600 (I⁻) a ~26 300 cm⁻¹ (CN⁻); Δo = 3eσ − 4eπ. | `delta_o.complexos` (10) |
| 2 | Evidências: magnetismo | Miessler p. 351–353 (Tab. 10.3) | Para a 1ª série, o momento só de spin, √(n(n+2)), basta para contar elétrons desemparelhados; a parte orbital é pequena. | `momentos` (10 íons) |
| 3 | Campo cristalino, baricentro | Miessler p. 356 (Fig. 10.2) | Repulsão eletrostática: eg (apontam para os ligantes) sobem 0,6 Δo; t2g (entre eles) descem 0,4 Δo; a média se conserva. | `convencoes.baricentro` |
| 4 | EECC d¹–d¹⁰ | Miessler p. 365–366 (Fig. 10.11, Tab. 10.7) | A EECC soma −2/5 Δo por elétron em t2g e +3/5 por elétron em eg; só d⁴–d⁷ têm dois arranjos possíveis. | `eecc.tabela` |
| 4 (entenda melhor) | Pc e Pe (troca) | Miessler p. 363–364 (Ex. 10.1) | O emparelhamento tem custo coulombiano; a troca entre elétrons de mesmo spin, no mesmo nível, estabiliza. | `trocas_Pe`, `pares_Pc` |
| 4 (entenda melhor) | Entalpias de hidratação em "dupla alça" | Miessler p. 367–368 (Fig. 10.12) | d³ e d⁸ ficam abaixo da reta esperada porque têm a maior EECC de campo fraco. | sem número no JSON |
| 5 | Tetraedro e quadrado plano | Miessler p. 372 (Fig. 10.18), p. 375 (Tab. 10.10), p. 381 | Δt ≈ 4/9 Δo, com ordem invertida; tetraédricos de spin baixo são raros. | `geometrias` |
| 6 | Campo ligante: GOL por simetria (Γσ, Γπ), σ, π-doador, π-receptor | Miessler p. 357–363 (Tab. 10.4, Fig. 10.3, 10.5, 10.7, 10.9, 10.10), p. 377–378 | Doação π sobe t2g e encolhe Δo; retrodoação π para orbitais vazios do ligante desce t2g e aumenta Δo. | — |
| 6 | Série espectroquímica | Miessler p. 379–380 | Junta as sublistas σ, π-doadores e π-receptores numa ordem só, de CO/CN⁻ a I⁻. | `serie_espectroquimica` (14) |
| 7 | Jahn–Teller | Miessler p. 384–385 (Fig. 10.29) | Ocupação desigual de níveis degenerados distorce o octaedro (em geral, alongamento em z); forte se o desigual é eg. | `jahn_teller` |

## Conferências por consistência (o OCR não foi aceito sem conta)
- **Tab. 10.3**: μS = √(n(n+2)) e μS+L = √(4S(S+1)+L(L+1)) recalculados para os 10 íons: **todos batem** (1,73/3,00; 2,83/4,47; 3,87/5,20; 4,90/5,48; 5,92/5,92).
- **Tab. 10.7**: EECC (−2/5, +3/5), número de pares e de trocas (contagem do Ex. 10.1) recalculados nas 20 células: **todos batem**; diferenças forte − fraco (d⁴ −Δo+Pc; d⁵ −2Δo+2Pc; d⁶ −2Δo+2Pc+2Pe; d⁷ −Δo+Pc+Pe) conferem.
- **Tab. 10.12**: Δo = 3eσ − 4eπ recalculado nas 10 linhas: **todas batem** (ex.: CN⁻ 3·7530 + 4·930 = 26 310).
- **Jahn–Teller**: o OCR perdeu as lacunas; posições reconstruídas pela regra do livro (eg desigual = forte; t2g desigual = fraco) e coincidem com a sequência lida.
- **Δt = 4/9**: consistente com a sobreposição angular (t2 = 4/3 eσ; Δo = 3eσ).
- **Tab. 10.6** (sem conferência interna): as 15 linhas **conferidas na imagem** (revisão de 10/12/2026), inclusive Co²⁺ 8 400 e Ni²⁺ 8 600 cm⁻¹ e o "b" (estimado) do Mn²⁺. O campo `conferir_na_imagem` saiu do JSON; o teste escreve a tabela inteira.
- **GOL σ (p. 357, imagem)**: Γσ = 6 0 0 2 2 0 0 0 4 2 → A1g + Eg + T1u, recalculado pela fórmula de redução com a tabela de Oh do módulo 3; Γπ = 12 0 0 0 −4 0 0 0 0 0 → T1g + T2g + T1u + T2u (p. 360). Ordem dos níveis da Fig. 10.5 (p. 359, imagem): a1g < eg < t1u < t2g < eg* < a1g* < t1u*; metal d < s < p. Bloco `campo_ligante_om` do JSON.

## Divergências entre fontes (também no JSON)
1. **[Cr(H₂O)₆]³⁺**: 17 400 cm⁻¹ (Tab. 10.6, Johnson e Nelson) × 15 250 cm⁻¹ (Tab. 10.12, sobreposição angular, Figgis e Hitchman). Métodos diferentes; o livro traz os dois.
2. **NCS⁻**: listado entre os π-receptores (p. 380), mas na série combinada fica abaixo de en e NH₃.
3. **CN⁻ × CO**: empatados na série; Gray e Scheidt sugerem CN⁻ mais fraco (p. 384).
4. **[Co(H₂O)₆]³⁺**: Δo (16 750) < P (21 000) e mesmo assim é spin baixo; o livro admite que Δo × P é só um quadro aproximado (p. 365).

## Figuras de referência (só modelo; redesenhar com código)
| Conceito | Onde | Por que funciona |
|---|---|---|
| Baricentro (íon livre → esférico → octaédrico) | Miessler Fig. 10.2, p. 356 | Três colunas mostram que o campo esférico sobe tudo e o octaédrico só reparte, conservando a média. |
| Spin alto × baixo d¹–d¹⁰ | Miessler Tab. 10.5, p. 364 | Duas fileiras de diagramas pequenos lado a lado: a diferença salta aos olhos em d⁴–d⁷. |
| EECC d¹ e d⁴ | Miessler Fig. 10.11, p. 366 | −2/5 e +3/5 escritos ao lado dos níveis; modelo para o "passo a passo" do slider. |
| OM do octaedro | Miessler Fig. 10.5, p. 358 | Metal à esquerda, ligantes à direita, t2g não ligante e eg* no meio: Δo nasce do OM. |
| σ × π-doador × π-receptor | Miessler Fig. 10.10, p. 362; Fig. 10.25, p. 378 | Três diagramas com o mesmo eg* e t2g subindo ou descendo: explica a série espectroquímica. |
| Série espectroquímica com faixas | Miessler p. 380 | Uma linha de ligantes com setas "campo forte/fraco, spin baixo/alto, π-receptor/σ/π-doador" embaixo. |
| Dupla alça das entalpias | Miessler Fig. 10.12, p. 367 | Pontos experimentais × reta esperada: a EECC aparece como desvio medido. |
| Δo × Δt | Miessler Fig. 10.18, p. 372 | Os dois diagramas invertidos lado a lado com 4/9 marcado. |
| Co²⁺/Co³⁺, Fe³⁺ H₂O × CN⁻ | Miessler Fig. 10.26, p. 381 | Mesmo metal, Δo muda e o spin vira: ótimo para a âncora. |
| Jahn–Teller alongamento × compressão | Miessler Fig. 10.29, p. 384 | Octaedro no centro, ½δ₁ e ⅓/⅔δ₂ marcados, z na vertical. |
Imagem livre (CC0/CC BY): **não pesquisada** (sem acesso à rede neste fluxo); tudo pode ser redesenhado a partir do JSON.

## Conceito → página (alimenta `conceitos.json`)
campo cristalino 356 · Δo / 10 Dq 356 · t2g/eg 356 · campo ligante 357 · energia de emparelhamento (Pc, Pe) 363–364 · spin alto/baixo 363–365 · EECC/EECL 356 e 365–366 · série espectroquímica 379–380 · π-doador 362–363 e 380 · π-receptor 363 e 380 · efeito Jahn–Teller 384 · momento spin-only 352–353 · Δt 372 · sobreposição angular 373–378 · efeito nefelauxético 368.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Miessler, Fischer, Tarr. *Química Inorgânica*, 5ª ed., Pearson, 2014, cap. 10, p. 349–386 · acervo local · módulo 10.
- NIST/CODATA, conversão de energia (cm⁻¹ ↔ kJ/mol): https://physics.nist.gov/cuu/Constants/energy.html · módulo 10.
- A obter: Lever, *Inorganic Electronic Spectroscopy*, 2ª ed., Elsevier, 1984 (Δo de muitos complexos); Johnson e Nelson, Inorg. Chem. 1995, 34, 5666 e 1999, 38, 4949 (origem da Tab. 10.6).

## ⚠️ Decisões para o Gabriel
1. **Erro na p. 365** (conferido na imagem: é do livro, não do OCR): "Quando Δo < Π … a configuração de spin baixo é mais estável" deve ser **spin alto** (p. 363, Tab. 10.5 na p. 364 e nota da Tab. 10.7 na p. 366). O site usa a forma correta. O livro escreve **Π** (Πc, Πe); o site usa P.
2. **EECC × EECL**: o livro usa os dois nomes; sugiro EECC no site, citando EECL como sinônimo.
3. **Sinal de Pe** (negativo na Tab. 10.7) e contagem de trocas **só dentro do mesmo nível**: é convenção do Miessler; outros livros usam só P. Sugestão: âncora compara Δo com P (como a Tab. 10.6) e a troca fica no "Entenda melhor".
4. Qual Δo do [Cr(H₂O)₆]³⁺ mostrar (17 400 ou 15 250): sugiro Tab. 10.6 no slider e Tab. 10.12 só na comparação de ligantes, com nota.

## Pendências
- ~~Conferir na imagem: Tab. 10.6, K₁–K₆ do Cu²⁺/NH₃, linha "quadrado planar" da Tab. 10.10~~: feito na revisão de 10/12/2026 (ver `docs/revisoes/campo-cristalino-e-campo-ligante-visual.md`).
- Quadrado plano: o livro não dá fator numérico para Δ em relação a Δo; o JSON traz só as energias σ da sobreposição angular (derivadas, marcadas).
- EECC tetraédrica e valores de P de Ti³⁺, V³⁺, V²⁺, Cr³⁺, Ni²⁺, Cu²⁺: o livro não traz → `null` no JSON (não inventados).
