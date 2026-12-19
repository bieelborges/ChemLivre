# Briefing de Bancada O-3: Condensação Aldólica Cruzada (Dibenzalacetona), CCD e Análise Espectroscópica

> **Contrato obrigatório:** `docs/briefings/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/aldolica-cruzada` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

---

## 1. Objetivo didático

Executar uma dupla condensação aldólica cruzada (reação de Claisen–Schmidt) entre **benzaldeído** (componente carbonílico sem hidrogênios $\alpha$, aceptor eletrofílico) e **propanona/acetona** (doador de enolato em razão estequiométrica $2:1$) em meio básico hidroetanólico para obter a **(1*E*,4*E*)-1,5-difenilpenta-1,4-dien-3-ona** (dibenzalacetona). O estudante investiga o controle quimiosseletivo que evita misturas estatísticas de 4 produtos, a desidratação espontânea da $\beta$-hidroxicetona impulsionada pela conjugação estendida ($\text{Ar–C=C–C(=O)–C=C–Ar}$), o acompanhamento reacional por CCD, a recristalização com medida de ponto de fusão e a confirmação espectroscópica da geometria (*E,E*) por $^1\text{H}$-RMN ($^3J_{\text{trans}} \approx 16\text{ Hz}$) e UV-Vis (cor amarela).

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 4 (Química Orgânica):** **M11** (`aldeidos-e-cetonas-adicao-nucleofilica` — adição nucleofílica à carbonila de aldeído aromático), **M14** (`enoles-enolatos-e-alquilacao-alfa` — formação reversível do enolato da acetona com $\text{NaOH}$), **M15** (`condensacoes-carbonilicas-e-michael` — condensação aldólica mista e desidratação de aldóis a enonas conjugadas, **McMurry-7** Seções 23.3 e 23.5, p. 882–886; **Bruice-3** Seções 13.5–13.7, p. 468–472), **M18** (`elucidacao-uv-iv-e-espectrometria-de-massas` — efeito batocrômico da conjugação estendida no UV-Vis, **McMurry-7** p. 502–503) e **M19** (`elucidacao-rmn-1h-e-13c` — acoplamento vicinal *trans* em alcenos).
- **Ligação direta com `/equipamentos`:**
  - [`/equipamentos/rmn-supercondutor`](/equipamentos/rmn-supercondutor): inspeção do tubo de $5\text{ mm}$ ($\text{CDCl}_3$) na sonda supercondutora do espectrômetro FT-RMN (**Skoog-Inst5**, Cap. 19 Seção 19C, p. 419–424) ao analisar o espectro simulado/conferido da dibenzalacetona isolada.
- **Peças 3D genéricas reutilizadas (`src/data/lab/`):** `balanca.ts`, `chapa.ts` (agitador magnético à temperatura ambiente e aquecimento controlado para recristalização), `erlenmeyer.ts`, `funilBuchner.ts` + kitassato, `frascoReagente.ts`, `recipienteResiduo.ts`.
- **Peças específicas/compartilhadas:** pipetas/seringa de adição controlada (para adicionar a mistura benzaldeído/acetona em duas etapas ou gota a gota), cuba de CCD + UV ($254\text{ nm}$), aparelho de ponto de fusão e tubo de RMN de $5\text{ mm}$ com tampa para ponte com `/equipamentos/rmn-supercondutor`.

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Equações químicas e controle mecanístico

1. **Formação reversível do enolato da propanona e 1ª adição aldólica:**
   $$\text{CH}_3\text{COCH}_3 + \text{OH}^- \rightleftharpoons \text{CH}_3\text{COCH}_2^- + \text{H}_2\text{O}$$
   $$\text{C}_6\text{H}_5\text{CHO} + \text{CH}_3\text{COCH}_2^- \xrightarrow{\text{H}_2\text{O}} \text{C}_6\text{H}_5\text{CH(OH)CH}_2\text{COCH}_3 + \text{OH}^-$$
   - A desidratação subsequente (via $E1cB$ sobre o enolato da $\beta$-hidroxicetona, **McMurry-7** p. 882–883; **Bruice-3** p. 471) gera a **benzalacetona** ($\text{C}_6\text{H}_5\text{CH=CHCOCH}_3$), que ainda possui três hidrogênios $\alpha$ ácidos no grupo metila terminal.

