# Briefing de Bancada A-2: Padronização de NaOH com KHP e Titulação de Ácido Poliprótico

> Revisado em 2026-12-15 (revisor-de-docs).

> **Contrato obrigatório:** `docs/briefings/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/titulacao-acido-base` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

---

## 1. Objetivo didático

Padronizar uma solução aquosa de hidróxido de sódio ($\text{NaOH}$) frente ao padrão primário hidrogenoftalato de potássio ($\text{KHC}_8\text{H}_4\text{O}_4$, abreviado KHP) e aplicá-la na titulação visual (duplo indicador) e potenciométrica de um ácido triprótico ($\text{H}_3\text{PO}_4$). O estudante investiga na prática a relação entre a razão $K_{a1}/K_{a2} \ge 10^4$ e o aparecimento de dois saltos nítidos em água, a ausência do terceiro salto, a leitura correta de menisco sem erro de paralaxe, a calibração do pHmetro em dois tampões e o impacto da absorção atmosférica de $\text{CO}_2$ (erro de carbonato) na escolha do indicador.

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 2 (Química Analítica):** **M1** (`estatistica-analitica` — média, desvio-padrão e intervalo de confiança das réplicas de padronização), **M2** (`calibracao-e-validacao` — padrão primário e branco) e **M7** (`volumetria-acido-base` — modelo matemático exato por balanço de carga, derivadas $\text{dpH}/\text{d}V$, $\text{d}^2\text{pH}/\text{d}V^2$ e diagramas $\alpha_i$).
- **Módulos da Trilha 3 (Análise Instrumental):** **M10** (`potenciometria` — resposta nernstiana da membrana de vidro e potencial de junção).
- **Ligação direta com `/equipamentos`:**
  - [`/equipamentos/phmetro-e-eletrodo-vidro`](/equipamentos/phmetro-e-eletrodo-vidro): vista explodida do eletrodo combinado de vidro (bulbo sensível, $\text{HCl } 0{,}10\text{ mol L}^{-1}$, elemento $\text{Ag/AgCl}$, câmara externa $\text{KCl}$, junção porosa e estágio de alta impedância $>10^{12}\ \Omega$). Na bancada 3D, tocar no pHmetro exibe botão discreto *"Ver por dentro no catálogo de equipamentos"*.
- **Peças 3D genéricas reutilizadas (código em `src/lab/cena/*.ts`; dimensões e normas em `src/data/lab/pecas-*.json`; já construídas nas bancadas 2–4):** `balanca.ts` (resolução $0{,}1\text{ mg}$), `bureta.ts` ($25\text{ mL}$ / $50\text{ mL}$ Classe A, torneira de PTFE), `erlenmeyer.ts` ($250\text{ mL}$), `chapa.ts` (agitador magnético sem aquecimento na titulação), `frascoReagente.ts` (polietileno para $\text{NaOH}$) e `recipienteResiduo.ts` (bombonas GHS). **Nova peça específica da bancada:** pHmetro de bancada com braço articulado e eletrodo combinado de vidro genérico (proporções de `docs/briefings/equipamento-phmetro-e-eletrodo-vidro.md`, sem marca).

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Equilíbrios químicos e estequiometria

1. **Padronização da base forte com KHP ($1:1$):**
   $$\text{HC}_8\text{H}_4\text{O}_4^-(\text{aq}) + \text{OH}^-(\text{aq}) \longrightarrow \text{C}_8\text{H}_4\text{O}_4^{2-}(\text{aq}) + \text{H}_2\text{O}(\text{l})$$
   - KHP ($\text{KHC}_8\text{H}_4\text{O}_4$, $M = 204{,}2\text{ g mol}^{-1}$): sólido cristalino não higroscópico adequado como padrão primário (**Skoog-Fund8**, Cap. 16, Seção 16A.4, p. 441).

