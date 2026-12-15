# Mapa de fontes: Analítica M8, Volumetria de Complexação — EDTA (`volumetria-complexacao`)

> Revisado em 2026-12-14 (revisor-de-docs).

Data: 14/12/2026 · Dados previstos: `src/data/analitica-volumetria-complexacao.json` (`"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 17 (p. 457–494: Recuadro 17.3 espécies e $\alpha_4$ do EDTA p. 467–469; Tab. 17.3 constantes $K_{MY}$ p. 470; Recuadro 17.5 ligantes auxiliares $\delta_M$/$\alpha_M$ p. 481; indicadores metalocrômicos p. 483–486; Recuadro 17.6 mascaramento p. 488; Recuadro 17.7 dureza da água p. 490).
- **Miessler-5** (*Química Inorgânica*, 5ª ed.): p. 349–351 (efeito quelato) e estrutura hexadentada octaédrica de $\text{[MY]}^{(n-4)+}$.

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Constante condicional $K'_{MY} = \alpha_4 K_{MY}$ e curva $\text{pM} \times V_{\text{EDTA}}$ | Skoog-Fund8 Seção 17D.3–17D.4 p. 469–478, Tab. 17.3 (p. 470); $\alpha_4$ pela equação do Recuadro 17.3 e planilha da Fig. 17.4 (não há Tab. 17.4) | O EDTA forma sempre complexos $1:1$ hexadentados, mas a fração desprotonada $\alpha_4$ cresce com o pH: cátions de $K_{MY}$ menor ($\text{Ca}^{2+}, \text{Mg}^{2+}$) exigem pH básico ($\sim 10$), enquanto $\text{Fe}^{3+}/\text{Bi}^{3+}$ titulam até em pH 1–2. | $pK_{a1..4}$ do EDTA (`2,0; 2,67; 6,16; 10,26` — conferir valores exatos da 8ª ed. p. 467) e Tab. 17.3 ($K_{MY}$) |
| 2 | Por que monodentados dão degraus e o EDTA dá um salto único | Skoog-Fund8 Seção 17A p. 457–462, Fig. 17.1 | Um monodentado ($\text{NH}_3$) entra em 4–6 etapas sobrepostas sem salto nítido; um hexadentado fecha a gaiola de uma vez só num único degrau vertical. | Comparativo $\text{Cu}^{2+}/\text{NH}_3$ × $\text{Cu}^{2+}/\text{EDTA}$ |
| 3 | Efeito de ligante auxiliar tamponante ($\alpha_M$ com $\text{NH}_3/\text{NH}_4^+$) | Skoog-Fund8 Seção 17D.5 e Recuadro 17.5 p. 478–483, Fig. 17.10 (p. 480) | O tampão amoniacal impede $\text{Zn(OH)}_2$ ou $\text{Cu(OH)}_2$ de precipitar em pH 10, mas compete com o EDTA ($K''_{MY} = \alpha_4 \alpha_M K_{MY}$): excesso exagerado de $\text{NH}_3$ achata o salto! | Sistema $\text{Zn}^{2+}$ em tampão $\text{NH}_3$ ($0{,}01\text{ a }1{,}0\text{ M}$) |
| 4 | Curva de pH mínimo para titulação satisfatória ($K'_{MY} \ge 10^6$) | Skoog-Fund8 Fig. 17.9 p. 479–480 | Plotar o pH mínimo onde $K'_{MY}$ atinge $10^6$ separa os metais em faixas de acidez ($\text{Fe}^{3+}$ em pH 2, $\text{Pb}^{2+}/\text{Zn}^{2+}$ em pH 5–6, $\text{Ca}^{2+}/\text{Mg}^{2+}$ em pH 10). | Mapa de seletividade por pH (15 cátions da Tab. 17.3) |
| 5 | Indicadores metalocrômicos (Negro de Eriocromo T, Calmagita, Murexida) e modalidades | Skoog-Fund8 Seção 17D.6–17D.7 p. 483–488 | O indicador também é um ácido fraco e um quelante ($K_{M\text{In}} < K'_{MY}$): no PE o EDTA arranca o metal do complexo vinho $\text{MgIn}^-$ liberando o ligante livre azul $\text{HIn}^{2-}$ (em pH 7–11). | Equilíbrios ácido-base do Eriocromo T ($\text{H}_2\text{In}^-$ vermelho $\leftrightarrow \text{HIn}^{2-}$ azul $\leftrightarrow \text{In}^{3-}$ laranja) |
| 6 | Agentes mascarantes/desmascarantes e dureza da água | Skoog-Fund8 Recuadros 17.6 e 17.7 p. 488–491 | $\text{CN}^-$ mascara $\text{Zn}^{2+}/\text{Cd}^{2+}/\text{Ni}^{2+}/\text{Cu}^{2+}$ sem prender $\text{Ca}^{2+}/\text{Mg}^{2+}$; $\text{F}^-$ ou trietanolamina mascaram $\text{Al}^{3+}/\text{Fe}^{3+}$, permitindo dosar a dureza em $\text{mg L}^{-1}\text{ de CaCO}_3$. | Matriz de mascaramento + conversão de dureza em $\text{mg CaCO}_3\text{/L}$ |

## Conceito → página (`conceitos.json`)
- constante de formação condicional ($K'_{MY}$) → Skoog-Fund8 p. 471
- indicador metalocrômico → Skoog-Fund8 p. 483
- titulação de deslocamento (com $\text{MgY}^{2-}$) → Skoog-Fund8 p. 487
- agente mascarante e desmascarante → Skoog-Fund8 p. 488
- dureza total da água → Skoog-Fund8 p. 490
