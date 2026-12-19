# Plano das Trilhas 2 e 3: Química Analítica (9 módulos) e Análise Instrumental (12 módulos)

> Revisado em 2026-12-14 (revisor-de-docs).
> Revisado em 2026-12-15 (revisor-de-docs): §3–§6 (Instrumental M10–M21, bancadas A-2 a A-6, equipamentos e ondas).
> **Status:** Preparação completa no Antigravity (14/12/2026) — **decisão do Gabriel: duas trilhas separadas no menu do site** (`/analitica` com 9 módulos e `/instrumental` com 12 módulos). Inorgânica encerrada em 14/12/2026; **infra das coleções, rotas e da cor `quimiometria` pronta**; **Analítica M1–M3 e M5–M9 já construídos (`estado: em-breve`); M4 `analise-qualitativa` ainda sem módulo; Instrumental M10–M21: 12 contratos e 12 mapas de fontes revisados, nenhum módulo construído**.
> **Formato obrigatório:** `visual` ("visual primeiro", conforme `docs/arquivo/PLANO_VISUAL.md` e `docs/regras/UX_VISUAL.md`: âncora no topo, 5–7 cenas com figura interativa, legenda visível ≤ 50 palavras, texto completo com página impressa em `<EntendaMelhor>`, `<Termo>` ligado a `conceitos.json`, `<FormulaViva>` e 5 questões sem caixa de texto nem `<select>`).

---

## 1. Visão pedagógica e sinergia com o Chem Livre

A área analítica foi organizada em **duas trilhas independentes e encadeadas** — **Trilha 2: Química Analítica** (`analitica`, 9 módulos, cobrindo Estatística/Quimiometria, Qualitativa, Gravimetria e Volumetrias) e **Trilha 3: Análise Instrumental** (`instrumental`, 12 módulos, cobrindo Eletroanalítica, Métodos Espectrométricos e Separações Cromatográficas/Eletroforéticas). Cada módulo obedece ao critério **"1 módulo = 1 recorte conceitual coeso com 1 único Recurso Interativo Âncora + 5 a 7 cenas"**.

**Por que ela multiplica o que já foi construído:**
1. **Ponte direta com os 2 agentes de laboratório (`.claude/agents/`):**
   - `bancada-laboratorio.md`: cada bloco da trilha alimenta experimentos reais em `/laboratorio` (padronização ácido-base/pHmetro, dureza da água por EDTA, ferro com fenantrolina por adição de padrão, separação de analgésicos em CLAE).
   - `equipamentos-instrumentacao.md`: cada bloco instrumental ganha uma vista explodida "por dentro" em `/equipamentos` usando o `ferramentas/anatomia-kit/` + GSAP (eletrodo de vidro/pHmetro, absorção atômica com cátodo oco, FTIR com Michelson, CLAE e CG), somando-se ao espectrofotômetro UV-Vis já construído na Fase 4.
2. **Reaproveitamento máximo de componentes e modelos da Inorgânica:**
   - Cálculo de frações $\alpha_i$ (`src/lib/acidos-e-bases.ts` e `equilibrio-complexos.ts`), diagramas de Nernst (`redox.ts`), cor real a partir de espectro CIE 1931 (`co-acac3` / `LABORATORIO.md`), `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor` e `QuestaoInterativa`.

---

## 2. Preparação técnica para abrir a nova área (guia da Fase 6 para o Claude Code)

Quando a Inorgânica for publicada e o Claude Code iniciar a Fase 6 / Trilha 2, bastam **4 ajustes pequenos de infraestrutura** (nenhum componente visual precisa ser duplicado):

