# Regras de UX/UI das figuras e cenas (revisão do Gabriel, 09/12/2026)

> Valem para todos os módulos "visual primeiro". Os agentes leem este arquivo antes de construir ou revisar figuras.

1. **A figura tem a largura toda.** Ordem da cena (`Cena.astro`, revisto em 11/12/2026): título → legenda à esquerda e botão "Entenda melhor" à direita, na mesma linha → **figura na largura inteira** da cena. A janela abre abaixo do botão, sobre a figura. No celular, tudo em coluna. *(Até 11/12 a legenda ficava à direita da figura e roubava cerca de 1/3 da largura; o Gabriel pediu a mudança.)* Figura grande só se o conceito exigir.
2. **Sem poluição visual.** Cada figura mostra uma ideia. Rótulos, valores e explicações **escondidos até clicar ou passar o mouse** (cartão colado ao item). Se a figura precisa de parágrafo para ser entendida, redesenhe a figura.
3. **Pouco texto na página.** Texto específico de um conceito vai para janela (`EntendaMelhor`) ou `Termo`. A legenda tem uma frase de ação ("arraste…", "compare…"), não uma aula.
4. **Sem recurso repetido.** Se a âncora já mostra uma operação/conceito, as cenas seguintes não repetem o mesmo recurso grande: usam tabela, mapa ou cartão enxuto.
5. **Controles com posição fixa.** Botões e seletores não mudam de lugar conforme o texto (largura mínima ou reserva de espaço); o que muda é o conteúdo.
6. **Tabelas largas, não compridas.** Preferir mais colunas (grade) a uma lista longa; rolagem vertical longa é sinal de erro de layout.
7. **Um fluxograma é um fluxograma:** nós, setas, decisões sim/não, caminho percorrido destacado; não uma lista de perguntas.
8. **Física/geometria coerente na figura.** Elétron dentro da região permitida (ou declarar a incerteza); orbitais com **z na vertical e x na horizontal**; sempre que possível, modelo 3D girável que troque de orbital.
9. **Ficha de item em popover colado** (nunca painel fixo grande nem janela arrastável para fichas).
10. **Mapas de valor:** tamanho, cor e valor combináveis; tamanho muito variado; cor em faixa total; legenda em espectro com os valores.
11. **Aparência "feita à mão pelo código", não de IA:** sem gradientes decorativos, brilhos e emojis; traço limpo, paleta dos tokens, tipografia da marca, espaçamento em escala.
12. **Interagir como na vida real (Gabriel, 19/12/2026).** O controle fica **no próprio objeto**: girar o termostato faz o termômetro subir; pôr mais soluto muda o pH no pHmetro; girar o botão de λ no painel. Evitar sliders soltos e grupos de botões "escolha A/B" fora da figura; nunca caixas de número.
13. **Página enxuta (19/12/2026).** Títulos sem repetição; ressalvas e explicações longas (ex.: "Aproximado: …") vão para popover ("Sobre este desenho"), com link para módulo, laboratório ou glossário. Listas de cartões: grade compacta agrupada por área, cartão inteiro clicável, uma linha de texto, sem botão grande repetido.
14. **Estilo:** minimalista, pouco ruído, hierarquia clara, tipografia sóbria, superfície limpa; complexo o suficiente para o trabalho e claro o suficiente para não cansar.

## Tamanhos de tela e critérios de aceite (vindos do prompt de identidade, 17/11/2026)

- **Celular (até 767 px):** uma coluna; botões na largura toda; barra inferior fixa com 4 itens; área de toque ≥ 44 px; a simulação vem logo após o primeiro bloco de texto.
- **Tablet (768–1023 px):** 2 colunas nos módulos; menu completo no topo, sem barra inferior. **Computador (1024 px ou mais):** container de até 1200 px.
- **Botões:** pílula; um botão principal por tela (`--destaque`); secundário em `--destaque-suave`. Cartões com contorno de 1 px, sem sombra forte.
- **Tema:** a escolha manual vence a do sistema nos dois sentidos; o escuro tem valores próprios, nunca é o claro invertido.
- **Aceite:** trocar o tema não quebra contraste (≥ 4,5:1); Lighthouse ≥ 90 em desempenho e acessibilidade na página inicial no celular; nenhuma cor ou tamanho fora dos tokens; a página inicial funciona sem JavaScript.
