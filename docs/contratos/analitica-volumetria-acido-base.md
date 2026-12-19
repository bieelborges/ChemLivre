# Contrato do módulo 7 (Analítica): Volumetria Ácido-Base e Sistemas Polipróticos (`volumetria-acido-base`)

> Revisado em 2026-12-14 (revisor-de-docs).

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Família **`acidos` (verde)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-volumetria-acido-base.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, Trilha 2, módulo 7.

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Caps. 14, 15 e 16 (p. 373–456) e Seção 9C (p. 254–262: capacidade tamponante $\beta$).
- **CRC-84** (*CRC Handbook*, 84ª ed.): Indicadores ácido-base (p. 8-15) e $pK_a$ (p. 8-44 a 8-56).
- Reaproveita: `GraficoSVG` e `FormulaViva`. **Atenção:** `src/lib/acidos-e-bases.ts` NÃO tem frações $\alpha_i$ de protonação (é HSAB/nivelamento). Para $\alpha_i(\text{pH})$ use `fracoes(betas, L)` de `src/lib/equilibrio-complexos.ts` com $L=[\text{H}^+]$ e $\beta$ de protonação (α₀ = base totalmente desprotonada), ou escreva uma função nova no modelo do módulo.

## 1. Dados: `src/data/analitica-volumetria-acido-base.json`
- `acidos_e_bases`: $\text{HCl}$, ácido acético, ácido cloroacético, biftalato de potássio (KHP), ácido oxálico, ácido maleico, $\text{H}_3\text{PO}_4$, $\text{Na}_2\text{CO}_3$ e TRIS com seus $pK_a$ (**CRC-84** p. 8-44/8-45).
- `indicadores`: alaranjado de metila, verde de bromocresol, vermelho de metila, azul de bromotimol, vermelho de fenol, fenolftaleína, timolftaleína e amarelo de alizarina com faixa de pH e cores hexadecimais + rótulo textual (**CRC-84** p. 8-15 / Skoog Tab. 14.1 p. 377). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-volumetria-acido-base.ts` + `.test.ts`
- `curvaTitulacaoExata(sistema, cAnalito, vAnalito, cTitulante)` → resolve a equação mestra inversa $V_{\text{tit}}(\text{pH})$ pelo balanço de carga exato (Skoog Recuadro 14.1, p. 380, válida até em soluções muito diluídas e para $n$ prótons!), devolvendo `{ pH, v, derivada1, derivada2, capacidadeTamponante }`.
- `diagramaLogConcentracao(pKas, cTotal)` → curvas $\log [E_i](\text{pH})$ (seção "Diagramas de concentração logarítmicos", p. 428–430; o Recuadro 15.3, p. 426, traz a expressão geral dos $\alpha$; não existe Recuadro 15.4).
- `erroIndicador(curva, faixaPhIndicador)` → erro volumétrico relativo (%) ao parar na cor do indicador escolhido.
- Testes Vitest validando a Tabela 14.2 (p. 379), $\text{pH} = pK_a$ na meia-equivalência, $\text{pH} \approx \frac{1}{2}(pK_{a1} + pK_{a2})$ em $\text{NaH}_2\text{PO}_4$ e ausência do 3º salto do $\text{H}_3\text{PO}_4$ em água.

## 3. Componentes, em `src/components/analitica-volumetria-acido-base/`
- **Âncora `TituladorAcidoBaseVivo.svelte`**: o aluno escolhe o sistema (forte, fraco com $pK_a$ variável, mistura $\text{HCl}+\text{HA}$ ou poliprótico $\text{H}_3\text{PO}_4/\text{CO}_3^{2-}$) e sobrepõe a faixa colorida de diferentes indicadores; botões alternam a curva $\text{pH} \times V$, $\Delta\text{pH}/\Delta V$, $\Delta^2\text{pH}/\Delta V^2$ e a curva espelhada de capacidade tamponante $\beta$.
- `DiagramaLogCPh.svelte`: diagrama de Sillén ($\log C \times \text{pH}$) interativo onde tocar num cruzamento mostra a condição protônica e lê o pH da solução.

## 4. Texto (`src/content/analitica/volumetria-acido-base.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: a anatomia da curva de titulação e suas derivadas · (2) como escolher o indicador sem errar o ponto de equivalência · (3) região-tampão, meia-equivalência ($\text{pH} = pK_a$) e capacidade tamponante $\beta$ · (4) sistemas polipróticos: por que o $\text{H}_3\text{PO}_4$ só mostra 2 saltos em água ($K_{a1}/K_{a2} \ge 10^4$) · (5) diagramas $\alpha_i$ e $\log C\text{–pH}$ · (6) padrões primários (KHP), erro de carbonatação do $\text{NaOH}$ e método de Kjeldahl.
- Conceitos novos (7): `faixa-de-viragem`, `capacidade-tamponante`, `meia-equivalencia`, `especie-anfiprotica`, `diagrama-log-c-ph`, `erro-de-carbonato`, `metodo-de-kjeldahl`.

## 5. Questões (5, em `src/content/questoes/volumetria-acido-base-01..05.json`)
1. `arrastar`: escolher o indicador ideal (verde de bromocresol, azul de bromotimol, fenolftaleína) para 3 titulações distintas ($\text{NH}_3 + \text{HCl}$, $\text{HCl} + \text{NaOH}$ diluído, $\text{CH}_3\text{COOH} + \text{NaOH}$).
2. `slider`: localizar no gráfico de 2ª derivada ($\Delta^2\text{pH}/\Delta V^2 = 0$) o volume de equivalência exato.
3. `multipla`: explicar por que a fenolftaleína sofre erro sistemático quando o $\text{NaOH}$ padronizado absorve $\text{CO}_2$ atmosférico, enquanto o verde de bromocresol a quente não sofre.
4. `multipla`: deduzir quantos saltos nítidos apresenta uma mistura de $\text{H}_3\text{PO}_4$ e $\text{NaH}_2\text{PO}_4$ titulada com $\text{NaOH}$ e o que consome titulante em cada salto.
5. `diagrama`: identificar no diagrama $\log C\text{–pH}$ os valores de $pK_{a1}$ e $pK_{a2}$ pelos cruzamentos das retas das espécies conjugadas.

## 6. Decisões recomendadas para o Gabriel
1. **Motor matemático por equação inversa $V(\text{pH})$:** usar a formulação exata por balanço de carga (Skoog Recuadro 14.1, p. 380), que evita qualquer descontinuidade numérica perto do PE. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio (alimenta diretamente o modelo matemático da **Bancada A-2** (`docs/briefings/bancada-analitica-titulacao-acido-base.md`)).
