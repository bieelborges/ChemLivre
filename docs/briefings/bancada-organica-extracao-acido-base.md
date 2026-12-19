# Briefing de Bancada O-1: Extração Líquido-Líquido Ácido-Base, Recristalização e Ponto de Fusão

> **Contrato obrigatório:** `docs/briefings/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/extracao-acido-base` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

---

## 1. Objetivo didático

Separar quantitativamente uma mistura sólida ternária composta por um **ácido carboxílico** (ácido benzoico), uma **base nitrogenada aromática fraca** (4-nitroanilina) e um **composto aromático neutro** (naftaleno) por extração líquido-líquido reativa em funil de separação. O estudante manipula o deslocamento de equilíbrios ácido–base (Henderson–Hasselbalch) para transferir seletivamente espécies neutras (solúveis na fase orgânica) em sais iônicos hidrossolúveis (transferidos à fase aquosa), recupera os sólidos por reacidificação/basificação e evaporação do solvente, acompanha a pureza por cromatografia em camada delgada (CCD) e confirma a identidade pelo ponto de fusão (PF).

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 4 (Química Orgânica):** **M1+M2** (`organica-01-estrutura-e-ressonancia` — escala $pK_a$, razão $[\text{A}^-]/[\text{HA}]$ por Henderson–Hasselbalch e forças intermoleculares), **M10** (`alcoois-fenois-eteres-e-epoxidos` — comparação opcional de separação ácido carboxílico × fenol usando $\text{NaHCO}_3$ vs $\text{NaOH}$, **McMurry-7** p. 605), **M13** (`aminas-diazonio-e-heterociclos` — basicidade reduzida de arilaminas por ressonância e efeito do grupo $-\text{NO}_2$, **McMurry-7** p. 924).
- **Módulos das Trilhas 2 e 3 (Analítica e Instrumental):** **Analítica M19** (`preparo-e-teoria-cromatografica` — partição líquido-líquido e coeficiente de distribuição $D$) e **Analítica M21** (CCD, fator de retenção $R_f$).
- **Peças 3D genéricas reutilizadas (`src/data/lab/`):** `balanca.ts`, `chapa.ts` (banho de gelo e aquecimento suave na recristalização/evaporação), `funilBuchner.ts` + kitassato, `erlenmeyer.ts`, `frascoReagente.ts` e `recipienteResiduo.ts` (3 bombonas GHS).
- **Peças 3D novas compartilháveis:** `funilSeparacao.ts` (funil de separação de $125\text{ mL}$ / $250\text{ mL}$ em vidro borossilicato, rolha esmerilhada/PP e torneira de PTFE sobre anel metálico em suporte universal), câmara de CCD com capilar e lâmpada UV ($254\text{ nm}$), e aparelho genérico de ponto de fusão com tubo capilar e lupa óptica.

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Equilíbrios químicos da separação reativa

1. **Extração da fração ácida (fase aquosa básica):**
   $$\text{C}_6\text{H}_5\text{CO}_2\text{H}(\text{org}) + \text{HCO}_3^-(\text{aq}) \longrightarrow \text{C}_6\text{H}_5\text{CO}_2^-(\text{aq}) + \text{H}_2\text{O}(\text{l}) + \text{CO}_2(\text{g})$$
   - *Ponto crítico de bancada:* a liberação de $\text{CO}_2(\text{g})$ exige **alívio frequente de pressão** pela torneira do funil invertido apontado para dentro da capela!
   - Recuperação por precipitação ácida: $\text{C}_6\text{H}_5\text{CO}_2^-(\text{aq}) + \text{H}_3\text{O}^+(\text{aq}) \longrightarrow \text{C}_6\text{H}_5\text{CO}_2\text{H}(\text{s})\downarrow + \text{H}_2\text{O}(\text{l})$.

