# Contrato do módulo 3 (Orgânica): Estereoquímica, Quiralidade, R/S e Diastereoisômeros (`organica-03-estereoquimica`)

> Planejado em 14/12/2026 (Antigravity) — **sem construção em `src/`** até o fechamento da Inorgânica e das trilhas anteriores. Família **`organica`**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-organica-mapa-mestre.md`. Plano base: `docs/planos/PLANO_ORGANICA.md`, módulo 4 (ponte com Inorgânica M3 Simetria).

---

## 0. Fontes já localizadas
- **McMurry-7** (*Química Orgânica*, 7ª ed., 2008): Cap. 9 (p. 289–322: enantiômeros e tetraedro p. 290; plano de simetria e quiralidade p. 291–293; atividade óptica e Tab. 9.1 p. 294–296; descoberta de Pasteur p. 296–297; regras CIP $R/S$ p. 297–301; diastereoisômeros e Fig. 9.10 p. 302–304; compostos *meso* e Tab. 9.3 ácido tartárico p. 305–307; misturas racêmicas e resolução p. 307–308; quiralidade em N, P, S p. 314; proquiralidade p. 315–317; fármacos quirais p. 320–321); Cap. 6.5 (regras de sequência $E/Z$, p. 180–184).
- **Solomons-10** (*Química Orgânica*, Vol. 1, 10ª ed. pt-BR, 2012): Cap. 5 (p. 189–228: quiralidade e isomeria p. 189–193; centro de quiralidade único p. 194–197; planos de simetria p. 198–199; sistema $R,S$ p. 199–204; atividade óptica, polarímetro e $[\alpha]_D$ p. 204–209; moléculas com mais de um centro de quiralidade p. 214–217; projeções de Fischer p. 218–220; compostos cíclicos p. 220–222; resolução p. 226; eixos quirais / alenos p. 227); Cap. 7.2 (sistema $E/Z$, p. 289–291).
- **Bruice-3** (*Fundamentos de Química Orgânica*, 3ª ed., 2015): Cap. 4 (p. 116–144: isomeria *cis–trans* e $E,Z$, quiralidade, $R/S$, atividade óptica, compostos *meso*, receptores e fármacos quirais).
- **Componentes já existentes para reaproveitar:** `Cena`, `EntendaMelhor`, `Termo`, `FormulaViva`, `GraficoSVG`, `QuestaoInterativa` (ponte conceitual com simetria molecular de Inorgânica M3).

---

## 1. Dados (`bibliografo`): `src/data/organica-estereoquimica.json`
- `rotacoes_especificas_tab_9_1`: valores conferidos em **McMurry-7**, Tab. 9.1 (p. 296) — ácido $(+)$-láctico ($+3{,}82$), ácido $(-)$-láctico ($-3{,}82$), penicilina V ($+233$), sacarose ($+66{,}47$), cânfora ($+44{,}26$), colesterol ($-31{,}5$), morfina ($-132$), cocaína ($-16$).
- `acido_tartarico_tab_9_3`: propriedades físicas dos três estereoisômeros (**McMurry-7**, Tab. 9.3, p. 306):
  - $(+)$-tartárico: PF $168\text{–}170\,^\circ\text{C}$, $[\alpha]_D = +12$, $d = 1{,}7598\text{ g cm}^{-3}$, solubilidade $139{,}0\text{ g/100 mL }\text{H}_2\text{O}$ ($20\,^\circ\text{C}$).
  - $(-)$-tartárico: PF $168\text{–}170\,^\circ\text{C}$, $[\alpha]_D = -12$, $d = 1{,}7598\text{ g cm}^{-3}$, solubilidade $139{,}0\text{ g/100 mL }\text{H}_2\text{O}$.
  - *meso*-tartárico: PF $146\text{–}148\,^\circ\text{C}$, $[\alpha]_D = 0$, $d = 1{,}6660\text{ g cm}^{-3}$, solubilidade $125{,}0\text{ g/100 mL }\text{H}_2\text{O}$.
- `biblioteca_estereocentros`: conjunto de moléculas para inspeção 3D e exercício CIP (2-butanol, ácido láctico, $(+)$- e $(-)$-carvona citada em Solomons-10 p. 208, *cis*-1,2-dimetilciclobutano como caso *meso* de McMurry-7 p. 306, treonina $(2R,3R)/(2S,3S)/(2R,3S)/(2S,3R)$ da Fig. 9.10 p. 303, além de moléculas inéditas com ligações múltiplas para o critério de duplicação de átomos CIP).
- Toda entrada leva `fonte` e `"revisao": "ia"`.

---

## 2. Modelo puro (`construtor-de-modulo`): `src/lib/organica-estereoquimica.ts` + `organica-estereoquimica.test.ts`
- `ordenarPrioridadesCIP(ligantes: AtomoCIP[]): { ordem: number[], arvoreComparacao: string[] }` — aplica número atômico $Z$, desempate por massa isotópica (ex.: $\text{D} > \text{H}$) e expansão recursiva de ligações duplas/triplas por átomos fantasmas (regras de Cahn–Ingold–Prelog, **McMurry-7**, p. 297–301; **Solomons-10**, p. 199–204).
- `determinarRS(coordenadasCentro, coordenadasLigantes, prioridades)` $\to$ `'R' | 'S'` via sinal do determinante de orientação tetraédrica $4\times 4$ (garante independência da câmera 3D, sem depender de heurísticas 2D frágeis).
- `rotacaoEspecifica(alfaObsGraus: number, comprimentoDm: number, concentracao_g_mL: number): number` — $[\alpha]_\lambda^T = \alpha / (l \cdot c)$ (**Solomons-10**, p. 207).
- `excessoEnantiomerico(alfaMistura: number, alfaPuro: number)` $\to$ `{ eePct, fracaoMaiorPct, fracaoMenorPct }` e inverso `misturaParaRotacao(fracaoR, alfaPuroR)`.
- `classificarRelacaoEstereoisomerica(configA: ('R'|'S')[], configB: ('R'|'S')[], possuiPlanoSimetriaInternoA?: boolean)` $\to$ `'identicos' | 'enantiomeros' | 'diastereoisomeros' | 'meso-aquiral'`.
- **Casos de teste no Vitest:**
  1. Determinante 3D para $(R)$-2-butanol e $(S)$-2-butanol, além de permutação de dois ligantes invertendo sempre $R \leftrightarrow S$.
  2. Regra CIP com ligação dupla: $-\text{CH=O}$ vence $-\text{CH}_2\text{OH}$ (porque $\text{C}=(\text{O},(\text{O}),\text{H})$ supera $\text{C}-(\text{O},\text{H},\text{H})$); $-\text{C}\equiv\text{CH}$ vence $-\text{CH=CH}_2$.
  3. Cálculo de $ee$: amostra com $[\alpha]_D = +9{,}0^\circ$ frente a padrão puro $[\alpha]_D = +12{,}0^\circ$ $\Rightarrow ee = 75\%$ ($87{,}5\%$ do enantiômero dextrorrotatório e $12{,}5\%$ do levorrotatório).
  4. Classificação da treonina ($2R,3R$ vs $2S,3S$ = enantiômeros; $2R,3R$ vs $2R,3S$ = diastereoisômeros) e do ácido $(2R,3S)$-tartárico (*meso*, idêntico à sua imagem especular $(2S,3R)$).

---

## 3. Componentes (`construtor-de-modulo`), em `src/components/organica-estereoquimica/`
- **Âncora `InspetorCIP3D.svelte`**: palco 3D interativo com plano especular alternável:
  - *Modo Espelho & Sobreposição:* exibe a molécula original e sua imagem especular lado a lado; o estudante tenta sobrepô-las por rotação livre (descobrindo que moléculas quirais não se sobrepõem, enquanto moléculas com plano $\sigma$ ou centro $i$ coincidem exatamente).
  - *Modo Passo a Passo CIP ($R/S$ e $E/Z$):* o usuário atribui prioridades $1\text{ a }4$ aos substituintes (com visualização da árvore de desempate em ligações múltiplas), gira a molécula para colocar o grupo $4$ para trás e traça o arco $1 \to 2 \to 3$ (horário $R$ vs anti-horário $S$).
- `PolarimetroVivo.svelte`: simulador do tubo polarimétrico ($l$ em dm, $c$ em $\text{g mL}^{-1}$, razão enantiomérica $(R):(S)$ de $100:0$ a $0:100$), mostrando o plano de polarização girando em tempo real, o gráfico linear de $[\alpha]_{\text{obs}}$ vs $ee$ e a extinção do desvio na mistura racêmica $50:50$.
- `MatrizEstereoisomeros.svelte`: comparador de 2 centros estereogênicos (até $2^n$ combinações) para distinguir pares de enantiômeros, diastereoisômeros e o colapso de degenerescência nos compostos *meso* (como o ácido tartárico da Tab. 9.3 e *cis*-1,2-dimetilciclobutano), com projeção de Fischer sincronizada.
- **Versão leve / Acessibilidade:** rotação por botões discretos e setas do teclado (`↑↓←→`), fallback SVG 2D em cunha tracejada/cheia, leitura `aria-live` de prioridades CIP e ângulo $\alpha$, `descricao` obrigatória e layout empilhado em $390\text{ px}$.

---

## 4. Texto (`redator-de-modulo`): `src/content/organica/organica-03-estereoquimica.mdx`
- **6 cenas previstas** (≤ 50 palavras visíveis por cena + `<EntendaMelhor>` com páginas conferidas):
  1. **Âncora — Quiralidade e planos de simetria:** por que imagens especulares não superponíveis existem na química e como o plano interno $\sigma$ (ou centro $i$) garante aquiralidade (conexão com Inorgânica M3).
  2. **Regras de Cahn–Ingold–Prelog ($R/S$ e $E/Z$):** atribuição de prioridades por $Z$, expansão de ligações múltiplas e leitura tridimensional sem erros de projeção.
  3. **Atividade óptica e excesso enantiomérico:** como o polarímetro mede $[\alpha]_\lambda^T$, por que não há correlação fixa entre $(R/S)$ e $(+)/(-)$ e como calcular a pureza óptica.
  4. **Diastereoisômeros e propriedades físicas distintas:** por que enantiômeros partilham PF e solubilidade enquanto diastereoisômeros (inclusive $E/Z$ e *cis/trans*) diferem fisicamente — base da resolução de racematos por sais diastereoisoméricos.
  5. **Compostos *meso* e projeções de Fischer:** como dois centros quirais podem resultar em molécula aquiral (*meso*-tartárico vs par enantiomérico $(+)/(-)$) e regras de manipulação segura de Fischer ($90^\circ$ vs $180^\circ$).
  6. **Quiralidade em heteroátomos, eixos quirais e reconhecimento biológico:** inversão lenta em fosfinas/sulfóxidos vs inversão rápida em aminas, alenos sem carbono quiral, proquiralidade e receptores quirais (carvona/fármacos).
- **Convenções a declarar na tela:** na projeção de Fischer, linhas horizontais apontam para o observador (cunhas cheias) e linhas verticais afastam-se (cunhas tracejadas); rotação de $180^\circ$ no plano preserva a configuração, enquanto rotação de $90^\circ$ ou troca de dois grupos inverte o estereocentro.
- **Conceitos novos (10):** `quiralidade-molecular`, `enantiomero`, `centro-estereogenico`, `regras-de-prioridade-cip`, `rotacao-optica-especifica`, `excesso-enantiomerico`, `diastereoisomero`, `composto-meso`, `mistura-racemica-e-resolucao`, `projecao-de-fischer`.

---

## 5. Questões (`redator-de-modulo`): `src/content/questoes/organica-03-estereoquimica-01..05.json`
1. **Questão 1 (`multipla` — Regras CIP e atribuição $R/S$):** atribuir a configuração absoluta de uma molécula inédita contendo ligação dupla $\text{C=O}$ vs grupo $-\text{CH}_2\text{OH}$ e halogênio diretamente ligado ao centro estereogênico.
2. **Questão 2 (`slider` — Excesso enantiomérico por polarimetria):** ajustar a fração molar dos enantiômeros para reproduzir uma rotação específica medida em solução.
3. **Questão 3 (`arrastar` — Relações estereoisoméricas):** classificar 4 pares de moléculas inéditas em *idênticos (inclusive meso)*, *enantiômeros*, *diastereoisômeros* ou *isômeros constitucionais*.
4. **Questão 4 (`multipla` — Compostos *meso* e separação física):** identificar por que um par de estereoisômeros pode ou não ser separado por cristalização simples ou cromatografia em fase estacionária aquiral.
5. **Questão 5 (`diagrama` — Projeção de Fischer e resolução de Pasteur):** ordenar as etapas da resolução química de um ácido carboxílico racêmico com uma amina quiral enantiomericamente pura.

### Exemplos completos inéditos (com campo `porque` em todas as alternativas)
```json
[
  {
    "id": "organica-03-q01",
    "tipo": "multipla",
    "modulo": "organica-03-estereoquimica",
    "enunciado": "Considere o composto 2-hidroxipropanal, CH₃–CH(OH)–CH=O, no qual o grupo –OH está em cunha cheia (apontando para frente) e o átomo de hidrogênio em C2 está em cunha tracejada (apontando para trás), enquanto –CH=O fica à esquerda e –CH₃ à direita no plano da tela. Qual é a ordem correta de prioridades CIP em C2 e a configuração absoluta resultante?",
    "alternativas": [
      {
        "texto": "Prioridades: 1: –OH; 2: –CH=O; 3: –CH₃; 4: –H → configuração (S).",
        "correta": true,
        "porque": "Correta: os átomos ligados diretamente a C2 são O (Z = 8), C de –CH=O (Z = 6), C de –CH₃ (Z = 6) e H (Z = 1). Para desempatar os dois carbonos, –CH=O liga-se a (O, O, H) por causa da ligação dupla C=O, superando –CH₃ ligado a (H, H, H). Com o grupo 4 (–H) atrás, o percurso 1(cima/frente) → 2(esquerda) → 3(direita) ocorre no sentido anti-horário, definindo a configuração (S)."
      },
      {
        "texto": "Prioridades: 1: –OH; 2: –CH=O; 3: –CH₃; 4: –H → configuração (R).",
        "correta": false,
        "porque": "Incorreta: a ordem de prioridades CIP está certa, mas ao traçar o sentido de –OH → –CH=O (esquerda) → –CH₃ (direita) com –H para trás no tetraedro, o giro é anti-horário (S), e não horário (R)."
      },
      {
        "texto": "Prioridades: 1: –CH=O; 2: –OH; 3: –CH₃; 4: –H → configuração (R).",
        "correta": false,
        "porque": "Incorreta: a prioridade CIP no primeiro ponto de diferença compara o átomo diretamente ligado ao estereocentro; oxigênio (Z = 8) de –OH vence carbono (Z = 6) de –CH=O independentemente de o carbono formar ligação dupla."
      },
      {
        "texto": "Prioridades: 1: –OH; 2: –CH₃; 3: –CH=O; 4: –H → configuração (R).",
        "correta": false,
        "porque": "Incorreta: no desempate entre os dois carbonos em C2, a carbonila –CH=O equivale a um carbono ligado a (O, O, H), que possui maior número atômico médio/máximo que os três hidrogênios (H, H, H) de –CH₃."
      }
    ],
    "dicas": [
      "Compare primeiro os átomos diretamente ligados a C2: O, C, C e H.",
      "Expanda a dupla ligação C=O como um carbono ligado a dois oxigênios (um real e um fantasma) e um hidrogênio."
    ],
    "resolucao": "Em C2, O (Z=8) tem prioridade 1; entre os dois carbonos, –CH=O [C-(O,O,H)] supera –CH₃ [C-(H,H,H)], ficando com prioridade 2 e –CH₃ com 3; H (Z=1) é 4. Como –H já aponta para trás e –OH → –CH=O (esq.) → –CH₃ (dir.) gira no sentido anti-horário, o estereocentro é (S) (McMurry-7, Seção 9.5, p. 297–301; Solomons-10, Seção 5.7, p. 199–204).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 297–301; Solomons-10, p. 199–204"},
    "revisao": "ia"
  },
  {
    "id": "organica-03-q04",
    "tipo": "multipla",
    "modulo": "organica-03-estereoquimica",
    "enunciado": "Um laboratório sintetizou uma mistura equimolar de (2R,3R)-2,3-butanodiol e (2R,3S)-2,3-butanodiol. Considerando as relações estereoisoméricas e as propriedades físicas dessas duas espécies, qual método e justificativa explicam se elas podem ser separadas por destilação fracionada ou cromatografia em sílica comum (aquiral)?",
    "alternativas": [
      {
        "texto": "Não podem ser separadas por esses métodos, pois têm exatamente dois centros quirais e formam um par racêmico com propriedades físicas idênticas.",
        "correta": false,
        "porque": "Incorreta: apenas (2R,3R) e (2S,3S) são enantiômeros entre si; (2R,3R) e (2R,3S) mantêm um centro igual (2R) e invertem o outro (3R vs 3S), não sendo imagens especulares."
      },
      {
        "texto": "Podem ser separadas por destilação ou cromatografia aquiral porque são diastereoisômeros (sendo o isômero 2R,3S um composto meso aquiral) e apresentam pontos de ebulição, polaridades e solubilidades distintos.",
        "correta": true,
        "porque": "Correta: (2R,3R) e (2R,3S) são diastereoisômeros — não são imagens especulares e possuem ambientes espaciais internos diferentes (inclusive o 2R,3S tem plano de simetria interno e é meso). Por isso, têm energias livres, momentos dipolares e forças intermoleculares distintos, permitindo separação física em meio aquiral."
      },
      {
        "texto": "Podem ser separadas apenas por polarimetria, pois ambos os compostos têm exatamente a mesma densidade e polaridade, diferindo só no sinal da rotação óptica.",
        "correta": false,
        "porque": "Incorreta: além de polarimetria ser uma técnica analítica e não preparativa de separação, propriedades físicas idênticas valem apenas para pares de enantiômeros, não para diastereoisômeros (e o isômero meso sequer tem atividade óptica, [α] = 0)."
      },
      {
        "texto": "São isômeros constitucionais de posição, pois diferem na conectividade dos grupos hidroxila na cadeia de quatro carbonos.",
        "correta": false,
        "porque": "Incorreta: ambos são 2,3-butanodiol, portanto têm exatamente a mesma conectividade de átomos e diferem apenas no arranjo tridimensional."
      }
    ],
    "dicas": [
      "Compare as configurações (2R,3R) e (2R,3S): são imagens especulares ou mudaram em apenas um centro?",
      "Verifique se (2R,3S)-2,3-butanodiol possui um plano de simetria interno."
    ],
    "resolucao": "(2R,3R) e (2R,3S) diferem em apenas um dos dois centros quirais idênticos em conectividade: logo, são diastereoisômeros (o 2R,3S é o estereoisômero meso). Como diastereoisômeros possuem propriedades físicas distintas (como exemplificado na Tab. 9.3 para o ácido tartárico), podem ser separados por técnicas físicas convencionais sem fase estacionária quiral (McMurry-7, p. 302–308; Solomons-10, p. 214–222).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 302–308; Solomons-10, p. 214–222"},
    "revisao": "ia"
  }
]
```

---

## 6. Pontos que precisam de decisão do Gabriel (⚠️ rigor)
1. **Valores específicos de rotação óptica do $(R)$- e $(S)$-2-butanol (Solomons-10 p. 207):** o OCR da p. 207 omitiu os dígitos exatos impressos na figura/equação do 2-butanol; utilizar na tabela principal os valores já conferidos na **Tab. 9.1** e **Tab. 9.3** de **McMurry-7** (p. 296 e 306) e marcar qualquer valor extra de 2-butanol/carvona como `[PENDENTE_FONTE]` até leitura direta do PDF ou CRC-84. **Recomendo aprovar.**
2. **Ponte com Inorgânica M3 (`simetria`):** incluir no `<EntendaMelhor>` da cena 1 o paralelo entre plano de simetria $\sigma$ / centro de inversão $i$ em complexos octaédricos $\Lambda/\Delta$ e tetraedros orgânicos $R/S$. **Recomendo aprovar.**

## 7. Custo planejado
≈ 1,15 de um módulo médio (palco 3D com plano especular e rotação livre + polarímetro interativo + matriz de estereoisômeros).