2. **Titulação escalonada do ácido fosfórico ($\text{H}_3\text{PO}_4$) em meio aquoso:**
   - **1º salto (verde de bromocresol):** $\text{H}_3\text{PO}_4(\text{aq}) + \text{OH}^-(\text{aq}) \longrightarrow \text{H}_2\text{PO}_4^-(\text{aq}) + \text{H}_2\text{O}(\text{l})$
   - **2º salto (fenolftaleína):** $\text{H}_2\text{PO}_4^-(\text{aq}) + \text{OH}^-(\text{aq}) \longrightarrow \text{HPO}_4^{2-}(\text{aq}) + \text{H}_2\text{O}(\text{l})$
   - O 3º próton ($\text{HPO}_4^{2-} \rightleftharpoons \text{PO}_4^{3-} + \text{H}^+$) é fraco demais para originar salto analítico útil em água (**Skoog-Fund8**, Cap. 15, Seção 15E, p. 421).

3. **Efeito do $\text{CO}_2$ atmosférico (erro de carbonato):**
   $$\text{CO}_2(\text{g}) + 2\,\text{OH}^-(\text{aq}) \longrightarrow \text{CO}_3^{2-}(\text{aq}) + \text{H}_2\text{O}(\text{l})$$
   - Com indicador de faixa ácida (verde de bromocresol), cada $\text{CO}_3^{2-}$ consome $2\,\text{H}_3\text{O}^+$ ($\to \text{H}_2\text{CO}_3$), preservando a capacidade neutralizante total; com indicador alcalino (fenolftaleína), cada $\text{CO}_3^{2-}$ reage apenas até $\text{HCO}_3^-$ ($1\,\text{H}_3\text{O}^+$), gerando erro sistemático negativo na titulação de ácidos fracos (**Skoog-Fund8**, Cap. 16, Seção 16A.3, p. 439–440).

### 3.2. Constantes físico-químicas e tolerâncias verificadas

| Parâmetro | Valor conferido | Fonte conferida no acervo |
|---|---|---|
| $K_{a1},\ K_{a2},\ K_{a3}$ do $\text{H}_3\text{PO}_4$ | $7{,}11\times 10^{-3}$; $6{,}32\times 10^{-8}$; $4{,}5\times 10^{-13}$ | **Skoog-Fund8**, Cap. 15, Seção 15B.1, p. 405 |
| $pK_{a1},\ pK_{a2},\ pK_{a3}$ do $\text{H}_3\text{PO}_4$ ($25\,^\circ\text{C}$) | $2{,}16$; $7{,}21$; $12{,}32$ | **CRC-84**, p. 8-43 (PDF p. 1240) |
| $pK_{a1},\ pK_{a2}$ do ácido ftálico ($25\,^\circ\text{C}$) | $2{,}943$; $5{,}432$ | **CRC-84**, p. 8-45 (PDF p. 1242+) |
| Verde de bromocresol (faixa e $pK$) | $\text{pH } 3{,}8\text{–}5{,}4$ (amarelo $\to$ azul); $pK = 4{,}66$ (Skoog) / $4{,}90$ (CRC) | **Skoog-Fund8**, Tab. 14.1, p. 377; **CRC-84**, p. 8-15 (PDF p. 1212) |
| Fenolftaleína (faixa e $pK$) | $\text{pH } 8{,}3\text{–}10{,}0$ (Skoog) / $8{,}2\text{–}10{,}0$ (CRC), incolor $\to$ rosa; $pK = 9{,}5$ | **Skoog-Fund8**, Tab. 14.1, p. 377; **CRC-84**, p. 8-15 (PDF p. 1213) |
| Tolerância de bureta Classe A ($25\text{ mL}$ e $50\text{ mL}$) | $\pm 0{,}03\text{ mL}$ ($25\text{ mL}$); $\pm 0{,}05\text{ mL}$ ($50\text{ mL}$) | **Skoog-Fund8**, Cap. 2, Tab. p. 41; ISO 385 |
| Inclinação nernstiana ideal ($25{,}0\,^\circ\text{C}$) | $59{,}16\text{ mV/década}$ ($\frac{2{,}303\,RT}{F}$) | **Skoog-Inst5**, Cap. 23, p. 532–536 |
| Protocolo detalhado da Seção 37C (massas de KHP, volumes de alíquota de $\text{H}_3\text{PO}_4$ e preparo de $\text{NaOH}$ isento de carbonato) | `[PENDENTE_FONTE]` *(Cap. 37 do Skoog-Fund8 reside apenas no CD-ROM da obra, não incluído no `.txt` extraído; usar concentração-referência da Fig. 15.4: $25{,}00\text{ mL}$ de $\text{H}_3\text{PO}_4\ 0{,}1000\text{ mol L}^{-1}$ + $\text{NaOH}\ 0{,}1000\text{ mol L}^{-1}$, p. 421, ou massa de KHP compatível com $35\text{–}45\text{ mL}$ de base até conferir Seção 37D)* | **Skoog-Fund8**, Fig. 15.4, p. 421; Seção 37D `[PENDENTE_FONTE]` |