1. **Coleções Astro (`src/content.config.ts`) — feito (sem commit):** extrair o schema de módulo (`schemaModulo`) hoje usado em `inorganica` e reutilizá-lo para `export const collections = { inorganica, analitica, instrumental, paginas, questoes }`, lendo `./src/content/analitica` (módulos 1 a 9) e `./src/content/instrumental` (módulos 1 a 12).
2. **Famílias de cor (`src/lib/areas.ts` e `chem-livre-marca/tokens.css`) — decidido em 14/12/2026:** `destaque` é a **única cor de ação** e NÃO é cor de área; a família nova aprovada é `quimiometria` (teal, já em `tokens.css` e `areas.ts`) para M1 e M2. Os demais módulos da Analítica reaproveitam `acidos` (M3, M4, M7), `solidos` (M5, M6), `coordenacao` (M8) e `redox` (M9). Famílias extras do Instrumental (`espectro`, `cromato`) só com aprovação do Gabriel (contraste ≥ 4,5:1 claro/escuro).
3. **Rotas (`src/pages/analitica/{index,[modulo]}.astro`) — feito (sem commit):** unificadas em `src/components/trilha/{PaginaModulo,IndiceTrilha}.astro`.
4. **Conceitos transversais (`src/data/conceitos.json`):** adicionar prefixo ou rota completa em `modulo_principal` / `tambem_em` (ex.: `inorganica/acidos-e-bases`, `analitica/volumetria-acido-base`) para redirecionar conceitos entre trilhas sem ambiguidade.

---

## 3. Os 21 módulos (divididos estritamente por unidade de conteúdo e âncora própria)

> Escopo e sequência validados contra a matriz e os materiais da graduação (`Estatística`, `Analítica Qualitativa`, `Analítica Quantitativa`, `Métodos Eletroanalíticos`, `Técnicas Espectrométricas` e `Técnicas Cromatográficas e Eletroforéticas` — usados **apenas para escopo**, nunca copiados nem citados). Fontes citáveis N1–N3 detalhadas em `docs/fontes/analitica-mapa-mestre.md`.

> **Numeração oficial (14/12/2026):** os módulos são citados pela **numeração global M1–M21** (Analítica M1–M9; Instrumental M10–M21), a mesma de `docs/fontes/analitica-mapa-mestre.md`, dos contratos e das Ondas A–E. A numeração de 1 a 12 dentro da trilha Instrumental vale só para o menu do site.

### Trilha 2 — Química Analítica (`/analitica`, 9 módulos)

| # | Slug | Módulo | Família de cor | Recurso interativo âncora (topo) | Ponte Lab / Equipamento |
|---|---|---|---|---|---|
| 1 | `estatistica-analitica` | Erros, Estatística e Confiabilidade Analítica | `quimiometria` (teal) | **Alvo, Histograma e Gaussiana Viva:** simular replicatas ($N = 3\text{ a }50$), erro sistemático × aleatório, IC $t$ de Student e Teste $Q$ de Dixon | Balança analítica e calibração de pipeta Classe A |
| 2 | `calibracao-e-validacao` | Amostragem, Padronização, Calibração e Validação | `quimiometria` (teal) | **Comparador de Calibração:** alternar Curva Externa (MQO + resíduos), Adição de Padrão (efeito de matriz) e Padrão Interno, vendo LOD, LOQ e validação | Bancada A-4 (Adição de padrão em matriz real) |
| 3 | `atividade-e-equilibrios` | Força Iônica, Atividade e Equilíbrios Simultâneos | `acidos` (verde) | **Atmosfera Iônica e Debye–Hückel:** ajustar eletrólito inerte ($\mu$), ver carga/raio hidratado $\alpha_X$ mudar $\gamma_X$, balanço de massa/carga e solubilidade × pH | Ponte com M5 e M12 da Inorgânica |
| 4 | `analise-qualitativa` | Análise Qualitativa: Separação Sistemática de Cátions e Ânions | `acidos` (verde) | **Bancada da Marcha Analítica:** separar uma mistura desconhecida nos Grupos I a V ($\text{Cl}^-$, $\text{H}_2\text{S}$ ácido, $\text{NH}_3/\text{S}^{2-}$, $\text{CO}_3^{2-}$, solúveis) controlando pH e complexantes, mais testes de ânions | Reações seletivas em tubo de ensaio / centrífuga |
| 5 | `gravimetria` | Análise Gravimétrica e Coloides | `solidos` (âmbar) | **Câmara de von Weimarn:** controlar supersaturação relativa $(Q-S)/S$ (concentração, temperatura, ureia homogênea) e ver nucleação coloidal × crescimento cristalino e dupla camada | Filtração a vácuo e calcinação (TG) |
| 6 | `volumetria-precipitacao` | Volumetria de Precipitação (Argentometria) | `solidos` (âmbar) | **Titulador Argentométrico (Mohr, Volhard e Fajans):** acompanhar a curva $\text{pAg} \times V_{\text{AgNO}_3}$ (incluindo misturas $\text{I}^-/\text{Cl}^-$) e comparar visualmente os 3 mecanismos de ponto final | Recuperação de resíduos de prata |
| 7 | `volumetria-acido-base` | Volumetria Ácido-Base e Sistemas Polipróticos | `acidos` (verde) | **Titulador Vivo + Derivadas:** gotejar em ácido forte, fraco ou poliprótico ($\text{H}_3\text{PO}_4$), alternar $\text{pH}$, $\text{dpH}/\text{d}V$, $\text{d}^2\text{pH}/\text{d}V^2$, diagrama $\log C\text{–pH}$ e viragem CIE do indicador | **Bancada A-2:** Padronização de NaOH (KHP) e titulação |
| 8 | `volumetria-complexacao` | Volumetria de Complexação (EDTA) | `coordenacao` (rosa) | **Curva Condicional de EDTA:** ajustar pH ($3\text{ a }12$), ver $\alpha_{Y^{4-}}$ e $K'_{MY}$ definirem o salto de $\text{pM}$, aplicar mascaramento ($\text{CN}^-/\text{F}^-$) e viragem metalocrômica | **Bancada A-3:** Dureza total $\text{Ca}^{2+}/\text{Mg}^{2+}$ com Eriocromo T |
| 9 | `volumetria-redox` | Equilíbrio Eletroquímico e Volumetria Redox | `redox` (roxo) | **Curva Potencial × Volume de Nernst:** acompanhar $E_{\text{sistema}}$ antes, no e após o PE (simétrica × assimétrica, ex.: $\text{Fe}^{2+}/\text{MnO}_4^-$ e iodometria) e indicadores redox | Ponte com M7 (Redox) da Inorgânica |

