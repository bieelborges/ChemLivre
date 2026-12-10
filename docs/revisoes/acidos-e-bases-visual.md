# Revisão independente: módulo 5, Ácidos e bases (formato visual)

Revisor: IA independente (mesma família do autor: pontos cegos parecidos; o que protege o leitor é a página citada).
Escopo enxuto, por pedido: texto indexado do Miessler 5ª ed. (impressa = PDF − 15) e CRC indexado. **Nenhum PDF aberto, nenhuma figura ou componente visual avaliado no navegador** (ver "Não conferido").
`npm run testar`: 20 arquivos, 677 testes, todos passam.

## Resultado da amostragem (conferido com a fonte)

Conferidos contra o texto indexado, sem divergência: Tab. 6.2 (pKíon: H2SO4 3,4 a 10 °C; HF ~12 a 0 °C; água 14,0; acético 14,45; metanol 16,6; NH3 27; CH3CN 34,4; pontos de ebulição) p. 169 · Tab. 6.3 (H0: −11,0; −11,9; −13,0; −14,6; −15,6; −21 a −25; −21 a −28) p. 172 · Tab. 6.8 (oito Ka) p. 182 · Tab. 6.10 (12 afinidades) p. 190 · Tab. 6.16 (14 linhas) p. 205 · Tab. 6.17 (7 ácidos, 11 bases) p. 206 · Tab. 6.13 (HF 4,5e−2; HCl 1,8e12; HBr 4,2e15; HI 1e18) p. 201 · Ksp dos AgX e LiF p. 199 · classificação duro/fronteira/mole de H+, Li+, Na+, K+, Mg2+, Ca2+, Al3+, Cr3+, Fe3+, BF3, Fe2+/Co2+/Ni2+/Cu2+/Zn2+, Cu+/Ag+/Au+/Cd2+/Hg2+/Pd2+/Pt2+, F−, Cl−, Br−, I−, OH−, H2O, O2−, NH3, py, NO2−, S2−, CN−, CO, PR3, R2S, Tab. 6.14/6.15 p. 202 · oxiácidos de cloro (−10 entre parênteses, −1, 2, 7,2) e H3PO4 2,15/7,20/12,37, H2SO4 <0/2, p. 181 · CRC (PDF 1240–1241): HClO4 −1,6 (20 °C), HSCN −1,8, HBF4 0,5, HSO4− 1,99, H3PO4 2,16, HClO2 1,94, HF 3,20, HNO2 3,25, H2S 7,05, HClO 7,40, HCN 9,21, NH4+ 9,25, H2O 13,995 · ordem HClO4 > HCl > H2SO4 > HNO3 em ácido acético glacial: **p. 171** (pág. impressa; PDF 186) · definição de Lewis p. 182; HOMO/LUMO e Fig. 6.6/6.7 p. 183 · superácidos "protonam hidrocarbonetos" p. 172 · pKa ~50 (n-butano) e ~43 (benzeno) p. 203.
Os 10 conceitos novos de `conceitos.json` (acido-bronsted, par-conjugado, efeito-nivelador, solvente-anfotero, superacido, acido-lewis, orbitais-de-fronteira, hsab, polarizabilidade, dureza-absoluta): definições e páginas conferidas com a fonte, sem divergência.

## Achados

