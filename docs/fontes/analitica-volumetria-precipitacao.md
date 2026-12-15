# Mapa de fontes: Analítica M6, Volumetria de Precipitação — Argentometria (`volumetria-precipitacao`)

> Revisado em 2026-12-14 (revisor-de-docs).

Data: 14/12/2026 · Dados previstos: `src/data/analitica-volumetria-precipitacao.json` (`"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 13 (p. 341–372: Tab. 13.1 e Fig. 13.3 derivadas p. 355–357; Tab. 13.2 curva $\text{pAg}$ p. 358; misturas de haletos p. 363–364; métodos de Mohr, Fajans e Volhard p. 365–368).
- **CRC-84** (*CRC Handbook*, 84ª ed.): produtos de solubilidade $K_{sp}$ de $\text{AgCl}$, $\text{AgBr}$, $\text{AgI}$, $\text{AgSCN}$, $\text{Ag}_2\text{CrO}_4$ e $\text{AgOH}/\text{Ag}_2\text{O}$ (p. 8-117 a 8-119).

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Curva $\text{pAg} \times V_{\text{AgNO}_3}$: efeito da concentração e de $K_{ps}$ | Skoog-Fund8 Seção 13E–13F p. 354–362, Tab. 13.1–13.2 e Fig. 13.4–13.5 | Quanto menor o $K_{ps}$ ($\text{AgI} < \text{AgBr} < \text{AgCl}$) e mais concentrados os reagentes, maior o salto vertical de $\text{pAg}$ na equivalência; as derivadas 1ª e 2ª cravam o ponto exato. | $K_{sp}$ de $\text{AgI}, \text{AgBr}, \text{AgCl}$ (CRC-84 p. 8-117) |
| 2 | Titulação de misturas de haletos ($\text{I}^- + \text{Cl}^-$) e coprecipitação | Skoog-Fund8 Seção 13F.2 p. 363–364, Fig. 13.6 | Dois saltos aparecem quando a razão de $K_{ps}$ é grande ($\text{AgI}/\text{AgCl} \approx 10^{-8}$), embora a formação de cristais mistos arredonde o primeiro degrau. | Curva teórica de $\text{I}^- + \text{Cl}^-$ com $\text{Ag}^+$ |
| 3 | Método de Mohr: formação de segundo precipitado colorido ($\text{Ag}_2\text{CrO}_4$) | Skoog-Fund8 Seção 13F.3 p. 365–366 e Recuadro 13.3 (p. 365) | A $[\text{CrO}_4^{2-}]$ teórica para precipitar no PE deixaria a solução amarela intensa demais; usa-se $\sim 2{,}5\times 10^{-3}\text{ M}$ e desconta-se com um branco, operando em $\text{pH } 7\text{–}10$. | $K_{sp}(\text{Ag}_2\text{CrO}_4)$, $K_{a2}(\text{H}_2\text{CrO}_4)$ e erro de branco |
| 4 | Método de Fajans: indicadores de adsorção na dupla camada (fluoresceína) | Skoog-Fund8 Seção 13F.3 p. 366–367 | Antes do PE a superfície de $\text{AgCl}\cdot\text{Cl}^-$ repele o ânion fluoresceinato; logo após o PE ela vira $\text{AgCl}\cdot\text{Ag}^+$ e adsorve o corante, tingindo o precipitado de rosa. | Faixa de pH por indicador (fluoresceína $\text{pH } 7\text{–}10$, diclorofluoresceína $\ge 4$, eosina para $\text{Br}^-/\text{I}^-$) |
| 5 | Método de Volhard: retrotitulação com $\text{SCN}^-/\text{Fe}^{3+}$ em meio ácido | Skoog-Fund8 Seção 13F.3 p. 367–368 | Opera em meio fortemente ácido ($\text{HNO}_3$); na dosagem de $\text{Cl}^-$, como $\text{AgSCN}$ é menos solúvel que $\text{AgCl}$, é preciso filtrar o $\text{AgCl}$ antes de retrotitular para evitar consumo extra de $\text{SCN}^-$. | $K_{sp}(\text{AgSCN})$ vs $K_{sp}(\text{AgCl})$ e $K_f(\text{FeSCN}^{2+})$ |
| 6 | Comparativo decisório (Mohr × Fajans × Volhard) e recuperação da prata | Skoog-Fund8 p. 365–368 | A acidez da amostra, a presença de cátions hidrolisáveis e a fotossensibilidade decidem o método; todo resíduo de $\text{Ag}^+$ vai para recuperação química. | Matriz de escolha por pH e analito |

## Conceito → página (`conceitos.json`)
- argentometria → Skoog-Fund8 p. 357
- ponto de equivalência × ponto final (erro de titulação) → Skoog-Fund8 p. 342–343
- método de Mohr → Skoog-Fund8 p. 365
- indicador de adsorção (método de Fajans) → Skoog-Fund8 p. 366
- método de Volhard (retrotitulação) → Skoog-Fund8 p. 367