### Trilha 3 — Análise Instrumental (`/instrumental`, 12 módulos: M10–M21 na numeração global; `numero: 1`–`12` só no frontmatter e no menu)

| # global (menu) | Slug | Módulo | Família de cor | Recurso interativo âncora (topo) | Ponte Lab / Equipamento |
|---|---|---|---|---|---|
| M10 (1) | `potenciometria` | Potenciometria e Eletrodos Íon-Seletivos | `redox` (roxo) | **Membrana Seletiva e Equação de Nikolsky–Eisenman:** potencial de contorno/junção líquida, erro alcalino do vidro, eletrodo cristalino $\text{LaF}_3$ e seletividade $K_{A,B}^{\text{pot}}$ | **Equipamento 2:** Eletrodo de vidro/pHmetro · **Bancadas A-2 e A-6** |
| M11 (2) | `condutimetria-e-coulometria` | Condutimetria, Eletrogravimetria e Coulometria | `redox` (roxo) | **Célula de Condutância e Coulômetro de Faraday:** ver a migração iônica (Kohlrausch) formar as retas em V da titulação condutimétrica e contar carga $Q = \int i\,\text{d}t = n F N_A$ (Karl Fischer) | Condutivímetro e titulador coulométrico |
| M12 (3) | `voltametria` | Voltametria e Polarografia | `redox` (roxo) | **Voltamograma Cíclico e Camada de Difusão:** rampa triangular $E(t)$, perfil de concentração na superfície do eletrodo, $E_{pa}/E_{pc}$ ($\Delta E_p = 59/n\text{ mV}$), pulso diferencial e redissolução anódica (ASV) | **Bancada A-6:** Fluoreto (ISE) e metais-traço por ASV |
| M13 (4) | `sinais-e-instrumentacao-optica` | Sinais, Ruído e Instrumentação Óptica | `elementos` (laranja) | **Laboratório de Sinal/Ruído e Monocromador:** ruído térmico/1/$f$, média de $N$ varreduras ($\sqrt{N}$), filtro digital e dispersão na rede de Czerny–Turner com fendas variáveis | Ponte direta com `/equipamentos` |
| M14 (5) | `espectrofotometria-uv-vis` | Espectrometria de Absorção Molecular UV-Vis | `elementos` (laranja) | **Explorador de Beer–Lambert e Desvios Reais:** desvios químicos ($\text{CrO}_4^{2-}/\text{Cr}_2\text{O}_7^{2-}$), luz espúria, policromaticidade, curva de erro fotométrico $\sigma_c/c$ e análise multicomponente | **Bancadas 1 e A-4** · **Equipamento 1** |
| M15 (6) | `luminescencia-molecular` | Fluorescência, Fosforescência e Quimiluminescência | `elementos` (laranja) | **Diagrama de Jablonski e Fluorímetro a $90^\circ$:** variar taxas radiativas/não-radiativas, ver deslocamento de Stokes, rendimento quântico $\Phi_F$, efeito de filtro interno e *quenching* de Stern–Volmer | Sensibilidade $\sim 10^3\times$ maior que absorção |
| M16 (7) | `infravermelho-e-raman` | Espectrometria Vibracional: Infravermelho (FTIR) e Raman | `elementos` (laranja) | **Interferômetro de Michelson → FFT + Espalhamento Raman:** mover o espelho para construir o interferograma e converter por FFT no espectro IV; comparar atividade IV ($\Delta\mu \neq 0$) × Raman ($\Delta\alpha \neq 0$) | **Equipamento 4:** FTIR por dentro · Ponte com Orgânica |
| M17 (8) | `absorcao-atomica` | Espectrometria de Absorção Atômica (Chama e Forno de Grafite) | `elementos` (laranja) | **Lâmpada de Cátodo Oco e Atomizador:** largura de linha atômica ($\sim 10^{-3}\text{ nm}$), modulação do *chopper*, rampa térmica do forno eletrotérmico e correção de fundo ($D_2$/Zeeman) | **Equipamento 3:** AAS por dentro |
| M18 (9) | `emissao-atomica-icp-e-preparo` | Emissão Atômica (Chama/ICP-OES), ICP-MS e Abertura de Amostras | `elementos` (laranja) | **Tocha de Plasma Indutivo ($10\,000\text{ K}$) e Digestão Assistida:** zonas da tocha de Ar, interface *sampler/skimmer* do ICP-MS e comparação entre abertura ácida aberta × micro-ondas em frasco fechado | Análise multielementar de traços |
| M19 (10) | `preparo-e-teoria-cromatografica` | Preparo de Amostras (ELL, SPE e SPME) e Teoria Cromatográfica | `solidos` (âmbar) | **Cartucho SPE/SPME + Coluna de van Deemter:** etapas de condicionamento/lavagem/eluição no SPE, seguido da coluna viva mostrando os termos $A$, $B/u$ e $C u$ e a resolução $R_s(N, \alpha, k)$ | Base de todas as separações · **Bancada A-5** (etapa SPE) |
| M20 (11) | `cromatografia-gasosa` | Cromatografia Gasosa (CG) | `solidos` (âmbar) | **Simulador de Forno e Coluna Capilar de CG:** resolver o problema geral da eluição com rampa de temperatura, razão de *split*, polaridade da fase estacionária e resposta de FID/TCD/ECD | **Equipamento 6:** CG por dentro |
| M21 (12) | `clae-eletroforese-e-hifenados` | CLAE (HPLC), Eletroforese Capilar e Acoplamento com Massas | `solidos` (âmbar) | **Gradiente em Fase Reversa C18 + Fluxo Eletrosmótico:** otimizar fração orgânica ($\text{MeOH/ACN}$) e pH na CLAE, comparar eficiência com Eletroforese Capilar e inspecionar cromatograma de íons extraídos (CL-EM) | **Equipamento 5:** CLAE por dentro · **Bancada A-5** |

