# Briefing de Bancada A-6: Potenciometria de Fluoreto ($\text{LaF}_3$ + TISAB) e Metais-Traço por Redissolução Anódica (ASV)

> Revisado em 2026-12-15 (revisor-de-docs).

> **Contrato obrigatório:** `docs/moldes/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/eletroanalitica-ise-voltametria` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

> **Revisão didática (19/12/2026):** seguir `docs/regras/PADRAO_DIDATICO_BANCADAS.md`. **Sessão própria, sem subagente** (`CLAUDE.md`). **Bancada com duas estações**; é a mais longa da série.

## 0. Arco didático e reaproveitamento (decisões fechadas)

- **Gancho (quadro 1):** "Existe fluoreto na água da torneira? E metais pesados em partes por bilhão?" Duas técnicas, uma ideia: transformar concentração em um sinal elétrico.
- **Reaproveitar:** pHmetro/eletrodo de vidro (`/equipamentos/phmetro-e-eletrodo-vidro`, `modelos/phmetro.ts`) como base visual do ISE; `src/lib/instrumental-potenciometria.ts` (Nernst, E × pF) e `src/lib/instrumental-voltametria.ts` (DPASV); peças `balanca`, `frascoReagente`, `recipienteResiduo`, `quadroParede`, `fabrica`; curva de calibração da Bancada 1. **Verificar nomes de funções antes de usar**; ligar, não reescrever.
- **Divisão (DECIDIDO 19/12/2026):** dividir em **A-6a (fluoreto, eletrodo seletivo + TISAB)** e **A-6b (metais-traço por DPASV)**, uma sessão cada. Rotas: `/laboratorio/fluoreto-ise` e `/laboratorio/metais-asv`. Este briefing serve às duas; cada sessão usa só a sua estação (Zona 1 ou Zona 2).
- **Recurso didático principal:** (ISE) **a reta E × pF se desenha a cada padrão** e o aluno lê a amostra nela; ligar/desligar o TISAB mostra o sinal "errado" quando há Al³⁺. (ASV) **o voltamograma sobe com o tempo de deposição**; picos de Cd, Pb e Cu aparecem em potenciais característicos e crescem a cada adição de padrão.
- **Previsão antes de agir:** "100× mais fluoreto muda o potencial para mais ou para menos mV?" (toque) e "se eu dobrar o tempo de deposição, o pico dobra?".
- **Lupa:** (ISE) vacâncias no cristal LaF₃ e F⁻ saltando; (ASV) íons metálicos reduzindo no eletrodo e sendo redissolvidos. Dirigidas pelo modelo.
- **Resultado × realidade:** teor de F⁻ medido × verdadeiro; metais por adição de padrão × verdadeiro. Limites de potabilidade só com fonte (`[PENDENTE_FONTE]`).
- **Erros prioritários (4):** sem TISAB com Al³⁺ · pH fora de 5–8 · sem purga de N₂ · mudar t_dep/agitação entre amostra e adição. Mais mercúrio: **tratar como resíduo especial** (bombona selada) e reforçar a segurança.
- **Tela:** nenhum campo de digitar; potenciostato por botões grandes (E_dep, t_dep, varredura) em escolhas predefinidas.

---

## 1. Objetivo didático

Integrar os dois grandes eixos da eletroanalítica quantitativa de traços em água em uma única bancada em duas estações:
1. **Estação Potenciométrica (ISE de fluoreto):** determinar $\text{F}^-$ em água potável com eletrodo íon-seletivo cristalino de $\text{LaF}_3$ dopado com $\text{EuF}_2$ ($\text{Eu}^{2+}$) e solução **TISAB** (*Total Ionic Strength Adjustment Buffer*), demonstrando experimentalmente como o TISAB iguala os coeficientes de atividade ($\gamma_{\text{F}^-}$), tampona o pH entre $5$ e $8$ (evitando $\text{HF}$ em meio ácido e interferência de $\text{OH}^-$ em meio básico) e descomplexa $\text{F}^-$ preso a $\text{Al}^{3+}$/$\text{Fe}^{3+}$.
2. **Estação Voltamétrica (DPASV):** quantificar metais-traço ($\text{Cd}^{2+}$, $\text{Pb}^{2+}$, $\text{Cu}^{2+}$ em $\mu\text{g L}^{-1}$) por **Voltametria de Redissolução Anódica de Pulso Diferencial (DPASV)** em célula de 3 eletrodos com purga de $\text{N}_2$, pré-concentração catódica sob agitação, pausa de repouso e varredura anódica por adição de padrão.

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 2 (Química Analítica):** **M2** (`calibracao-e-validacao` — adição de padrão e curva semilog) e **M3** (`atividade-e-equilibrios` — força iônica $\mu$ e atividade $a_X = \gamma_X [X]$).
- **Módulos da Trilha 3 (Análise Instrumental):** **M10** (`potenciometria` — membrana cristalina de $\text{LaF}_3$, equação de Nikolsky–Eisenman, papel do TISAB e erro de carga) e **M12** (`voltametria` — potenciostato de 3 eletrodos, remoção de $\text{O}_2$ dissolvido, corrente capacitiva × faradaica no pulso diferencial e pré-concentração ASV).
- **Ligação direta com `/equipamentos`:**
  - [`/equipamentos/phmetro-e-eletrodo-vidro`](/equipamentos/phmetro-e-eletrodo-vidro): compartilha o mesmo estágio medidor de alta impedância de entrada ($>10^{12}\ \Omega$, Recuadro 21.4, **Skoog-Fund8** p. 623) no modo $\text{mV}$ e a referência interna/externa $\text{Ag/AgCl}$ com junção porosa. Na bancada 3D, tocar no medidor $\text{pH/mV}$ abre link direto para [`/equipamentos/phmetro-e-eletrodo-vidro`](/equipamentos/phmetro-e-eletrodo-vidro). *(Nota: a célula voltamétrica de 3 eletrodos + potenciostato é modelada genericamente na cena 3D a partir de **Skoog-Inst5** Fig. 25-2 e 25-3 p. 568–569 e não possui página dedicada no catálogo de `/equipamentos` previsto em `docs/planos/PLANO_EQUIPAMENTOS.md`.)*