2. **Segunda condensação (formação da dibenzalacetona):**
   $$\text{C}_6\text{H}_5\text{CH=CHCOCH}_3 + \text{C}_6\text{H}_5\text{CHO} \xrightarrow{\text{NaOH / EtOH–H}_2\text{O}} (\text{C}_6\text{H}_5\text{CH=CH})_2\text{CO} + \text{H}_2\text{O}$$
   - **Estequiometria global:** $2\,\text{C}_6\text{H}_5\text{CHO} + \text{CH}_3\text{COCH}_3 \longrightarrow \text{C}_{17}\text{H}_{14}\text{O} + 2\,\text{H}_2\text{O}$.
   - **Por que o benzaldeído não condensa consigo mesmo?** Por não possuir hidrogênios $\alpha$ à carbonila, é incapaz de formar enolato e atua exclusivamente como eletrófilo (**McMurry-7**, Seção 23.5, p. 885; **Bruice-3**, Seção 13.7, p. 471–472).
   - **Por que a reação para na forma (*E,E*) conjugada e precipita?** O produto dienônico estendido torna-se insolúvel na mistura hidroetanólica à medida que se forma, deslocando o equilíbrio por precipitação de sólidos amarelo-limão; a preferência pela dupla ligação *trans* (*E*) minimiza a repulsão estérica entre o anel fenila e o grupo acila/vinila no estado de transição da eliminação $E1cB$.

### 3.2. Constantes físico-químicas verificadas

| Espécie | Fórmula e massa molar | Propriedades físicas conferidas | Fonte conferida |
|---|---|---|---|
| Benzaldeído | $\text{C}_7\text{H}_6\text{O}$, $106{,}122\text{ g mol}^{-1}$ | Líquido incolor (amarela ao oxidar ao ar para ácido benzoico); PE $178{,}7\,^\circ\text{C}$; $d = 1{,}0401\text{ g cm}^{-3}$ ($25\,^\circ\text{C}$) | **CRC-Org** #585 |
| Propanona (acetona) | $\text{C}_3\text{H}_6\text{O}$, $58{,}08\text{ g mol}^{-1}$ | Líquido volátil; $pK_a = 19{,}3$ | **McMurry-7**, Ap. B, p. A-9 *(massa molar e densidade/PE exatos a confirmar no CRC-Org `[PENDENTE_FONTE]`)* |
| Dibenzalacetona ($1,5$-difenil-$1,4$-pentadien-$3$-ona) | $\text{C}_{17}\text{H}_{14}\text{O}$, $234{,}292\text{ g mol}^{-1}$ | Placas/folhetos amarelos (em acetona/AcOEt); PF anotado como $100{,}0\,^\circ\text{C}$ (dec.) no registro **CRC-Org** #4507 *(atenção: forma cristalina trans,trans pura em sínteses clássicas apresenta PF $\approx 110\text{–}112\,^\circ\text{C}$ — marcar `[PENDENTE_FONTE]` para conferir fonte primária Organic Syntheses / polimorfismo antes de travar intervalo no JSON)* | **CRC-Org** #4507; `[PENDENTE_FONTE]` |
| Benzalacetona (subproduto intermediário $1:1$) | $\text{C}_{10}\text{H}_{10}\text{O}$, $146{,}19\text{ g mol}^{-1}$ | Intermediário monocondensado caso falte benzaldeído ou tempo reacional | `[PENDENTE_FONTE: conferir CRC-Org PF e $R_f$ comparativo]` |
| Protocolo quantitativo exato (volumes de benzaldeído, acetona, $\text{NaOH}$ e $\text{EtOH}$, tempo de agitação) e deslocamentos químicos exatos $^1\text{H}$-RMN ($\delta$ e $^3J_{\text{HH}}$ em $\text{CDCl}_3$) | — | `[PENDENTE_FONTE: conferir Organic Syntheses / literatura primária e SDBS antes de gravar JSON]` | `[PENDENTE_FONTE]` |