> **Cores (revisor, 15/12/2026):** o Instrumental usa só famílias que já existem em `src/lib/areas.ts` (`redox`, `elementos`, `solidos`); `quimiometria` é só da Estatística/Calibração e `destaque` nunca é cor de área. Conceitos novos do Instrumental entram em `src/data/conceitos.json` com `"trilha": "instrumental"` (o tipo `Trilha` de `src/components/visuais/conceitos.ts` já aceita). O reagente de Karl Fischer ficou no M11 (decisão de 15/12/2026).

---

## 4. Plano paralelo: Laboratório Virtual (`bancada-laboratorio`)

> **Numeração (revisor, 14 e 15/12/2026):** as bancadas inorgânicas já construídas são 1–4 (`co-acac3`, `oxalato-aluminato`, `al-acac3`, `carboxilatos-cobre`); as analíticas usam **A-2 a A-6**, como nos briefings `docs/briefings/bancada-analitica-*.md`; as tabelas do Instrumental (§3) e os contratos já foram corrigidos para A-2…A-6. **Capítulo 37 do Skoog-Fund8** ("Métodos selectos de análisis") **só existe no CD-ROM e não está no acervo**: as seções citadas abaixo foram corrigidas pelo sumário da edição (37C neutralização, 37E EDTA, 37J potenciometria, 37M voltametria, 37N absorção), mas seus protocolos (massas, volumes, concentrações) ficam `[PENDENTE_FONTE]`.

