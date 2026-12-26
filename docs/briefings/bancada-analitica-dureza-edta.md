# Briefing de Bancada A-3: Determinação da Dureza Total da Água ($\text{Ca}^{2+}/\text{Mg}^{2+}$) por EDTA

> Revisado em 2026-12-15 (revisor-de-docs).

> **Contrato obrigatório:** `docs/moldes/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/dureza-edta` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

> **Revisão didática (19/12/2026):** seguir `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (padrão da Bancada 1). **Sessão própria, sem subagente** (`CLAUDE.md`). Molde de código: A-2 (`docs/moldes/MOLDE_BANCADA.md`). Onde este briefing for mais longo que o necessário, vale o §0 abaixo; as seções 3–5 são dados e fonte, não texto de tela.

## 0. Arco didático e reaproveitamento (decisões fechadas)

- **Gancho (quadro 1):** "A água da torneira deixa crosta na chaleira. Quanto de cálcio e magnésio ela tem?" Dureza em mg/L de CaCO₃.
- **Previsão antes de agir:** antes de titular, tocar na cor esperada no ponto final (vinho → azul) e prever se a dureza da amostra é "mole", "moderada" ou "dura" (faixas da fonte; `[PENDENTE_FONTE]` se não houver). A revelação vem no resultado.
- **Reaproveitar da A-2 (não reinventar):** `bureta.ts`, `erlenmeyer.ts`, `balanca.ts`, `chapa.ts`, `frascoReagente.ts`, `recipienteResiduo.ts`, `quadroParede.ts`, fluxo de gotas/torneira (`fluxoBureta`), gesto de arrastar resíduo. Química pronta em `src/lib/analitica-volumetria-complexacao.ts` (`alfa4Edta`, `constanteCondicional`, `curvaTitulacaoEdta`, `durezaMgCaCO3PorLitro`): **ligar, não reescrever**. Não há peça 3D nova obrigatória (pipeta volumétrica e balão de 250 mL vêm de `vidraria.ts`; se faltar a pipeta, criar só ela).
- **Cor é o instrumento:** a viragem vinho → azul precisa ser **visível e lenta** (fundo branco, 1 gota no fim), calculada pelo modelo condicional (`corDoLiquido`), e a lupa mostra Ca²⁺/Mg²⁺ trocando o EBT pelo EDTA.
- **Escopo da cena (DECIDIDO 19/12/2026):** 3 zonas (preparo/balança, titulação, resíduos). **As duas titulações são reais na bancada** com a mesma bureta: (1) padronizar o EDTA com CaCO₃ (1 réplica), (2) medir a dureza da amostra. A concentração padronizada do aluno é a usada na 2ª; o modo demonstração faz as duas.
- **Resultado × realidade:** dureza medida × verdadeira (erro %) e classificação da água; "Na vida real": a Portaria de potabilidade e a dureza de águas brasileiras só entram com fonte (`[PENDENTE_FONTE]`).
- **Erros prioritários (4):** sem tampão pH 10 · padrão de Ca²⁺ sem Mg-EDTA (viragem precoce) · excesso de NH₃/pH alto · passar do ponto final por titular rápido. Cada um altera a curva/cor e a conta.
- **Tela:** instrução ≤ 1 linha por etapa (`DICA_3D`), contas em popover (`n(EDTA)=c·V`, `mg/L = n·M·1000/V`), nenhum campo de digitar.

---

## 1. Objetivo didático

Preparar e padronizar uma solução titulante de EDTA ($\text{Na}_2\text{H}_2\text{Y}\cdot 2\text{H}_2\text{O}$) frente ao padrão primário carbonato de cálcio ($\text{CaCO}_3$), e determinar a **dureza total** de amostras de água (expressa em $\text{mg L}^{-1}$ equivalentes de $\text{CaCO}_3$) por titulação complexométrica tamponada em $\text{pH } 10{,}0$ com o indicador metalocrômico **Negro de Eriocromo T (EBT)**. O estudante compreende por que o $\text{pH}$ controla a fração $\alpha_4$ e a constante condicional $K'_{MY}$, por que o complexo $[\text{MgIn}]^-$ é indispensável para um ponto final nítido mesmo quando predomina $\text{Ca}^{2+}$, e como a concentração de $\text{NH}_3$ livre do tampão atua como ligante auxiliar competitivo ($\alpha_M$).

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 2 (Química Analítica):** **M3** (`atividade-e-equilibrios` — força iônica e equilíbrios simultâneos) e **M8** (`volumetria-complexacao` — modelo condicional $K''_{MY} = \alpha_4 \alpha_M K_{MY}$, curvas $\text{pM} \times V_{\text{EDTA}}$ e dureza).
- **Módulos da Trilha 1 (Química Inorgânica):** **M12** (`equilibrio-em-complexos` — efeito quelato hexadentado do EDTA, constante de formação global $\beta$).
- **Ligação direta com `/equipamentos`:**
  - [`/equipamentos/phmetro-e-eletrodo-vidro`](/equipamentos/phmetro-e-eletrodo-vidro): conferência/preparo do tampão $\text{NH}_3/\text{NH}_4\text{Cl}$ em $\text{pH } 10{,}0$ com eletrodo combinado de vidro (ou alerta sobre erro alcalino acima de $\text{pH } 10{,}5$).
- **Peças 3D genéricas reutilizadas (código em `src/lab/cena/*.ts`; dimensões e normas em `src/data/lab/pecas-*.json`; já construídas nas bancadas 2–4):** `balanca.ts`, `bureta.ts` ($25\text{ mL}$ / $50\text{ mL}$ Classe A), `erlenmeyer.ts` ($250\text{ mL}$), `chapa.ts` (aquecimento controlado na dissolução ácida do $\text{CaCO}_3$ + agitação magnética), `frascoReagente.ts` (frasco de polietileno para armazenar EDTA, evitando lixiviação de $\text{Ca}^{2+}/\text{Mg}^{2+}$ do vidro) e `recipienteResiduo.ts` (bombonas GHS).

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Equilíbrios químicos e mecanismo de viragem

1. **Dissolução do padrão primário $\text{CaCO}_3$ em meio ácido mínimo (antes da padronização):**
   $$\text{CaCO}_3(\text{s}) + 2\,\text{H}_3\text{O}^+(\text{aq}) \longrightarrow \text{Ca}^{2+}(\text{aq}) + \text{CO}_2(\text{g})\uparrow + 3\,\text{H}_2\text{O}(\text{l})$$
   - Ebulição suave expulsa $\text{CO}_2$ dissolvido antes da diluição em balão volumétrico; uso de $\text{CaCO}_3$ como padrão primário confirmado em **Skoog-Fund8**, Cap. 17, Seção 17D.7, p. 487.

2. **Reação de complexação $1:1$ em $\text{pH } 10{,}0$ (predomínio de $\text{HY}^{3-}$):**
   $$\text{M}^{2+}(\text{aq}) + \text{HY}^{3-}(\text{aq}) \rightleftharpoons [\text{MY}]^{2-}(\text{aq}) + \text{H}^+(\text{aq}) \qquad (\text{M}^{2+} = \text{Ca}^{2+},\ \text{Mg}^{2+})$$
   - A geração estequiométrica de $\text{H}^+$ exige tamponamento em $\text{pH } 10{,}0$ com $\text{NH}_3/\text{NH}_4^+$, evitando queda de $\alpha_4$ ao longo da titulação.

3. **Sequência de complexação e troca no indicador Negro de Eriocromo T (EBT):**
   - Como $K_{\text{CaY}} > K_{\text{MgY}}$, o EDTA complexa primeiro todo o $\text{Ca}^{2+}$ livre e, por último, o $\text{Mg}^{2+}$.
   - Antes do ponto de equivalência, o pequeno teor de $\text{Mg}^{2+}$ (nativo ou adicionado como $\text{MgY}^{2-}$ / $\text{MgCl}_2$) mantém o indicador ligado na forma vermelha/vinho $[\text{MgIn}]^-$. No primeiro leve excesso de EDTA, ocorre o deslocamento para a forma azul pura $\text{HIn}^{2-}$ (**Skoog-Fund8**, Cap. 17, Seção 17D.6, p. 484–485; Seção 17D.9, p. 489–490):
   $$[\text{MgIn}]^-(\text{vinho}) + \text{HY}^{3-}(\text{incolor}) \longrightarrow [\text{MgY}]^{2-}(\text{incolor}) + \text{HIn}^{2-}(\text{azul})$$

### 3.2. Constantes físico-químicas verificadas

| Parâmetro | Valor conferido | Fonte conferida no acervo |
|---|---|---|
| Dissociação ácida do EDTA ($K_1, K_2, K_3, K_4$) | $K_1 = 1{,}02\times 10^{-2}$; $K_2 = 2{,}14\times 10^{-3}$; $K_3 = 6{,}92\times 10^{-7}$; $K_4 = 5{,}50\times 10^{-11}$ | **Skoog-Fund8**, Cap. 17, Seção 17D.1, p. 466 |
| Fração totalmente desprotonada $\alpha_4(\text{pH } 10{,}0)$ | $\alpha_4 = 0{,}35$ (em $\text{pH } 9{,}0$: $5{,}21\times 10^{-2}$; em $\text{pH } 11{,}0$: $0{,}85$) | **Skoog-Fund8**, Cap. 17, Tab. p. 472 |
| $\log K_{\text{CaY}}$ e $K_{\text{CaY}}$ ($20\,^\circ\text{C},\ \mu = 0{,}1$) | $\log K_{\text{CaY}} = 10{,}70$ ($K_{\text{CaY}} = 5{,}0\times 10^{10}$) | **Skoog-Fund8**, Cap. 17, Tab. 17.3, p. 470 |
| $\log K_{\text{MgY}}$ e $K_{\text{MgY}}$ ($20\,^\circ\text{C},\ \mu = 0{,}1$) | $\log K_{\text{MgY}} = 8{,}69$ ($K_{\text{MgY}} = 4{,}9\times 10^8$) | **Skoog-Fund8**, Cap. 17, Tab. 17.3, p. 470 |
| $\log K_{\text{AlY}}$ e $\log K_{\text{Fe(III)Y}}$ ($20\,^\circ\text{C},\ \mu = 0{,}1$) | $\log K_{\text{AlY}} = 16{,}13$; $\log K_{\text{Fe(III)Y}} = 25{,}1$ | **Skoog-Fund8**, Cap. 17, Tab. 17.3, p. 470 |
| Negro de Eriocromo T: $K_2$ ácido ($\text{H}_2\text{In}^- \rightleftharpoons \text{HIn}^{2-}$) e $K_3$ ($\text{HIn}^{2-} \rightleftharpoons \text{In}^{3-}$) | $5\times 10^{-7}$ (vermelho $\to$ azul) e $2{,}8\times 10^{-12}$ (azul $\to$ alaranjado) | **Skoog-Fund8**, Cap. 17, Seção 17D.6, p. 484 |
| Constantes metal–EBT ($K_f$) | $K_f(\text{MgIn}^-) = 1{,}0\times 10^7$ ($\text{pMg}_{\text{trans}} = 5{,}4 \pm 1{,}0$ em $\text{pH } 10$); $K_f(\text{CaIn}^-) = 2{,}5\times 10^5$ ($\text{pCa}_{\text{trans}} = 3{,}8 \pm 1{,}0$) | **Skoog-Fund8**, Cap. 17, Exemplo 17.5, p. 485 |
| Umidade em excesso no $\text{Na}_2\text{H}_2\text{Y}\cdot 2\text{H}_2\text{O}$ | $\approx 0{,}3\%$ acima da estequiometria em condições atmosféricas normais (ou secagem a $80\,^\circ\text{C}$ / ácido livre $\text{H}_4\text{Y}$ a $130\text{–}145\,^\circ\text{C}$) | **Skoog-Fund8**, Cap. 17, p. 467 |
| Protocolo completo da Seção 37E (massas de $\text{Na}_2\text{H}_2\text{Y}\cdot 2\text{H}_2\text{O}$ e $\text{CaCO}_3$, volumes de tampão $\text{NH}_3/\text{NH}_4\text{Cl}$ e alíquota de água) | `[PENDENTE_FONTE]` *(Seção 37E do Skoog-Fund8 está apenas no CD-ROM; conferir também APHA Standard Methods 2340 C antes de fixar volumes finais no JSON)* | **Skoog-Fund8**, Seção 37F `[PENDENTE_FONTE]` |

- **Motor matemático a reutilizar/ligar:** `alfa4Edta`, `constanteCondicional`, `curvaTitulacaoEdta` e `durezaMgCaCO3PorLitro` (previstos em `docs/contratos/analitica-volumetria-complexacao-contrato.md`).

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Fórmula | Papel experimental | Perigos / GHS *(códigos H a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| Sal dissódico de EDTA di-hidratado ($\approx 0{,}01\text{ mol L}^{-1}$) | $\text{Na}_2\text{H}_2\text{Y}\cdot 2\text{H}_2\text{O}$ | Agente titulante hexadentado armazenado em polietileno | Irritante ocular/respiratório leve em pó; quelante persistente em efluentes `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso com Quelantes / Sais Orgânicos Diluídos):** evitar descarte concentrado com metais pesados; após verificação de ausência de metais tóxicos, seguir rota institucional |
| Carbonato de cálcio (padrão primário) | $\text{CaCO}_3$ | Padrão primário para padronização do EDTA (p. 487) | Baixa toxicidade (poeira irritante leve) `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Salino Neutro):** solução titulada de $\text{[CaY]}^{2-}$ em pH ajustado |
| Ácido clorídrico diluído ($\text{HCl}$) | $\text{HCl}$ | Dissolução do $\text{CaCO}_3$ antes da padronização | Corrosivo; vapores irritantes às vias aéreas `[PENDENTE_FONTE: PubChem]` | Neutralizado durante preparo/ajuste de pH; sobras ácidas vão para **Bombona B (Ácidos Aquosos)** para neutralização controlada |
| Tampão amoniacal ($\text{pH } 10{,}0$: $\text{NH}_3\text{(aq)} / \text{NH}_4\text{Cl}$) | $\text{NH}_3 / \text{NH}_4\text{Cl}$ | Fixar $\text{pH } 10{,}0$ ($\alpha_4 = 0{,}35$) e evitar precipitação de $\text{Mg(OH)}_2$ | $\text{NH}_3(\text{aq})$ corrosiva, tóxica para organismos aquáticos e de odor pungente (manipular na capela) `[PENDENTE_FONTE: PubChem]` | **Bombona C (Soluções Amoniacais / Alcalinas):** armazenar tampado e neutralizar sob exaustão antes do tratamento institucional |
| Negro de Eriocromo T (EBT) ou Calmagita (em trietanolamina/metanol ou mistura sólida com $\text{NaCl}$) | $\text{C}_{20}\text{H}_{12}\text{N}_3\text{NaO}_7\text{S}$ | Indicador metalocrômico (vinho $\to$ azul puro); EBT sofre lenta oxidação/decomposição em solução aquosa, ao contrário da Calmagita (p. 485–486) | Irritante ocular; se preparado em metanol/trietanolamina, solvente inflamável/tóxico `[PENDENTE_FONTE: PubChem]` | Sobras de solução indicadora orgânica vão para **Bombona D (Orgânicos/Corantes)**; alíquotas tituladas com 2 gotas seguem com o resíduo amoniacal neutralizado |
| Cloreto de magnésio ($\text{MgCl}_2$) ou $\text{Mg-EDTA}$ ($\text{Na}_2[\text{MgY}]$) | $\text{MgCl}_2 \cdot 6\text{H}_2\text{O}$ | Garantir $\text{Mg}^{2+}$ suficiente para viragem nítida do EBT na padronização com $\text{CaCO}_3$ (p. 486–487, 490) | Baixa toxicidade em traços `[PENDENTE_FONTE: PubChem]` | Descarte em **Bombona A/C** após neutralização |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Reagentes e Capela:** balança analítica ($0{,}1\text{ mg}$), frasco de $\text{CaCO}_3$ seco, frasco de $\text{Na}_2\text{H}_2\text{Y}\cdot 2\text{H}_2\text{O}$, **capela de exaustão** com frasco do tampão $\text{NH}_3/\text{NH}_4\text{Cl}$ ($\text{pH } 10{,}0$), frasco conta-gotas de EBT (ou mistura sólida) e frasco de $\text{Mg-EDTA}$ auxiliar.
2. **Zona 2 — Preparo e Padronização:** béquer com chapa aquecedora (dissolução do $\text{CaCO}_3$ + $\text{HCl}$ e expulsão de $\text{CO}_2$), balão volumétrico de $250\text{ mL}$ (ISO 1042) e frasco de **polietileno** para guardar o EDTA padronizado.
3. **Zona 3 — Titulação e pH:** suporte + bureta Classe A de $25\text{ mL}$ (torneira de PTFE), agitador magnético, Erlenmeyer de $250\text{ mL}$ (fundo branco para contraste da viragem vinho $\to$ azul), pHmetro genérico para checar $\text{pH } 10{,}0$ do tampão e amostras de água (ex.: água mineral, água de torneira e água dura simulada).
4. **Zona 4 — Resíduos:** bombonas rotuladas GHS (Amoniacal/Aquoso, Ácido, Orgânico/Corantes) + papel indicador.
5. **4 Quadros na parede (clicáveis):** (I) Curva $\alpha_4(\text{pH})$ e estrutura hexadentada do $\text{[CaY]}^{2-}$; (II) Mecanismo da viragem $[\text{MgIn}]^- \to \text{HIn}^{2-}$; (III) Efeito de $\text{NH}_3$ em excesso achatando o salto de $\text{pMg}$; (IV) Conversão de volume para $\text{mg L}^{-1}\text{ de CaCO}_3$.

### 5.2. Fluxograma e ações por objeto

1. **Preparar e padronizar o EDTA:** pesar $\text{CaCO}_3$ na balança, dissolver em $\text{HCl}$ mínimo com aquecimento brando na chapa para eliminar $\text{CO}_2$, transferir quantitativamente para balão volumétrico de $250\text{ mL}$ e avolumar até o menisco. Transferir alíquota para o Erlenmeyer, adicionar tampão $\text{pH } 10{,}0$ na capela, traço de $\text{Mg-EDTA}$ (quando titular apenas $\text{Ca}^{2+}$) e EBT, e titular na bureta até o **azul puro** sem vestígio arroxeado.
2. **Medir a dureza da amostra de água:** pipetar alíquota da água-amostra com pipeta volumétrica Classe A para o Erlenmeyer, adicionar tampão $\text{NH}_3/\text{NH}_4\text{Cl}$ ($\text{pH } 10{,}0$) na capela e indicador EBT (a solução torna-se **vermelho-vinho** pela formação de $[\text{MgIn}]^-$).
3. **Titular girando a torneira da bureta:** gotejar EDTA sob agitação magnética até o desaparecimento total da tonalidade vinho/violeta e estabilização do **azul puro** ($\text{HIn}^{2-}$), registrando o volume com $2$ casas decimais (tolerância $\pm 0{,}03\text{ mL}$ em bureta $25\text{ mL}$).
4. **Converter para $\text{mg L}^{-1}$ de $\text{CaCO}_3$:** abrir o *popover* de cálculo na etapa e verificar a dureza total equivalente ($M_{\text{CaCO}_3} = 100{,}09\text{ g mol}^{-1}$).
5. **Segregação de resíduos:** neutralizar o meio amoniacal na capela e arrastar os recipientes às bombonas GHS corretas.

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Esquecer de adicionar o tampão $\text{pH } 10{,}0$ (titular em pH $\sim 6\text{–}7$):** $\alpha_4$ cai para $4{,}8\times 10^{-4}$ (pH 7), $K'_{\text{MgY}}$ despenca e o EBT fica vermelho/alaranjado em pH baixo (ou não vira para azul nítido). *Consequência:* ausência de ponto final definido; mensagem e dica para checar o pHmetro.
2. **Titular padrão puro de $\text{Ca}^{2+}$ com EBT sem $\text{Mg-EDTA}$ auxiliar:** como $K_f(\text{CaIn}^-) = 2{,}5\times 10^5$ é $40\times$ menor que $K_f(\text{MgIn}^-)$, o indicador muda de cor **muito antes** do ponto de equivalência, gerando viragem arrastada e erro negativo (Skoog p. 485–487).
3. **Excesso exagerado de tampão $\text{NH}_3/\text{NH}_4\text{Cl}$ ou $\text{pH} > 10{,}5$:** excesso de $\text{NH}_3$ complexa o $\text{Mg}^{2+}$ (reduzindo $\alpha_M$) e achata o salto; $\text{pH} > 10{,}5$ pode precipitar $\text{Mg(OH)}_2$ ou $\text{CaCO}_3$ e converter $\text{HIn}^{2-}$ azul em $\text{In}^{3-}$ alaranjado.
4. **Guardar o EDTA padronizado em frasco de vidro comum ou titular rápido demais perto do PE:** a troca lenta entre $[\text{MgIn}]^-$ e EDTA perto do ponto final exige gotejamento lento sob agitação; se titular rápido demais, passa para além do PE sem perceber que o azul já estabilizara.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa, legenda narrada, passo a passo, `erro < 5%` no cálculo de dureza da amostra simulada.
- **Lupa molecular (presa ao Erlenmeyer, dirigida pelo modelo condicional de M8):** mostra o sítio metálico no instante da viragem — o quelante hexadentado $\text{Y}^{4-}$/$\text{HY}^{3-}$ envolvendo $\text{Ca}^{2+}$ e depois deslocando $\text{Mg}^{2+}$ do ligante aromático EBT ($\text{[MgIn]}^-$ vinho $\to$ $[\text{MgY}]^{2-}$ octaédrico incolor $+$ $\text{HIn}^{2-}$ azul livre em $\text{pH } 10{,}0$). Inclui um botão discreto para inspecionar o **zoom 3D** da geometria hexadentada de $[\text{Ca(EDTA)}]^{2-}$ / $[\text{Mg(EDTA)}]^{2-}$ e aviso de escala molecular.

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Teoria — Por que $\text{pH } 10{,}0$ e não $\text{pH } 5{,}0$?):** *O que acontece com a titulação de $\text{Ca}^{2+}/\text{Mg}^{2+}$ se você tentar titular a água em $\text{pH } 5{,}0$?*
   - **Previsão por toque (3 cenários):** (A) Em $\text{pH } 5{,}0$, $\alpha_4 = 3{,}54\times 10^{-7}$ reduz $K'_{\text{MgY}}$ para $\sim 1{,}7\times 10^2$, inviabilizando qualquer salto de $\text{pMg}$ e mantendo o EBT protonado ($\text{H}_2\text{In}^-$ vermelho); (B) A reação fica ainda mais quantitativa porque há mais prótons para catalisar o EDTA; (C) Apenas o cálcio precipita como $\text{Ca(OH)}_2$.
   - **Revelação:** confirma (A) citando os valores de $\alpha_4$ (Tab. p. 472) e o critério $K'_{MY} \ge 10^6$.
2. **Cartão 2 (Metodologia — Papel do $\text{Mg}^{2+}$ no EBT):** *Por que, na padronização com $\text{CaCO}_3$ puro, adiciona-se traço de $\text{Mg-EDTA}$ ao titulante ou ao tampão?*
   - **Previsão por toque (2 cenários):** (A) Porque $[\text{CaIn}]^-$ é pouco estável ($K_f = 2{,}5\times 10^5$) e descora antes do PE, enquanto $[\text{MgIn}]^-$ ($K_f = 1{,}0\times 10^7$) garante mudança nítida exatamente após todo o $\text{Ca}^{2+}$ ser complexado; (B) Porque o magnésio aumenta a solubilidade do $\text{CaCO}_3$.
   - **Revelação:** confirma (A) com base no Exemplo 17.5 e Seção 17D.7 (p. 485–487).
3. **Cartão 3 (Metodologia — Mascaramento/interferentes reais):** *Se uma amostra de água contiver traços de $\text{Fe}^{3+}$ ou $\text{Al}^{3+}$, eles bloqueiam o indicador EBT mesmo após adição de EDTA. Por quê?*
   - **Previsão por toque (2 cenários):** (A) Porque formam complexos com o indicador mais inertes/estáveis ou precipitam hidróxidos em $\text{pH } 10$, exigindo agente mascarante (ex.: trietanolamina/$\text{F}^-$); (B) Porque oxidam o EDTA instantaneamente.
   - **Revelação:** confirma (A) ligando às constantes da Tab. 17.3 ($\log K_{\text{Fe(III)Y}} = 25{,}1$) e Seção 17D.8 (p. 488).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "volumetria-complexacao",
    "enunciado": "Uma amostra de água mineral com volume de 50,00 mL foi tamponada a pH 10,0 e titulada com solução padrão de EDTA 0,01250 mol L⁻¹ usando Negro de Eriocromo T, consumindo exatamente 18,40 mL até a viragem para azul puro. Considerando M(CaCO₃) = 100,09 g mol⁻¹, qual é a dureza total dessa água expressa em mg L⁻¹ de CaCO₃?",
    "alternativas": [
      {
        "texto": "460,4 mg L⁻¹ de CaCO₃",
        "correta": true,
        "porque": "Correta: n(EDTA) = 0,01250 mol L⁻¹ × 0,01840 L = 2,300 × 10⁻⁴ mol; pela estequiometria 1:1 com M²⁺ equivalente a CaCO₃, a massa equivalente em 50,00 mL (0,05000 L) é 2,300 × 10⁻⁴ × 100,09 g = 23,02 mg, o que corresponde a 23,02 mg / 0,05000 L = 460,4 mg L⁻¹."
      },
      {
        "texto": "23,02 mg L⁻¹ de CaCO₃",
        "correta": false,
        "porque": "Incorreta: 23,02 mg é a massa absoluta equivalente de CaCO₃ presente na alíquota de 50,00 mL, faltando dividir pelo volume da amostra em litros (0,05000 L)."
      },
      {
        "texto": "920,8 mg L⁻¹ de CaCO₃",
        "correta": false,
        "porque": "Incorreta: esse valor aplica erroneamente uma estequiometria 2:1 entre cátion divalente e EDTA, esquecendo que o EDTA é hexadentado e complexa Ca²⁺ e Mg²⁺ sempre na razão molar 1:1."
      },
      {
        "texto": "161,1 mg L⁻¹ de CaCO₃",
        "correta": false,
        "porque": "Incorreta: resulta de multiplicar indevidamente o volume gasto pela fração α₄(pH 10) = 0,35; o tampão garante a quantitatividade da reação 1:1, logo toda a concentração analítica de EDTA reage estequiometricamente com M²⁺."
      }
    ],
    "dicas": [
      "Calcule primeiro o número de mols de EDTA consumidos (c_EDTA × V_EDTA em litros).",
      "Lembre que a estequiometria M²⁺ : EDTA : CaCO₃ equivalente é 1 : 1 : 1.",
      "Converta a massa equivalente em miligramas e divida pelo volume da amostra em litros (0,05000 L)."
    ],
    "resolucao": "n(M²⁺) = n(EDTA) = 0,01250 × 0,01840 = 2,300 × 10⁻⁴ mol. Massa equivalente de CaCO₃ = 2,300 × 10⁻⁴ mol × 100,09 g mol⁻¹ = 0,02302 g = 23,02 mg em 0,05000 L, logo Dureza = 23,02 / 0,05000 = 460,4 mg L⁻¹ de CaCO₃ (Skoog-Fund8, Cap. 17, Seção 17D.9, p. 489–490).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 17, Seção 17D.9, p. 489–490"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "volumetria-complexacao",
    "enunciado": "Sabendo que para o EDTA a pH 10,0 a fração α₄ = 0,35 e que para Ca²⁺ (log K_CaY = 10,70) e Mg²⁺ (log K_MgY = 8,69) as constantes de formação com o indicador Negro de Eriocromo T (EBT) são K_f(CaIn⁻) = 2,5 × 10⁵ e K_f(MgIn⁻) = 1,0 × 10⁷, explique por que uma solução contendo exclusivamente Ca²⁺ não apresenta ponto final visual satisfatório com EBT sem adição prévia de MgY²⁻.",
    "alternativas": [
      {
        "texto": "Porque Ca²⁺ forma com o EDTA um complexo menos estável que o de Mg²⁺, permitindo que o Mg²⁺ livre permaneça ligado ao indicador após o ponto de equivalência.",
        "correta": false,
        "porque": "Incorreta: a relação é exatamente inversa — log K_CaY (10,70) é duas ordens de grandeza maior que log K_MgY (8,69), portanto Ca²⁺ é complexado pelo EDTA antes de Mg²⁺."
      },
      {
        "texto": "Porque a constante de formação de CaIn⁻ é 40 vezes menor que a de MgIn⁻, fazendo o complexo CaIn⁻ dissociar-se prematuramente para HIn²⁻ azul bem antes de todo o Ca²⁺ ser titulado pelo EDTA.",
        "correta": true,
        "porque": "Correta: conforme Skoog (Exemplo 17.5, p. 485), em pH 10 a faixa de transição para Ca²⁺ ocorre em pCa = 3,8 ± 1,0 (concentração ainda alta de Ca²⁺ livre), causando viragem gradual e precoce antes do ponto de equivalência; com traço de MgY²⁻, o Ca²⁺ desloca Mg²⁺ primeiro e o EDTA só desloca [MgIn]⁻ no final real da titulação."
      },
      {
        "texto": "Porque o indicador Negro de Eriocromo T encontra-se na forma laranja In³⁻ em pH 10,0, não reagindo com Ca²⁺ nesse pH.",
        "correta": false,
        "porque": "Incorreta: como K₃ do EBT é 2,8 × 10⁻¹² (pK₃ ≈ 11,55), em pH 10,0 a espécie livre predominante é HIn²⁻ (azul), e não In³⁻ (alaranjada)."
      },
      {
        "texto": "Porque em pH 10,0 o tampão de amônia forma o complexo [Ca(NH₃)₆]²⁺ muito estável, impedindo o Ca²⁺ de reagir com o EDTA.",
        "correta": false,
        "porque": "Incorreta: íons alcalino-terrosos como Ca²⁺ formam complexos extremamente fracos (desprezíveis) com NH₃, ao contrário de metais de transição como Cu²⁺ ou Zn²⁺."
      }
    ],
    "dicas": [
      "Compare os valores numéricos de K_f(CaIn⁻) = 2,5 × 10⁵ e K_f(MgIn⁻) = 1,0 × 10⁷.",
      "Pense em qual concentração livre de metal (pCa ou pMg) a razão [MIn⁻]/[HIn²⁻] muda de 10 para 0,1 em pH 10.",
      "Compare K_CaY (5,0 × 10¹⁰) e K_MgY (4,9 × 10⁸) para entender a ordem de reação ao adicionar MgY²⁻."
    ],
    "resolucao": "Como K_f(CaIn⁻) = 2,5 × 10⁵ é 40 vezes menor que K_f(MgIn⁻) = 1,0 × 10⁷, o complexo CaIn⁻ já se converte em HIn²⁻ (azul) em pCa ≈ 3,8, muito antes do salto no PE. Ao introduzir uma pequena quantidade de MgY²⁻, o Ca²⁺ desloca Mg²⁺ para formar CaY²⁻ e mantém [MgIn]⁻ vinho até o último íon Ca²⁺ reagir, garantindo salto nítido em pMg ≈ 5,4 (Skoog-Fund8, Cap. 17, p. 485–487).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 17, Exemplo 17.5 e Seção 17D.7, p. 485–487"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "volumetria-complexacao",
    "enunciado": "Na padronização de uma solução de EDTA com padrão primário de CaCO₃, um estudante preparou o tampão amoniacal sem controlar adequadamente a razão NH₃/NH₄⁺, deixando o pH do Erlenmeyer em 12,2. Além de eventual risco de precipitação de Mg(OH)₂ em amostras reais, qual mudança visual ocorre diretamente no indicador Negro de Eriocromo T livre após o ponto de equivalência nesse pH elevado?",
    "alternativas": [
      {
        "texto": "O indicador livre desprotona-se de HIn²⁻ (azul) para In³⁻ (alaranjado), comprometendo o contraste em relação à forma complexada vermelha.",
        "correta": true,
        "porque": "Correta: para EBT, K₂ (HIn²⁻ ⇌ In³⁻ + H⁺) vale 2,8 × 10⁻¹² (pK ≈ 11,55); em pH 12,2 predomina a espécie totalmente desprotonada In³⁻ de cor alaranjada, muito próxima visualmente ao vermelho dos complexos metálicos."
      },
      {
        "texto": "O indicador livre protona-se para H₂In⁻ (vermelho), mantendo a solução vermelha indefinidamente.",
        "correta": false,
        "porque": "Incorreta: a forma H₂In⁻ domina em meio ácido (abaixo de pH ~6,3, pois K₁ = 5 × 10⁻⁷), não em pH 12,2."
      },
      {
        "texto": "A fração α₄ do EDTA cai para próximo de zero em pH 12,2, impedindo a formação de CaY²⁻.",
        "correta": false,
        "porque": "Incorreta: em pH 12,0, α₄ atinge 0,98 (Tabela p. 472), favorecendo ao máximo a forma Y⁴⁻; o problema em pH 12,2 é a desprotonação do indicador e a precipitação de hidróxidos, não falta de α₄."
      },
      {
        "texto": "O complexo CaY²⁻ torna-se azul intenso porque o EDTA passa a atuar como ligante octadentado.",
        "correta": false,
        "porque": "Incorreta: os quelatos de Ca²⁺ e Mg²⁺ com EDTA são incolores (cátions de camada fechada sem transições d–d no visível) e o EDTA tem no máximo seis sítios coordenantes (hexadentado)."
      }
    ],
    "dicas": [
      "Observe as duas constantes de dissociação ácida do Negro de Eriocromo T na Seção 17D.6 (5 × 10⁻⁷ e 2,8 × 10⁻¹²).",
      "Calcule em torno de qual pH ocorre a transição azul (HIn²⁻) → alaranjado (In³⁻).",
      "Compare a cor do indicador livre em pH 12,2 com a cor do complexo metal–indicador antes do PE."
    ],
    "resolucao": "Pelo equilíbrio HIn²⁻ (azul) + H₂O ⇌ In³⁻ (alaranjado) + H₃O⁺ com K = 2,8 × 10⁻¹² (pK ≈ 11,55), elevar o pH para 12,2 converte a maior parte do indicador livre na espécie alaranjada In³⁻, eliminando o contraste nítido vinho → azul desejado em pH 10,0 (Skoog-Fund8, Cap. 17, p. 484).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 17, Seção 17D.6, p. 484 e Tab. p. 472"},
    "revisao": "ia"
  }
]
```