- **Peças 3D genéricas reutilizadas (código em `src/lab/cena/*.ts`; dimensões e normas em `src/data/lab/pecas-*.json`; já construídas nas bancadas 2–4):** `chapa.ts` (agitador magnético para homogeneização e etapa de deposição), `frascoReagente.ts`, `recipienteResiduo.ts`, `vidraria.ts` (béqueres de polipropileno/PFA para fluoreto — evitando vidro em contato prolongado — e balões volumétricos), medidor $\text{pH/mV}$ genérico com **eletrodo combinado/ISE de $\text{LaF}_3$** e **célula voltamétrica fechada de 3 eletrodos** (eletrodo de trabalho HMDE/filme de Hg em carbono vítreo, referência $\text{Ag/AgCl}$, contra-eletrodo de $\text{Pt}$, capilar de borbulhamento de $\text{N}_2$ e barra magnética) ligada a um potenciostato genérico (sem marca).

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Estação Potenciométrica: Eletrodo de $\text{LaF}_3$ e TISAB

1. **Equilíbrio interfacial na membrana monocristalina de $\text{LaF}_3:\text{Eu}^{2+}$ (Skoog-Inst5, Cap. 23, p. 536):**
   $$\text{LaF}_3(\text{s}) \rightleftharpoons \text{LaF}_2^+(\text{s}) + \text{F}^-(\text{aq})$$
   - A dopagem com $\text{EuF}_2$ cria vacâncias aniônicas na rede cristalina que elevam a mobilidade de $\text{F}^-$ no sólido.
2. **Resposta potenciométrica nernstiana do ânion $\text{F}^-$ (Skoog-Inst5, Eq. 23-16, p. 536):**
   $$E_{\text{ind}} = L - \frac{2{,}303\,RT}{F}\log a_{\text{F}^-} = L + 0{,}0592\,\text{pF} \qquad (25\,^\circ\text{C})$$
   - Observe o sinal invertido em relação aos cátions: aumento de $a_{\text{F}^-}$ (menor $\text{pF}$) torna $E_{\text{ind}}$ mais negativo em $-59{,}16\text{ mV/década}$.
3. **Faixa operacional de $\text{pH}$ e interferentes (Skoog-Inst5, p. 536; Skoog-Fund8, p. 616, 629–630):**
   - Em $\text{pH} > 8$: o íon $\text{OH}^-$ interfere diretamente na superfície de $\text{LaF}_3$.
   - Em $\text{pH} < 5$: forma-se $\text{HF}$ molecular não dissociado, ao qual a membrana não responde.
   - A diluição $1:1$ com **TISAB** ($\text{NaCl}$ em excesso + tampão acetato + citrato/CDTA) mantém $\mu$ praticamente idêntica em padrões e amostras (permitindo calibrar diretamente em concentração), fixa o $\text{pH}$ entre $5$ e $6$ e sequestra $\text{Al}^{3+}/\text{Fe}^{3+}$ que complexariam $\text{F}^-$.

### 3.2. Estação Voltamétrica: Redissolução Anódica (ASV / DPASV)

1. **Etapa 1 — Pré-concentração catódica sob agitação (Skoog-Fund8, Cap. 23, Seção 23E, p. 709–712; Skoog-Inst5, Cap. 25, Seção 25F, p. 590–592):**
   $$\text{M}^{2+}(\text{aq}) + 2\,e^- \xrightarrow{E_{\text{dep}}\text{ (ex.: }-1{,}0\text{ V)},\ \text{Hg}} \text{M(Hg)} \qquad (\text{M} = \text{Cd},\ \text{Pb},\ \text{Cu},\ \text{Zn})$$
   - O metal é reduzido no eletrodo de trabalho (cátodo na deposição) e concentrado em volume diminuto de mercúrio (HMDE ou filme de Hg) por fatores de $100\text{ a }>1000\times$.
