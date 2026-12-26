# Briefing de Bancada A-5: Separação e Quantificação de Cafeína e Analgésicos por CLAE-UV + SPE

> Revisado em 2026-12-15 (revisor-de-docs).

> **Contrato obrigatório:** `docs/moldes/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/clae-analgesicos` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

> **Revisão didática (19/12/2026):** seguir `docs/regras/PADRAO_DIDATICO_BANCADAS.md`. **Sessão própria, sem subagente** (`CLAUDE.md`). **Bancada pesada** (SPE + CLAE + cromatograma): fazer com escopo reduzido e fechado, abaixo.

## 0. Arco didático e reaproveitamento (decisões fechadas)

- **Gancho (quadro 1):** "Quanto de cafeína e de analgésico há num comprimido? Como separar substâncias que saem juntas?" 
- **Reaproveitar:** equipamento CLAE já construído em `/equipamentos/clae-hplc` (`src/components/equipamentos/modelos/clae.ts`, `ferramentas/gerar-clae.mjs`, `src/data/equipamentos/`): usar **as mesmas dimensões e a mesma ordem de peças** como "Por dentro"; modelo cromatográfico em `src/lib/instrumental-teoria-cromatografica.ts` (verificar nomes: `k`, `α`, `Rs`, `N`); balança, `frascoReagente`, `recipienteResiduo`, `quadroParede`, `fabrica.ts` e a curva de calibração da Bancada 1.
- **Cortes de escopo (DECIDIDO 19/12/2026):** (1) **SPE como etapa simples de 3 toques** (condicionar → aplicar → eluir), sem simular cada gota; (2) o cromatograma é **o resultado vivo**: aparece e se desenha enquanto o aluno ajusta a fase móvel; (3) um canal de detecção (λ fixo); (4) gradiente só como cartão da Discussão (não como modo da bancada). Isso mantém a bancada concluível numa sessão.
- **O recurso didático principal é o cromatograma interativo:** o visitante move a **% de orgânico** (botão giratório do reservatório B ou botão do aparelho) e **vê os picos andarem e se juntarem** (`tR` e `Rs` do modelo). A previsão ("com mais acetonitrila, os picos saem mais cedo ou mais tarde?") vem antes.
- **Lupa:** presa à coluna: moléculas apolares presas na C18 e as polares passando, dirigidas por `k`/φ.
- **Previsão antes de agir:** direção da força eluente; depois o cromatograma confirma.
- **Resultado × realidade:** teor por comprimido × declarado na embalagem (`[PENDENTE_FONTE]` para o valor de referência, não inventar).
- **Erros prioritários (4):** sem desgaseificar (picos fantasmas) · sem filtrar (pressão sobe) · pH inadequado (AAS ionizado, pico largo) · φ alto demais (coeluição). Cada um altera o cromatograma ou a pressão no visor.
- **Tela:** nenhum campo de digitar; áreas dos picos integradas com marcadores arrastáveis só na Discussão, nunca na bancada.

---

## 1. Objetivo didático

Realizar o preparo limpo de amostra de comprimido farmacêutico combinado (contendo analgésicos e cafeína, ex.: paracetamol/acetaminofeno, cafeína e ácido acetilsalicílico ou ibuprofeno) por **extração em fase sólida (SPE)** em cartucho $\text{C}_{18}$, seguido da separação e quantificação por **Cromatografia Líquida de Alta Eficiência em fase reversa (CLAE-UV/DAD)** com coluna $\text{C}_{18}$ ($d_p = 5\ \mu\text{m}$). O estudante manipula na prática a fração de solvente orgânico ($\varphi$ de metanol ou acetonitrila), compara **eluição isocrática** versus **eluição por gradiente**, observa o impacto do $\text{pH}$ da fase móvel sobre analitos ionizáveis ($pK_a$ do ácido acetilsalicílico) e interpreta resolução cromatográfica $R_s$, fator de retenção $k$ e número de pratos $N$.

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 2 (Química Analítica):** **M2** (`calibracao-e-validacao` — curva externa de área de pico × concentração, padrão interno opcional e LOD/LOQ).
- **Módulos da Trilha 3 (Análise Instrumental):** **M19** (`preparo-e-teoria-cromatografica` — etapas do cartucho SPE, equação de van Deemter e equação mestra de resolução $R_s$) e **M21** (`clae-eletroforese-e-hifenados` — fase reversa $\text{C}_{18}$, eluição isocrática × gradiente e detector UV/DAD).
- **Ligação direta com `/equipamentos`:**
  - [`/equipamentos/clae-hplc`](/equipamentos/clae-hplc): vista explodida do cromatógrafo líquido de alta eficiência (`docs/briefings/equipamento-clae-hplc.md`, baseado em **Skoog-Inst5** Cap. 28, Seção 28C, Fig. 28-5 a 28-7, 28-9 e 28-10, p. 645–650). Tocar no cromatógrafo na bancada permite alternar *"Por dentro (fluxo hidráulico/óptico)"* e abrir [`/equipamentos/clae-hplc`](/equipamentos/clae-hplc).
