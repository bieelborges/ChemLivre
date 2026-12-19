# Briefing de Bancada FQ-2: Diagrama Ternário de Solubilidade Líquido–Líquido (Água / Ácido Acético / Acetato de Etila)

> **Contrato obrigatório:** `docs/briefings/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" com previsão por toque e sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/fq-diagrama-ternario` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

---

## 1. Objetivo didático

Construir experimentalmente, a temperatura constante ($25{,}0\,^\circ\text{C}$), a **curva binodal** (fronteira entre região monofásica homogênea e região bifásica líquido–líquido) do sistema ternário **água ($\text{H}_2\text{O}$) / ácido acético ($\text{CH}_3\text{COOH}$) / acetato de etila ($\text{CH}_3\text{COOC}_2\text{H}_5$)** pelo método de titulação até ponto de turvação (*cloud-point*). Em seguida, analisar uma mistura global bifásica com separação em funil de decantação para determinar **linhas de amarração** (*tie-lines*), o **ponto crítico isotérmico** (*plait point*) e as massas das duas fases conjugadas pela **regra da alavanca** no triângulo de Gibbs–Roozeboom.

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 5 (Físico-Química):** **M6** (`diagramas-de-fases-binarios-e-ternarios` — regra das fases de Gibbs, triângulo equilátero de composição, curva binodal, linhas de amarração e regra da alavanca) e **M5** (`misturas-solucoes-reais-e-coligativas` — desvios da idealidade e energia livre de mistura $\Delta_{\text{mix}}G$).
- **Módulos da Trilha 2 (Química Analítica):** **M7** (`volumetria-acido-base` — quantificação opcional do teor de ácido acético em cada fase conjugada por titulação com $\text{NaOH}$ padronizado para traçar a linha de amarração) e **M1** (`estatistica-analitica`).
- **Peças 3D genéricas reutilizadas (`src/data/lab/`):** `balanca.ts`, `bureta.ts` (Classe A para titulação até turvação e titulação das fases), `erlenmeyer.ts` (com tampa esmerilhada para evitar evaporação do acetato de etila), `frascoReagente.ts`, `chapa.ts` (agitador magnético / banho a $25\,^\circ\text{C}$) e `recipienteResiduo.ts` (bombonas GHS).
- **Peça 3D nova específica da bancada (medidas `[PENDENTE_FONTE]`):** funil de decantação de vidro ($125\text{ mL}$ com torneira de PTFE e anel suporte) para equilibrar e separar as duas fases conjugadas na determinação da linha de amarração.

---

## 3. Reações, regra das fases e constantes conferidas no acervo

### 3.1. Base termodinâmica e leitura triangular
1. **Regra das Fases de Gibbs em sistema ternário ($C = 3$):**
   $$F = C - P + 2 = 5 - P$$
   - Como temperatura ($T = 25{,}0\,^\circ\text{C}$) e pressão ($p = 1\text{ atm}$) são mantidas constantes na seção isotérmica do triângulo equilátero, a variância reduzida é:
     $$F' = C - P = 3 - P$$
   - Região monofásica ($P = 1$): $F' = 2$ (duas frações mássicas independentes, pois $w_A + w_B + w_C = 1$).
   - Região bifásica ($P = 2$): $F' = 1$ (fixada uma composição de equilíbrio sobre um braço da binodal, a composição da fase conjugada na outra extremidade da linha de amarração fica unicamente determinada).
   (**Atkins-FQ8**, Cap. 6, Seções 6.1–6.2, p. 174–176).
2. **Regra da Alavanca (conservação de massa ao longo da linha de amarração):**
   $$m_{\alpha}\,l_{\alpha} = m_{\beta}\,l_{\beta}$$
   onde $l_\alpha$ e $l_\beta$ são os comprimentos dos segmentos que ligam a composição global $z$ às extremidades das fases conjugadas $\alpha$ (fase aquosa) e $\beta$ (fase orgânica) (**Atkins-FQ8**, Cap. 6, Seção 6.4, Eq. 6.7 e Justificativa 6.2, p. 182).