2. **Etapa 2 — Repouso ($\sim 30\text{ s}$ sem agitação):** homogeneiza a concentração do amálgama e cessa a convecção antes da leitura.
3. **Etapa 3 — Redissolução anódica (varredura de pulso diferencial em sentido positivo):**
   $$\text{M(Hg)} \longrightarrow \text{M}^{2+}(\text{aq}) + 2\,e^-$$
   - Os picos de corrente anódica surgem em ordem crescente de potencial de oxidação ($\text{Zn} \to \text{Cd} \to \text{Pb} \to \text{Cu}$), com altura de pico $i_p$ proporcional à concentração do metal-traço na amostra (quando tempo de deposição, geometria da gota/filme e agitação são idênticos entre amostra e adições de padrão).

### 3.3. Constantes físico-químicas verificadas

| Parâmetro | Valor conferido | Fonte conferida no acervo |
|---|---|---|
| Limite inferior linear do ISE de $\text{LaF}_3:\text{Eu}^{2+}$ | $10^0\text{ a }10^{-6}\text{ mol L}^{-1}$ ($\approx 0{,}02\text{ ppm}$ de $\text{F}^-$), limitado abaixo disso pela solubilidade do cristal $\text{LaF}_3$ | **Skoog-Fund8**, Cap. 21, p. 616; **Skoog-Inst5**, Cap. 23, p. 536 |
| Composição funcional do TISAB e diluição | Diluição $1:1$ com solução concentrada de $\text{NaCl}$ + tampão acetato + citrato (exatidão típica $\sim 5\%$ na faixa de $1\text{ ppm}$) | **Skoog-Fund8**, Cap. 21, p. 630; **Skoog-Inst5**, Cap. 23, p. 546–547 |
| Impedância de entrada do medidor para eletrodos de membrana | Erro de carga $-50\%$ se $R_{\text{med}} = R_{\text{cél}}$, $\approx -9\%$ se razão $10$, $< 0{,}1\%$ se razão $\ge 1000$ ($R_{\text{in}} > 10^{11}\text{–}10^{12}\ \Omega$) | **Skoog-Fund8**, Cap. 21, Seção 21E e Recuadro 21.4, p. 623 |
| Potenciais padrão de redução $E^\circ$ ($25\,^\circ\text{C}$, V vs EPH) | $\text{Zn}^{2+}/\text{Zn}: -0{,}7618\text{ V}$ ($\text{Zn(Hg)}: -0{,}7628\text{ V}$); $\text{Cd}^{2+}/\text{Cd}: -0{,}4030\text{ V}$ ($\text{Cd(Hg)}: -0{,}3521\text{ V}$); $\text{Pb}^{2+}/\text{Pb}: -0{,}1262\text{ V}$ ($\text{Pb(Hg)}: -0{,}1205\text{ V}$); $\text{Cu}^{2+}/\text{Cu}: +0{,}3419\text{ V}$ ($\text{Cu(Hg)}: +0{,}345\text{ V}$) | **CRC-84**, Série Eletroquímica, p. 8-21 a 8-29 (PDF linhas 102838–103677) |
| Faixa típica de detecção e parâmetros ASV / DPASV | $10^{-6}\text{ a }10^{-9}\text{ mol L}^{-1}$ (ex.: $25\text{ ppb}$ na Fig. 25-33); pausa de $30\text{ s}$ entre deposição e varredura; deposição de $1\text{ min}$ ($10^{-7}\text{ M}$) a $30\text{ min}$ ($10^{-9}\text{ M}$) | **Skoog-Fund8**, Cap. 23, p. 710–712 (Fig. 23.26–23.27); **Skoog-Inst5**, Cap. 25, p. 590–592 (Fig. 25-33) |
| Protocolo detalhado de preparo do TISAB (molaridades exatas / CDTA) e concentrações (Seção 37J do Fund8, só no CD-ROM) + protocolo completo de eletrólito suporte e potencial exato vs $\text{Ag/AgCl}$ da DPASV | `[PENDENTE_FONTE]` *(as Seções 37J e 37M do Skoog-Fund8 residem no CD-ROM; confirmar receita completa de TISAB e parâmetros experimentais de DPASV em norma EPA/APHA ou artigo *J. Chem. Educ.* antes de fechar o JSON)* | **Skoog-Fund8**, Seção 37H `[PENDENTE_FONTE]` |

