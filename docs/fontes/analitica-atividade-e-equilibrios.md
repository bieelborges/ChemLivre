# Mapa de fontes: Analítica M3, Força Iônica, Atividade e Equilíbrios Simultâneos (`analitica-03-atividade-e-equilibrios`)

> Revisado em 2026-12-14 (revisor-de-docs).

Data: 13/12/2026 · Dados previstos: `src/data/analitica-atividade.json` (tudo `"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Caps. 9, 10 e 11 (p. 231–314); Apêndices 2 e 3 (p. A-7 a A-10).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Apêndice 2 (p. 769–771).
- **CRC-84** (*CRC Handbook*, 84ª ed.): $pK_a$ inorgânicos (p. 8-44/8-45), $pK_a$ orgânicos (p. 8-45), produtos de solubilidade $K_{sp}$ (p. 8-117 a 8-119).
- Escopo curricular (só escopo, nunca citar): ementa de disciplina de graduação; sem código nem título interno.

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Efeito salino, força iônica $\mu$ e atmosfera iônica | Skoog-Fund8 Cap. 10 Seção 10A p. 271–275, Fig. 10.1 (p. 272), Fig. 10.2 (p. 273) e Tab. 10.1 (p. 274) | Um sal inerte ($\text{KNO}_3$) blinda a atração entre os íons do precipitado: a solubilidade de $\text{Ba(IO}_3)_2$ ou $\text{Hg}_2\text{Cl}_2$ cresce com $\mu = \frac{1}{2}\sum c_i Z_i^2$, sobretudo para cargas altas ($Z^2$). | Aumento de solubilidade com $\text{KNO}_3$ (Fig. 10.2, p. 273) e Tab. 10.1 (p. 274) |
| 2 | Coeficiente de atividade $\gamma_X$ e equação estendida de Debye–Hückel | Skoog-Fund8 Cap. 10 Seção 10B p. 275–281, Eq. 10.5 (p. 277), lei limite (p. 278) e Tab. 10.2 (p. 278) | A $25\ ^\circ\text{C}$, $-\log \gamma_X = \frac{0{,}51 Z_X^2 \sqrt{\mu}}{1 + 3{,}3 \alpha_X \sqrt{\mu}}$; íons multivalentes ($\pm 2, \pm 3$) desviam muito mais de $\gamma = 1$ que íons $\pm 1$, e o raio hidratado $\alpha_X$ amortece a queda em $\mu$ moderada. | `tabela_10_2` ($\alpha_X$ em nm e $\gamma_X$ em $\mu = 0{,}001\text{ a }0{,}1\text{ M}$) |
| 3 | $K$ termodinâmico × $K'$ de concentração: solubilidade real × ideal | Skoog-Fund8 Seção 10B.3 p. 279–281 (Exemplo 10.4, p. 279: $\text{Ba(IO}_3)_2$ em $\text{Mg(IO}_3)_2$ / eletrólito) | Substituir $a_X = \gamma_X [X]$ transforma $K_{ps}^0$ em $K'_{ps} = K_{ps}^0 / (\gamma_M^m \gamma_A^a)$: ignorar $\gamma$ subestima a solubilidade em até 50–200% para íons divalentes/trivalentes. | $K_{ps}$ de $\text{Ba(IO}_3)_2$, $\text{AgCl}$, $\text{PbSO}_4$, $\text{CaC}_2\text{O}_4$ (CRC-84 p. 8-117 / Skoog Ap. 2) |
| 4 | Método sistemático: balanço de massa e balanço de carga | Skoog-Fund8 Cap. 11 Seção 11A p. 286–291 | Contar átomos conservados (balanço de massa) e neutralidade elétrica ($\sum z_+ [C^{z+}] = \sum |z_-| [A^{z-}]$) gera $N$ equações independentes para $N$ espécies desconhecidas. | Esquema visual de balanço de carga em barras empilhadas ($+$ vs $-$) |
| 5 | Solubilidade acoplada ao pH (sais de ácidos fracos e hidróxidos) | Skoog-Fund8 Seção 11B p. 291–303, Recuadro 11.1 ($\text{CaC}_2\text{O}_4$, p. 298) | Protonar o ânion ($\text{C}_2\text{O}_4^{2-} \to \text{HC}_2\text{O}_4^- \to \text{H}_2\text{C}_2\text{O}_4$) consome produto livre e puxa a dissolução conforme $S = \sqrt{K_{ps}/\alpha_2}$. | Sistema $\text{CaC}_2\text{O}_4$ ($K_{ps}$, $K_{a1}$, $K_{a2}$) e $\text{Mg(OH)}_2$ |
| 6 | Separação seletiva de íons e marcha sistemática qualitativa de cátions | Skoog-Fund8 Seção 11C p. 304–307 e Cap. 30 Seção 30A p. 918–921 (separações por precipitação e grupos de reagentes precipitantes: $\text{HCl}$, $\text{H}_2\text{S}$ tamponado, $\text{NH}_3/\text{NH}_4^+$, $(\text{NH}_4)_2\text{CO}_3$) | Ajustando $[\text{OH}^-]$ ou $[\text{S}^{2-}]$ via tampão/pH, precipita-se $\ge 99{,}9\%$ ($10^{-3}$ restante) de cada grupo de cátions em sequência sem coprecipitar os seguintes. | Janela de pH para separar cátions + grupos sistemáticos de precipitação ($K_{ps}$ do CRC-84 p. 8-117) |

## Dados numéricos com fonte
- **Tab. 10.2 (Skoog-Fund8 p. 278 / Skoog-Inst5 Ap. 2 p. 770):** diâmetros hidratados efetivos $\alpha_X$ (nm) a $25\ ^\circ\text{C}$: $\text{H}_3\text{O}^+$ (`0,9`), $\text{Li}^+$ (`0,6`), $\text{Na}^+/\text{IO}_3^-$ (`0,4–0,45`), $\text{K}^+/\text{Cl}^-/\text{NO}_3^-$ (`0,3`), $\text{Ag}^+$ (`0,25`, conferido na Tab. 10.2), $\text{Mg}^{2+}$ (`0,8`), $\text{Ca}^{2+}$ (`0,6`), $\text{Ba}^{2+}$ (`0,5`), $\text{SO}_4^{2-}/\text{C}_2\text{O}_4^{2-}$ (`0,4–0,45`), $\text{Al}^{3+}/\text{Fe}^{3+}$ (`0,9`). *(Conferir linha a linha na Tab. 10.2 ao montar o JSON.)*
- **Constantes de Debye–Hückel em água a $25\ ^\circ\text{C}$:** $A = 0{,}509 \approx 0{,}51$ e $B = 3{,}28 \approx 3{,}3\text{ nm}^{-1}\text{ L}^{1/2}\text{ mol}^{-1/2}$ (Skoog-Fund8 Eq. 10.5, p. 277).
- **$K_{ps}$ e $pK_a$:** usar **CRC-84** p. 8-117 e p. 8-44/8-45 como fonte primária N1, registrando eventual diferença pequena em relação ao Apêndice 2/3 do Skoog.

## ⚠️ Decisões recomendadas para o Gabriel
1. **Faixa de validade de Debye–Hückel na tela:** travar o controle deslizante da equação estendida em $\mu \le 0{,}1\text{ mol L}^{-1}$ (ou sombrear $\mu > 0{,}1\text{ M}$ com aviso explícito de que acima disso a equação de Debye–Hückel perde validade e requer Davies/Pitzer, conforme Skoog-Fund8 p. 278). **Recomendado.**
2. **Critério quantitativo de separação completa:** adotar o critério clássico do Skoog (fração remanescente $\le 10^{-3}$ ou $0{,}1\%$ do íon precipitado, p. 304) e deixar o aluno testar $99\%$ vs $99{,}9\%$. **Recomendado.**

## Conceito → página (alimenta `conceitos.json`)
- força iônica ($\mu$) → Skoog-Fund8 p. 273 (Seção 10A.2) e Tab. 10.1 p. 274
- atividade ($a_X$) e coeficiente de atividade ($\gamma_X$) → Skoog-Fund8 p. 275–276
- equação de Debye–Hückel → Skoog-Fund8 p. 277–278
- efeito salino (eletrólito diverso) → Skoog-Fund8 p. 274 (Seção 10A.3; Fig. 10.2 p. 273)
- efeito do íon comum → Skoog-Fund8 p. 240–242
- balanço de massa → Skoog-Fund8 p. 287
- balanço de carga → Skoog-Fund8 p. 288
