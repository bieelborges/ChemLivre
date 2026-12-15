# Mapa de fontes: Analítica M9, Equilíbrio Eletroquímico e Volumetria Redox (`volumetria-redox`)

> Revisado em 2026-12-14 (revisor-de-docs).

Data: 14/12/2026 · Dados previstos: `src/data/analitica-volumetria-redox.json` (`"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Caps. 18, 19 e 20 (p. 497–596: potenciais formais $E^{\circ\prime}$ p. 523; construção de curvas redox simétricas e assimétricas p. 546–559; indicadores redox Tab. 19.3/p. 560–563; redutores auxiliares Tab. 20.1 p. 571; oxidantes padrão Tab. 20.3 p. 575 e iodometria p. 572–575, 581–588); Apêndice 5 (p. A-13).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Apêndice 3 (p. 772–774: potenciais-padrão e potenciais formais).
- **CRC-84** (*CRC Handbook*, 84ª ed.): *Electrochemical Series* (PDF 1218–1227 do arquivo local; página impressa `[PENDENTE_FONTE]`, ver `docs/fontes/redox.md`) e CODATA ($R$, $F$).

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Curva $E_{\text{sistema}} \times V_{\text{titulante}}$: simetria, assimetria e potenciais formais | Skoog-Fund8 Cap. 19 Seção 19D p. 546–559 (Recuadro 19.3 equação mestra inversa p. 555) | Antes do PE domina o par do analito; após o PE, o do titulante; no PE, $E_{\text{PE}} = \frac{n_A E_A^\circ + n_B E_B^\circ}{n_A + n_B}$ independe da diluição (se os coeficientes estequiométricos forem $1:1$), mas desloca-se para o par de maior $n$ em reações assimétricas ($\text{Fe}^{2+} + \text{MnO}_4^-$ com $1:5$). | Sistemas $\text{Fe}^{2+}/\text{Ce}^{4+}$ (em $\text{H}_2\text{SO}_4\ 1\text{ M}$ vs $\text{HClO}_4\ 1\text{ M}$), $\text{Fe}^{2+}/\text{MnO}_4^-$ e $\text{Fe}^{2+}/\text{Cr}_2\text{O}_7^{2-}$ |
| 2 | Potencial-padrão $E^\circ$ × Potencial formal $E^{\circ\prime}$ | Skoog-Fund8 Cap. 18 Seção 18C.7 p. 523–524 e Ap. 5 p. A-13 | Complexação com $\text{Cl}^-/\text{SO}_4^{2-}/\text{PO}_4^{3-}$ e força iônica alta mudam drasticamente o potencial real: $\text{Ce}^{4+}/\text{Ce}^{3+}$ varia de $+1{,}70\text{ V}$ ($\text{HClO}_4\ 1\text{ M}$) a $+1{,}44\text{ V}$ ($\text{H}_2\text{SO}_4\ 1\text{ M}$), e $\text{H}_3\text{PO}_4$ baixa $E^{\circ\prime}(\text{Fe}^{3+}/\text{Fe}^{2+})$ em Zimmermann–Reinhardt. | Potenciais formais em $\text{HCl}$, $\text{H}_2\text{SO}_4$ e $\text{HClO}_4$ (Ap. 5 p. A-13 / Skoog-Inst5 p. 772) |
| 3 | Indicadores redox gerais (ferroína, difenilamina) × específicos (amido, $\text{KMnO}_4$) | Skoog-Fund8 Seção 19E p. 560–563 | Indicadores gerais viram numa janela $E = E_{\text{In}}^\circ \pm 0{,}0592/n$; o $\text{MnO}_4^-$ funciona como autoindicador róseo, e o amido encaixa cadeias poliodeto $\text{I}_3^-$ na hélice da amilose. | Tabela de indicadores redox ($E^\circ$, cores oxidada/reduzida e meio ácido) |
| 4 | Ajuste prévio do estado de oxidação: colunas de Jones e Walden e oxidantes auxiliares | Skoog-Fund8 Cap. 20 Seção 20A p. 569–572, Tab. 20.1 (p. 571) | Para que todo o analito comece num único estado reduzido, passa-se pela coluna de $\text{Ag(s)}/\text{HCl}$ (Walden, mais seletiva) ou $\text{Zn(Hg)}$ (Jones), eliminando qualquer excesso antes de titular. | `tabela_20_1` (comparação de seletividade Walden × Jones para $\text{Fe}, \text{Ti}, \text{Cr}, \text{Mo}, \text{V}$) |
| 5 | Oxidantes volumétricos clássicos: $\text{KMnO}_4$, $\text{Ce(IV)}$ e $\text{K}_2\text{Cr}_2\text{O}_7$ | Skoog-Fund8 Seção 20C p. 575–585, Tab. 20.3 (p. 575) | $\text{KMnO}_4$ autoindica mas decompõe lentamente formando $\text{MnO}_2$ (exige filtração e padronização com $\text{Na}_2\text{C}_2\text{O}_4$ a quente); $\text{K}_2\text{Cr}_2\text{O}_7$ é padrão primário estável (mas $\text{Cr(VI)}$ exige tratamento rigoroso de resíduo). | `tabela_20_3` (5 oxidantes padrão, estabilidade, padrão primário e meio) |
| 6 | Iodimetria (direta) × Iodometria (indireta com $\text{S}_2\text{O}_3^{2-}$) | Skoog-Fund8 Seção 20B.2 e 20C.4 p. 572–575 e 585–588 | Na iodometria indireta, excesso de $\text{I}^-$ reage com o oxidante (ex.: $\text{Cu}^{2+}, \text{ClO}^-, \text{O}_2$ de Winkler) gerando $\text{I}_3^-$, titulado por $\text{S}_2\text{O}_3^{2-}$; o amido só entra perto do fim (amarelo-palha) para não encapsular $\text{I}_2$ de forma irreversível. | Equações de $\text{I}_3^- / \text{S}_2\text{O}_3^{2-} \to \text{S}_4\text{O}_6^{2-}$ e método de Winkler ($\text{O}_2$ dissolvido) |

## Conceito → página (`conceitos.json`)
- potencial formal ($E^{\circ\prime}$) → Skoog-Fund8 p. 523
- indicador redox verdadeiro × específico → Skoog-Fund8 p. 560–562
- redutor de Walden × redutor de Jones → Skoog-Fund8 p. 570–571
- iodimetria × iodometria → Skoog-Fund8 p. 572 e 585
- reagente de Karl Fischer (estequiometria $\text{I}_2/\text{SO}_2/\text{H}_2\text{O}$) → Skoog-Fund8 Seção 20C.5, p. 590 (FORA do M9 por decisão do projeto em 15/12/2026: fica para o M11, coulometria)
