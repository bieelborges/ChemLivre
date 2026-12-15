# Mapa de fontes: Analítica M7, Volumetria Ácido-Base e Sistemas Polipróticos (`volumetria-acido-base`)

> Revisado em 2026-12-14 (revisor-de-docs).

Data: 14/12/2026 · Dados previstos: `src/data/analitica-volumetria-acido-base.json` (`"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Caps. 14, 15 e 16 (p. 373–456: Tab. 14.1 indicadores p. 377; Recuadro 14.1 equação exata por balanço de carga p. 380; ácidos/bases polifuncionais, valores $\alpha_i$ e diagramas $\log C\text{–pH}$ p. 405–430; padrões primários, erro de carbonato e Kjeldahl p. 436–445).
- **CRC-84** (*CRC Handbook*, 84ª ed.): Indicadores ácido-base de Covington (p. 8-15) e $pK_a$ inorgânicos e orgânicos (p. 8-44 a 8-56).

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Curvas de titulação fortes, fracas e polipróticas + 1ª e 2ª derivadas | Skoog-Fund8 Cap. 14 p. 377–394 (Recuadro 14.1 e 14.5) e Cap. 15 p. 413–422 | A equação de balanço de carga desenha a curva contínua sem quebras; em ácidos fracos surge a região-tampão centrada em $\text{pH} = pK_a$ (meia-equivalência) e o PE alcalino. | $\text{HCl}$, $\text{CH}_3\text{COOH}$, $\text{H}_3\text{PO}_4$, $\text{Na}_2\text{CO}_3$ ($pK_a$ do CRC-84 p. 8-44/8-45) |
| 2 | Indicadores ácido-base: faixa $\text{pH} = pK_{\text{In}} \pm 1$ e erro de titulação | Skoog-Fund8 Seção 14A p. 373–377, Tab. 14.1; CRC-84 p. 8-15 | O olho percebe a troca de cor numa razão $\sim 10:1$ a $1:10$ das formas ácida/básica; o indicador só serve se sua faixa cair dentro da parte vertical do salto. | 8 indicadores clássicos com faixa de pH e cores (CRC-84 p. 8-15) |
| 3 | Capacidade tamponante $\beta$ e equação de Henderson–Hasselbalch | Skoog-Fund8 Cap. 9 Seção 9C p. 254–262 (Fig. 9.4) e Cap. 14 p. 392 | A resistência à mudança de pH ($\beta = \text{d}C_b/\text{dpH}$) atinge máximo exatamente em $\text{pH} = pK_a$ (inflexão mínima da curva de titulação) e cresce com a concentração total. | Curva de $\beta(\text{pH})$ acoplada à inclinação inversa da titulação |
| 4 | Polipróticos e anfóteros ($\text{NaHA}$): quando dois saltos se separam? | Skoog-Fund8 Cap. 15 Seção 15D–15E p. 409–421 | Só há dois saltos visuais nítidos quando $K_{a1}/K_{a2} \ge 10^4$ e o $K_a$ não é fraco demais (no $\text{H}_3\text{PO}_4$, o 3º próton com $pK_{a3} \approx 12{,}3$ não dá salto em água). | Comparação $\text{H}_3\text{PO}_4$ × ácido maleico × ácido oxálico |
| 5 | Diagramas de distribuição $\alpha_i(\text{pH})$ e diagramas logarítmicos $\log C\text{–pH}$ | Skoog-Fund8 Recuadro 15.3 (expressão geral dos $\alpha$, p. 426) e seção "Diagramas de concentração logarítmicos" (p. 428–430); não existe Recuadro 15.4 | No gráfico $\log C\text{–pH}$, retas de inclinação $0, \pm 1, \pm 2$ cruzam-se nos $pK_a$ e permitem ler de imediato o pH de qualquer sal ou mistura pelo balanço protônico. | Diagrama $\log C\text{–pH}$ interativo de monopróticos e dipróticos |
| 6 | Padrões primários (KHP, $\text{Na}_2\text{CO}_3$), erro de carbonato e método de Kjeldahl | Skoog-Fund8 Cap. 16 p. 436–445 | Soluções de $\text{NaOH}$ absorvem $\text{CO}_2$ do ar (consumindo $\text{OH}^-$ e alargando a viragem da fenolftaleína); na dosagem de proteínas por Kjeldahl, $\text{NH}_3$ destilada é recolhida em $\text{H}_3\text{BO}_3$. | Estequiometria do KHP ($\text{MM} = 204{,}22\text{ g mol}^{-1}$) e fatores de Kjeldahl |

## Conceito → página (`conceitos.json`)
- faixa de transição do indicador → Skoog-Fund8 p. 375
- capacidade tamponante ($\beta$) → Skoog-Fund8 p. 259–260
- ponto de meia-equivalência ($\text{pH} = pK_a$) → Skoog-Fund8 p. 386
- espécie anfiprótica / anfótera ($\text{HA}^-$) → Skoog-Fund8 p. 409
- diagrama logarítmico de concentração → Skoog-Fund8 p. 428
- erro de carbonato → Skoog-Fund8 p. 438
- método de Kjeldahl → Skoog-Fund8 p. 442–443
