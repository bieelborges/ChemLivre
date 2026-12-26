# Mapa e Pipeline de Ilustrações Científicas — Chem Livre

> **Fonte normativa de estilo:** [ESTILO_ILUSTRACAO.md](../regras/ESTILO_ILUSTRACAO.md) e [UX_VISUAL.md](../regras/UX_VISUAL.md)  
> **Fila ativa da automação diária:** [FILA_ILUSTRACOES.json](./FILA_ILUSTRACOES.json)  
> **Validador e gerador de galeria:** [validar_lote.py](./validar_lote.py)

---

> **Situação em 26/12/2026 (Gabriel):** vidrarias, inorgânica e diagramas analíticos aprovados para o site. Os 11 equipamentos foram apagados por não serem fiéis ao aparelho real. **Pictogramas GHS não se redesenham nem se alteram:** usar os oficiais da UNECE em `public/img/ghs/`.

## 1. Princípios inegociáveis (Identidade Visual + Direitos Autorais)

1. **Estética Apple HIG + Dieter Rams ("menos, mas melhor"):** traço uniforme, amplo respiro visual, hierarquia imediata e **zero cara de IA** (proibidos degradês decorativos `<linearGradient>`/`<radialGradient>`, brilhos *glossy*, sombras borradas, partículas decorativas ou hexágonos de fundo).
2. **100% Tokens CSS da marca (Claro e Escuro):** nenhum código hex cromático solto fora das variáveis CSS oficiais:
   - Superfície e traço: `var(--fundo)`, `var(--superficie)`, `var(--borda)`, `var(--texto)`, `var(--texto-corpo)`, `var(--texto-secundario)`.
   - Cor única de destaque funcional: `var(--destaque)` / `var(--destaque-suave)` / `var(--destaque-texto)`.
   - No máximo **uma família de área** por ilustração quando aplicável: `--redox`, `--coordenacao`, `--solidos`, `--acidos` ou `--elementos` (sempre com seu par `-suave`), exceto cores químicas reais de soluções e átomos CPK adaptados aos tokens.
3. **Tipografia e acessibilidade:** rótulos em `Hubot Sans`, fórmulas/unidades/valores em `Geist Mono`, `role="img"` e `aria-label` descritivo em todo `<svg>`, legibilidade preservada em **390px** (celular).
4. **Zero violação autoral:** nenhuma figura de livro (*Miessler*, *Housecroft*, *Cotton*, *Skoog*, *Atkins*, *Lehninger*) é vetorizada, decalcada ou copiada. Toda ilustração do Chem Livre é **construída parametricamente do zero** a partir de coordenadas cristalográficas, ângulos de ligação reais, normas ISO de vidraria e esquemas instrumentais genéricos sem marca.
5. **Isolamento de `src/`:** a automação diária **nunca altera `src/`**. Todos os arquivos gerados entram em `docs/ilustracoes/lotes/YYYY-MM-DD/` com uma `galeria.html` interativa para revisão do Gabriel antes de qualquer integração pelo Claude Code.

---

## 2. Os 4 Registros Visuais Mapeados (68 ilustrações na fila)

| Onda | Registro | Escopo | Qtd. | Formato |
|---|---|---|---:|---|
| **Onda 1** | **Registro A — Vidrarias e soluções** | Biblioteca frontal completa (contorno `2.5px`, vidro `--destaque-suave` a 20% + 1 reflexo plano vertical, elipse de menisco, graduações `1px` em `Geist Mono`) | **14** | SVG vetorial parametrizável |
| **Onda 2** | **Registro C — Química estrutural, orbitais e sólidos** | Figuras-chave dos **16 módulos de Química Inorgânica** (orbitais com planos nodais, VSEPR, simetria, OM $\sigma/\pi$, HSAB, células unitárias sem sobreposição, defeitos, $\text{B}_2\text{H}_6\ 3\text{c–2e}$, $\text{C}_{60}$, isômeros $\Delta/\Lambda$, TCC/Jahn–Teller, Taube, retrodoação $\text{M–CO}$, ferroceno, blindagem $4f$/antena, heme $T\to R$ e cisplatina-DNA) | **28** | SVG vetorial (+ PNG conceitual opcional para cenas 3D densas) |
| **Onda 3** | **Registro B — Equipamentos "por dentro"** | Cortes isométricos (`38–45° / 30°`, 40–80 peças reais em 4 tons de papel usando `ferramentas/anatomia-kit/`, `--destaque` apenas no caminho físico principal, `data-part` sem setas flutuantes) | **11** | SVG isométrico (`iso-kit`) |
| **Onda 4** | **Registro D — Pictogramas GHS e diagramas analíticos** | Os 9 pictogramas oficiais GHS em pt-BR + 6 diagramas conceituais limpos para abertura das Trilhas 2 (Analítica) e 3 (Instrumental) | **15** | SVG vetorial |

---

## 3. Fluxo da Automação Diária (6 a 8 imagens/dia)

1. A automação lê `docs/ilustracoes/FILA_ILUSTRACOES.json` e seleciona os próximos **6 itens** com `"status": "pendente"` (respeitando a ordem de prioridade `P1` $\to$ `P2` $\to$ `P3`).
2. Para cada item, desenha o SVG do zero seguindo seu `registro` (`A`, `B`, `C` ou `D`), calculando coordenadas analíticas em Python/Node quando houver projeções 3D$\to$2D, curvas de orbitais ou grades cristalinas.
3. Salva os arquivos em `docs/ilustracoes/lotes/<YYYY-MM-DD>/<id>.svg`.
4. Executa `python3 docs/ilustracoes/validar_lote.py docs/ilustracoes/lotes/<YYYY-MM-DD>`:
   - Valida sintaxe XML, `viewBox`, `role="img"`, `aria-label`, ausência de gradientes proibidos e uso dos tokens;
   - **Verifica colisões geométricas texto × linha/caminho** (se algum traço cruzar a caixa de um `<text>` sem halo de fundo `paint-order: stroke` ou recuo, o script acusa colisão e o agente corrige imediatamente antes de encerrar);
   - Gera `docs/ilustracoes/lotes/<YYYY-MM-DD>/galeria.html` (com alternador **Claro / Escuro / Lado a lado / Mobile 390px**) e atualiza `docs/ilustracoes/INDICE_GALERIAS.html`.
5. Atualiza o `status` dos itens entregues em `FILA_ILUSTRACOES.json` para `"em-revisao"` com o caminho do lote.
