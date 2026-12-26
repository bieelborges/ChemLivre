# Revisão independente: módulo 14b, Catálise organometálica

Data: 13/12/2026. Fonte: Miessler 5ª ed. (impressa = PDF − 15), páginas abertas na imagem: 535, 546, 547, 550, 551, 552, 555; texto (OCR): 540–544, 553–556, 559–560, 484. Housecroft 2ª ed. p. 802–803 (Ziegler–Natta) por OCR. Não rodei testes nem o navegador.

## O que foi conferido com a fonte (resumo)
- **Tabela de tipos (p. 535):** AO e ER, "mais 2 / menos 2" nas três colunas: conferido com a fonte.
- **Hidroformilação (Fig. 14.18, p. 547):** as 7 etapas, as caixas 18/16/18/16/18/18/16 e⁻ e os rótulos batem com o JSON. Refiz as contas pelo método A: HCo(CO)4 18, HCo(CO)3 16, +alceno 18, alquila 16, +CO 18, acila 16, Co(H)2(acila) 18 (Co(III), NC 6). Todas fecham. O texto "espécies de 18 e⁻ reduzem 2 por dissociação, inserção 1,2, migração ou ER; as de 16 aumentam por coordenação ou AO" (p. 547) sustenta os Δe⁻ de coordenação, dissociação, inserção e migração.
- **Monsanto (Fig. 14.20, p. 550):** espécies [Rh(CO)2I2]⁻ 16, [Rh(CH3)(CO)2I3]⁻ 18, acila 16 (1 CO, 3 I), +CO 18, ER; passo 1 é a etapa prévia fora do Rh; numeração 2 a 5: conferido. Contas refeitas: Rh(I) d⁸ + 2 CO + 2 I⁻ = 16; Rh(III) d⁶ + CH₃⁻ + 2 CO + 3 I⁻ = 18; acila + CO + 3 I⁻ = 16; +CO = 18; ER = 16: fecham.
- **Deuteração (Fig. 14.17, p. 546):** espécies e caixas 18/16/18/16/18; a caixa do passo 5 de fato não existe na figura (JSON marca `CE_no_esquema: false`, certo). Contas de Ta (EO +5/+3/+5/+3/+5, d⁰ ou d², Cp = 6 e⁻): conferido.
- **Wacker (Fig. 14.21, p. 551):** espécies dos passos 0 a 3 e o "Detalhe" do passo 4 conferem; o livro diz que o 4º passo é mais complexo (texto p. 551). Contas: [PdCl4]²⁻, [PdCl3(C2H4)]⁻ e [PdCl2(H2O)(C2H4)] = 16 e⁻; [PdCl2(H2O)(CH2CH2OH)]⁻ = 16 e⁻ (Pd(II) d⁸): fecham.
- **Wilkinson (Fig. 14.22, p. 552):** 5 etapas, a seta "+H2" volta ao topo do passo 3, "inserção 1,2 = passo determinante": conferido. Contas: RhCl(PPh3)3 16, +H2 → 18 (NC 6), −PPh3 → 16 (NC 5), +alceno 18, inserção 16 (NC 5, Rh(III) d⁶ + Cl 2 + H 2 + alquila 2 + 4), ER → RhCl(PPh3)2 = 14 e⁻ (Rh(I) d⁸ + 2 + 4), NC 3. Texto p. 553 ("os dois primeiros passos produzem RhCl(H)2(PPh3)2") confere.
- **Metátese (Fig. 14.24, p. 555 e texto p. 554–556):** três propostas, (c) = não emparelhado com metalociclobutano; "mecanismo de Chauvin" como o caminho da maioria: conferido.
- **Ziegler–Natta (texto p. 559–560):** TiCl4 + AlR3 → TiCl3 → alquil-Ti; etileno insere na ligação Ti–C; alternativa por metalociclobutano; Grubbs apoia Cossee–Arlman "na maioria dos casos": conferido. Housecroft p. 802–803 confirma sítio vago cis à alquila e coordenação seguida de migração.
- **Questões 1 a 5:** contas refeitas, nenhuma alternativa errada é defensável (ver tabela para detalhes). Q3: RhCl(PPh3)2 = 14 e⁻ correto. Q5: EO do Rh muda em exatamente 2 das 4 etapas do anel (+1 → +3 → +3 → +3 → +1): correto.

## Achados