- **Peças 3D genéricas reutilizadas (código em `src/lab/cena/*.ts`; dimensões e normas em `src/data/lab/pecas-*.json`; já construídas nas bancadas 2–4):** `balanca.ts` (pesagem de comprimido pulverizado e padrões), `frascoReagente.ts`, `recipienteResiduo.ts`, `vidraria.ts` (almofariz/pistilo genéricos, balões volumétricos, filtro de seringa $0{,}45\ \mu\text{m}$ / $0{,}22\ \mu\text{m}$, frascos *vials*), **manifold/seringa de SPE com cartucho $\text{C}_{18}$** (**Skoog-Fund8** Fig. 30.4, p. 927) e **sistema modular CLAE-UV/DAD** (reservatórios com filtros de $2\ \mu\text{m}$, desgaseificador, bomba recíproca com manômetro, válvula injetora rotativa de 6 vias com alça/*loop* de $20\ \mu\text{L}$, coluna $\text{C}_{18}$ em forno e cela em Z de detector UV/DAD — sem marca).

---

## 3. Reações, equilíbrios e constantes conferidas no acervo

### 3.1. Princípios físico-químicos da separação (SPE + Fase Reversa $\text{C}_{18}$)

1. **Extração em Fase Sólida (SPE em cartucho octadecil-sílica $\text{C}_{18}$ — Skoog-Fund8, Cap. 30, Seção 30C.3, p. 926–927):**
   - Retenção de compostos orgânicos por interações hidrofóbicas / van der Waals com as cadeias $\text{C}_{18}$ ligadas à sílica, seguida de lavagem seletiva de excipientes polares e eluição concentrada com metanol ou acetonitrila em pequeno volume.
2. **Partição em Fase Reversa ($\text{C}_{18}$) e relação linear com $\varphi$ (**Skoog-Inst5**, Cap. 28, Seção 28D-1, p. 654–655 (conferir a página impressa)):**
   - A fase estacionária é apolar (cadeias octadecil ligadas por siloxano à sílica, $3\text{–}5\ \mu\text{m}$) e a fase móvel é polar (água tamponada + metanol ou acetonitrila).
   - **Ordem de eluição:** solutos **mais polares eluem primeiro** ($t_R$ menor); aumentar a fração de solvente orgânico reduz a polaridade da fase móvel (torna-a eluente mais forte em fase reversa) e **diminui** o fator de retenção $k$.
   - **Limite operacional de pH da sílica ligada:** evitar $\text{pH} > 7{,}5$ na fase móvel para impedir a hidrólise das ligações siloxano e degradação da coluna (**Skoog-Inst5**, p. 655).
3. **Efeito do $\text{pH}$ sobre analito ionizável (ácido acetilsalicílico):**
   $$\text{HA}(\text{aq, neutro, mais retido em C}_{18}) + \text{H}_2\text{O}(\text{l}) \rightleftharpoons \text{A}^-(\text{aq, aniônico, menos retido}) + \text{H}_3\text{O}^+(\text{aq})$$
   - Para manter o ácido acetilsalicílico predominantemente neutro e reproduzir $t_R$ estável sem cauda de pico, tampona-se a fase móvel em $\text{pH} < pK_a$ (ou controla-se a fração protonada via $\alpha_0 = \frac{[\text{H}_3\text{O}^+]}{[\text{H}_3\text{O}^+] + K_a}$).
4. **Parâmetros cromatográficos (nomenclatura IUPAC / Skoog-Inst5 Cap. 26, p. 605–614):**
   - Fator de retenção: $k = \frac{t_R - t_M}{t_M}$ (Eq. 26-8)
   - Fator de seletividade: $\alpha = \frac{k_B}{k_A} \ge 1$ (Eq. 26-10/26-11)
   - Número de pratos teóricos: $N = 16\left(\frac{t_R}{W}\right)^2 = \frac{L}{H}$ (Eq. 26-17)
   - Equação mestra de resolução: $R_s = \frac{\sqrt{N}}{4}\left(\frac{\alpha - 1}{\alpha}\right)\left(\frac{k_B}{1 + k_B}\right)$ (Eq. 26-21, linha de base completa em $R_s \ge 1{,}5$).

### 3.2. Constantes e especificações conferidas vs pendentes

| Parâmetro | Valor conferido | Fonte conferida no acervo |
|---|---|---|
| $pK_a$ do ácido 2-(acetiloxi)benzoico (ácido acetilsalicílico / aspirina, $\text{C}_9\text{H}_8\text{O}_4$, $25\,^\circ\text{C}$) | $3{,}48$ | **CRC-84**, p. 8-45+ (PDF linha 105231) |
| Solubilidade da cafeína ($\text{C}_8\text{H}_{10}\text{N}_4\text{O}_2$) em água a $25\,^\circ\text{C}$ | $2{,}12\text{ g / }100\text{ g H}_2\text{O}$ | **CRC-84**, PDF linha 108266 |
| $pK_a$ de paracetamol (acetaminofeno), ibuprofeno e cafeína (ácido conjugado) | `[PENDENTE_FONTE]` *(conferir edição impressa/PubChem ou CRC seção farmacêutica antes do JSON)* | `[PENDENTE_FONTE]` |
| Pressão de trabalho de bombas recíprocas de CLAE e volume interno | Até $6000\text{–}10\,000\text{ psi}$ ($\sim 400\text{ bar}$), câmara $35\text{–}400\ \mu\text{L}$ | **Skoog-Inst5**, Cap. 28, Seção 28C-2, p. 645–646 (Fig. 28-5 e 28-6) |
| Alça de injeção (*loop*) e cela de fluxo UV | Alças de $5\text{–}500\ \mu\text{L}$; cela UV de $1\text{–}10\ \mu\text{L}$ e $2\text{–}10\text{ mm}$ de caminho óptico | **Skoog-Inst5**, Cap. 28, Seções 28C-3 e 28C-6, p. 646–649 (Fig. 28-7 e 28-9) |
| Limite máximo de $\text{pH}$ em coluna $\text{C}_{18}$ baseada em sílica | $\text{pH} \le 7{,}5$ (acima ocorre hidrólise de siloxanos) | **Skoog-Inst5**, Cap. 28, Seção 28D-1, p. 655 |
| Protocolo experimental completo de separação de analgésicos por CLAE-UV + SPE (massa do comprimido, gradiente/composição exata $\text{H}_2\text{O/ACN/tampão}$, $\lambda_{\text{UV}}$, valores de $\log k_w$, $S$ e $t_R$ reais) | `[PENDENTE_FONTE]` *(selecionar artigo aberto do *J. Chem. Educ.* ou protocolo farmacopeico na etapa de construção do JSON)* | `[PENDENTE_FONTE]` *(escope baseado em **Skoog-Inst5** Cap. 28 e **Skoog-Fund8** Cap. 32 Tab. 32.1 p. 991; a Fig. 33.15b citada antes não foi localizada: conferir)* |

- **Motor matemático a reutilizar/ligar:** `retencaoFaseReversa`, `simularIsocraticoVsGradiente` (de `docs/contratos/instrumental-clae-eletroforese-e-hifenados-contrato.md`) e `resolucaoCromatografica` (de `docs/contratos/instrumental-preparo-e-teoria-cromatografica-contrato.md`).

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Fórmula | Papel experimental | Perigos / GHS *(códigos H a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| Acetonitrila grau HPLC (ou Metanol grau HPLC) | $\text{CH}_3\text{CN}$ / $\text{CH}_3\text{OH}$ | Modificador orgânico da fase móvel e eluente no cartucho SPE | **Líquido altamente inflamável**; acetonitrila nociva/tóxica por inalação/contato; metanol **tóxico agudo** (risco sistêmico/ocular) — manipular solventes e descarte sob exaustão `[PENDENTE_FONTE: PubChem]` | **Bombona A (Solventes Orgânicos Não Halogenados / Fase Móvel HPLC):** recolher todo o efluente da linha de saída do detector DAD e sobras de SPE em bombona aterrada e ventilada (nunca descartar na pia) |
| Água ultrapura degaseificada | $\text{H}_2\text{O}$ | Componente aquoso da fase móvel e lavagem SPE | Sem perigos GHS | Quando misturada ao solvente orgânico na fase móvel, segue integralmente para a **Bombona A (Orgânico Não Halogenado)** |
| Tampão fosfato ou ácido fosfórico/acético diluído ($\text{pH } 2{,}5\text{–}3{,}5$ `[PENDENTE_FONTE]`) | $\text{H}_3\text{PO}_4$ / $\text{KH}_2\text{PO}_4$ | Suprimir ionização do ácido acetilsalicílico/ibuprofeno e manter $\text{pH} \le 7{,}5$ | Irritante leve em solução diluída; $\text{H}_3\text{PO}_4$ concentrado corrosivo `[PENDENTE_FONTE: PubChem]` | Na fase móvel, segue para a **Bombona A**; sobras aquosas puras vão para **Bombona B (Aquoso Ácido-Base)** |
| Padrões analíticos: Cafeína, Paracetamol, Ácido Acetilsalicílico (e/ou Ibuprofeno) | $\text{C}_8\text{H}_{10}\text{N}_4\text{O}_2$ / $\text{C}_8\text{H}_9\text{NO}_2$ / $\text{C}_9\text{H}_8\text{O}_4$ | Construção das curvas de calibração externas (área do pico $\times$ concentração) | Cafeína nociva se ingerida em dose elevada; ácido acetilsalicílico irritante `[PENDENTE_FONTE: PubChem]` | **Bombona A (Orgânico Não Halogenado)** após preparo em fase móvel/metanol; frascos sólidos vencidos seguem descarte farmacêutico/químico |
| Cartuchos SPE $\text{C}_{18}$ descartáveis e filtros de seringa $0{,}45\ \mu\text{m}$ | Sílica ligada $\text{C}_{18}$ / polipropileno/PTFE | Remoção de excipientes insolúveis e pré-concentração/limpeza | Sólido contaminado com traço de solvente orgânico e fármacos | **Recipiente C (Sólidos Contaminados com Orgânicos/Fármacos)** |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Preparo de Amostra e SPE:** balança analítica ($0{,}1\text{ mg}$), almofariz/pistilo com comprimido, balões volumétricos de $25\text{ mL}$ / $50\text{ mL}$, seringa + **cartucho SPE $\text{C}_{18}$** sobre suporte de coleta (Skoog Fig. 30.4, p. 927), filtros de membrana de $0{,}45\ \mu\text{m}$ e *vials* de injeção.
2. **Zona 2 — Sistema CLAE-UV/DAD (em escala, genérico):** bandeja superior com frascos âmbar/transparentes dos canais A (tampão aquoso) e B (acetonitrila/metanol) com pescadores filtrantes ($2\ \mu\text{m}$), módulo desgaseificador, módulo de bomba recíproca com mostrador de pressão ($\text{bar}$) e vazão ($\text{mL min}^{-1}$), **válvula injetora rotativa de 6 portas com alça de $20\ \mu\text{L}$** (`LOAD` / `INJECT`) e microseringa de ponta romba, forno da coluna $\text{C}_{18}$ + pré-coluna, e módulo detector UV/DAD com linha de saída para o frasco de resíduo fechado.
3. **Zona 3 — Estação de Aquisição e Resíduos:** monitor vivo exibindo o cromatograma $A(\lambda, t)$ em tempo real, mais 3 recipientes rotulados GHS (Solventes Orgânicos HPLC aterrado, Aquoso Ácido-Base, Sólidos/Cartuchos Contaminados).
4. **4 Quadros na parede (clicáveis):** (I) Polaridade e inversão de eluição Fase Normal × Fase Reversa $\text{C}_{18}$ (Fig. 28-14, p. 655); (II) Posições `LOAD` e `INJECT` da válvula de 6 portas (Fig. 28-7, p. 647); (III) Influência do $\text{pH}$ sobre $k$ de ácidos fracos ($pK_a = 3{,}48$); (IV) Equação de van Deemter e resolução $R_s \ge 1{,}5$.

### 5.2. Fluxograma e ações por objeto

1. **Pesar e extrair a amostra:** triturar o comprimido, pesar uma fração mássica na balança analítica (`m` em mg com $4$ casas), dissolver/extrair na mistura adequada e avolumar no balão.
2. **Executar o preparo em cartucho SPE $\text{C}_{18}$ (4 ações em sequência):**
   - *Condicionar* as cadeias $\text{C}_{18}$ com metanol/ACN e equilibrar com água/tampão;
   - *Aplicar* a amostra no cartucho sob pressão suave do êmbolo/vácuo;
   - *Lavar* excipientes altamente polares com solução aquosa fraca (descartando no frasco de lavagem);
   - *Eluir* os analgésicos e a cafeína retidos com pequeno volume de solvente orgânico e filtrar em $0{,}45\ \mu\text{m}$ antes do *vial*.
3. **Configurar a fase móvel e desgaseificar:** verificar filtros de $2\ \mu\text{m}$ nos reservatórios, acionar o desgaseificador a vácuo, definir vazão (ex.: $1{,}0\text{ mL min}^{-1}$), escolher modo **isocrático** ou **gradiente** ($\varphi_{\text{ACN}}$) e $\text{pH}$ do canal aquoso ($\le 7{,}5$) na barra de ações do painel da bomba.
4. **Injetar padrões e amostra na válvula de 6 portas:** com a válvula em `LOAD`, aspirar solução com a microseringa, preencher a alça de $20\ \mu\text{L}$ e comutar a alça para `INJECT`. Acompanhar o pico não retido ($t_M$) e os picos dos analitos no cromatograma, calculando $k$, $\alpha$, $N$ e $R_s$ via *popovers*.
5. **Quantificar por curva externa:** injetar padrões mistos em concentrações crescentes, integrar áreas a $\lambda$ definido no DAD e interpolar os teores do comprimido (em mg por comprimido).
6. **Segregação de resíduos:** conectar/arrastar o frasco coletor de fase móvel para a bombona orgânica aterrada e descartar cartuchos SPE usados no coletor de sólidos contaminados.

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Não desgaseificar a fase móvel (ou deixar ar entrar no pescador):** bolhas microscópicas atravessam a bomba recíproca e a cela UV em Z, causando queda/oscilação de pressão e **picos fantasmas estreitos (espículas)** na linha de base do cromatograma (Skoog-Inst5, p. 643–644).
2. **Não filtrar o extrato de comprimido antes de injetar:** excipientes sólidos entopem a pré-coluna/coluna $\text{C}_{18}$, elevando rapidamente a contrapressão $\Delta P$ até o corte de segurança da bomba.
3. **Usar fase móvel com $\text{pH} > 7{,}5$ ou omitir o tampão ácido:** em $\text{pH} > 7{,}5$ ocorre aviso de degradação por hidrólise dos siloxanos da sílica $\text{C}_{18}$ (Skoog p. 655); sem controle ácido em $\text{pH} < 3{,}5$, o ácido acetilsalicílico ioniza parcialmente e produz pico assimétrico/deslocado que pode coeluir com cafeína ou paracetamol.
4. **Escolher eluição isocrática com $\varphi$ alto demais ($> 70\%$ orgânico) ou baixo demais:** $\varphi$ muito alto elui os analitos polares junto ao volume morto $t_M$ ($R_s < 1{,}0$, coeluição); $\varphi$ muito baixo faz o componente mais apolar (ex.: ibuprofeno) demorar excessivamente e alargar, justificando o uso de **gradiente**.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa, legenda narrada, otimizando automaticamente o gradiente para obter $R_s \ge 1{,}5$ em todos os pares de picos adjacentes e `erro < 5%` frente ao teor nominal do comprimido simulado.
- **Lupa molecular (presa à coluna $\text{C}_{18}$):** mostra as cadeias alquila $-\text{C}_{18}\text{H}_{37}$ hidrofóbicas alinhadas sobre a sílica e a partição dinâmica de moléculas polares (ex.: paracetamol/cafeína, que permanecem mais tempo na fase móvel aquosa e saem primeiro) versus moléculas menos polares ou neutras (ácido acetilsalicílico neutro em pH baixo / ibuprofeno, retidos por mais tempo entre as cadeias apolares), além do bloqueio da fase estacionária no cartucho SPE durante a limpeza.
- **Ponte "Por dentro" no CLAE:** vista em corte do trajeto reservatório $\to$ desgaseificador $\to$ bomba duplo-pistão $\to$ válvula de 6 portas (`LOAD`/`INJECT`) $\to$ coluna $\text{C}_{18}$ $\to$ cela em Z do DAD, com link para [`/equipamentos/clae-hplc`](/equipamentos/clae-hplc).

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Teoria — Direção da força eluente em fase reversa):** *Na sua corrida em coluna $\text{C}_{18}$, o que acontece com o fator de retenção $k$ da cafeína e do ácido acetilsalicílico quando você aumenta a porcentagem de acetonitrila ($\varphi$) na fase móvel?*
   - **Previsão por toque (3 cenários):** (A) Os fatores de retenção $k$ diminuem porque a fase móvel fica menos polar e compete com mais eficácia pelas interações hidrofóbicas com as cadeias $\text{C}_{18}$; (B) Os tempos de retenção aumentam porque há mais solvente para dissolver o siloxano; (C) Apenas a cafeína acelera enquanto o ácido acetilsalicílico retarda.
   - **Revelação:** confirma (A) com base na Fig. 28-14 de Skoog-Inst5 (p. 655).
2. **Cartão 2 (Metodologia — Controle de $\text{pH}$ na fase móvel):** *O ácido acetilsalicílico tem $pK_a = 3{,}48$ a $25\,^\circ\text{C}$. O que ocorre se você trocar o tampão ácido ($\text{pH } 2{,}8$) por um tampão neutro ($\text{pH } 6{,}5$) mantendo a mesma fração de solvente orgânico?*
   - **Previsão por toque (2 cenários):** (A) O ácido acetilsalicílico desprotona para a forma aniônica carregada (muito mais polar/hidrofílica), reduzindo drasticamente sua afinidade pela fase $\text{C}_{18}$ e antecipando sua eluição; (B) A retenção aumenta porque ânions ligam-se covalentemente ao $\text{C}_{18}$.
   - **Revelação:** confirma (A), ligando ao gráfico ao vivo da bancada.
3. **Cartão 3 (Instrumentação — Compatibilidade do detector com gradiente):** *Por que a separação de compostos de polaridades muito distintas funciona bem por gradiente usando o detector UV/DAD da bancada, mas falharia se trocássemos para um detector de índice de refração (RI)?*
   - **Previsão por toque (2 cenários):** (A) Porque a variação contínua da composição da fase móvel altera o índice de refração de fundo, gerando deriva severa da linha de base no detector RI, enquanto água/ACN têm baixa absorção acima do corte UV adequado; (B) Porque o detector RI não detecta moléculas orgânicas aromáticas.
   - **Revelação:** confirma (A) conforme Skoog-Inst5 Tab. 28-1 (p. 649).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "clae-eletroforese-e-hifenados",
    "enunciado": "Durante a análise de um comprimido contendo paracetamol (mais polar), cafeína (polaridade intermediária) e ácido acetilsalicílico (pKa = 3,48 a 25 °C) em coluna de fase reversa C₁₈ (150 × 4,6 mm, d_p = 5 µm) com fase móvel água tamponada (pH 2,8) / acetonitrila (75:25 v/v), o marcador não retido elui em t_M = 1,40 min. Em seguida, alterou-se apenas o pH do tampão aquoso de 2,8 para 6,5, mantendo 25% de acetonitrila e vazão de 1,0 mL min⁻¹. Qual efeito é esperado especificamente sobre o pico do ácido acetilsalicílico?",
    "alternativas": [
      {
        "texto": "Seu fator de retenção k cai acentuadamente, pois em pH 6,5 (> pKa = 3,48) predomina o ânion acetilsalicilato carregado e mais hidrofílico, que interage muito menos com as cadeias apolares C₁₈.",
        "correta": true,
        "porque": "Correta: em pH 2,8 predomina a forma neutra (≈ 83% protonada), mais solúvel na fase estacionária apolar C₁₈; em pH 6,5 (cerca de 3 unidades acima do pKa), > 99,9% do ácido está desprotonado como ânion, particionando preferencialmente na fase móvel polar e reduzindo k."
      },
      {
        "texto": "Seu fator de retenção k dobra de valor porque o ânion formado forma ligações iônicas fortes com os grupos C₁₈ apolares.",
        "correta": false,
        "porque": "Incorreta: cadeias alquila C₁₈ são hidrocarbonetos neutros incapazes de realizar troca aniônica; espécies iônicas hidratam-se fortemente na fase móvel aquosa e eluem mais rápido em fase reversa."
      },
      {
        "texto": "A coluna C₁₈ sofre hidrólise imediata dos siloxanos em pH 6,5, impedindo qualquer retenção da cafeína e do paracetamol.",
        "correta": false,
        "porque": "Incorreta: conforme Skoog-Inst5 (p. 655), a hidrólise acelerada dos recobrimentos de siloxano ocorre em pH > 7,5; pH 6,5 ainda está dentro da faixa segura de operação da sílica ligada."
      },
      {
        "texto": "O tempo morto t_M da coluna dobra para 2,80 min devido à desprotonação do ácido.",
        "correta": false,
        "porque": "Incorreta: t_M depende apenas do volume morto da coluna e da vazão da fase móvel (t_M = V_M / F), permanecendo inalterado em 1,40 min."
      }
    ],
    "dicas": [
      "Calcule a fração ionizada do ácido acetilsalicílico (pKa = 3,48) em pH 2,8 e em pH 6,5 pela equação de Henderson–Hasselbalch.",
      "Compare a afinidade de uma molécula neutra versus um ânion solvatado pelas cadeias apolares C₁₈.",
      "Verifique o limite superior de estabilidade de pH da sílica ligada citado por Skoog-Inst5 (p. 655)."
    ],
    "resolucao": "Com pKa = 3,48 (CRC-84), em pH 6,5 quase toda a espécie encontra-se como ânion carboxilato, muito mais polar e solúvel na fase móvel aquosa do que a forma neutra. Em cromatografia de fase reversa C₁₈, espécies mais polares têm menor partição na fase estacionária apolar e menor fator de retenção k (Skoog-Inst5, Cap. 28, p. 654–655).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Inst5, Cap. 28, Seção 28D-1, p. 654–655; CRC-84, p. 8-45+"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "preparo-e-teoria-cromatografica",
    "enunciado": "Em uma corrida isocrática em coluna C₁₈, um par de analgésicos adjacentes (picos A e B) eluiu com t_M = 1,20 min, t_R,A = 4,80 min (largura na base W_A = 0,40 min) e t_R,B = 5,40 min (largura na base W_B = 0,45 min). Calcule o fator de seletividade α e a resolução R_s aproximada entre A e B, avaliando se há separação na linha de base.",
    "alternativas": [
      {
        "texto": "α = 1,17 e R_s ≈ 1,41; os picos estão próximos da separação completa, porém ligeiramente abaixo do critério de linha de base (R_s ≥ 1,5).",
        "correta": true,
        "porque": "Correta: k_A = (4,80 − 1,20)/1,20 = 3,00 e k_B = (5,40 − 1,20)/1,20 = 3,50, logo α = k_B/k_A = 3,50/3,00 = 1,167 ≈ 1,17; R_s = 2(t_R,B − t_R,A)/(W_A + W_B) = 2(0,60)/(0,85) = 1,41, valor ligeiramente inferior a 1,5."
      },
      {
        "texto": "α = 1,13 e R_s ≈ 0,71; há severa coeluição com quase metade da área sobreposta.",
        "correta": false,
        "porque": "Incorreta: 1,13 é a razão bruta t_R,B / t_R,A = 5,40 / 4,80 sem descontar o tempo morto t_M, e 0,71 resulta de esquecer o fator 2 no numerador da definição R_s = 2 Δt_R / (W_A + W_B)."
      },
      {
        "texto": "α = 1,17 e R_s ≈ 2,82; a separação já apresenta ampla margem acima da linha de base.",
        "correta": false,
        "porque": "Incorreta: 2,82 resulta de dividir 2 Δt_R por apenas uma largura média errada (dividindo por W_A em vez da soma W_A + W_B)."
      },
      {
        "texto": "α = 1,00 e R_s = 0; como ambos os picos estão na faixa ótima 2 ≤ k ≤ 5, não é possível separá-los.",
        "correta": false,
        "porque": "Incorreta: os tempos de retenção são distintos (4,80 min e 5,40 min), logo k_B > k_A e α > 1."
      }
    ],
    "dicas": [
      "Calcule primeiro os fatores de retenção k_A = (t_R,A − t_M)/t_M e k_B = (t_R,B − t_M)/t_M.",
      "Use α = k_B / k_A (nunca t_R,B / t_R,A).",
      "Calcule a resolução pela razão geométrica R_s = 2(t_R,B − t_R,A) / (W_A + W_B) e compare com 1,5."
    ],
    "resolucao": "Descontando t_M = 1,20 min, obtêm-se k_A = 3,00 e k_B = 3,50, resultando em α = 3,50 / 3,00 = 1,17. A resolução é R_s = 2(5,40 − 4,80)/(0,40 + 0,45) = 1,20 / 0,85 = 1,41, logo ainda falta pequeno ajuste (ex.: leve redução de φ ou coluna de menor d_p) para atingir linha de base plena (R_s ≥ 1,5) (Skoog-Inst5, Cap. 26, p. 605–611).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Inst5, Cap. 26, Eq. 26-8, 26-12 e p. 605–611"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "preparo-e-teoria-cromatografica",
    "enunciado": "Na etapa de preparo de amostra antes da injeção em CLAE, um extrato aquoso de comprimido passa por um cartucho de extração em fase sólida (SPE) com sílica modificada C₁₈. Qual é a sequência correta e a justificativa química das quatro operações do cartucho SPE?",
    "alternativas": [
      {
        "texto": "Condicionamento com solvente orgânico e água (molhar e alinhar as cadeias C₁₈) → Aplicação da amostra aquosa (retenção hidrofóbica dos analitos) → Lavagem com água/baixo orgânico (remoção de excipientes muito polares) → Eluição com pequeno volume de metanol/ACN (recuperação concentrada dos analitos).",
        "correta": true,
        "porque": "Correta: conforme Skoog-Fund8 (Seção 30C.3, p. 926–927), a fase C₁₈ hidrofóbica precisa ser solvatada inicialmente, retém moléculas orgânicas de amostras aquosas por forças de van der Waals, permite lavar interferentes polares sem arrastar o analito e entrega o analito concentrado ao eluir com pequeno volume de solvente orgânico."
      },
      {
        "texto": "Aplicação direta no cartucho seco → Eluição imediata com água pura → Lavagem com hexano → Condicionamento final com metanol.",
        "correta": false,
        "porque": "Incorreta: aplicar amostra aquosa em cartucho C₁₈ não condicionado gera molhamento deficiente e baixa retenção, e água pura não tem força eluente para dessorver analitos hidrofóbicos retidos na fase C₁₈."
      },
      {
        "texto": "Condicionamento com hexano → Aplicação em meio 100% acetonitrila → Lavagem com clorofórmio → Eluição com água ultrapura.",
        "correta": false,
        "porque": "Incorreta: aplicar a amostra em 100% acetonitrila impede a retenção hidrofóbica no C₁₈ (os analitos atravessam diretamente o cartucho sem se fixar)."
      },
      {
        "texto": "Lavagem prévia com NaOH 1 mol L⁻¹ (pH 14) para limpar o cartucho → Aplicação → Eluição com água.",
        "correta": false,
        "porque": "Incorreta: soluções fortemente alcalinas (pH > 7,5–8) hidrolisam a matriz de sílica e rompem as ligações siloxano do recobrimento C₁₈."
      }
    ],
    "dicas": [
      "Lembre que o cartucho SPE C₁₈ opera sob o mesmo princípio de fase reversa da coluna analítica.",
      "Para os analitos orgânicos ficarem retidos durante a aplicação, a amostra precisa estar em meio predominantemente aquoso.",
      "Para eluí-los de volta no final em menor volume, usa-se um solvente orgânico mais forte (ex.: metanol/acetonitrila)."
    ],
    "resolucao": "Em SPE em fase reversa (C₁₈), o condicionamento umedece e abre os sítios hidrofóbicos; na aplicação aquosa os analitos aderem ao C₁₈ por interações de van der Waals; na lavagem fraca removem-se sais e açúcares excipientes; e na eluição final um pequeno volume de solvente orgânico dessorve e concentra os analitos para filtração e injeção (Skoog-Fund8, Cap. 30, Seção 30C.3, p. 926–927).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 30, Seção 30C.3, p. 926–927"},
    "revisao": "ia"
  }
]
```
