# O que os pilotos 4.3–4.6 ensinaram (molde para módulo novo)

Pilotos: Bioquímica 3 (tríade), Orgânica 4 (reagente na molécula), Química Geral 2 (partículas), CG (forno). Não refazer os outros módulos de uma vez: um por sessão.

1. **Âncora = um desenho, não um painel.** Tudo o que se escolhe fica dentro do SVG (fichas, alças, frascos); nada de linha de botões acima da figura. O resultado em texto fica logo abaixo (`role="status"`).
2. **Arrastar tem 3 partes:** `pointerdown` com `setPointerCapture`, conversão de coordenadas via `getScreenCTM().inverse()` (não `getBoundingClientRect` com escala à mão), e `touch-action: none`. Sempre com par de teclado: Enter na ficha ou setas na alça (`role="slider"` + `aria-valuenow`/`aria-valuetext`).
3. **Eixos não pulam durante o arrasto:** congele a escala (CG: `arr.xMax`) enquanto a alça está presa, senão o desenho foge do cursor.
4. **Valores só nos encaixes do contrato** (passos do JSON): arrastar escolhe o valor mais próximo, nunca inventa um número sem fonte.
5. **Produto/efeito aparece no desenho** (Orgânica 4: inversão, cátion plano, alceno; Bioquímica 3: setas de elétrons tocáveis). O modelo puro em `src/lib/` decide; o componente só desenha. Teste o modelo com Vitest.
6. **Previsão antes de ver:** o produto só surge depois da ação (soltar o reagente); mudar substrato/solvente/calor apaga o produto.
7. **Sem `<input type=range>`, sem `<select>`:** use `Regua.svelte` ou alças no SVG.
8. **Armadilhas:** `markerUnits="userSpaceOnUse"` em setas SVG; área de toque transparente por **trás** do desenho não funciona (o círculo visível intercepta): ponha a área de toque **depois** dos elementos visíveis; rótulos longos em fichas estreitas → abreviar (CURTO) e fonte 10; alvo de toque ≥ 44 px (círculo transparente r≈14 no viewBox já cobre em telas largas).
9. **Conferir no navegador** com Playwright (arrastar de verdade, Enter, console sem erros) antes de commitar; `descricao` do MDX deve descrever o que o desenho faz agora.
10. **Física (`jolt-physics`) e `manim`:** só se a cena precisar de colisão ou de animação passo a passo que SVG+CSS não resolve. Nos 4 pilotos não precisou.

## Manipulação direta (21/12/2026, decisão do Gabriel)
- Fichas dentro do SVG **ainda são botões**. O recurso parte de um **objeto físico desenhado** (cilindro, partículas, béquer, molécula) que o aluno **arrasta, puxa ou toca**; o gráfico só acompanha, ligado ao objeto (o ponto anda quando o pistão anda, e deixa rastro).
- A animação mostra o processo acontecendo (partículas mais rápidas quando quente, seta de calor entrando ou saindo). Respeitar `prefers-reduced-motion`.
- A previsão também é um gesto (arrastar um marcador numa barra), não uma ficha.
- Regras físicas viram limites do gesto, com uma explicação no `role="status"` (ex.: só encostar no reservatório na mesma temperatura).
- Ficha só para o que não tem gesto natural (ex.: "recomeçar").
- **Molde de referência:** `src/components/fisico-quimica-03-segunda-e-terceira-leis/CarnotMaquina.svelte`.