Seguindo `docs/arquivo/LABORATORIO.md` e `.claude/agents/bancada-laboratorio.md` (roteiros de aulas práticas de graduação apenas para escolha de escopo; procedimento, concentrações e constantes extraídos de artigos primários/normas/livros N1–N3):

| Bancada | Título e rota prevista | Módulos conectados | Procedimento e fontes primárias N1–N3 | Camada de Zoom Molecular + Rigor 3D |
|---|---|---|---|---|
| **Bancada 1** *(já construída)* | Síntese do $\text{[Co(acac)}_3\text{]}$ + UV-Vis (`/laboratorio/co-acac3`) | Inorgânica M9–M11 · Instrumental M14 | Bauer & Drinkard (*JACS* 1960, 82, 5031); Barnum (*J. Inorg. Nucl. Chem.* 1961, 21, 221) | Complexo octaédrico $d^6$ baixo spin; cor CIE 1931 a partir de $\varepsilon(\lambda)$ |
| **Bancada A-2** *(nova — prioridade 1)* | Padronização de $\text{NaOH}$ com KHP e Titulação Potenciométrica/Visual de Ácido Poliprótico (`/laboratorio/titulacao-acido-base`) | Analítica M1, M2, M7 · Instrumental M10 | Skoog *Fundamentos* 8ª ed. Cap. 2 (bureta Classe A, paralaxe, p. 38–49), Cap. 14–16 (p. 373–442) e Seção 37C (só no CD-ROM); $pK_a$ do CRC 84ª ed. p. 8-43/8-45; bureta ISO 385 | Transferência protônica $\text{H}_3\text{PO}_4 \to \text{H}_2\text{PO}_4^- \to \text{HPO}_4^{2-}$, cor real da fenolftaleína/verde de bromocresol e calibração do pHmetro em 2 tampões |
| **Bancada A-3** *(nova — prioridade 2)* | Determinação da Dureza da Água ($\text{Ca}^{2+}/\text{Mg}^{2+}$) por EDTA (`/laboratorio/dureza-edta`) | Analítica M3, M8 · Inorgânica M12 | Skoog *Fundamentos* 8ª ed. Cap. 17 (p. 466–491, Recuadro 17.7) e Seção 37E (só no CD-ROM); constantes $K_{MY}$: Skoog Tab. 17.3 (p. 470); $\alpha_4$ pelo Recuadro 17.3 (p. 467–469) | Troca no sítio metálico: $\text{[Mg(In)]}^-$ (vinho) $+\ \text{HY}^{3-} \to \text{[MgY]}^{2-}$ (incolor, hexadentado em 3D) $+\ \text{HIn}^{2-}$ (azul puro em pH 10) |
| **Bancada A-4** *(nova — prioridade 3)* | Ferro(II) com 1,10-Fenantrolina: Curva Externa × Adição de Padrão (`/laboratorio/ferro-fenantrolina`) | Analítica M2, M9 · Instrumental M14 | Skoog *Fundamentos* 8ª ed. Cap. 8 (adição de padrão p. 207–210), Cap. 26 e Seção 37N-2 (só no CD-ROM: $\varepsilon = 1{,}11 \times 10^4\text{ L mol}^{-1}\text{ cm}^{-1}$ e a hidroxilamina como redutor ficam `[PENDENTE_FONTE]`; $\lambda_{\max} = 510\text{ nm}$ está no Skoog-Inst5 Prob. 14-1, p. 319) | Redução $\text{Fe}^{3+} \to \text{Fe}^{2+}$ + quelação tris(1,10-fenantrolina)ferro(II) alaranjado-avermelhado; efeito de matriz corrigido na extrapolação |
| **Bancada A-5** *(nova — prioridade 4)* | Separação e Quantificação de Cafeína e Analgésicos por CLAE-UV + SPE (`/laboratorio/clae-analgesicos`) | Instrumental M19, M21 · Analítica M2 | Skoog *Instrumental* 5ª ed. Cap. 28 (p. 641–660, fase reversa C18 água/metanol ou acetonitrila); artigo *J. Chem. Educ.* aberto a selecionar na etapa de contrato | Partição dinâmica das moléculas entre cadeias alquila $\text{C}_{18}$ apolares e fase móvel hidrofílica + etapa prévia em cartucho SPE |
| **Bancada A-6** *(nova — prioridade 5, fecha o eixo eletroanalítico)* | Determinação Potenciométrica de Fluoreto (ISE + TISAB) e Metais-Traço por Redissolução Anódica (`/laboratorio/eletroanalitica-ise-voltametria`) | Analítica M2, M3 · Instrumental M10, M12 | Skoog *Fundamentos* 8ª ed. Cap. 21 (eletrodos indicadores, Seção 21D, p. 602–615; erro de carga Recuadro 21.4 p. 623), Skoog-Inst5 Cap. 23 p. 536 e 546 (TISAB com citrato e acetato; o CDTA e as concentrações ficam `[PENDENTE_FONTE]`), Seção 37J (só no CD-ROM) e Fund8 Cap. 23 Seção 23E (ASV, p. 709–713) | Migração de $\text{F}^-$ por vacâncias na rede de $\text{LaF}_3$ + pré-concentração eletrolítica e pico de oxidação na redissolução |