2. **Extração da fração básica (fase aquosa ácida):**
   $$\text{O}_2\text{N–C}_6\text{H}_4\text{–NH}_2(\text{org}) + \text{H}_3\text{O}^+(\text{aq}) \rightleftharpoons \text{O}_2\text{N–C}_6\text{H}_4\text{–NH}_3^+(\text{aq}) + \text{H}_2\text{O}(\text{l})$$
   - Como o grupo $-\text{NO}_2$ em posição *para* retira elétrons por ressonância e indução, o ácido conjugado da 4-nitroanilina tem $pK_a = 1{,}02$ (**CRC-84**, PDF p. 1245), exigindo solução de $\text{HCl}$ suficientemente ácida ($\text{pH} \ll 1$, ex.: $\text{HCl}\ 3\text{ a }6\text{ mol L}^{-1}$) para protonação quantitativa (diferente da anilina simples, cujo ácido conjugado tem $pK_a = 4{,}87$).
   - Recuperação por neutralização alcalina sob resfriamento: $\text{ArNH}_3^+(\text{aq}) + \text{OH}^-(\text{aq}) \longrightarrow \text{ArNH}_2(\text{s})\downarrow + \text{H}_2\text{O}(\text{l})$.

3. **Fração neutra remanescente na fase orgânica:**
   - O naftaleno ($\text{C}_{10}\text{H}_8$) não possui grupos ionizáveis em faixa aquosa de $\text{pH } 0\text{ a }14$, permanecendo na fase orgânica (acetato de etila ou diclorometano) após secagem com agente dessecante anidro ($\text{Na}_2\text{SO}_4$ ou $\text{MgSO}_4$) e remoção do solvente.

### 3.2. Constantes físico-químicas verificadas

| Espécie | Fórmula e massa molar | $pK_a$ ($25\,^\circ\text{C}$, $\text{H}_2\text{O}$) | Ponto de fusão / ebulição | Fonte conferida |
|---|---|---|---|---|
| Ácido benzoico | $\text{C}_7\text{H}_6\text{O}_2$, $122{,}122\text{ g mol}^{-1}$ | $4{,}204$ | PF $122{,}340\,^\circ\text{C}$; PE $250{,}2\,^\circ\text{C}$ | **CRC-Org** #712; **CRC-84** PDF p. 1247 |
| 4-Nitroanilina | $\text{C}_6\text{H}_6\text{N}_2\text{O}_2$, $138{,}124\text{ g mol}^{-1}$ | $1{,}02$ *(ác. conjugado $\text{ArNH}_3^+$)* | PF $147{,}7\,^\circ\text{C}$; cristais amarelo-pálidos | **CRC-Org** #8036; **CRC-84** PDF p. 1245 |
| Naftaleno | $\text{C}_{10}\text{H}_8$, $128{,}171\text{ g mol}^{-1}$ | Não ionizável | PF $80{,}22\,^\circ\text{C}$; PE $218{,}0\,^\circ\text{C}$ | **CRC-Org** #7928 |
| Anilina *(referência comparativa)* | $\text{C}_6\text{H}_7\text{N}$, $93{,}127\text{ g mol}^{-1}$ | $4{,}87$ *(ác. conjugado $\text{PhNH}_3^+$)* | Líquido à temp. ambiente | **CRC-84** PDF p. 1246 |
| Densidade dos solventes de extração (acetato de etila $0{,}902\text{ g cm}^{-3}$ vs diclorometano $1{,}326\text{ g cm}^{-3}$) e massas/volumes exatos da mistura ternária | — | — | `[PENDENTE_FONTE: conferir densidades exatas no CRC-Org e protocolo quantitativo em fonte primária antes de gerar JSON]` | `[PENDENTE_FONTE]` |