- **Motor matemático a reutilizar/ligar:** `curvaTitulacaoExata` por balanço de carga (**Skoog-Fund8**, Recuadro 14.1, p. 380) e `src/lib/acidos-e-bases.ts` para cálculo exato de pH, derivadas e frações $\alpha_i$, convertendo a cor da solução via faixa de transição dos indicadores (sem cores inventadas).

---

## 4. Reagentes, fichas GHS e destino de resíduo

> Na bancada 3D, cada frasco exibe o rótulo simplificado no padrão do protótipo; tocar no reagente abre sua linha na lista curta de segurança com link para a ficha GHS no PubChem. Na etapa final, o estudante arrasta cada solução residual para a bombona correta.

| Reagente | Fórmula | Papel experimental | Perigos / GHS *(códigos H a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| Hidróxido de sódio ($\approx 0{,}1\text{ mol L}^{-1}$) | $\text{NaOH}$ | Titulante (armazenado em frasco de polietileno para evitar ataque ao vidro e travamento de rolhas esmerilhadas, Skoog p. 441) | Corrosivo para pele e olhos; reage exotermicamente com ácidos `[PENDENTE_FONTE: códigos H exatos PubChem]` | **Bombona A (Soluções Ácido-Base Aquosas):** neutralização controlada até $\text{pH } 6{,}0\text{–}8{,}0$ com solução ácida diluída sob agitação antes do descarte conforme protocolo institucional |
| Hidrogenoftalato de potássio (KHP) | $\text{KHC}_8\text{H}_4\text{O}_4$ | Padrão primário seco para determinar a concentração exata do $\text{NaOH}$ (p. 441) | Baixa toxicidade; irritante ocular leve em pó `[PENDENTE_FONTE: PubChem]` | **Bombona A (Soluções Ácido-Base Aquosas):** após titulação com $\text{NaOH}$, solução neutra de ftalato diluída (verificar limite local de DQO ou recolher em aquoso orgânico diluído) |
| Ácido fosfórico ($\approx 0{,}1\text{ mol L}^{-1}$) | $\text{H}_3\text{PO}_4$ | Analito poliprótico titulado em 2 etapas (1º e 2º saltos) | Corrosivo em concentrações elevadas; irritante cutâneo/ocular `[PENDENTE_FONTE: PubChem]` | **Bombona A (Soluções Ácido-Base Aquosas):** mistura final já contém $\text{NaH}_2\text{PO}_4/\text{Na}_2\text{HPO}_4$; ajustar $\text{pH } 6\text{–}8$ |
| Tampões de calibração ($\text{pH } 4{,}01,\ 7{,}00,\ 10{,}01$) | Soluções-tampão padrão | Calibração de 2 pontos do eletrodo combinado de vidro (inclinação e ponto isopotencial) | Risco mínimo em uso diluído; checar conservantes no frasco `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso neutro/tamponado):** descartar em aquoso compatível |
| Solução de fenolftaleína e verde de bromocresol | $\text{C}_{20}\text{H}_{14}\text{O}_4$ / $\text{C}_{21}\text{H}_{14}\text{Br}_4\text{O}_5\text{S}$ | Indicadores visuais em meio hidroalcoólico (2–3 gotas) | Solvente hidroalcoólico inflamável; fenolftaleína possui alerta toxicológico crônico `[PENDENTE_FONTE: PubChem]` | **Bombona B (Resíduos Orgânicos Não Halogenados / Corantes):** armazenar frascos de estoque vencidos ou sobras concentradas de indicador; misturas aquosas tituladas com gotas seguem segregação institucional |
| Água desionizada fervida/degaseificada | $\text{H}_2\text{O}$ | Preparo das soluções sem $\text{CO}_2$ dissolvido (p. 440–441) | Sem perigos GHS | Descarte aquoso comum |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Reagentes e Pesagem:** balança analítica ($0{,}1\text{ mg}$, porta lateral deslizante), dessecador com KHP seco, frasco de vidro de relógio, espátula, frasco de polietileno com $\text{NaOH}$ (tampado e comprimido para reduzir ar residual, p. 441), frascos conta-gotas de verde de bromocresol e fenolftaleína, além dos frascos dos tampões $\text{pH } 4{,}01$ e $7{,}00$ / $10{,}01$.
2. **Zona 2 — Calibração e Titulação:** suporte universal com bureta de $25\text{ mL}$ (ou $50\text{ mL}$) Classe A com torneira de PTFE, agitador magnético com barra revestida de PTFE, Erlenmeyer de $250\text{ mL}$ (titulação visual), béquer de $100\text{ mL}$ sob braço articulado do pHmetro digital com eletrodo combinado de vidro.
3. **Zona 3 — Estação de Resíduos:** 2 bombonas rotuladas com pictogramas GHS (Aquoso Ácido-Base para neutralização e Orgânico/Corantes) + papel indicador universal para checar $\text{pH } 6\text{–}8$ antes de fechar o descarte.
4. **4 Quadros na parede (clicáveis para ampliar):** (I) Equações de dissociação do $\text{H}_3\text{PO}_4$ e condição $K_{a1}/K_{a2} \ge 10^4$; (II) Leitura do menisco sem paralaxe (Fig. 2.21, p. 43); (III) Efeito do $\text{CO}_2$ na fenolftaleína vs verde de bromocresol; (IV) Esquema da célula potenciométrica de vidro.

### 5.2. Fluxograma e ações por objeto

> Toda a prática é concluível tocando nos objetos da cena 3D (ou via lista acessível por teclado com `aria-live`). Fórmulas e cálculos abrem como *popovers* ao tocar na caixa correspondente do fluxograma.

1. **Calibrar o pHmetro:** tocar no eletrodo combinado, enxaguar com pisseta sobre béquer de descarte, imergir nos tampões $\text{pH } 7{,}00$ e $\text{pH } 4{,}01$ (ou $10{,}01$ para faixa alcalina) e confirmar no mostrador a inclinação em $\text{mV/pH}$ (ex.: $-59{,}16\text{ mV/pH}$ a $25{,}0\,^\circ\text{C}$).
2. **Pesar o padrão primário KHP (3 réplicas):** abrir a porta da balança, tarar o vidro de relógio/Erlenmeyer, arrastar a espátula com KHP até a faixa alvo (ex.: massa compatível com $\approx 20\text{–}40\text{ mL}$ de $\text{NaOH}$, anotada com $4$ casas decimais, ex.: `m = 0,4084 g`), fechar a porta para estabilizar a leitura.
3. **Preparar e ambientalizar a bureta:** enxaguar a bureta Classe A com duas pequenas porções do $\text{NaOH}$ (descartadas na zona de resíduos), preencher acima de $0{,}00\text{ mL}$, eliminar a bolha de ar da ponta abaixo da torneira de PTFE e alinhar a câmera perpendicularmente ao menisco inferior para zerar.
4. **Padronizar o $\text{NaOH}$:** dissolver o KHP em água degaseificada no Erlenmeyer, pingar $2\text{–}3$ gotas de fenolftaleína, girar a torneira da bureta (fluxo rápido no início, gota a gota perto do ponto final) até o rosa pálido persistir por $30\text{ s}$. Repetir $3\text{ vezes}$ para calcular média e desvio-padrão da molaridade real $c_{\text{NaOH}}$.
5. **Titular o $\text{H}_3\text{PO}_4$ (dupla abordagem):**
   - *Modo visual (2 alíquotas ou etapas sequenciais):* titular até a viragem do verde de bromocresol ($V_1$, 1º PE, amarelo $\to$ azul) e, em segunda alíquota (ou após leitura), com fenolftaleína ($V_2 \approx 2V_1$, 2º PE, incolor $\to$ rosa).
   - *Modo potenciométrico:* imergir o eletrodo combinado calibrado no béquer com $\text{H}_3\text{PO}_4$ sob agitação magnética e registrar $\text{pH} \times V_{\text{NaOH}}$ em tempo real (com passos finos de $0{,}10\text{ mL}$ perto de $V_1$ e $V_2$), traçando automaticamente as curvas $\text{dpH}/\text{d}V$ e $\text{d}^2\text{pH}/\text{d}V^2$.
6. **Segregação e tratamento de resíduos:** checar o pH final dos frascos, neutralizar sobras alcalinas/ácidas até $\text{pH } 6\text{–}8$ e arrastar cada recipiente para a bombona GHS correta.

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Bolha de ar na ponta da bureta:** durante o escoamento, a bolha se solta e o volume lido na escala fica artificialmente maior que o volume real entregue, superestimando o gasto e subestimando $c_{\text{NaOH}}$ (ou superestimando a concentração de $\text{H}_3\text{PO}_4$). *Dica:* escoar jato rápido antes de ajustar o zero.
2. **Erro de paralaxe na leitura do menisco:** ler acima da linha perpendicular subestima o volume; ler abaixo superestima (Fig. 2.21, p. 43). *Consequência:* desvio sistemático entre réplicas registrado no gráfico de calibração/padronização.
3. **Deixar o frasco de $\text{NaOH}$ destampado ou usar solução carbonatada:** absorção de $\text{CO}_2$ desloca a viragem da fenolftaleína ($V_2$ aumenta em relação a $V_1$ na titulação da base contaminada ou altera o título efetivo). *Dica:* manter frasco de polietileno fechado e comparar $V_1$ vs $V_2$.
4. **Passar do ponto final (excesso de gotas) ou esquecer de calibrar o pHmetro:** solução assume magenta intenso (excesso de base) ou curva potenciométrica aparece deslocada em $\text{pH}$, mascarando o ponto de meia-equivalência $\text{pH} = pK_a$.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa (controles $0{,}5\times / 1\times / 2\times$, pausar, voltar, passo a passo), câmera acompanhando sem oclusão cada zona e legenda narrada explicando o porquê de cada operação. Critério de aceite: erro relativo na concentração calculada $< 5\%$ e curva potenciométrica aderente ao modelo exato ($R^2 > 0{,}99$).
- **Lupa molecular (presa ao Erlenmeyer/béquer, dirigida por `src/lib/acidos-e-bases.ts`):** exibe populações proporcionais de $\text{H}_3\text{PO}_4$, $\text{H}_2\text{PO}_4^-$, $\text{HPO}_4^{2-}$ e $\text{PO}_4^{3-}$ em tempo real conforme o $\text{pH}$ da solução (com aviso explícito de escala: *"Proporções reais do equilíbrio; quantidade de moléculas reduzida em relação a $\sim 10^{20}$ íons na bancada"*), mostrando também a desprotonação da forma lactoide incolor para quinonoide rosa da fenolftaleína acima de $\text{pH } 8{,}3$.
- **Ponte "Por dentro" no pHmetro:** alternar visão de raio X no eletrodo combinado mostrando a troca $\text{H}^+$ na camada de gel hidratado do bulbo de vidro e ligação com [`/equipamentos/phmetro-e-eletrodo-vidro`](/equipamentos/phmetro-e-eletrodo-vidro).

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Metodologia — Escolha de padrão e vidro):** *Por que não se prepara solução padrão de $\text{NaOH}$ diretamente por pesagem em balança analítica, nem se armazena a solução padronizada por meses em frasco de vidro com rolha esmerilhada?*
   - **Previsão por toque (3 cenários):** (A) Porque $\text{NaOH}$ sólido absorve umidade e $\text{CO}_2$ atmosféricos e ataca lentamente a sílica do vidro formando silicatos que travam a rolha; (B) Porque o $\text{NaOH}$ se decompõe à luz visível; (C) Porque o íon $\text{Na}^+$ sofre oxidação rápida ao ar.
   - **Revelação:** confirma (A) com base em Skoog Cap. 16, p. 439–441, destacando se o aluno teve erro de carbonato na bancada.
2. **Cartão 2 (Teoria — Número de saltos do $\text{H}_3\text{PO}_4$):** *Ao observar a curva potenciométrica obtida na sua bancada, por que aparecem apenas dois saltos nítidos em vez de três?*
   - **Previsão por toque (3 cenários):** (A) Porque $K_{a3} = 4{,}5\times 10^{-13}$ é próximo demais da autoionização da água, gerando efeito tampão sem inflexão útil; (B) Porque o terceiro próton não existe na molécula de $\text{H}_3\text{PO}_4$; (C) Porque a fenolftaleína impede a saída do terceiro próton.
   - **Revelação:** confirma (A), apontando os dois volumes $V_1$ e $V_2$ medidos pelo aluno na curva $\text{dpH}/\text{d}V$.
3. **Cartão 3 (Metodologia — Paralaxe e bolha na bureta):** *Se você realizou uma leitura do menisco por baixo da linha perpendicular ou deixou uma bolha sair durante a titulação, o que ocorre com o volume gasto registrado?*
   - **Previsão por toque (2 cenários):** (A) O volume lido fica superestimado, reduzindo falsamente a molaridade calculada do $\text{NaOH}$ na padronização; (B) O volume lido fica subestimado.
   - **Revelação:** confirma (A) usando Fig. 2.21 (p. 43).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "volumetria-acido-base",
    "enunciado": "Durante a padronização de uma solução aquosa de NaOH com hidrogenoftalato de potássio (KHP, M = 204,2 g mol⁻¹), um estudante pesou quatro réplicas do padrão e obteve molaridade média de 0,1042 mol L⁻¹ usando fenolftaleína. Se o mesmo frasco de NaOH permanecer mal vedado por duas semanas e absorver CO₂ atmosférico, qual será o impacto sistemático na determinação posterior de ácido acético (CH₃COOH) usando o mesmo indicador (fenolftaleína)?",
    "alternativas": [
      {
        "texto": "Nenhum erro sistemático ocorrerá, pois cada íon carbonato formado neutraliza exatamente dois mols de ácido acético até a viragem da fenolftaleína.",
        "correta": false,
        "porque": "Incorreta: a neutralização completa de CO₃²⁻ a H₂CO₃ (2 H₃O⁺) só ocorre em faixa ácida (como verde de bromocresol, pH 3,8–5,4); na faixa alcalina da fenolftaleína (pH 8,3–10,0), a espécie predominante formada é HCO₃⁻."
      },
      {
        "texto": "A concentração calculada do ácido acético será superestimada (erro positivo), porque parte do NaOH converteu-se em CO₃²⁻ e cada CO₃²⁻ consome apenas 1 mol de H₃O⁺ até a faixa da fenolftaleína, exigindo volume maior de titulante.",
        "correta": true,
        "porque": "Correta: 2 OH⁻ capturam 1 CO₂ gerando 1 CO₃²⁻; ao titular até pH 8,3–10,0, CO₃²⁻ reage apenas até HCO₃⁻ (1 H⁺), reduzindo pela metade a capacidade titulante da fração carbonatada e aumentando o volume gasto para neutralizar a mesma amostra de ácido."
      },
      {
        "texto": "A concentração calculada do ácido acético será subestimada (erro negativo), pois o carbonato precipita o acetato antes do ponto de equivalência.",
        "correta": false,
        "porque": "Incorreta: acetato de sódio e acetato de potássio são altamente solúveis em água; além disso, a perda de capacidade básica efetiva até pH ~9 aumenta o volume gasto de titulante, nunca o diminui."
      },
      {
        "texto": "O volume gasto de titulante cairá à metade porque o íon carbonato é uma base mais forte que o íon hidróxido em água.",
        "correta": false,
        "porque": "Incorreta: CO₃²⁻ é uma base conjugada mais fraca que OH⁻ (que é a base mais forte que pode existir em solução aquosa) e reduz a força alcalina efetiva na titulação até pH básico."
      }
    ],
    "dicas": [
      "Escreva a reação entre 2 OH⁻ e CO₂ formando CO₃²⁻.",
      "Verifique em qual forma predominante o sistema carbonato está na faixa de transição da fenolftaleína (pH 8,3–10,0).",
      "Compare quantos prótons 2 OH⁻ originais neutralizariam (2 H⁺) versus quantos 1 CO₃²⁻ neutraliza até HCO₃⁻ (1 H⁺)."
    ],
    "resolucao": "Pela absorção de CO₂, 2 mols de OH⁻ transformam-se em 1 mol de CO₃²⁻. Na faixa da fenolftaleína (pH 8,3–10,0), a reação para em HCO₃⁻, consumindo apenas 1 mol de H₃O⁺ em vez de 2. Logo, a concentração efetiva da base cai, exige-se maior volume da bureta para atingir o ponto final e o cálculo com a molaridade antiga superestima o teor de ácido acético (Skoog-Fund8, Cap. 16, p. 439–440).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 16, Seção 16A.3, p. 439–440"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "volumetria-acido-base",
    "enunciado": "Uma alíquota de 20,00 mL de solução aquosa pura de ácido fosfórico (H₃PO₄; pKa1 = 2,16; pKa2 = 7,21; pKa3 = 12,32 a 25 °C) é titulada potenciometricamente com NaOH padronizado 0,1000 mol L⁻¹. Na curva pH × V_NaOH, o primeiro pico da derivada dpH/dV ocorre em V₁ = 16,40 mL. Sobre o comportamento esperado após V₁, assinale a afirmação correta.",
    "alternativas": [
      {
        "texto": "O segundo pico de dpH/dV ocorrerá próximo a 32,80 mL (2 × V₁), onde predomina HPO₄²⁻ e o indicador adequado é a fenolftaleína, não havendo terceiro salto nítido por causa de pKa3 = 12,32.",
        "correta": true,
        "porque": "Correta: em solução pura de H₃PO₄, a estequiometria de cada próton neutralizado consome igual volume de NaOH (V₂ = 2 V₁ = 32,80 mL); K_a1/K_a2 ≈ 10⁵ e K_a2/K_a3 ≈ 10⁵ garantem dois saltos nítidos, mas pKa3 = 12,32 é próximo demais do pK_w para haver inflexão no 3º PE."
      },
      {
        "texto": "O segundo pico de dpH/dV ocorrerá em 24,60 mL (1,5 × V₁), pois K_a2 é menor que K_a1.",
        "correta": false,
        "porque": "Incorreta: a força ácida (K_a) define o pH e a amplitude do salto na curva, mas a posição estequiométrica do ponto de equivalência depende exclusivamente do número de mols de prótons tituláveis (1:1 por etapa)."
      },
      {
        "texto": "Aparecerão três picos bem definidos em dpH/dV (16,40 mL, 32,80 mL e 49,20 mL), bastando usar verde de bromocresol para o primeiro e timolftaleína para o terceiro.",
        "correta": false,
        "porque": "Incorreta: como K_a3 = 4,5 × 10⁻¹³ é extremamente pequeno em água, a hidrólise de PO₄³⁻ tampona a região muito básica e impede a formação de um terceiro salto analítico utilizável."
      },
      {
        "texto": "Em V = 8,20 mL (metade de V₁), a espécie predominante na solução é H₂PO₄⁻ puro, com pH ≈ ½(pKa1 + pKa2).",
        "correta": false,
        "porque": "Incorreta: V = 8,20 mL é a primeira meia-equivalência, onde [H₃PO₄] ≈ [H₂PO₄⁻] e pH ≈ pKa1; a espécie anfiprótica H₂PO₄⁻ pura domina apenas no primeiro ponto de equivalência (V₁ = 16,40 mL), onde pH ≈ ½(pKa1 + pKa2)."
      }
    ],
    "dicas": [
      "Em uma solução contendo apenas H₃PO₄, compare os mols necessários para remover o 1º e o 2º próton.",
      "Avalie o critério K_a1/K_a2 ≥ 10⁴ e compare K_a3 (4,5 × 10⁻¹³) com K_w (1,0 × 10⁻¹⁴).",
      "Diferencie o ponto de meia-equivalência (tampão, pH ≈ pKa) do ponto de equivalência (espécie anfiprótica)."
    ],
    "resolucao": "Para uma solução pura de H₃PO₄, neutralizar o primeiro próton até H₂PO₄⁻ requer V₁ = 16,40 mL e neutralizar o segundo até HPO₄²⁻ requer mais 16,40 mL (V₂ = 32,80 mL), faixa alcalina compatível com a fenolftaleína (8,3–10,0). O terceiro próton (pKa3 = 12,32) não gera salto nítido em água (Skoog-Fund8, Cap. 15, p. 405, 421; CRC-84, p. 8-43).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 15, p. 405 e 421; CRC-84, p. 8-43 e 8-15"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "volumetria-acido-base",
    "enunciado": "Na leitura de uma bureta Classe A de 25,00 mL (±0,03 mL) preenchida com solução aquosa de NaOH até a marca real de 14,32 mL, um operador posiciona os olhos nitidamente abaixo da linha perpendicular ao menisco inferior e, além disso, esquece uma bolha de ar retida abaixo da torneira que se desprende ao longo da titulação. Qual é o efeito combinado desses dois desvios sobre o volume registrado?",
    "alternativas": [
      {
        "texto": "Ambos os desvios aumentam o volume lido aparente: olhar por baixo desloca a leitura do menisco para um valor maior na escala e a saída da bolha consome leitura de escala sem entregar líquido.",
        "correta": true,
        "porque": "Correta: conforme a geometria de paralaxe em bureta graduada de cima para baixo (Skoog Fig. 2.21e–f), observar abaixo da perpendicular projeta o fundo do menisco contra uma marca numérica maior (> 14,32 mL), e a expulsão da bolha faz o nível descer sem que todo o volume deslocado corresponda a titulante na amostra."
      },
      {
        "texto": "Os dois desvios se cancelam parcialmente, pois olhar por baixo gera leitura menor que a real enquanto a bolha gera leitura maior.",
        "correta": false,
        "porque": "Incorreta: observar por cima da linha perpendicular é que subestima a leitura numérica (Skoog Fig. 2.21a–b); observar por baixo superestima a leitura."
      },
      {
        "texto": "A bolha de ar diminui o volume lido na escala porque o ar comprimido empurra o menisco para cima durante o escoamento.",
        "correta": false,
        "porque": "Incorreta: quando a bolha sai pela ponta da bureta, o espaço antes ocupado por ar é preenchido por solução que desce da coluna graduada, fazendo a leitura final parecer maior."
      },
      {
        "texto": "A tolerância Classe A (±0,03 mL) garante que nenhum dos dois erros ultrapasse 0,03 mL.",
        "correta": false,
        "porque": "Incorreta: ±0,03 mL é a tolerância de fabricação/calibração da vidraria a 20 °C (Skoog p. 41); erros operacionais de paralaxe ou bolhas podem facilmente atingir vários décimos de mililitro."
      }
    ],
    "dicas": [
      "Lembre que a escala da bureta cresce de cima (0,00 mL) para baixo (25,00 mL).",
      "Trace a linha de visada de baixo para cima passando pela base do menisco até a graduação traseira da bureta.",
      "Pense no que ocorre na coluna líquida quando uma bolha abaixo da torneira é substituída por líquido que escoa de cima."
    ],
    "resolucao": "Como a graduação da bureta cresce para baixo, olhar de um ângulo inferior ao menisco faz o observador ler uma marca mais baixa no tubo — ou seja, um número maior na escala. Somado à liberação da bolha abaixo da torneira (volume registrado sem entrega real ao Erlenmeyer), o erro resultante superestima o volume gasto de titulante (Skoog-Fund8, Cap. 2, p. 41–43).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 2, Tab. p. 41 e Fig. 2.21, p. 43"},
    "revisao": "ia"
  }
]
```