- **Modelo matemático da bancada (`src/lib/organica-aldolica-cruzada.ts`, a criar na construção):** modela a razão estequiométrica real $n_{\text{benzaldeído}} / n_{\text{acetona}}$ inserida pelo aluno: se a razão for $\approx 2{,}0$, gera dibenzalacetona (*E,E*) majoritária; se houver excesso de acetona (razão $\approx 1:1$ ou menor), acumula **benzalacetona** ($1:1$, visível como segunda mancha na CCD, depressão acentuada do PF e sinal metílico $\text{CH}_3\text{CO–}$ em $\sim 2{,}3\text{ ppm}$ no $^1\text{H}$-RMN!); se houver benzaldeído velho oxidado (contendo ácido benzoico), parte da base $\text{NaOH}$ é neutralizada e o rendimento cai.

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente / Solvente | Papel experimental | Perigos / GHS *(códigos H exatos a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|
| Benzaldeído (recém-destilado / livre de ácido benzoico) | Eletrófilo aromático sem H-$\alpha$ | Nocivo se ingerido; irritante cutâneo/ocular; oxida facilmente ao ar `[PENDENTE_FONTE: PubChem]` | **Bombona B (Orgânicos Não Halogenados)** para sobras ou extratos |
| Acetona (propanona) | Doador nucleofílico de enolato | Líquido e vapor altamente inflamáveis; irritação ocular grave `[PENDENTE_FONTE: PubChem]` | **Bombona B (Orgânicos Não Halogenados)** |
| Hidróxido de sódio ($\text{NaOH(aq)}$) + Etanol | Catalisador básico e cossolvente hidroetanólico | Base corrosiva + etanol inflamável `[PENDENTE_FONTE: PubChem]` | Filtrado hidroalcoólico alcalino: neutralizar até $\text{pH } 6\text{–}8$ antes de segregar em **Bombona A/B** conforme teor alcoólico |
| Acetato de etila / Hexano (eluente de CCD e recristalização) | Fase móvel de CCD e purificação | Altamente inflamáveis `[PENDENTE_FONTE: PubChem]` | **Bombona B (Orgânicos Não Halogenados)** |
| Clorofórmio deuterado ($\text{CDCl}_3$, apenas simulado na etapa de RMN) | Solvente padrão para espectroscopia de $^1\text{H}$-RMN | Tóxico por inalação; suspeito carcinogênico `[PENDENTE_FONTE: PubChem]` | **Bombona C (Orgânicos Halogenados)** |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Preparo e Reação (Agitador Magnético):** frasco de $\text{NaOH}$ em água/etanol gelado, Erlenmeyer de $125\text{ mL}$ sobre agitador magnético (sem aquecimento excessivo — $20\text{–}25\,^\circ\text{C}$!), benzaldeído, acetona e pipeta/funil de adição lenta.
2. **Zona 2 — Precipitação, Filtração e Recristalização:** funil de Büchner + kitassato (os cristais amarelos devem ser lavados com água fria até o filtrado sair neutro no papel indicador, removendo $\text{NaOH}$ residual!), placa de aquecimento para recristalização em acetato de etila/etanol.
3. **Zona 3 — Análise (CCD, Ponto de Fusão e Ponte RMN):** cuba cromatográfica de CCD + UV ($254\text{ nm}$), aparelho de ponto de fusão e estação de preparo de tubo de RMN de $5\text{ mm}$ com visualizador de espectro $^1\text{H}$-RMN (dubletos vinílicos *trans* $J \approx 16\text{ Hz}$) e botão para [`/equipamentos/rmn-supercondutor`](/equipamentos/rmn-supercondutor).
4. **Zona 4 — Estação de Resíduos:** bombonas rotuladas (Aquoso Ácido-Base, Orgânico Não Halogenado, Orgânico Halogenado para $\text{CDCl}_3$).
5. **4 Quadros na parede (clicáveis para ampliar):** (I) Mecanismo da dupla condensação aldólica cruzada (enolato + desidratação $E1cB$); (II) Estequiometria $2:1$ e por que benzaldeído não auto-condensa; (III) UV-Vis e a cor amarela pela extensão da conjugação $\pi$; (IV) Leitura dos dubletos *trans* ($^3J \approx 16\text{ Hz}$) no $^1\text{H}$-RMN.

### 5.2. Fluxograma e ações por objeto

1. **Preparar a solução básica hidroetanólica:** medir água, etanol e $\text{NaOH}$ no Erlenmeyer sob agitação magnética e resfriar até $20\text{–}25\,^\circ\text{C}$ (evitar aquecimento excessivo que volatiliza a acetona!).
2. **Medir benzaldeído e acetona na razão $2:1$:** checar no *popover* de estequiometria o cálculo de mols a partir de massa/volume e densidade ($d_{\text{benzaldeído}} = 1{,}040\text{ g cm}^{-3}$).
3. **Adicionar os reagentes lentamente sob agitação:** acompanhar o aparecimento gradual de turvação e precipitado amarelo intenso de dibenzalacetona ao longo de 15–30 min simulados, monitorando o consumo de benzaldeído por alíquota na **CCD** (padrão benzaldeído vs meio reacional).
4. **Filtrar a vácuo e lavar até pH neutro:** recolher os cristais amarelos no Büchner, lavar com água gelada e testar o gotejamento com papel indicador universal até $\text{pH } \sim 7$ (remoção completa de $\text{NaOH}$).
5. **Recristalizar e secar:** recristalizar o sólido bruto em etanol/acetato de etila, filtrar, secar e pesar o rendimento final.
6. **Confirmar estrutura e pureza (CCD, PF e $^1\text{H}$-RMN) + segregar resíduos:** checar mancha única na CCD, medir o PF no capilar, inspecionar os sinais vinílicos *trans* no espectro de $^1\text{H}$-RMN (com opção *"Ver espectrômetro por dentro"* $\to$ `/equipamentos/rmn-supercondutor`) e arrastar cada resíduo para a bombona correta.

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Usar razão $1:1$ (ou excesso de acetona) em vez de $2:1$ benzaldeído : acetona:** forma-se mistura com **benzalacetona** (monoaduto $1:1$ oleoso/baixo PF), aparecendo duas manchas na CCD, queda drástica do PF e aparecimento do pico singleto $\text{–COCH}_3$ no $^1\text{H}$-RMN. *Dica:* ajustar a razão molar para $2{,}0$ equivalentes de benzaldeído por $1{,}0$ de acetona.
2. **Aquecer o meio reacional aberto acima de $55\,^\circ\text{C}$ logo no início:** a acetona (ponto de ebulição baixo) evapora parcialmente antes de reagir, desbalanceando a estequiometria e reduzindo o rendimento, além de favorecer condensações secundárias.
3. **Esquecer de lavar os cristais no Büchner até pH neutro:** o sólido fica contaminado com $\text{NaOH}$, escurecendo/decompondo no aquecimento do ponto de fusão e corroendo a coluna/placa.
4. **Utilizar benzaldeído velho oxidado (com cristais brancos de ácido benzoico no gargalo):** o ácido benzoico neutraliza o catalisador $\text{NaOH}$, paralisando a formação do enolato.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa ($0{,}5\times / 1\times / 2\times$, pausar, passo a passo, legenda narrada). Critério de aceite: produto único na CCD, rendimento coerente e espectro de $^1\text{H}$-RMN sem sinal de benzalacetona ou benzaldeído livre ($\text{CHO}$ em $\sim 10\text{ ppm}$).
- **Lupa molecular (presa ao Erlenmeyer):** exibe o enolato planar da acetona atacando a carbonila do benzaldeído (sem H-$\alpha$), a eliminação $E1cB$ da hidroxila gerando a primeira ligação dupla *trans* conjugada e o segundo ciclo até a dibenzalacetona amarelo-limão com $\pi$ deslocalizado em toda a extensão da molécula.

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Teoria — Por que não paramos na $\beta$-hidroxicetona?):** *Diferente de algumas adições aldólicas a baixa temperatura, a reação entre benzaldeído e acetona à temperatura ambiente elimina água espontaneamente formando a dienona $\alpha,\beta$-insaturada. Qual força motriz explica essa desidratação imediata?*
   - **Previsão por toque:** (A) A formação da dupla ligação C=C estabelece conjugação estendida entre o anel aromático e a carbonila, estabilizando termodinamicamente o produto insaturado; (B) A água é um nucleófilo mais forte que o hidróxido; (C) O enolato não consegue perder próton na etapa final.
   - **Revelação:** confirma (A) citando **Bruice-3** p. 472 e **McMurry-7** p. 882–883.