- **Modelo matemático da bancada (`src/lib/organica-extracao.ts`, a criar na construção):** calcula a fração protonada/desprotonada via Henderson–Hasselbalch ($\alpha_0, \alpha_1$), simula múltiplos estágios de extração ($q^n$ de **Skoog-Fund8** Cap. 30), calcula o rendimento gravimétrico de cada componente e modela o alargamento/depressão do ponto de fusão proporcional à contaminação residual (pureza $< 95\% \Rightarrow$ faixa de fusão mais larga e inferior ao valor de referência).

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente / Solvente | Papel experimental | Perigos / GHS *(códigos H exatos a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|
| Mistura ternária (ácido benzoico, 4-nitroanilina, naftaleno) | Amostra sólida inicial a fracionar | 4-nitroanilina tóxica/alerta ambiental; naftaleno inflamável/nocivo; ácido benzoico irritante `[PENDENTE_FONTE: PubChem]` | **Bombona B (Orgânicos Não Halogenados)** para frações sólidas/etanólicas residuais |
| Solvente orgânico extrator (preferir **acetato de etila** — fase superior — por menor toxicidade, ou **diclorometano** — fase inferior) | Dissolver a mistura e manter espécies neutras | Inflamável / irritante (AcOEt) ou nocivo por inalação/suspeito carcinogênico (DCM) `[PENDENTE_FONTE: PubChem]` | **Bombona B (Não Halogenados)** para AcOEt; **Bombona C (Orgânicos Halogenados)** se DCM |
| $\text{NaHCO}_3\text{(aq)}$ ($5\text{–}10\%$) | Base fraca para extrair o ácido carboxílico (sem desprotonar eventuais fenóis) | Baixo risco; libera $\text{CO}_2(\text{g})$ sob pressão no funil `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Ácido-Base):** neutralizar pH $6\text{–}8$ antes do descarte |
| $\text{HCl(aq)}$ ($3\text{–}6\text{ mol L}^{-1}$) | Extrair a 4-nitroanilina e reacidificar o benzoato | Corrosivo; vapores irritantes `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Ácido-Base):** neutralizar controladamente |
| $\text{NaOH(aq)}$ ($2\text{–}6\text{ mol L}^{-1}$) | Basificar o extrato ácido para precipitar a 4-nitroanilina | Corrosivo para pele e olhos `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Ácido-Base):** neutralizar até pH $6\text{–}8$ |
| $\text{Na}_2\text{SO}_4$ anidro | Remover água residual da fase orgânica | Irritante ocular leve `[PENDENTE_FONTE: PubChem]` | Resíduo sólido inorgânico contaminado com solvente (secar em capela antes da segregação) |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Pesagem e Dissolução:** balança analítica ($0{,}1\text{ mg}$), frasco da amostra ternária, béquer/Erlenmeyer, frasco de acetato de etila (ou DCM) sob capela.
2. **Zona 2 — Estação de Extração (Funil de Separação):** suporte universal com anel, funil de separação de $125\text{ mL}$ (com duas camadas visíveis com menisco nítido, cor amarelada na camada contendo 4-nitroanilina!), frascos de $\text{NaHCO}_3\text{(aq)}$, $\text{HCl(aq)}$, $\text{NaOH(aq)}$ e béqueres rotulados *"Fase Aquosa 1 (Benzoato)"*, *"Fase Aquosa 2 (4-Nitroanilínio)"* e *"Fase Orgânica (Naftaleno)"*.
3. **Zona 3 — Precipitação, Filtração, CCD e Ponto de Fusão:** banho de gelo na chapa, funil de Büchner + kitassato, cuba de CCD + lâmpada UV ($254\text{ nm}$), aparelho de ponto de fusão com capilares.
4. **Zona 4 — Estação de Resíduos:** 3 bombonas rotuladas com pictogramas GHS (Aquoso Ácido-Base, Orgânico Não Halogenado e Orgânico Halogenado) + papel indicador de pH.
5. **4 Quadros na parede (clicáveis para ampliar):** (I) Fluxograma de partição ácido–base com valores de $pK_a$; (II) Qual camada fica em cima? ($d_{\text{AcOEt}} < d_{\text{H}_2\text{O}} < d_{\text{DCM}}$); (III) Despressurização segura do funil ao usar $\text{NaHCO}_3$; (IV) Depressão e alargamento do PF por impurezas + cálculo de $R_f$ na CCD.

### 5.2. Fluxograma e ações por objeto

> Fórmulas de rendimento, Henderson–Hasselbalch e $R_f$ abrem como *popovers* ao tocar na caixa do fluxograma.

1. **Pesar e dissolver a mistura:** pesar a mistura ternária na balança analítica, transferir para o funil de separação (torneira fechada!) e dissolver no solvente orgânico escolhido.
2. **Extrair o ácido benzoico com $\text{NaHCO}_3\text{(aq)}$:** adicionar a solução de bicarbonato, fechar a rolha, **inverter o funil e abrir a torneira para aliviar o $\text{CO}_2$**, agitar suavemente com despressurizações periódicas, recolocar no suporte, remover a rolha, esperar a separação das fases (verificando a densidade do solvente!) e drenar a fase aquosa para o béquer 1 (repetir 2× para maior recuperação).
3. **Extrair a 4-nitroanilina com $\text{HCl(aq)}$:** repetir o procedimento de extração sobre a fase orgânica remanescente usando $\text{HCl}$ aquoso concentrado o bastante ($pK_a = 1{,}02$), notando o desaparecimento gradual da cor amarela da fase orgânica ao transferir a amina protonada para o béquer 2.
4. **Secar e isolar o naftaleno (fase orgânica):** transferir a fase orgânica para um Erlenmeyer limpo, adicionar $\text{Na}_2\text{SO}_4$ anidro até a solução ficar límpida e não haver aglomerados úmidos, decantar e evaporar o solvente em banho-maria controlado na capela.
5. **Recuperar ácido benzoico e 4-nitroanilina:** em banho de gelo, acidificar o béquer 1 com $\text{HCl}$ (checando $\text{pH} < 2$ no papel indicador) até precipitar o ácido benzoico branco; basificar o béquer 2 com $\text{NaOH}$ (checando $\text{pH} > 10$) até precipitar a 4-nitroanilina amarela; filtrar ambos a vácuo no Büchner, lavar com água gelada e secar.
6. **Analisar pureza e identidade (CCD + Ponto de Fusão) e segregar resíduos:** aplicar os 3 sólidos isolados e os padrões puros na placa de CCD, revelar sob UV ($254\text{ nm}$) conferindo $R_f$ único, medir o PF nos capilares e arrastar os líquidos residuais para as bombonas corretas após checar o pH.

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Esquecer a rolha fechada ao drenar a fase inferior:** forma-se vácuo interno no funil, o escoamento para ou suga ar pela ponta misturando as camadas. *Dica:* retirar a rolha superior antes de abrir a torneira.
2. **Não aliviar a pressão do $\text{CO}_2$ após adicionar $\text{NaHCO}_3$:** a pressão sobe no funil e expele a rolha/líquido na animação com aviso de segurança imediato. *Dica:* inverter e ventilar com a ponta voltada para o fundo da capela logo após os primeiros movimentos.
3. **Descartar a camada errada por confundir densidade:** se o aluno escolher acetato de etila ($d < 1$) mas drenar a camada inferior achando que é a orgânica (como no diclorometano), perde todo o naftaleno para o descarte. *Dica:* testar 1 gota da fase em água ou comparar as densidades no Quadro II.
4. **Acidificar/basificar de forma incompleta ou usar $\text{HCl}$ diluído demais para a 4-nitroanilina:** rendimento cai drasticamente e o ponto de fusão cai/alarga por contaminação cruzada visível na placa de CCD (duas manchas).

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa ($0{,}5\times / 1\times / 2\times$, pausar, passo a passo, legenda narrada explicando por que cada espécie migra de fase). Critério de aceite: recuperação $> 80\%$ dos 3 sólidos com pureza $> 95\%$ na CCD.
- **Lupa molecular (presa ao funil de separação):** mostra moléculas neutras apolares ($\text{C}_{10}\text{H}_8$, $\text{ArCO}_2\text{H}$, $\text{ArNH}_2$) na fase orgânica e a transferência física através da interface líquido–líquido assim que o próton é removido ou adicionado, exibindo os íons hidratados ($\text{ArCO}_2^-$ ou $\text{ArNH}_3^+$) cercados por moléculas de água na fase aquosa (com aviso explícito de escala).

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Teoria — Ordem das extrações e seletividade):** *Se a mistura contivesse um fenol (como 2-naftol, $pK_a \approx 10$) junto ao ácido benzoico ($pK_a = 4{,}20$), por que iniciamos a extração com $\text{NaHCO}_3\text{(aq)}$ em vez de $\text{NaOH(aq)}$?*
   - **Previsão por toque:** (A) Porque $\text{NaHCO}_3$ desprotona apenas o ácido carboxílico mais forte ($pK_a \sim 4$), deixando o fenol ($pK_a \sim 10$) neutro na fase orgânica; (B) Porque $\text{NaOH}$ precipita o naftaleno; (C) Porque $\text{NaHCO}_3$ é mais básico que $\text{NaOH}$.
   - **Revelação:** confirma (A) citando **McMurry-7** p. 605 e comparando com o $pK_a$ de $\text{H}_2\text{CO}_3$ ($\approx 6{,}3$).
2. **Cartão 2 (Metodologia — Escolha da acidez para a 4-nitroanilina):** *Por que a extração da 4-nitroanilina exige $\text{HCl}$ bem mais concentrado ($\text{pH} < 0$) do que uma extração de anilina comum?*
   - **Previsão por toque:** (A) Porque o grupo $-\text{NO}_2$ desestabiliza o íon anilínio protonado e reduz $pK_a(\text{BH}^+)$ de $4{,}87$ para $1{,}02$; (B) Porque o nitrogênio do grupo $-\text{NO}_2$ é protonado primeiro.
   - **Revelação:** confirma (A) usando Henderson–Hasselbalch com os dados do **CRC-84** (PDF p. 1245–1246).
3. **Cartão 3 (Metodologia — Secagem da fase orgânica):** *O que acontece na etapa de evaporação e ponto de fusão se o estudante pular a adição de $\text{Na}_2\text{SO}_4$ anidro?*
   - **Previsão por toque:** (A) Água residual retida na fase orgânica dificulta a evaporação e deprime/alarga a faixa de fusão do sólido isolado; (B) O $\text{Na}_2\text{SO}_4$ reage covalentemente com o naftaleno.
   - **Revelação:** confirma (A).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "id": "bancada-o1-q01",
    "tipo": "multipla",
    "modulo": "organica-01-estrutura-e-ressonancia",
    "enunciado": "Uma mistura sólida contendo ácido benzoico (pKa = 4,20), 4-clorofenol (pKa = 9,41, CRC-84) e bifenila (neutro) foi dissolvida em acetato de etila (d = 0,902 g cm⁻³). Para isolar seletivamente apenas o ácido benzoico na primeira extração aquosa, mantendo o 4-clorofenol e a bifenila na fase orgânica, qual solução extratora deve ser empregada e em qual camada do funil estará o benzoato?",
    "alternativas": [
      {
        "texto": "Solução aquosa de NaHCO₃; o benzoato de sódio permanecerá na camada inferior do funil.",
        "correta": true,
        "porque": "Correta: o ácido conjugado de HCO₃⁻ é H₂CO₃ (pKa ≈ 6,3), que é mais fraco que o ácido benzoico (pKa = 4,20, ΔpKa > +2), garantindo desprotonação seletiva do ácido carboxílico sem converter significativamente o 4-clorofenol (pKa = 9,41). Como o acetato de etila (d < 1) é menos denso que a água, a fase aquosa contendo o benzoato fica na camada inferior."
      },
      {
        "texto": "Solução aquosa de NaOH 2 mol L⁻¹; o benzoato permanecerá na camada superior do funil.",
        "correta": false,
        "porque": "Incorreta: NaOH (pKa da água = 15,74) é forte o bastante para desprotonar simultaneamente o ácido benzoico e o 4-clorofenol, frustrando a separação seletiva; além disso, a solução aquosa tem densidade maior que o acetato de etila e ocupa a camada inferior."
      },
      {
        "texto": "Solução aquosa de HCl 3 mol L⁻¹; o ácido benzoico será protonado e migrará para a camada inferior.",
        "correta": false,
        "porque": "Incorreta: ácido benzoico neutro não possui caráter básico suficiente para formar espécie catiônica estável em HCl aquoso e permanece neutro na fase orgânica (camada superior)."
      },
      {
        "texto": "Solução aquosa de NaHCO₃; o benzoato de sódio permanecerá na camada superior porque sais orgânicos são menos densos que ésteres.",
        "correta": false,
        "porque": "Incorreta: o benzoato de sódio dissolve-se na fase aquosa, cuja densidade (> 1,0 g cm⁻³) é maior que a do acetato de etila (~0,90 g cm⁻³), posicionando a fase aquosa embaixo."
      }
    ],
    "dicas": [
      "Compare o pKa do H₂CO₃ (~6,3) com os valores de pKa do ácido benzoico (4,20) e do 4-clorofenol (9,41).",
      "Compare a densidade do acetato de etila (~0,90 g cm⁻³) com a da água (~1,0 g cm⁻³)."
    ],
    "resolucao": "NaHCO₃(aq) desprotona seletivamente o ácido benzoico (pKa = 4,20) sem extrair o 4-clorofenol (pKa = 9,41). Como o acetato de etila é menos denso que a água, a fase aquosa básica com o benzoato de sódio situa-se na camada inferior do funil (McMurry-7, p. 605; CRC-84, PDF p. 1245, 1247).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 605; CRC-84, PDF p. 1245, 1247"},
    "revisao": "ia"
  }
]
```