> **Regra transversal de Segurança e Tratamento de Resíduos (em todas as bancadas):** cada prática termina obrigatoriamente na estação de **segregação e tratamento/desativação do resíduo químico** gerado (ex.: recuperação de prata, redução/precipitação de metais pesados, neutralização controlada, separação de solventes orgânicos), acompanhada de rotulagem GHS.

---

## 5. Plano paralelo: Equipamentos por Dentro (`equipamentos-instrumentacao`)

Seguindo `docs/moldes/ESPECIFICACOES.md`, `ferramentas/anatomia-kit/` (figuras isométricas/explodidas MIT) e `.claude/agents/equipamentos-instrumentacao.md` (Skoog *Instrumental* 5ª ed. + manuais técnicos abertos; proibido inventar peças ou cotas internas não documentadas):

| # | Equipamento (`/equipamentos/<slug>`) | Módulo par | Fonte principal no acervo (páginas impressas conferidas) | Peças-chave da vista explodida (10–14 itens clicáveis) |
|---|---|---|---|---|
| 1 | **Espectrofotômetro UV-Vis de feixe único** *(já construído)* | M13, M14 | Skoog *Instrumental* 5ª ed. Fig. 13-17b/13-18 (p. 293–294; conferir) + Manual Spectronic 20/20+ | Lâmpada W, condensadora, fenda de entrada, objetiva, rede/came $\lambda$, fenda de saída, oclusor, cubeta 10 mm, filtro, fototubo |
| 2 | **Eletrodo Combinado de Vidro e pHmetro** (`phmetro-e-eletrodo-vidro`) | M10 | Skoog *Instrumental* 5ª ed. Cap. 23 (p. 526–544, Fig. 23-1, 23-3, 23-6) + Skoog *Fundamentos* 8ª ed. Cap. 21 (p. 599–624, Recuadros 21.4 e 21.5, p. 623–624) | Bulbo de vidro sensível (camadas de gel hidratado externa/interna), solução interna $\text{HCl }0{,}1\text{ M}$, eletrodo interno $\text{Ag/AgCl}$, câmara externa $\text{KCl}$ saturado, junção cerâmica porosa, blindagem coaxial BNC, entrada Op-Amp $>10^{12}\ \Omega$, sensor NTC de temperatura |
| 3 | **Espectrômetro de Absorção Atômica com Chama** (`absorcao-atomica`) | M17 | Skoog *Instrumental* 5ª ed. Cap. 9 (p. 194–204, Fig. 9-1, 9-6, 9-10 e 9-12; a legenda do queimador, Fig. 9-5, não saiu no OCR: conferir) + Skoog *Fundamentos* 8ª ed. Cap. 28 (p. 870–877) | Lâmpada de cátodo oco (ânodo, cátodo cilíndrico do analito, janela de quartzo, gás $\text{Ne/Ar}$), *chopper* rotativo/modulador, capilar de amostra, nebulizador concêntrico, câmara de nebulização com defletor (*spoiler*) e dreno, queimador laminar ar-acetileno (fenda 5–10 cm), monocromador, fotomultiplicadora |
| 4 | **Espectrômetro Infravermelho FTIR (Michelson)** (`ftir-michelson`) | M16 | Skoog *Instrumental* 5ª ed. Cap. 7 Seção 7I (p. 174–180, Fig. 7-42) e Cap. 16 Seção 16C (p. 352–357, Fig. 16-6 e 16-8, p. 355) | Fonte Globar ($\text{SiC}$, $1200\text{ K}$), espelho colimador, divisor de feixe (*beamsplitter* de $\text{KBr/Ge}$), espelho plano fixo, espelho plano móvel com mancal sem atrito, laser $\text{He–Ne}$ ($632{,}8\text{ nm}$) de referência de posição/amostragem, compartimento de amostra / cristal ATR (ZnSe/diamante), detector piroelétrico DTGS |
| 5 | **Cromatógrafo Líquido de Alta Eficiência (CLAE / HPLC)** (`clae-hplc`) | M19, M21 | Skoog *Instrumental* 5ª ed. Cap. 28 Seção 28C (p. 643–653, Fig. 28-5 a 28-7, 28-9 e 28-10) | Reservatórios de solvente com filtro de $2\ \mu\text{m}$, desgaseificador a vácuo, válvula proporcionadora de gradiente, bomba recíproca (câmara, pistão de safira, válvulas de retenção de esfera dupla), amortecedor de pulso/manômetro (até 40 MPa), válvula injetora rotativa de 6 vias com alça (*loop*), coluna analítica inox C18 + pré-coluna, cela de fluxo em Z de baixo volume ($\sim 1\text{–}10\ \mu\text{L}$) e detector DAD |
| 6 | **Cromatógrafo a Gás (CG)** (`cromatografo-gasoso`) | M19, M20 | Skoog *Instrumental* 5ª ed. Cap. 27 Seção 27B (p. 621–628, Fig. 27-1, 27-3, 27-5 e 27-6) | Cilindro e regulador de gás de arraste ($\text{He/N}_2/\text{H}_2$), injetor aquecido *split/splitless* (septo de silicone, *liner* de vidro de vaporização, válvula de purga/divisão), forno termostatizado de convecção forçada, coluna capilar aberta de sílica fundida revestida com poliimida ($15\text{–}60\text{ m}$), detector de ionização em chama (FID: jato $\text{H}_2/\text{ar}$, ignitor e coletor polarizado) |

