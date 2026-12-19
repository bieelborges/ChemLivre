# Mapa de fontes: módulo 16, Bioinorgânica (`bioinorganica`), versão enxuta

Data: 13/12/2026. Dados: `src/data/bioinorganica.json` (revisao: ia).

**Conversões PDF → página impressa:** Housecroft 2ª ed. = PDF − 37 (confirmado: "Black plate (831)" no PDF 868); Cotton & Wilkinson 3ª ed. (1972, OCR) = PDF − 24 (PDF 894 = p. 870); Miessler 5ª ed. pt-BR = PDF − 15 (PDF 21 = p. 6). Conferidos NA IMAGEM: Tab. 28.1 (Housecroft p. 831), Cotton p. 870 (equação, n ≈ 2,8, Fig. 25-E-2) e p. 871 (0,7–0,8 Å, 2,2 Å, 0,75 Å).

## Situação das fontes
- **Housecroft cap. 28 ("The trace metals of life")** é a fonte principal: tem heme/Hb/Mb, Zn²⁺ e anidrase carbônica, tabela de metais. Cisplatina: Box 22.10.
- **Cotton (3ª ed., 1972)**: seção 25-E-7 (Hb/Mb, equação de Hill, efeito Bohr, geometria do Fe). Edição antiga; usar só onde o Housecroft não traz.
- **Miessler**: só menções (cisplatina p. 6 e 8; hemoglobina p. 4/5, citada de passagem). Não traz capítulo; não sustenta nada além do histórico.
- **Artigo N2 citável do acervo:** Grotto (2008), "Metabolismo do ferro...", Rev. Bras. Hematol. Hemoter. 30(5):390–397 (revisão por pares). Serve para: Fe total 4–5 g, ≈ 2,5 g na Hb (p. 390), 1/3 do ferro da dieta é na forma heme. Os demais artigos do acervo não são de bioinorgânica.

## Tópico → fonte → ideia → dado
| Tópico | Fonte (página impressa) | Ideia em uma frase | Dado |
|---|---|---|---|
| Heme, Hb e Mb | Housecroft p. 837–838 (Fig. 28.7); Cotton p. 869–870 | Mb é monômero que guarda O₂; Hb é tetrâmero que o transporta; cada cadeia tem um heme (Fe + protoporfirina IX + His proximal) | Mb 17 000, 153 resíduos; Hb 64 500, 4 subunidades |
| Cooperatividade | Housecroft p. 837 | A ligação de O₂ em um heme aumenta a afinidade dos outros, via mudança conformacional da proteína | afinidade do 4º sítio ≈ 300 × a do 1º |
| Equação de Hill e curvas | Cotton p. 870–871, Fig. 25-E-2 | Mb dá hipérbole (n = 1); Hb dá sigmoide, f = KPⁿ/(1+KPⁿ), n ≈ 2,8 dependente do pH | n = 2,8 (Hb); P₅₀ **[PENDENTE_FONTE]** |
| Efeito Bohr | Cotton p. 871 | Menos pH (mais CO₂) faz a Hb largar mais O₂ (curva desloca para a direita) | só qualitativo; sem deslocamento de P₅₀ numérico |
| Mudança de spin do Fe | Housecroft p. 837; Cotton p. 871 | Desoxi: Fe spin alto, grande demais para o plano, fica fora dele; ao ligar O₂ vira spin baixo, encolhe e entra no plano, puxando a His | 40 pm (Housecroft) ou 0,7–0,8 Å (Cotton) fora do plano; desloca ≈ 0,75 Å; Fe–N ≈ 2,2 Å |
| O₂ ligado (ponte com módulo 10 e 6) | Housecroft p. 838–839 | O₂ liga-se inclinado (end-on) e há transferência de elétron para superóxo; oxi é diamagnética por acoplamento antiferromagnético | ν(O–O) 1560/1140/800; oxiHb 1107, oxiMb 1103 cm⁻¹ |
| Metais essenciais | Housecroft p. 830 e 831 (Tab. 28.1) | Elementos a granel e metais-traço, com massa no corpo e função | 9 metais, massas e funções no JSON |
| Anidrase carbônica | Housecroft p. 854 (Fig. 28.22) | Zn²⁺ (não redox, ácido de Lewis duro) com 3 His + OH⁻ catalisa CO₂ + H₂O ⇌ HCO₃⁻ + H⁺; ciclo em etapas | k sem enzima 0,037 s⁻¹; aceleração 10⁷; 260 resíduos |
| Cisplatina | Housecroft p. 689 (Box 22.10); Miessler p. 6 e 8 | Pt(II) quadrado planar liga-se ao N da guanina e forma ligações G–G intrafita | sem número |