| # | Gravidade | Onde | O que diz | O que a fonte diz | Sugestão |
|---|---|---|---|---|---|
| 1 | importante | `src/data/acidos-e-bases.json` (solvente H2O, fonte) e `acidos-e-bases.mdx`, cena "pka", último parágrafo do Entenda melhor | pKa da H2O = 13,995 vem de "convenção de 55,5 mol/L da água"; "mesmo equilíbrio com convenção de concentração um pouco diferente". | O CRC (tabela de constantes inorgânicas, PDF 1240) diz que a linha da água é o próprio Kwater (pKa + pKb = pKwater; 1,01e−14 a 25 °C). Não há menção a 55,5 mol/L. A convenção de 55,5 M daria pKa ≈ 15,7, outro número. A explicação do arquivo parece inventada. | Trocar por "13,995 é o pKw do CRC; o livro arredonda para 14,0". Considerar avisar que H2O na régua de pKa de ácidos (ao lado de HF 3,2) mistura pKw com pKa; é a simplificação do Miessler (janela 0 a 14), mas deve ser dita. |
| 2 | importante | `acidos-e-bases-05.json`, alternativa 4 (hidrocarboneto) | "não há ionização que permita comparar a força". | O Miessler (p. 171) diz que em solventes não anfotéricos (éter, hidrocarbonetos) "a força inerente do soluto determina a reatividade, sem nivelamento". Ou seja, a fonte não sustenta que aí não se possa comparar; o motivo prático (ácido sem base para ionizar, heterogêneo) não está dito para os 4 ácidos. Alternativa defensível por um aluno atento. | Reescrever o porquê: "o solvente não recebe o próton; a ordem não aparece como ionização parcial, e o livro nota que nesses meios as reações costumam ser heterogêneas" ou enunciar "...por ionização parcial no solvente". |
| 3 | importante | `acidos-e-bases-05.json` (enunciado, dica 2, resolução) e Legenda/Entenda melhor da cena "nivelamento" | Ácido acético é "bem menos básico que a água"; "quanto mais básico o solvente, mais ácidos ele nivela". | p. 171 só diz que "solventes ácidos mais fortes" que a água diferenciam e que o acético aceita prótons de ácidos fortes "resultando em ionização parcial". "Menos básico" e a regra geral são inferência correta, mas **sem página própria**. | Marcar como inferência ("a partir de p. 171") ou citar uma tabela de basicidade se o Gabriel tiver. |
| 4 | detalhe | `acidos-e-bases-05.json` linha 35 | Dado "via src/data/acidos-e-bases.json, ORDEM_EM_ACETICO". | A constante está em `src/lib/acidos-e-bases.ts:233` (não no JSON). | Corrigir a referência. |
| 5 | detalhe | `acidos-e-bases.mdx`, cena "pearson", 1º parágrafo | "O Zn²⁺ é tratado como duro no texto (p. 200)". | O trecho está na p. **201** (PDF 216); o JSON já diz p. 201. | Corrigir para p. 201. |
| 6 | detalhe | `acidos-e-bases.json`, `drago_kcal_mol` (EB do dietilsulfeto) | Mantém 0,399 e sinaliza divergência. | A Tab. 6.17 indexada traz 0,399; o Exemplo 6.5 (p. 207) usa 0,339 e dá −7,74 (7,40 + 0,339 = 7,74; com 0,399 seria −7,80). O número coerente com o exemplo é 0,339, o que sugere erro de impressão (ou de OCR) na tabela. | **A conferir na imagem da p. 206 e 207** antes de qualquer figura usar o valor (o módulo hoje só cita a divergência, bom). |
| 7 | detalhe | Q3 (enunciado, resolução) | HClO4 (−1,6) e HSCN (−1,8) "doam o próton por completo"; H3O+ com pKa = 0. | Convenção de pKa = 0 para H3O+ é a do Miessler (janela 0 a 14). Com −1,6 o ácido ionizaria ~98% a 1 mol/L, não "por completo". O pKa do H3O+ por convenção de 55,5 M seria −1,7 (mesma pegadinha do item 1). | Trocar "por completo" por "praticamente por completo" e declarar a convenção da janela 0 a 14 na resolução. |
| 8 | detalhe | Q1, itens Cr³⁺ (e Fe³⁺ nos dados) | Cr³⁺ dado como gabarito "duro". | O livro (p. 201) diz que Cr³⁺, Mn²⁺, Fe³⁺, Co³⁺ **não se encaixam** na descrição geral de ácido duro, mas os põe na coluna dura (Tab. 6.15). Resposta marcada consistente com a tabela; a resolução justifica por "pequeno e carga alta", o que o livro nota como ressalva. | Ou trocar Cr³⁺ por Ca²⁺/K⁺ no item, ou adicionar à resolução a ressalva do livro (p. 201). |
| 9 | detalhe | Q2 | "pKa = 0 na escala do próprio metanol" e "pKa mais alto que o metanol ainda consegue distinguir" igualados ao pKíon. | Tab. 6.2 dá 16,6 (conferido). A **janela 0 a pKíon é derivada** (o próprio JSON, `pendente`, e p. 170–171 avisam que escalas de solventes diferentes não se comparam). A resolução já ressalva; resposta marcada 16,6 e tolerância 0,5 conferem. | Nenhuma ação obrigatória; só deixar a palavra "derivada" visível no enunciado. |
| 10 | detalhe | `acidos-e-bases.json`, pKa de HClO3 | pKa −1 só do Miessler, sem CRC (a tabela CRC indexada não o traz). | p. 181 diz −1 (conferido); valor aparece misturado, em uma lista "CRC", no Entenda melhor da cena "pka" ("Valores de pKa em água (CRC...): HSCN −1,8, HClO₃ −1..."). | Separar na frase: HClO₃ −1 é do Miessler, não do CRC. |