3. **Titulação de fase para localizar linha de amarração (reação auxiliar analítica):**
   $$\text{CH}_3\text{COOH}(\text{aq/org}) + \text{NaOH}(\text{aq}) \longrightarrow \text{CH}_3\text{COONa}(\text{aq}) + \text{H}_2\text{O}(\text{l})$$

### 3.2. Constantes e dados de referência
| Parâmetro | Valor conferido | Fonte conferida no acervo |
|---|---|---|
| Regra das fases e regra da alavanca | $F = C - P + 2$; $n_\alpha l_\alpha = n_\beta l_\beta$ | **Atkins-FQ8**, Cap. 6, p. 174–176 e 182 |
| Referência bibliográfica de diagramas ternários citada no Atkins | R. J. Stead e K. Stead, *Phase diagrams for ternary liquid systems*, *J. Chem. Educ.* 67, 385 (1990) | **Atkins-FQ8**, Cap. 6, *Further reading*, p. 194 |
| Massas molares | $\text{H}_2\text{O}: 18{,}015\text{ g mol}^{-1}$; $\text{CH}_3\text{COOH}: 60{,}05\text{ g mol}^{-1}$; $\text{CH}_3\text{COOC}_2\text{H}_5: 88{,}11\text{ g mol}^{-1}$ | **Atkins-FQ8**, Tab. 2.5 e 2.7 (p. 994, 997) |
| Densidades exatas a $25{,}0\,^\circ\text{C}$ ($\text{H}_2\text{O}$, ácido acético, acetato de etila) | `[PENDENTE_FONTE]` *(conferir valores exatos a $25\,^\circ\text{C}$ na Seção 3 / 6 do **CRC-84**)* | **CRC-84** `[PENDENTE_FONTE]` |
| Pontos da curva binodal e composições das linhas de amarração ($\text{H}_2\text{O} / \text{CH}_3\text{COOH} / \text{CH}_3\text{COOC}_2\text{H}_5$ a $25\,^\circ\text{C}$) | `[PENDENTE_FONTE]` *(extrair tabela experimental de artigo N2 primário, ex.: Stead & Stead 1990 ou dados de equilíbrio LLE publicados em J. Chem. Eng. Data)* | `[PENDENTE_FONTE]` |

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Fórmula | Papel experimental | Perigos / GHS *(códigos H a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| Acetato de etila (p.a.) | $\text{CH}_3\text{COOC}_2\text{H}_5$ | Solvente orgânico parcialmente miscível com água (vértice B) | Líquido altamente inflamável e vapor irritante ocular; operar em capela e sem chamas `[PENDENTE_FONTE: PubChem]` | **Bombona B (Solventes Orgânicos Não Halogenados):** recolher todas as misturas ternárias após separação/titulação (não descartar na pia!) |
| Ácido acético glacial | $\text{CH}_3\text{COOH}$ | Cossolvente / soluto anfiprótico miscível em ambos os líquidos (vértice C) | Corrosivo; líquido inflamável; vapores irritantes `[PENDENTE_FONTE: PubChem]` | **Bombona B (Misturas Orgânicas Não Halogenadas)** quando misturado com acetato de etila; sobras aquosas ácidas puras neutralizam-se para **Bombona A** |
| Água desionizada | $\text{H}_2\text{O}$ | Fase aquosa polar (vértice A) | Sem perigos GHS | Segue junto com a fase orgânica contaminada para **Bombona B** |
| Hidróxido de sódio ($0{,}1\text{ ou }0{,}5\text{ mol L}^{-1}$) + fenolftaleína | $\text{NaOH}$ | Titulação opcional das fases separadas para traçar linhas de amarração | Corrosivo; indicador em meio hidroalcoólico `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Ácido-Base)** após neutralização até $\text{pH } 6\text{–}8$ |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)
1. **Zona 1 — Pesagem e Misturas Iniciais:** balança semi-analítica/analítica, frascos com tampa dos três componentes ($\text{H}_2\text{O}$, $\text{CH}_3\text{COOH}$, $\text{CH}_3\text{COOC}_2\text{H}_5$), Erlenmeyers numerados com rolha (evitando volatilização) e pipetas.
2. **Zona 2 — Titulação de Turvação e Funil de Decantação:** bureta Classe A em capela ventilada com agitador magnético e fundo escuro contrastado para detectar a primeira turvação persistente (espalhamento de Tyndall das gotículas da 2ª fase!), ao lado de um funil de decantação com tampa e suporte para equilibrar uma mistura bifásica e recolher separadamente as camadas superior (orgânica) e inferior (aquosa).
3. **Zona 3 — Estação de Resíduos:** bombona para **Orgânicos Não Halogenados** (acetato de etila + ácido acético) e bombona para **Aquoso Neutralizado**.
4. **4 Quadros na parede (clicáveis para ampliar):** (I) Leitura das 3 coordenadas em triângulo equilátero ($w_A + w_B + w_C = 100\%$); (II) Regra das fases isotérmica $F' = 3 - P$; (III) Curva binodal e ponto crítico (*plait point*); (IV) Linhas de amarração (*tie-lines*) e regra da alavanca.

### 5.2. Fluxograma e ações por objeto
1. **Preparar série binária inicial:** pesar/pipetar no Erlenmeyer tampado proporções conhecidas de água + acetato de etila (lado oposto ao ácido acético, dentro da lacuna de miscibilidade, ex.: $10\%$ a $90\%$ m/m) ou misturas ricas em um solvente + ácido acético (ramo homogêneo).
2. **Titular até o ponto de turvação (lado homogêneo $\to$ binodal):** adicionar lentamente pela bureta o terceiro componente imiscível (água sobre acetato de etila + ácido acético, ou acetato de etila sobre água + ácido acético) sob agitação magnética até o aparecimento da primeira turvação persistente ($30\text{ s}$), registrando a massa/volume adicionado no rótulo vivo; cada ponto aparece ao vivo no triângulo equilátero ao lado!
3. **Titular de volta ao límpido (ramo rico em ácido acético):** sobre misturas turvas de água + acetato de etila, titular com ácido acético glacial até o desaparecimento completo da segunda fase (transição $P=2 \to P=1$), fechando o domo da curva binodal.
4. **Separar fases conjugadas no funil de decantação (linha de amarração):** preparar uma composição global conhecida dentro da região bifásica, agitar com alívio de pressão da torneira na capela, deixar decantar em $25\,^\circ\text{C}$, escoar as fases inferior e superior para Erlenmeyers tarados e titular alíquotas com $\text{NaOH}$ para determinar $w_{\text{ácido}}$ em cada fase, traçando a *tie-line* e verificando a regra da alavanca ($m_\alpha/m_\beta = l_\beta/l_\alpha$).
5. **Segregar resíduos:** despejar todas as misturas contendo acetato de etila na bombona de solventes orgânicos não halogenados.

### 5.3. Erros de bancada simulados (mínimo 4)
1. **Deixar o Erlenmeyer destampado entre adições:** o acetato de etila evapora seletivamente, deslocando a composição real para mais água/ácido e falseando a altura do domo binodal. *Dica:* manter tampa esmerilhada fora do gotejamento.
2. **Confundir microbolhas de ar da agitação rápida com turvação de segunda fase:** interromper a agitação rapidamente distingue bolhas que sobem rápido de emulsão persistente.
3. **Esquecer de aliviar a pressão ou tirar a tampa do funil de decantação ao escoar:** forma vácuo ou projeção de vapor de acetato de etila ao agitar.
4. **Descartar fase aquosa saturada em acetato de etila na pia:** acetato de etila dissolvido é inflamável e insolúvel em excesso, exigindo bombona orgânica não halogenada.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"
- **Modo demonstração:** $\ge 6\text{ s}$ por etapa ($0{,}5\times / 1\times / 2\times$, legenda narrada), construindo 6 pontos reais sobre a binodal + 1 linha de amarração verificando a regra da alavanca com erro $< 5\%$.
- **Lupa molecular (presa ao Erlenmeyer/funil):** mostra moléculas de água (ligações de H), acetato de etila (éster apolar/polar moderado) e ácido acético atuando como **ponte anfifílica** que reduz a tensão interfacial entre as duas fases até coalescerem em fase única ao cruzar a curva binodal (com aviso explícito de escala).

### 5.5. Discussão do experimento (cartões de previsão por toque)
1. **Cartão 1 (Teoria — Papel do ácido acético):** *Por que a adição progressiva de ácido acético torna finalmente miscíveis a água e o acetato de etila?* (Previsão por toque $\to$ revela que o grupo $-\text{COOH}$ forma ligações de H com a água enquanto o grupo $-\text{CH}_3$ interage por dispersão com o éster, compatibilizando as fases até o domo fechar no ponto crítico).
2. **Cartão 2 (Metodologia — Linhas de amarração não horizontais):** *Por que as linhas de amarração dentro do domo raramente são paralelas à base do triângulo?* (Previsão por toque $\to$ revela que o ácido acético particiona-se desigualmente entre a fase aquosa e a fase orgânica conforme seu coeficiente de partição, inclinando a *tie-line* para o lado de maior afinidade).
3. **Cartão 3 (Teoria — Regra das fases):** *Se duas misturas globais diferentes caírem exatamente sobre a mesma linha de amarração a $25\,^\circ\text{C}$, o que muda entre elas: a composição das fases ou apenas a massa relativa de cada fase?* (Previsão por toque $\to$ revela que $F' = 3 - 2 = 1$: ambas produzem fases com idêntica composição nas extremidades da linha, variando apenas a razão mássica pela regra da alavanca).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "diagramas-de-fases-binarios-e-ternarios",
    "enunciado": "Num diagrama ternário isotérmico a 25 °C e 1 atm para o sistema água (A) / acetato de etila (B) / ácido acético (C), prepara-se uma mistura global com frações mássicas w_A = 0,45, w_B = 0,40 e w_C = 0,15, localizada dentro da região bifásica. Após separação no funil de decantação, a linha de amarração que passa por esse ponto liga a fase aquosa α (w_A = 0,80; w_B = 0,04; w_C = 0,16) à fase orgânica β (w_A = 0,10; w_B = 0,76; w_C = 0,14). Se a massa total da mistura for 100,0 g, qual afirmação descreve corretamente as massas e composições obtidas?",
    "alternativas": [
      {
        "texto": "Obtêm-se 50,0 g da fase aquosa α e 50,0 g da fase orgânica β, pois o ponto global situa-se exatamente no ponto médio da linha de amarração.",
        "correta": true,
        "porque": "Correta: verificando pelo componente A, w_A,global = 0,45 é exatamente a média entre 0,80 e 0,10 (0,80 − 0,45 = 0,35 e 0,45 − 0,10 = 0,35), e igualmente para B (0,40 é o ponto médio entre 0,04 e 0,76) e C (0,15 entre 0,16 e 0,14); pela regra da alavanca m_α / m_β = l_β / l_α = 0,35 / 0,35 = 1, resultando em 50,0 g de cada fase."
      },
      {
        "texto": "A fase aquosa terá massa igual a 45,0 g e a orgânica 40,0 g, correspondendo às frações globais de água e acetato de etila.",
        "correta": false,
        "porque": "Incorreta: nenhuma das duas fases é constituída por componente puro; cada fase contém os três componentes em equilíbrio, e os 15,0 g de ácido acético repartem-se entre α e β."
      },
      {
        "texto": "Caso se adicionem mais 10 g de água mantendo o sistema na mesma linha de amarração, a fração de água na fase α subirá para 0,90.",
        "correta": false,
        "porque": "Incorreta: por definição da regra das fases a T e p fixos (F' = 1), qualquer composição global sobre a mesma linha de amarração produz exatamente as mesmas composições intensivas nas duas fases terminais α e β, mudando apenas a razão de massas m_α/m_β."
      },
      {
        "texto": "Como a linha de amarração é inclinada (w_C,α ≠ w_C,β), a regra da alavanca deixa de valer para esse sistema.",
        "correta": false,
        "porque": "Incorreta: a regra da alavanca decorre diretamente do balanço de massa linear entre dois pontos extremos do segmento retilíneo da linha de amarração, sendo válida independentemente de sua inclinação."
      }
    ],
    "dicas": [
      "Verifique a conservação de massa por componente: m_α·w_A,α + m_β·w_A,β = m_total·w_A,global.",
      "Compare as distâncias |w_A,global − w_A,α| e |w_A,β − w_A,global|."
    ],
    "resolucao": "Pelo balanço de massa do componente A (equivalente à regra da alavanca sobre o segmento da linha de amarração), m_α/m_total = (w_A,global − w_A,β)/(w_A,α − w_A,β) = (0,45 − 0,10)/(0,80 − 0,10) = 0,35/0,70 = 0,50, dando 50,0 g para α e 50,0 g para β (Atkins-FQ8 Cap. 6, p. 182).",
    "fonte": {"tipo": "autoral", "referencia": "Atkins-FQ8 Cap. 6, Seções 6.2 e 6.4, Eq. 6.7, p. 175–182"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "diagramas-de-fases-binarios-e-ternarios",
    "enunciado": "Durante a construção da curva binodal a temperatura e pressão constantes num diagrama ternário líquido–líquido, um estudante titula uma mistura homogênea de composição conhecida dentro do campo de 1 fase até detectar a primeira turvação persistente. À luz da Regra das Fases de Gibbs reduzida (F' = C − P), o que muda nos graus de liberdade ao cruzar a curva binodal?",
    "alternativas": [
      {
        "texto": "Cai de F' = 2 graus de liberdade (duas frações independentes dentro da região homogênea) para F' = 1 ao entrar na região bifásica, onde a composição de equilíbrio de uma fase fixa automaticamente a da outra.",
        "correta": true,
        "porque": "Correta: em um sistema de C = 3 componentes a T e p fixos, F' = 3 − P; logo com P = 1 tem-se F' = 2 (plano composicional livre no triângulo) e com P = 2 tem-se F' = 1 (apenas uma variável intensiva independente ao longo da binodal)."
      },
      {
        "texto": "Sobe de F' = 1 para F' = 2 porque surgem duas fases distintas para o experimentador escolher.",
        "correta": false,
        "porque": "Incorreta: o aumento no número de fases P impõe igualdade adicional de potenciais químicos (μ_i^α = μ_i^β para cada componente i), restringindo os graus de liberdade em vez de aumentá-los."
      },
      {
        "texto": "Torna-se F' = 0 em toda a região bifásica, impedindo qualquer variação de composição das fases.",
        "correta": false,
        "porque": "Incorreta: F' = 0 a T e p fixos só ocorreria em P = 3 fases líquidas coexistentes (triângulo trifásico invariante a T, p fixos), não para P = 2."
      },
      {
        "texto": "A regra das fases de Gibbs não se aplica a líquidos porque não há fase vapor visível no erlenmeyer.",
        "correta": false,
        "porque": "Incorreta: a regra das fases é universal para qualquer equilíbrio heterogêneo sob controle de T e p, aplicando-se plenamente a equilíbrios líquido–líquido condensados."
      }
    ],
    "dicas": [
      "Aplique F = C − P + 2 descontando as 2 variáveis já fixadas (T e p).",
      "Conte quantas fases P existem antes e depois do ponto de turvação."
    ],
    "resolucao": "Fixados T e p, F' = C − P = 3 − P. Na zona límpida (P = 1), F' = 2; após cruzar a curva binodal (P = 2), F' = 1, razão pela qual fixar o teor de um componente em uma das camadas determina o ponto conjugado na outra extremidade da linha de amarração (Atkins-FQ8 Cap. 6.2, p. 175–176).",
    "fonte": {"tipo": "autoral", "referencia": "Atkins-FQ8 Cap. 6, Seção 6.2, p. 175–176"},
    "revisao": "ia"
  }
]
```