## Figuras de referência (só modelo; redesenhar)
- Housecroft p. 838, Fig. 28.7: fita da Hb com 4 hemes em cores + heme isolado; funciona porque separa "quem é a proteína" de "onde está o Fe".
- Cotton p. 870, Fig. 25-E-2: curvas Mb (hipérbole) e Hb a dois pH no mesmo eixo, com faixas "pulmão" e "músculo"; a comparação ensina cooperatividade e Bohr de uma vez.
- Housecroft p. 854, Fig. 28.22: sítio de Zn (a) e ciclo catalítico em quatro quadros (b); funciona como "passos" para animar.
- Housecroft p. 831, Tab. 28.1: base para um mapa elemento → função (cartão colado).
- Banco livre: não procurado (não há código PDB citado). Se o Gabriel quiser 3D, pesquisar PDB (CC0) com o código na página oficial.

## Conceito → página (para `conceitos.json`)
grupo heme, cooperatividade: Housecroft p. 837 · equação de Hill, efeito Bohr: Cotton p. 870–871 · metaloenzima/sítio ativo/Zn²⁺ ácido de Lewis: Housecroft p. 854 · metalofármaco (cisplatina): Housecroft p. 689.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Housecroft & Sharpe, *Inorganic Chemistry*, 2ª ed., Pearson, 2005: cap. 28 (p. 830–854), Box 22.10 (p. 689). Acervo (OCR/texto).
- Cotton & Wilkinson, *Advanced Inorganic Chemistry*, 3ª ed., 1972, p. 869–871.
- Grotto, H. Z. W., *Rev. Bras. Hematol. Hemoter.* 30(5):390–397, 2008.

## O que ficou SEM fonte
- P₅₀ da Mb e da Hb, e o deslocamento por pH (Bohr) em número: `[PENDENTE_FONTE]`. Só curvas qualitativas e n ≈ 2,8.
- Códigos PDB: nenhum citado no acervo; `[PENDENTE_FONTE]`. Sem 3D de PDB.
- Raio iônico do Fe²⁺ spin alto × baixo: não está nas páginas lidas (só "fora do plano" e deslocamento).
- Transplatina inativa: nenhuma das três fontes diz; a questão do contrato (cisplatina × transplatina) fica sem base.
- Mecanismo do dano de DNA (ligação G–G) está só em uma frase; sem mais detalhes.

## ⚠️ Decisões para o Gabriel
1. **Estado de oxidação do Fe na oxi-Hb:** Cotton diz Fe(II) spin baixo; Housecroft (mais recente) diz Fe(III) spin baixo + O₂⁻. Recomendo o Housecroft, com nota "a descrição varia entre livros".
2. **Cotton é de 1972:** usado só para Hill, Bohr e geometria. Aceitar?
3. Aceitar curvas qualitativas (n = 1 e n = 2,8, K arbitrário) ou buscar uma fonte com P₅₀ antes de construir a âncora.

## Viabilidade das 4 cenas
- **Anidrase carbônica: viável e bem sustentada** (ciclo em etapas, p. 854).
- **Metais essenciais: viável** (Tab. 28.1 inteira, conferida).
- **Heme + mudança de spin do Fe: viável, qualitativa**, em SVG (sítio heme, Fe saindo/entrando no plano, números em pm). Ponte com módulo 10.
- **Curva de saturação: só parcial** (Hill com n = 1 e 2,8, sem P₅₀ real; marcar "curva ilustrativa"). Questão "ler P₅₀" deve virar "comparar a inclinação" ou ser cortada.
- **Cisplatina: viável como cena curta** (Pt(II) quadrado planar → N de guanina, link ao módulo 13), sem 3D e sem transplatina.