## Itens que o pedido destacou

- **Q05 (acético glacial):** a fonte diz a ordem HClO4 > HCl > H2SO4 > HNO3 em ácido acético glacial, **p. 171** (conferido). Resposta marcada certa. Ressalvas: achados 2 e 3.
- **Q02 (pKíon do metanol):** 16,6, Tab. 6.2, p. 169 (conferido). Resposta certa.
- **HClO4 −1,6 (CRC) × −10 (Miessler):** CRC −1,6 a 20 °C e Miessler (−10) entre parênteses, p. 181, ambos conferidos; o módulo registra os dois e explica. Boa prática. Q3 a comenta de modo correto.
- **OCR:** nenhum número trocado nas 6 tabelas e nos pKa. Único ponto suspeito: EB do dietilsulfeto (achado 6) e o "4.34" de K⁺ na Tab. 6.16 (ponto no lugar de vírgula; valor igual ao do JSON, 4,34).
- **pKa de HCl/HBr/HI/HNO3 `[PENDENTE_FONTE]`:** honesto e bem sinalizado; não escondido na tela.

## Questões (resolução, dicas, alternativas)

- 01: arrastar, 6 pares conferem com Tab. 6.15 p. 202. Dicas levam à resposta. Ver achado 8.
- 02: slider, 16,6 ± 0,5, resposta conferida. Dicas levam (a 3ª quase entrega o alvo "um pouco mais que 14", aceitável).
- 03: arrastar. pKa do CRC conferidos; nivelado = pKa < 0; HF 3,2, H2S 7,05, HCN 9,21 conferem. Ver achado 7.
- 04: múltipla; correta (Lewis, p. 182–183). Os "porque" batem com a fonte e nenhum distrator é defensável.
- 05: múltipla; resposta certa; **distrator "hidrocarboneto" é parcialmente defensável** (achado 2).
Todos os números das questões batem com o JSON e a fonte.

## Não conferido (a fazer pelo Gabriel ou outro agente)

- Páginas impressas do CRC (8-44 e 8-45): o texto indexado não traz o número da página, só o PDF 1240–1241; o módulo já avisa. Ver na imagem.
- Figuras, componentes, linkagem `<Termo>`, links entre módulos, ≤ ~50 palavras por legenda, fidelidade das figuras ao livro, âncora no navegador (teclado, toque, 390 px, escuro, console), uso de imagens de `referencias/`: **não abri os componentes Svelte nem o navegador** por restrição de custo. Uma conferência rápida e visual vale antes de `disponivel`.
- Classes das Tab. 6.14/6.15 dependem da posição das colunas no texto indexado (ambiguidade OCR); as classes usadas coincidem com o que o texto da p. 201 descreve (Cl⁻ "menos duro" que F⁻; Br⁻ fronteira), mas a imagem da p. 202 deve confirmar o Cl⁻.

## Veredito

**Pode ir como `disponivel`? Ainda não.** Os dados e as páginas conferem com a fonte (nenhum valor divergente), mas faltam: (a) corrigir os achados 1 e 2 (o 1 afirma uma convenção não sustentada pela fonte; o 2 é um distrator que o Miessler contradiz em parte), (b) uma passada visual/navegador que esta revisão não fez, e (c) a conferência do Gabriel prevista no CLAUDE.md para a onda A/B (nenhum módulo `visual` vai como `disponivel` antes dela).

## Dúvidas para o Gabriel

1. A H2O na régua de pKa (13,995 ou 14,0) entra mesmo ao lado de HF e HCN? Mistura pKw com pKa; manter só como simplificação declarada, ou tirar?
2. Distrator "hidrocarboneto" em Q05: manter reescrito ou trocar por "éter dietílico, pois dissolve bem ácidos"?
3. Quer a imagem das p. 206–207 conferida (EB 0,399 × 0,339) e da p. 202 (coluna do Cl⁻) antes de publicar?
4. Ver primeiro: achados 1, 2 e a passada visual das 7 cenas (esta revisão não a cobriu).