| Gravidade | Onde | O que a fonte diz | Sugestão |
|---|---|---|---|
| importante | `CicloCatalitico.svelte:~366` (cartão da espécie sem conta) | Texto: "Tem ligante fora da Tab. 13.1 (acila ou fenila): os números vêm do Δ da etapa anterior." Mas na hidroformilação (passos 5 e 6, acila) e na deuteração (passos 2 e 4, fenila) a caixa de **e⁻** está **desenhada no livro** (Fig. 14.18 e 14.17); só NC e EO são nossos. A frase diz que o e⁻ também vem do Δ | Trocar por: "acila/fenila não estão na Tab. 13.1: NC e EO vêm do Δ da etapa anterior; os elétrons, quando marcados 'livro', são os da figura". Não é erro de número, é marca enganosa |
| importante | `catalise-organometalica.mdx` (EntendaMelhor 1, 3º parágrafo) | Declara "EO não muda", siglas e aproximações: **declarado**. Falta dizer que **NC e EO são calculados em TODOS os ciclos, inclusive hidroformilação e Monsanto** (o livro só traz as caixas de e⁻; JSON: "NC e estado de oxidação nunca estão rotulados no livro"). O texto diz que "os números dessas duas ficam como 'do livro'", o que o leitor lê como NC/EO também | Reescrever: "do livro" = só a caixa de elétrons; NC e EO são sempre calculados aqui (a tela já marca assim, o texto não) |
| detalhe | `mdx` EntendaMelhor 1, "Onde o modelo não confere" | Livro (p. 551): "o **quarto passo** é mais complexo do que o mostrado" e o mecanismo muda com [Cl⁻] e [CuCl₂] (p. 551–552). O texto escreve "o livro diz que o processo real é mais complexo" | Dizer "o quarto passo" (generalização leve) |
| detalhe | `conceitos.json` (adicao-oxidativa, eliminacao-redutiva, insercao-migratoria) | `fonte` ainda "cap. 14", sem página; o mapa dá p. 535, 537, 540 | Pôr a página (o resto das entradas novas tem página) |
| detalhe | `conceitos.json` ciclo-catalitico | "as espécies alternam entre 16 e 18 elétrons": o livro diz isso para o Co (p. 547) e os intermediários de Rh (p. 550); em Wacker são todas 16 e⁻ (calculado) e o Ta/Wilkinson têm 14 | "costumam alternar" |
| detalhe | `organometalica.json` ziegler_natta passo 0 | "Ti–R (alquila **na superfície**)": o Miessler (p. 559) não diz superfície; quem diz é o Housecroft (p. 802, defeitos do cristal) | Citar Housecroft nesse rótulo |
| detalhe | Q1, dica 3 e Q4, dica 3 | "Com EO igual e NC −1: dissociação **ou inserção**": faltou a migração da alquila (mesmo Δ). Não afeta a resposta (migração não aparece como alternativa na Q1; Q4 lacuna 2 também não a oferece) | Escrever "dissociação, inserção 1,2 ou migração" |
| detalhe | Q4 resolução | "volta ao passo 2": na Fig. 14.18 a seta volta à espécie HCo(CO)3 que entra no passo 2; correto, mas pode confundir (HCo(CO)3 é o produto do passo 1) | opcional: "volta à espécie HCo(CO)3, antes do passo 2" |

Sem achado: página errada, número divergente, cópia de frase (as paráfrases são próprias), imagem de `referencias/` no site (o módulo não tem imagens).

## Pontos ⚠️ do mapa
- Decisão 3 (Wilkinson e Wacker calculados e marcados): feito, a marca "calculado" aparece em cada espécie e na legenda. OK.
- Decisão 4 (Wacker só até o passo 3): feito; passo 4 esquemático. OK.
- Decisão 5 (Wilkinson, retorno no passo 3): feito e consistente com a figura.
- `[PENDENTE_FONTE]` (metanol, hidrocraqueamento, isomerização, biodiesel) segue marcado no "Para ir além". OK.

## Pode publicar?
Pode ir como `em-breve` (estado atual). Para virar `disponivel`, só depois dos dois itens "importante" acima (ambos de redação, sem risco de número) e da conferência do Gabriel. Nenhum número do JSON diverge das figuras abertas.

## As 3 coisas que o Gabriel deve olhar primeiro
1. **A figura 14.22 (Wilkinson, p. 552) contra a espécie de 14 e⁻ e o retorno:** o livro não tem caixas nem o "RhCl(PPh3)2 = 14 e⁻"; é nossa conta (a Q3 gira em torno dela). Confirme que você aceita ensinar isso como "calculado".
2. **O princípio "EO não muda" em coordenação, dissociação, inserção, migração e eliminação β:** é derivação nossa (método iônico), não afirmação do livro, e sustenta as Q1, Q4 e Q5. Vale uma conferência sua da convenção (alquila e acila como ânions, I⁻ como Cl⁻, alceno como etileno).
3. **A mistura "livro × calculado" na tela:** só a caixa de elétrons (Hidroformilação, Monsanto, deuteração) é do livro; NC e EO são sempre nossos. Veja se a tela e o texto deixam isso claro (os dois achados "importante").
