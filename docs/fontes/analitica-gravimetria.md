# Mapa de fontes: Analítica M5, Análise Gravimétrica e Precipitação Controlada (`analitica-05-gravimetria`)

> Revisado em 2026-12-14 (revisor-de-docs).

Data: 13/12/2026 · Dados previstos: `src/data/analitica-gravimetria.json` (tudo `"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 12 (p. 317–340).
- **CRC-84** (*CRC Handbook*, 84ª ed.): massas atômicas padrão (p. 1-12 a 1-14) e produtos de solubilidade $K_{sp}$ (p. 8-117).
- Escopo curricular (só escopo, nunca citar): ementa de disciplina de graduação; sem código nem título interno.

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Supersaturação relativa de von Weimarn $\text{SSR} = (Q-S)/S$: nucleação × crescimento | Skoog-Fund8 Cap. 12 Seção 12A.2 p. 319–321, Eq. 12.1 (o nome "von Weimarn" não está no Skoog: `[PENDENTE_FONTE]`) | Quando $(Q-S)/S$ é grande, nascem milhões de núcleos minúsculos (coloide difícil de filtrar); diluir, aquecer (aumentando $S$) e gotejar devagar (baixando $Q$) faz os cristais existentes crescerem. | Modelo cinético qualitativo/semiquantitativo de tamanho de partícula × $\text{SSR}$ |
| 2 | Coloides, dupla camada elétrica, coagulação e peptização | Skoog-Fund8 Seção 12A.3 p. 321–326, Fig. 12.2–12.4 e Recuadro 12.1 (p. 325) | Partículas de $\text{AgCl}$ com excesso de $\text{Ag}^+$ adsorvem uma camada primária positiva e repelem-se; aquecer e manter eletrólito volátil ($\text{HNO}_3$) na lavagem encolhe a camada difusa ($d$) e impede a peptização. | Estrutura da dupla camada ($\text{AgCl}\cdot\text{Ag}^+ \mid \text{NO}_3^-$) |
| 3 |Os 4 mecanismos de coprecipitação e digestão na água-mãe | Skoog-Fund8 Seção 12A.4 p. 326–328 | Impurezas entram por adsorção superficial (coloides), substituição isomórfica (cristais mistos, ex.: $\text{BaSO}_4/\text{PbSO}_4$), oclusão em bolsões ou aprisionamento mecânico; a digestão a quente dissolve pontas e fecha defeitos. | Comparativo visual dos 4 mecanismos + efeito de digestão × reprecipitação |
| 4 | Precipitação em solução homogênea (hidrólise lenta in situ) | Skoog-Fund8 Seção 12A.5 p. 328, Tab. 12.1 (p. 328) | Gerar o precipitante lentamente no seio da solução toda (ex.: ureia $+\ \text{H}_2\text{O} \xrightarrow{\Delta} \text{CO}_2 + 2\text{NH}_3$ liberando $\text{OH}^-$ para $\text{Al}^{3+}/\text{Fe}^{3+}$) evita picos locais de $Q$ e forma sólidos densos e filtráveis. | `tabela_12_1` (ureia $\to \text{OH}^-$, sulfamato/dimetilsulfato $\to \text{SO}_4^{2-}$, tioacetamida $\to \text{S}^{2-}$, etc.) |
| 5 | Secagem, calcinação (curvas termogravimétricas) e Fator Gravimétrico | Skoog-Fund8 Seção 12A.6 e 12B p. 329–332, Fig. 12.6 (p. 328–329) | Nem toda forma precipitada tem composição fixa: $\text{Fe}_2\text{O}_3\cdot x\text{H}_2\text{O}$ ou $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O}$ precisam de patamar térmico definido; o fator gravimétrico $\text{FG} = \frac{a}{b}\frac{\text{MM}_{\text{analito}}}{\text{MM}_{\text{pesada}}}$ converte massas pela estequiometria do elemento conservado. | Patamares TG de $\text{AgCl}$, $\text{BaSO}_4$, $\text{Al}_2\text{O}_3$ e $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O}$ (Fig. 12.6 p. 328–329) + calculadora viva de FG |
| 6 | Agentes precipitantes seletivos: inorgânicos × quelantes orgânicos | Skoog-Fund8 Seção 12C p. 332–337, Tab. 12.2 e 12.3, estruturas de DMG e 8-hidroxiquinolina (p. 334–335) | Quelantes neutros hidrofóbicos como a dimetilglioxima ($\text{Ni(DMG)}_2$, vermelho-cereja) dão seletividade alta e grande massa molar por mol de metal (pequeno FG $\Rightarrow$ menor erro relativo de pesagem). | Sistemas clássicos: $\text{Ni(DMG)}_2$, $\text{Al(oxina)}_3$, $\text{BaSO}_4$, $\text{AgCl}$, $\text{Mg}_2\text{P}_2\text{O}_7$ |

## Dados numéricos com fonte
- **Massas molares para Fator Gravimétrico:** calculadas a partir dos pesos atômicos padrão IUPAC em **CRC-84** p. 1-12 a 1-14 (já presentes em `src/data/estrutura-atomica.json`!).
- **Patamares termogravimétricos (Fig. 12.6, Skoog-Fund8 p. 328–329):** $\text{AgCl}$ constante acima de $\sim 110\ ^\circ\text{C}$; $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O} \to \text{CaC}_2\text{O}_4$ ($\sim 100\text{–}226\ ^\circ\text{C}$) $\to \text{CaCO}_3$ ($\sim 420\text{–}500\ ^\circ\text{C}$) $\to \text{CaO}$ ($> 850\ ^\circ\text{C}$). *(Conferir as temperaturas impressas exatas na Fig. 12.6 / Cap. 31 Skoog-Inst5 p. 705 onde a TG do oxalato de cálcio é detalhada com números exatos!)*
- **Tab. 12.1 (Skoog-Fund8 p. 328):** reagentes geradores homogêneos ($\text{OH}^-$ via ureia; $\text{PO}_4^{3-}$ via fosfato de trimetila; $\text{C}_2\text{O}_4^{2-}$ via oxalato de etila; $\text{SO}_4^{2-}$ via ácido sulfâmico ou sulfato de dimetila; $\text{S}^{2-}$ via tioacetamida).

## ⚠️ Decisões recomendadas para o Gabriel
1. **Curva TG do $\text{CaC}_2\text{O}_4\cdot\text{H}_2\text{O}$:** cruzar a Fig. 12.6 de **Skoog-Fund8** (p. 328–329) com a Fig. 31-2 de **Skoog-Inst5** (Cap. 31, *Métodos Térmicos*, p. 705), que traz as faixas de temperatura e perdas percentuais estequiométricas exatas ($12{,}3\%\ \text{H}_2\text{O}$, $19{,}2\%\ \text{CO}$, $30{,}1\%\ \text{CO}_2$). **Recomendado.**
2. **Ponte 3D opcional na cena 6:** exibir a estrutura planar quadrada com ligações de hidrogênio intramoleculares do bis(dimetilglioximato)níquel(II), $\text{[Ni(DMG)}_2\text{]}$, conectando a gravimetria seletiva com os Módulos 9 e 10 de Inorgânica. **Recomendado.**

## Conceito → página (alimenta `conceitos.json`)
- sobresaturação relativa (Eq. 12.1; "von Weimarn" sem fonte) → Skoog-Fund8 p. 319–320
- nucleação × crescimento de partículas → Skoog-Fund8 p. 320–321
- suspensão coloidal × precipitado cristalino → Skoog-Fund8 p. 319 e 321
- peptização → Skoog-Fund8 p. 324
- digestão (envelhecimento da água-mãe) → Skoog-Fund8 p. 325
- coprecipitação (adsorção, cristais mistos, oclusão) → Skoog-Fund8 p. 326–327
- precipitação em solução homogênea → Skoog-Fund8 p. 328
- fator gravimétrico → Skoog-Fund8 p. 329–330