---

## 6. Ordem recomendada de execução (Ondas A → D)

Para manter o consumo de tokens do Claude Code mínimo, a construção seguirá **4 ondas curtas**, exatamente com a nova equipe enxuta de 3 agentes (`construtor-de-modulo`, `bancada-laboratorio`, `equipamentos-instrumentacao`):

- **Onda A (Módulos 1 a 5 — contratos já redigidos em `docs/contratos/analitica-*.md`; M1, M2, M3 e M5 construídos, M4 pendente):** Estatística (M1), Calibração/Validação (M2), Atividade e Equilíbrios (M3), Análise Qualitativa (M4) e Gravimetria (M5). *Zero 3D pesado: 100% SVG reativo + modelos matemáticos puros em TypeScript com testes Vitest.*
- **Onda B (Módulos 6 a 9, construídos, + Bancadas A-2 e A-3):** As 4 Volumetrias separadas por mecanismo (Argentometria, Ácido-Base, Complexação/EDTA e Redox).
- **Onda C (Módulos M10 a M12 + Bancada A-6 + Equipamento 2):** Eletroanalítica (Potenciometria, Condutimetria/Coulometria e Voltametria) + Eletrodo de Vidro/pHmetro por dentro.
- **Onda D (Módulos M13 a M18 + Bancada A-4 + Equipamentos 3 e 4):** Instrumentação Óptica, UV-Vis, Luminescência, FTIR/Raman, AAS e Emissão/ICP/Abertura de Amostras.
- **Onda E (Módulos M19 a M21 + Bancada A-5 + Equipamentos 5 e 6):** Preparo (ELL/SPE/SPME) + Teoria Cromatográfica, CG e CLAE/Eletroforese/Hifenados.