- **Motores matemáticos a reutilizar/ligar:** `potencialNikolskyEisenman` (de `docs/contratos/instrumental-potenciometria-contrato.md`) e `picoRedissolucaoAnodica` (de `docs/contratos/instrumental-voltametria-contrato.md`).

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Fórmula | Papel experimental | Perigos / GHS *(códigos H a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| Fluoreto de sódio (padrão estoque de $\text{F}^-$) | $\text{NaF}$ | Preparo da série de padrões ($0{,}1\text{ a }10\text{ mg L}^{-1}$ de $\text{F}^-$) em frascos plásticos | **Tóxico** se ingerido; em meio ácido forte libera $\text{HF}$ corrosivo/tóxico `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso com Fluoretos — Neutro/Alcalino):** nunca acidificar fortemente nem armazenar em vidro; precipitação eventual com $\text{Ca}^{2+}$ ($\text{CaF}_2$ insolúvel) conforme rotina institucional |
| Solução TISAB ($\text{NaCl}$, ácido acético/acetato e citrato ou CDTA) | $\text{NaCl} / \text{CH}_3\text{COOH} / \text{C}_6\text{H}_8\text{O}_7$ | Fixar força iônica $\mu$, tamponar em $\text{pH } 5\text{–}6$ e descomplexar $\text{Al}^{3+}/\text{Fe}^{3+}$ | Irritante ocular/cutâneo leve dependendo do quelante `[PENDENTE_FONTE: PubChem]` | Misturas com padrões/amostras de fluoreto vão para a **Bombona A (Aquoso com Fluoretos)** |
| Padrões estoque de metais-traço ($\text{Cd}^{2+},\ \text{Pb}^{2+},\ \text{Cu}^{2+}$ em $\text{ppb}$) + eletrólito suporte ($\text{KNO}_3$ ou acetato `[PENDENTE_FONTE]`) | $\text{Cd(NO}_3)_2$, $\text{Pb(NO}_3)_2$, $\text{Cu(NO}_3)_2$ | Calibração por adição de padrão na célula voltamétrica e condução iônica sem migração | **Metais pesados tóxicos e ecotóxicos** ($\text{Cd}^{2+}$ e $\text{Pb}^{2+}$ com toxicidade crônica grave e risco ambiental aquático) `[PENDENTE_FONTE: PubChem]` | **Bombona B (Resíduos de Metais Pesados Aquosos — Cd, Pb, Cu):** segregação estrita (jamais descartar na pia); precipitação como sulfetos/hidróxidos ou recolhimento por empresa licenciada |
| Mercúrio metálico (HMDE) ou solução diluída de $\text{Hg}^{2+}$ para eletrodo de filme | $\text{Hg}$ / $\text{Hg(NO}_3)_2$ | Formar o eletrodo de trabalho (amálgama com $\text{Cd, Pb, Cu}$) — *nota: variante didática pode comparar com eletrodo de filme de bismuto menos tóxico* | **Extremamente tóxico** por inalação de vapor e bioacumulativo (GHS06/08/09) `[PENDENTE_FONTE: PubChem]` | **Bombona C (Resíduos com Mercúrio — Frasco Selado):** qualquer gota descartada de capilar ou solução de recobrimento vai para recipiente dedicado e selado para destinação especial |
| Nitrogênio gasoso de alta pureza (cilindro com regulador) | $\text{N}_2(\text{g})$ | Purga da célula voltamétrica por $5\text{–}10\text{ min}$ para remover $\text{O}_2$ dissolvido | Gás comprimido (asfixiante simples se vazar em ambiente fechado) `[PENDENTE_FONTE: PubChem]` | Ventilar para exaustão local durante a purga |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Estação Potenciométrica ($\text{F}^-$):** frascos de polietileno/polipropileno com padrão de $\text{NaF}$, frasco de **TISAB**, água desionizada, amostra de água tratada e água com $\text{Al}^{3+}$ interferente simulado; béqueres plásticos de $50\text{ mL}$ sobre agitador magnético; braço articulado com **eletrodo íon-seletivo cristalino de $\text{LaF}_3:\text{Eu}^{2+}$** + eletrodo de referência $\text{Ag/AgCl}$ conectados ao medidor $\text{pH/mV}$ digital.
2. **Zona 2 — Estação Voltamétrica (ASV):** célula eletroquímica de vidro com tampa de 5 furos (eletrodo de trabalho HMDE/filme sobre carbono vítreo, contra-eletrodo de fio de $\text{Pt}$, eletrodo de referência $\text{Ag/AgCl}$, tubo borbulhador de $\text{N}_2$ com válvula de purga/*blanket*, microbureta/micropipeta de adição de padrão), agitador magnético sob a célula e potenciostato genérico ligado ao monitor de voltamograma $i \times E$.
3. **Zona 3 — Estação de Resíduos:** 3 bombonas rotuladas GHS rigorosamente separadas (Fluoretos Aquosos; Metais Pesados $\text{Cd/Pb/Cu}$; Mercúrio Selado).
4. **4 Quadros na parede (clicáveis):** (I) Condução por vacâncias em $\text{LaF}_3:\text{Eu}^{2+}$ e Eq. 23-16 ($E \times \text{pF}$); (II) As 3 funções do TISAB ($\mu$, $\text{pH } 5\text{–}6$, descomplexação); (III) Programa de potencial e ondas na DPASV (deposição $\to$ repouso $\to$ redissolução); (IV) Ondas interferentes de $\text{O}_2$ dissolvido e necessidade de purga com $\text{N}_2$.

### 5.2. Fluxograma e ações por objeto

1. **Estação ISE — Medir série de calibração com TISAB:** pipetar padrões de $\text{F}^-$ ($0{,}1;\ 1{,}0;\ 10{,}0\text{ mg L}^{-1}$) em béqueres plásticos, adicionar **TISAB em razão $1:1$**, ligar agitação suave, enxaguar/secar suavemente o eletrodo de $\text{LaF}_3$ e mergulhar na solução. Aguardar estabilização da leitura em $\text{mV}$ e conferir a inclinação nernstiana negativa ($-59{,}2\text{ mV/década}$ a $25\,^\circ\text{C}$, ou $+59{,}2\text{ mV/pF}$) no *popover* da reta $E \times \log[\text{F}^-]$.
2. **Estação ISE — Analisar amostra real (efeito do TISAB):** medir a água-amostra primeiro *sem* TISAB (opcional/comparativo quando há $\text{Al}^{3+}$ ou $\mu$ distinta) e depois com adição $1:1$ de TISAB, observando a recuperação correta do fluoreto livre.
3. **Estação ASV — Preparar e desarear a célula:** transferir a amostra de água contaminada + eletrólito suporte para a célula de 3 eletrodos e girar a válvula de **$\text{N}_2$** (bolhas sobem no líquido) durante o tempo de purga; depois passar o $\text{N}_2$ para posição de *blanket* sobre o líquido para não agitar durante a leitura.
4. **Estação ASV — Pré-concentração, repouso e redissolução (DPASV):** no painel do potenciostato, selecionar o potencial catódico de deposição ($E_{\text{dep}} \approx -1{,}0\text{ V}$ vs $\text{Ag/AgCl}$), acionar o agitador magnético e o cronômetro da deposição (ex.: $120\text{ s}$); ao zerar, parar a agitação por $30\text{ s}$ (repouso) e disparar a varredura anódica de pulso diferencial, registrando os picos distintos de $\text{Cd}^{2+}$ e $\text{Pb}^{2+}$ / $\text{Cu}^{2+}$.
5. **Estação ASV — Quantificar por adição de padrão:** com micropipeta, adicionar incrementos conhecidos do padrão misto $\text{Cd}^{2+}/\text{Pb}^{2+}/\text{Cu}^{2+}$ diretamente na célula (purgar brevemente com $\text{N}_2$), repetir exatamente o mesmo tempo de deposição e agitação, e determinar as concentrações em $\mu\text{g L}^{-1}$ por regressão linear de $i_p \times c_{\text{adicionada}}$.
6. **Segregação e descarte:** arrastar cada solução usada para sua bombona dedicada (Fluoretos $\times$ Metais Pesados $\times$ Mercúrio).

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Omitir o TISAB na amostra contendo $\text{Al}^{3+}$ ou força iônica alta:** o alumínio sequestra $\text{F}^-$ em complexos $[\text{AlF}_x]^{3-x}$ invisíveis ao eletrodo e a variação de $\gamma_{\text{F}^-}$ distorce $E$, subestimando fortemente o teor de fluoreto. *Dica:* diluir amostra e padrões $1:1$ com TISAB.
2. **Acidificar a amostra abaixo de $\text{pH } 5$ ou alcalinizar acima de $\text{pH } 8$ no ISE:** abaixo de $\text{pH } 5$, $\text{F}^-$ protona-se a $\text{HF}$ (sinal cai); acima de $\text{pH } 8$, $\text{OH}^-$ interfere no cristal de $\text{LaF}_3$ (patamar falso de alta concentração).
3. **Esquecer a purga com $\text{N}_2$ na voltametria:** o oxigênio dissolvido reduz-se em duas ondas largas ($\text{O}_2 \to \text{H}_2\text{O}_2 \to \text{H}_2\text{O}$), gerando corrente de fundo elevada que mascara os picos em nível de $\mu\text{g L}^{-1}$.
4. **Alterar o tempo de deposição ou a velocidade de agitação entre a amostra e a adição de padrão na ASV (ou manter agitação durante a varredura):** como apenas uma fração do analito se deposita, mudar $t_{\text{dep}}$ ou a agitação invalida a proporcionalidade $i_p \propto c$; manter agitação na varredura cria ruído convectivo severo sobre os picos.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa, legenda narrada, obtendo erro `< 5%` tanto na concentração de $\text{F}^-$ (ISE) quanto nas concentrações de $\text{Cd}^{2+}/\text{Pb}^{2+}/\text{Cu}^{2+}$ (DPASV).
- **Lupa molecular:**
  - *Na membrana de $\text{LaF}_3$:* mostra o monocristal dopado com $\text{Eu}^{2+}$ com vacâncias onde $\text{F}^-$ salta, e no seio da solução o citrato/CDTA do TISAB arrancando $\text{F}^-$ do $\text{Al}^{3+}$ para deixá-lo livre para a interface.
  - *Na gota/filme do eletrodo de trabalho da ASV:* mostra $\text{Cd}^{2+}$ e $\text{Pb}^{2+}$ reduzindo-se e acumulando-se como átomos metálicos dentro do mercúrio durante a deposição ($100\text{–}1000\times$ mais concentrados que na solução) e sendo reoxidados de volta para a solução exatamente quando o potencial atinge seus respectivos potenciais de pico.

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Teoria — Sinal da inclinação no ISE de $\text{LaF}_3$):** *Ao passar do padrão de $0{,}10\text{ mg L}^{-1}$ para $10{,}0\text{ mg L}^{-1}$ de $\text{F}^-$ (aumento de $100\times$ na concentração), o potencial lido em $\text{mV}$ subiu ou caiu, e em quantos milivolts aproximadamente ($25\,^\circ\text{C}$)?*
   - **Previsão por toque (3 cenários):** (A) Caiu cerca de $118{,}3\text{ mV}$ ($-2 \times 59{,}16\text{ mV}$), porque $\text{F}^-$ tem carga $-1$ ($z = -1$); (B) Subiu cerca de $118{,}3\text{ mV}$; (C) Caiu apenas $59{,}16\text{ mV}$.
   - **Revelação:** confirma (A) pela Eq. 23-16 (**Skoog-Inst5**, p. 536) ligada ao valor medido pelo aluno.
2. **Cartão 2 (Metodologia — Por que a ASV atinge nível de $\text{ppb}$?):** *Se um voltamograma comum (sem pré-concentração) tem limite típico em torno de $10^{-5}\text{ mol L}^{-1}$, por que a DPASV na sua bancada quantifica facilmente $25\ \mu\text{g L}^{-1}$ ($\sim 10^{-7}\text{ mol L}^{-1}$)?*
   - **Previsão por toque (2 cenários):** (A) Pela combinação da etapa eletrolítica de pré-concentração (que acumula o metal no volume diminuto do eletrodo em fatores de $100\text{–}1000\times$) com a amostragem por pulso diferencial (que rejeita a maior parte da corrente capacitiva); (B) Porque a agitação durante a varredura anódica aumenta a velocidade dos elétrons no fio.
   - **Revelação:** confirma (A) citando **Skoog-Fund8** p. 710–712 e **Skoog-Inst5** p. 590–592.
3. **Cartão 3 (Segurança e Química — Interferência do $\text{pH}$ no fluoreto):** *Por que o TISAB mantém o $\text{pH}$ entre $5$ e $6$ em vez de $\text{pH } 2$ ou $\text{pH } 11$?*
   - **Previsão por toque (2 cenários):** (A) Em $\text{pH} < 5$ forma-se $\text{HF}$ molecular (que o eletrodo não enxerga e ainda é tóxico/ataca o vidro), enquanto em $\text{pH} > 8$ o excesso de $\text{OH}^-$ compete na membrana de $\text{LaF}_3$ simulando fluoreto falso; (B) Porque o $\text{NaCl}$ precipita fora dessa faixa de $\text{pH}$.
   - **Revelação:** confirma (A) com base em **Skoog-Inst5**, p. 536.

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "potenciometria",
    "enunciado": "Na calibração de um eletrodo íon-seletivo cristalino de LaF₃:Eu²⁺ frente a um eletrodo de referência Ag/AgCl a 25,0 °C, soluções-padrão de fluoreto diluídas 1:1 com TISAB forneceram leituras de −42,0 mV para 1,00 × 10⁻⁴ mol L⁻¹ de F⁻ e −101,0 mV para 1,00 × 10⁻³ mol L⁻¹ de F⁻. Uma amostra de água potável tratada exatamente nas mesmas condições (1:1 com TISAB) gerou potencial de −71,5 mV. Qual é a concentração de F⁻ na amostra diluída na célula (e, considerando a diluição 1:1, na água original)?",
    "alternativas": [
      {
        "texto": "Aproximadamente 3,16 × 10⁻⁴ mol L⁻¹ na célula (e 6,32 × 10⁻⁴ mol L⁻¹ na amostra original), mantendo comportamento nernstiano com inclinação de −59,0 mV/década.",
        "correta": true,
        "porque": "Correta: a inclinação medida é (−101,0 − (−42,0)) / (log 10⁻³ − log 10⁻⁴) = −59,0 mV/década. Como −71,5 mV está exatamente a meio caminho (−29,5 mV abaixo de −42,0 mV), log[F⁻]_célula = −4,00 + 0,500 = −3,500, logo [F⁻]_célula = 10⁻³·⁵ = 3,16 × 10⁻⁴ mol L⁻¹; multiplicando por 2 (diluição 1:1 com TISAB), resulta 6,32 × 10⁻⁴ mol L⁻¹ na água original."
      },
      {
        "texto": "Aproximadamente 5,50 × 10⁻⁴ mol L⁻¹ na célula (média aritmética das concentrações dos dois padrões), porque o potencial −71,5 mV é a média entre −42,0 mV e −101,0 mV.",
        "correta": false,
        "porque": "Incorreta: o potencial na equação de Nernst é linear com o logaritmo da atividade/concentração (log a_F⁻), nunca linear com a concentração direta; a média aritmética dos potenciais corresponde à média geométrica das concentrações (10⁻³·⁵ = 3,16 × 10⁻⁴ mol L⁻¹), não à média aritmética."
      },
      {
        "texto": "Aproximadamente 3,16 × 10⁻⁵ mol L⁻¹ na célula, pois potenciais mais negativos indicam menor concentração de fluoreto.",
        "correta": false,
        "porque": "Incorreta: para um ânion (z = −1), E = L − 0,0592 log a_F⁻ (Skoog-Inst5, Eq. 23-16, p. 536), portanto concentrações maiores de F⁻ produzem potenciais mais negativos."
      },
      {
        "texto": "Não é possível calcular sem conhecer o coeficiente de atividade individual γ_F⁻ em água pura, pois o TISAB não altera a força iônica.",
        "correta": false,
        "porque": "Incorreta: a função primária do TISAB (com excesso de eletrólito inerte NaCl) é justamente fixar a força iônica total constante entre padrões e amostra para que γ_F⁻ seja idêntico e se incorpore à constante L da calibração em concentração."
      }
    ],
    "dicas": [
      "Calcule a inclinação experimental (E₂ − E₁) / Δlog[F⁻] entre os dois padrões.",
      "Lembre que E é linear com log[F⁻], logo a metade do intervalo em mV corresponde a +0,50 unidade no logaritmo da concentração.",
      "Não esqueça que tanto padrões quanto amostra foram diluídos 1:1 com TISAB; verifique o que a questão pede para a célula vs amostra original."
    ],
    "resolucao": "A resposta é −59,0 mV por década de aumento em [F⁻]. Para E = −71,5 mV, ΔE = −29,5 mV em relação ao padrão 10⁻⁴ mol L⁻¹, correspondendo a Δlog[F⁻] = (−29,5)/(−59,0) = +0,500. Assim, [F⁻]_célula = 10⁻³·⁵⁰ = 3,16 × 10⁻⁴ mol L⁻¹ (Skoog-Inst5, Cap. 23, p. 536 e 546–547). Como padrões e amostra sofreram diluição 1:1 igual, na calibração direta a concentração lida da reta já corresponde à da amostra se expressa na mesma base, ou equivale ao dobro da concentração presente na célula (6,32 × 10⁻⁴ mol L⁻¹).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Inst5, Cap. 23, Eq. 23-16 e Seção 23G-3, p. 536 e 546–547"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "potenciometria",
    "enunciado": "Ao analisar uma amostra de água subterrânea rica em Al³⁺ dissolvido com o eletrodo de LaF₃, um operador dispensou a adição do tampão TISAB e acidificou levemente o béquer para pH 3,2 com HNO₃ diluído, obtendo uma leitura aparente muito abaixo do teor real de fluoreto total. Quais dois mecanismos explicam simultaneamente essa subestimação severa?",
    "alternativas": [
      {
        "texto": "O eletrodo de LaF₃ responde seletivamente apenas ao íon F⁻ livre: em pH 3,2 parte do fluoreto converte-se em HF molecular não dissociado e, na ausência do agente complexante do TISAB (citrato/CDTA), o Al³⁺ retém outra fração de F⁻ como complexos fluoroaluminato.",
        "correta": true,
        "porque": "Correta: conforme Skoog-Inst5 (p. 536 e 546–547), abaixo de pH 5 forma-se HF (não detectado pelo eletrodo de LaF₃) e, sem o ligante auxiliar do TISAB para sequestrar Al³⁺ ou Fe³⁺, cátions trivalentes formam complexos estáveis com F⁻ reduzindo drasticamente a atividade do íon livre."
      },
      {
        "texto": "Em pH 3,2 os íons H⁺ reduzem o La³⁺ da membrana cristalina a lantânio metálico, bloqueando a corrente elétrica do voltímetro.",
        "correta": false,
        "porque": "Incorreta: La³⁺ possui potencial de redução extremamente negativo e não sofre redução por H₃O⁺; além disso, o potenciômetro de alta impedância mede diferença de potencial com corrente praticamente nula."
      },
      {
        "texto": "Os íons NO₃⁻ adicionados competem fortemente pelos sítios da membrana de LaF₃ gerando potencial falso negativo que anula o sinal de F⁻.",
        "correta": false,
        "porque": "Incorreta: o cristal de LaF₃ é altamente seletivo para F⁻ frente a ânions comuns como NO₃⁻ e Cl⁻ em várias ordens de grandeza; o único interferente direto importante citado por Skoog (p. 536 e 616) é o íon OH⁻ em pH > 8."
      },
      {
        "texto": "Sem TISAB, a concentração de F⁻ excede o limite de solubilidade do LaF₃ e precipita todo o fluoreto da amostra sobre o eletrodo.",
        "correta": false,
        "porque": "Incorreta: a dissolução traço do cristal de LaF₃ limita o extremo inferior de detecção (abaixo de ~10⁻⁶ mol L⁻¹), elevando falsamente a leitura de fundo em concentrações ultrabaixas, e não provocando subestimação em amostras de ppm."
      }
    ],
    "dicas": [
      "Consulte as duas interferências de pH do eletrodo de LaF₃ (abaixo de pH 5 e acima de pH 8).",
      "Considere a especiação do fluoreto na presença de íons duros altamente carregados como Al³⁺.",
      "Lembre o papel do citrato/CDTA presente no TISAB."
    ],
    "resolucao": "Em pH < 5 há protonação parcial de F⁻ a HF (espécie à qual o eletrodo não responde) e, sem citrato/CDTA do TISAB, o Al³⁺ forma fluoro-complexos estáveis com o fluoreto. Como o ISE responde exclusivamente à atividade de F⁻ livre, ambas as vias diminuem a leitura aparente (Skoog-Inst5, p. 536 e 546–547; Skoog-Fund8, p. 616 e 630).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Inst5, Cap. 23, p. 536 e 546–547; Skoog-Fund8, Cap. 21, p. 616 e 630"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "voltametria",
    "enunciado": "Na determinação de Pb²⁺ por Voltametria de Redissolução Anódica de Pulso Diferencial (DPASV), uma amostra de 25,0 mL (desareada com N₂) foi submetida à deposição a −1,0 V por exatos 120 s sob agitação constante, seguida de 30 s de repouso e varredura anódica, gerando pico de chumbo com corrente i_p = 1,80 µA. Em seguida, adicionou-se diretamente à célula 0,250 mL de padrão de Pb²⁺ 10,0 mg L⁻¹ e repetiu-se o ensaio nas mesmas condições, obtendo-se i_p = 3,30 µA (desprezando a pequena variação de volume de 1%). Qual erro operacional comprometeria diretamente a validade desse cálculo por adição de padrão?",
    "alternativas": [
      {
        "texto": "Manter o agitador magnético ligado durante os 30 s de repouso e a varredura anódica ou dobrar o tempo de deposição para 240 s apenas na corrida após a adição do padrão.",
        "correta": true,
        "porque": "Correta: conforme Skoog-Fund8 (Seção 23E.1, p. 711) e Skoog-Inst5 (Seção 25F-1, p. 590), apenas uma fração do analito se deposita na eletrodeposição, portanto a corrente de pico depende rigorosamente da constância do tempo de deposição, da área do eletrodo e do regime hidrodinâmico (agitação controlada na deposição e repouso quiescente na redissolução)."
      },
      {
        "texto": "Desligar o borbulhamento de N₂ através do seio da solução e mantê-lo apenas sobre a superfície (blanket) após purgar o oxigênio inicial.",
        "correta": false,
        "porque": "Incorreta: essa é a prática correta recomendada — purgar antes e manter atmosfera inerte sobre a superfície evita reentrada de O₂ sem perturbar a hidrodinâmica controlada durante a pausa e a varredura."
      },
      {
        "texto": "Utilizar eletrodo auxiliar (contra-eletrodo) de platina para fechar o circuito de corrente com o eletrodo de trabalho, preservando o eletrodo de referência sem drenagem de corrente.",
        "correta": false,
        "porque": "Incorreta: essa é a função correta da célula potenciostática de três eletrodos (Skoog-Inst5, Fig. 25-3, p. 568), garantindo que o potencial do eletrodo de trabalho seja controlado sem polarizar a referência."
      },
      {
        "texto": "Trabalhar com um excesso de eletrólito suporte inerte na solução da amostra.",
        "correta": false,
        "porque": "Incorreta: o eletrólito suporte é necessário para minimizar a resistência da solução (queda iR) e suprimir o transporte por migração dos cátions analito, garantindo transporte puramente difusional/convectivo controlado."
      }
    ],
    "dicas": [
      "Na ASV, toda a amostra é exaurida durante a eletrodeposição ou apenas uma fração reprodutível é acumulada?",
      "Verifique quais variáveis experimentais precisam permanecer idênticas entre amostra e adição de padrão.",
      "Avalie o papel da pausa de 30 s sem agitação antes de iniciar a varredura anódica."
    ],
    "resolucao": "Como a eletrodeposição na ASV não é exaustiva, a quantidade de metal amalgamada depende diretamente do tempo de deposição e da velocidade de agitação; além disso, a etapa de redissolução exige solução quiescente (após pausa típica de 30 s) para que a corrente de pico seja controlada por difusão e livre de ruído convectivo. Alterar o tempo de deposição ou manter a agitação na varredura invalida a proporcionalidade da adição de padrão (Skoog-Fund8, p. 710–711; Skoog-Inst5, p. 590–591).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 23, Seção 23E, p. 710–711; Skoog-Inst5, Cap. 25, Seção 25F, p. 590–591"},
    "revisao": "ia"
  }
]
```