2. **Cartão 2 (Metodologia — Escolha do par reagente):** *Por que a síntese cruzada usando benzaldeído e acetona produz majoritariamente um único esqueleto carbonado, ao passo que misturar etanal e propanal em $\text{NaOH}$ gera uma mistura de 4 aldóis?*
   - **Previsão por toque:** (A) Porque o benzaldeído não possui hidrogênios $\alpha$ e não forma enolato, atuando apenas como eletrófilo, enquanto etanal e propanal ambos têm H-$\alpha$ e formam dois enolatos distintos; (B) Porque aldeídos aromáticos nunca sofrem ataque nucleofílico.
   - **Revelação:** confirma (A) citando **McMurry-7** p. 885–886.
3. **Cartão 3 (Teoria — Cor e espectroscopia):** *Tanto o benzaldeído quanto a acetona são líquidos incolores, mas a dibenzalacetona forma cristais amarelos intensos. O que mudou na estrutura eletrônica?*
   - **Previsão por toque:** (A) A conjugação contínua de 15 ligações $\pi$/anéis aromáticos reduz a diferença de energia $\text{HOMO–LUMO}$, deslocando $\lambda_{\text{máx}}$ para comprimentos de onda maiores (efeito batocrômico) na borda do visível (violeta/azul absorvido $\Rightarrow$ cor complementar amarela); (B) O grupo $\text{Na}^+$ ficou coordenado na rede cristalina.
   - **Revelação:** confirma (A) conectando com **McMurry-7** p. 502–503.

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "id": "bancada-o3-q01",
    "tipo": "multipla",
    "modulo": "condensacoes-carbonilicas-e-michael",
    "enunciado": "Na preparação da dibenzalacetona (234,29 g mol⁻¹) a partir de benzaldeído (106,12 g mol⁻¹; d = 1,040 g cm⁻³) e propanona (58,08 g mol⁻¹) em meio de NaOH/etanol-água, um estudante empregou exatamente 0,040 mol de benzaldeído e 0,040 mol de propanona (razão molar 1:1) em vez da razão recomendada de 2:1. Qual é a consequência química mais provável observada na CCD e no espectro de ¹H-RMN do material bruto?",
    "alternativas": [
      {
        "texto": "Formação substancial do monoaduto benzalacetona (1:1), detectável por uma segunda mancha na CCD e pelo aparecimento de um singleto de metila (–COCH₃) no ¹H-RMN, além de menor rendimento e depressão no ponto de fusão da dibenzalacetona.",
        "correta": true,
        "porque": "Correta: a síntese da dibenzalacetona consome 2 mols de benzaldeído para cada 1 mol de propanona; em razão 1:1, o benzaldeído é o reagente limitante (no máximo 0,020 mol de dibenzalacetona se a reação fosse completa, ou mistura estatística entre propanona remanescente, benzalacetona 1:1 e dibenzalacetona), deixando benzalacetona (que preserva o grupo –COCH₃) como contaminante principal."
      },
      {
        "texto": "Formação exclusiva de produtos de autocondensação do benzaldeído consigo mesmo (benzoína e benzila), pois o NaOH promove dimerização de aldeídos aromáticos.",
        "correta": false,
        "porque": "Incorreta: o benzaldeído não possui hidrogênios α para formar enolato; a condensação benzoínica exige catálise específica por íon cianeto (ou carbeno tiazólio) atuando por inversão de polaridade, não ocorrendo com NaOH diluído nas condições da aldólica."
      },
      {
        "texto": "Formação do mesmo rendimento teórico em massa de dibenzalacetona (0,040 mol), pois o etanol do solvente fornece os carbonos faltantes.",
        "correta": false,
        "porque": "Incorreta: o etanol atua como cossolvente (e base conjugada minoritária em equilíbrio), não sendo oxidado a acetaldeído nem incorporado ao esqueleto C₁₇H₁₄O da dibenzalacetona."
      },
      {
        "texto": "Nenhuma reação ocorrerá porque o excesso de propanona protona o enolato formado e paralisa o ataque nucleofílico.",
        "correta": false,
        "porque": "Incorreta: a propanona (pKa = 19,3) é menos ácida que a água/etanol (pKa ~15,7–16,0), portanto o equilíbrio de enolização continua operando normalmente em presença de NaOH, apenas gerando grande proporção do monoaduto 1:1."
      }
    ],
    "dicas": [
      "Escreva a estequiometria balanceada entre benzaldeído e propanona para formar dibenzalacetona (C₁₇H₁₄O).",
      "Compare a estrutura do monoaduto benzalacetona (C₆H₅CH=CHCOCH₃) com a da dibenzalacetona simétrica."
    ],
    "resolucao": "Como cada mol de dibenzalacetona exige 2 mols de benzaldeído e 1 mol de propanona, a razão 1:1 torna o benzaldeído insuficiente para converter todos os grupos α-metílicos, acumulando o intermediário monocondensado benzalacetona (C₆H₅CH=CHCOCH₃), identificável na CCD e pelo sinal metílico no ¹H-RMN (McMurry-7, p. 885; Bruice-3, p. 471–472; CRC-Org #585, #4507).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 885; Bruice-3, p. 471–472; CRC-Org #585, #4507"},
    "revisao": "ia"
  }
]
```
