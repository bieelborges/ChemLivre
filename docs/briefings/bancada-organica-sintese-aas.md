# Briefing de Bancada O-2: Síntese do Ácido Acetilsalicílico (AAS), Teste com FeCl₃, CCD e FTIR-ATR

> **Contrato obrigatório:** `docs/briefings/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/sintese-aas` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

---

## 1. Objetivo didático

Sintetizar o ácido acetilsalicílico (aspirina) por acetilação do grupo hidroxila fenólico do ácido salicílico com anidrido acético sob catálise ácida, realizar a recristalização para purificação e caracterizar o produto por três técnicas complementares: teste colorimétrico qualitativo com cloreto de ferro(III) ($\text{FeCl}_3$) para detectar ácido salicílico residual, cromatografia em camada delgada (CCD) + ponto de fusão, e espectroscopia no infravermelho por transformada de Fourier com reflexão total atenuada (FTIR-ATR).

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 4 (Química Orgânica):** **M12** (`acidos-carboxilicos-e-derivados-acilicos` — substituição nucleofílica acílica com anidridos de ácido e eficiência atômica na acetilação do ácido salicílico, **McMurry-7** Seção 21.5, p. 807; **Bruice-3** Cap. 11, p. 410–411), **M18** (`elucidacao-uv-iv-e-espectrometria-de-massas` — interpretação das bandas funcionais $\text{O–H}$ e $\text{C=O}$).
- **Módulos da Trilha 3 (Análise Instrumental):** **M16** (`infravermelho-e-raman` — teoria vibracional e amostragem por ATR, **Skoog-Inst5** Caps. 16–17).
- **Ligação direta com `/equipamentos`:**
  - [`/equipamentos/ftir-michelson`](/equipamentos/ftir-michelson): vista explodida do interferômetro de Michelson e cristal ATR (fonte: **Skoog-Inst5**, Cap. 16 Seção 16C, p. 352–357 e Cap. 17 Seção 17B, p. 375–377). Tocar no espectrômetro da bancada abre o botão *"Ver por dentro no catálogo de equipamentos"*.
- **Peças 3D genéricas reutilizadas (`src/data/lab/`):** `balanca.ts`, `chapa.ts` (banho-maria controlado $50\text{–}60\,^\circ\text{C}$ e banho de gelo), `erlenmeyer.ts`, `funilBuchner.ts` + kitassato, `frascoReagente.ts`, `recipienteResiduo.ts`.
- **Peças específicas/compartilhadas:** pipeta graduada/conta-gotas para anidrido acético e ácido catalítico, cuba de CCD + UV ($254\text{ nm}$), aparelho de ponto de fusão e espectrômetro FTIR-ATR de bancada genérico (com braço de pressão sobre o cristal).

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Reação principal e mecanismo

1. **Acetilação catalisada por ácido (Substituição Nucleofílica Acílica):**
   $$\text{C}_6\text{H}_4(\text{OH})(\text{CO}_2\text{H}) + (\text{CH}_3\text{CO})_2\text{O} \xrightarrow{\text{H}^+} \text{C}_6\text{H}_4(\text{OCOCH}_3)(\text{CO}_2\text{H}) + \text{CH}_3\text{CO}_2\text{H}$$
   - O catalisador ácido ($\text{H}_3\text{PO}_4$ concentrado ou gotas de $\text{H}_2\text{SO}_4$) protona um oxigênio carbonílico do anidrido acético, aumentando a eletrofilicidade do carbono acílico frente ao ataque do oxigênio fenólico pouco nucleofílico do ácido salicílico; forma-se um intermediário tetraédrico que expulsa ácido acético como grupo abandonador (**McMurry-7**, p. 789–793, 807).
   - *Por que anidrido acético e não ácido acético puro?* Na escala de reatividade acílica, o anidrido acético tem grupo abandonador muito melhor ($\text{CH}_3\text{CO}_2^-$, $pK_a\text{ do ácido acético} = 4{,}76$) que a hidroxila ($\text{OH}^-$), tornando a acetilação rápida e de alto rendimento sem deslocamento reverso pela água formada.

2. **Reação paralela / erro por umidade:**
   $$(\text{CH}_3\text{CO})_2\text{O} + \text{H}_2\text{O} \longrightarrow 2\,\text{CH}_3\text{CO}_2\text{H}$$
   - Se a vidraria contiver água antes da reação ou se a água gelada for adicionada cedo demais, o anidrido é hidrolisado antes de acetilar o fenol; por outro lado, após o término do aquecimento, adiciona-se água gelada propositalmente para **destruir o excesso de anidrido** e precipitar o AAS pouco solúvel em água fria.

3. **Teste diagnóstico de fenol livre ($\text{FeCl}_3$):**
   - Ácido salicílico possui grupo $\text{–OH}$ fenólico livre (e grupo $\text{–CO}_2\text{H}$ adjacente), coordenando o íon $\text{Fe}^{3+}$ para gerar complexo de transferência de carga de cor **violeta intensa**. O AAS puro, com a hidroxila esterificada, permanece **amarelo-pálido** (cor do reagente $\text{FeCl}_3$).

### 3.2. Constantes físico-químicas verificadas

| Espécie | Fórmula e massa molar | $pK_a$ ($25\,^\circ\text{C}$ salvo nota) | Propriedades físicas | Fonte conferida |
|---|---|---|---|---|
| Ácido salicílico ($2$-hidroxibenzoico) | $\text{C}_7\text{H}_6\text{O}_3$, $138{,}121\text{ g mol}^{-1}$ | $2{,}98$ ($20\,^\circ\text{C}$) | PF $158{,}6\,^\circ\text{C}$; $d = 1{,}443\text{ g cm}^{-3}$; pouco solúvel em $\text{H}_2\text{O}$ fria | **CRC-Org** #5990; **CRC-84** PDF p. 1247 |
| Anidrido acético | $\text{C}_4\text{H}_6\text{O}_3$, $102{,}089\text{ g mol}^{-1}$ | — | Líquido, PF $-73{,}4\,^\circ\text{C}$, PE $139{,}5\,^\circ\text{C}$, $d = 1{,}082\text{ g cm}^{-3}$ ($20\,^\circ\text{C}$) | **CRC-Org** #23 |
| Ácido acetilsalicílico (AAS) | $\text{C}_9\text{H}_8\text{O}_4$, $180{,}158\text{ g mol}^{-1}$ | $3{,}48$ ($25\,^\circ\text{C}$) | PF $136\,^\circ\text{C}$ *(nota: decompõe próximo à fusão conforme velocidade de aquecimento)* | **CRC-Org** #86; **CRC-84** PDF p. 1249 |
| Bandas FTIR-ATR diagnósticas exatas ($\tilde{\nu}$ em $\text{cm}^{-1}$) para AAS vs ácido salicílico e protocolo quantitativo exato (massas/volumes de referência) | — | — | `[PENDENTE_FONTE: conferir espectros/bandas exatas de referência em espectro aberto NIST/Skoog e receita de literatura primária (ex.: Vogel / Organic Syntheses) antes de gerar JSON]` | `[PENDENTE_FONTE]` |

- **Modelo matemático da bancada (`src/lib/organica-sintese-aas.ts`, a criar na construção):** calcula reagente limitante (convertendo volume e densidade do anidrido acético $1{,}082\text{ g cm}^{-3}$ em mols), rendimento teórico e percentual, fração de hidrólise térmica caso o aluno aqueça acima de $70\text{–}80\,^\circ\text{C}$ ou recristalize fervendo em água por tempo excessivo (hidrólise reversa do éster gerando ácido salicílico, que acende o teste de $\text{FeCl}_3$ e altera o espectro IV!), e gera a curva FTIR-ATR sintética ponderada pela fração molar $\text{AAS} : \text{ácido salicílico}$.

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Papel experimental | Perigos / GHS *(códigos H exatos a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|
| Ácido salicílico | Substrato fenólico (reagente limitante típico) | Nocivo se ingerido; risco de lesão ocular grave `[PENDENTE_FONTE: PubChem]` | Sólido residual / filtrado aquoso ácido após reação neutralizado na **Bombona A** |
| Anidrido acético | Agente acilante (excesso molar) | Líquido e vapor inflamáveis; corrosivo; lacrimogêneo; reage exotermicamente com água `[PENDENTE_FONTE: PubChem]` | Destruir excesso controlado em água gelada (hidrólise a ácido acético diluído) e neutralizar para **Bombona A** |
| $\text{H}_3\text{PO}_4$ ($85\%$) ou $\text{H}_2\text{SO}_4$ conc. | Catalisador ácido (gotas) | Fortemente corrosivo `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Ácido-Base):** neutralizar até $\text{pH } 6\text{–}8$ |
| Etanol / Água (mistura de recristalização) | Purificação do AAS bruto por diferença de solubilidade a quente/frio | Etanol altamente inflamável `[PENDENTE_FONTE: PubChem]` | **Bombona B (Orgânico Não Halogenado)** para águas-mães etanólicas |
| Solução de $\text{FeCl}_3\text{(aq)}$ ($1\%$) | Teste qualitativo de pureza (fenol livre) | Irritante / corrosivo em solução ácida `[PENDENTE_FONTE: PubChem]` | **Bombona D (Sais Metálicos / Metais de Transição)** — não descartar na pia |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Pesagem e Reação:** balança analítica ($0{,}1\text{ mg}$), Erlenmeyer seco de $125\text{ mL}$, frascos de ácido salicílico, anidrido acético (em capela) e conta-gotas de catalisador ácido, chapa com banho-maria regulável ($50\text{–}60\,^\circ\text{C}$).
2. **Zona 2 — Cristalização, Filtração e Recristalização:** banho de gelo, funil de Büchner + kitassato + pisseta com água gelada, chapa para recristalização rápida em etanol/água.
3. **Zona 3 — Caracterização (Teste $\text{FeCl}_3$, CCD, PF e FTIR-ATR):** estante com 3 tubos de ensaio (padrão ácido salicílico, AAS bruto, AAS recristalizado) + frasco de $\text{FeCl}_3$, cuba de CCD + UV ($254\text{ nm}$), aparelho de ponto de fusão e espectrômetro **FTIR-ATR** com braço de pressão e janela de espectro vivo.
4. **Zona 4 — Estação de Resíduos:** bombonas rotuladas (Aquoso Ácido-Base, Orgânico Não Halogenado, Sais Metálicos $\text{FeCl}_3$).
5. **4 Quadros na parede (clicáveis para ampliar):** (I) Mecanismo da acetilação catalisada por ácido; (II) Cálculo de reagente limitante e rendimento teórico; (III) Química do complexo $\text{Fe}^{3+}$–fenolato vs éster; (IV) Diagnóstico FTIR-ATR e por que o interferômetro de Michelson mede todas as frequências simultaneamente.

### 5.2. Fluxograma e ações por objeto

1. **Pesar o ácido salicílico:** tarar o Erlenmeyer **seco** na balança analítica, transferir a massa alvo e anotar com 4 casas decimais.
2. **Adicionar anidrido acético e catalisador ácido:** medir o volume de anidrido acético na capela, adicionar ao Erlenmeyer seguido de gotas do catalisador ácido, observando o cálculo automático de mols ($n = \rho V / M$) e identificação do reagente limitante.
3. **Aquecer em banho-maria controlado ($50\text{–}60\,^\circ\text{C}$):** acionar a chapa e controlar o termômetro até dissolução completa e término da reação (~15 min simulados).
4. **Hidrólise do excesso de anidrido e filtração do bruto:** resfriar em banho de gelo, adicionar água gelada cuidadosamente para hidrolisar o anidrido restante e precipitar os cristais brancos em agulhas; filtrar a vácuo no Büchner e lavar com água gelada.
5. **Recristalizar e secar:** dissolver o produto bruto no mínimo volume de etanol quente, adicionar água morna até leve turvação e resfriar lentamente até cristalização; filtrar, secar e pesar o produto puro.
6. **Caracterizar e descartar:** testar uma ponta de espátula de cada amostra (salicílico, bruto, recristalizado) com $\text{FeCl}_3$, correr placa de CCD comparativa, medir o ponto de fusão e posicionar cristal seco no **cristal ATR do FTIR** baixando o pino de pressão para comparar os espectros (e segregar resíduos nas bombonas).

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Usar Erlenmeyer molhado antes de adicionar anidrido acético:** parte do anidrido hidrolisa a ácido acético imediatamente com leve aquecimento, deixando ácido salicílico sem reagir (rendimento cai e teste $\text{FeCl}_3$ fica roxo). *Dica:* conferir que a vidraria da reação esteja seca antes da pesagem.
2. **Superaquecer ou ferver o AAS por tempo longo em água durante a recristalização:** o éster acetato sofre hidrólise ácida parcial regenerando ácido salicílico + odor de vinagre (ácido acético), acusando teste positivo no $\text{FeCl}_3$ e queda no PF. *Dica:* aquecer rapidamente sem ebulição prolongada.
3. **Lavar os cristais no Büchner com água quente em vez de gelada:** dissolve parte significativa do produto, derrubando o rendimento percentual.
4. **Não apertar o pino de pressão sobre a amostra no cristal ATR do FTIR:** o feixe evanescente não penetra no cristal sólido e o espectro exibe apenas linha de base ruidosa sem bandas de absorção.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa ($0{,}5\times / 1\times / 2\times$, pausar, passo a passo, legenda narrada). Critério de aceite: AAS recristalizado com teste $\text{FeCl}_3$ negativo, mancha única na CCD e PF concordante com $136\,^\circ\text{C}$.
- **Lupa molecular (no Erlenmeyer e no cristal ATR):** na reação, exibe o ataque nucleofílico da hidroxila fenólica sobre a carbonila protonada do anidrido formando o intermediário tetraédrico; no FTIR-ATR, exibe as vibrações de estiramento assimétrico/simétrico das duas carbonilas do AAS frente ao ácido salicílico.
- **Ponte "Por dentro" no FTIR:** alterna visão de raio X do espectrômetro mostrando a fonte infravermelha, o divisor de feixe, os espelhos fixo/móvel do interferômetro de Michelson e o cristal de diamante/ZnSe do ATR, com link para [`/equipamentos/ftir-michelson`](/equipamentos/ftir-michelson).

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Teoria — Escolha do agente acilante):** *Por que a síntese laboratorial e industrial da aspirina usa anidrido acético em vez de ácido acético glacial diretamente com ácido salicílico?*
   - **Previsão por toque:** (A) Porque na escada de reatividade acílica o anidrido possui melhor grupo abandonador ($\text{CH}_3\text{CO}_2^-$ vs $\text{OH}^-$), tornando a esterificação muito mais rápida e deslocada; (B) Porque o ácido acético não possui grupo carbonila; (C) Porque o anidrido acético impede a protonação do fenol.
   - **Revelação:** confirma (A) citando **McMurry-7** p. 789–793, 807.
2. **Cartão 2 (Metodologia — Controle térmico na recristalização):** *Um estudante recristalizou seu AAS fervendo-o em água por 20 minutos e obteve resultado roxo intenso no teste com $\text{FeCl}_3$. O que aconteceu?*
   - **Previsão por toque:** (A) O calor prolongado promoveu hidrólise da ligação éster do AAS, regenerando ácido salicílico livre; (B) O AAS reagiu com o etanol formando éter dietílico.
   - **Revelação:** confirma (A), apontando o aumento da banda de ácido salicílico na CCD e no FTIR-ATR da bancada.
3. **Cartão 3 (Metodologia — Eficiência atômica):** *Na reação com anidrido acético, qual fração dos átomos do anidrido é incorporada ao produto desejado (aspirina)?*
   - **Previsão por toque:** (A) Apenas metade (um grupo acetila $\text{CH}_3\text{CO–}$), enquanto a outra metade sai como ácido acético; (B) 100% da molécula do anidrido entra na aspirina.
   - **Revelação:** confirma (A) citando **McMurry-7** p. 807.

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "id": "bancada-o2-q01",
    "tipo": "multipla",
    "modulo": "acidos-carboxilicos-e-derivados-acilicos",
    "enunciado": "Na síntese do ácido acetilsalicílico (M = 180,16 g mol⁻¹), um estudante reagiu 2,76 g de ácido salicílico (M = 138,12 g mol⁻¹) com 5,0 mL de anidrido acético (d = 1,082 g cm⁻³; M = 102,09 g mol⁻¹) na presença de gotas de H₃PO₄. Após recristalização, obteve 2,52 g de produto seco cujo teste com FeCl₃ deu coloração amarelo-pálida. Qual é o reagente limitante e o rendimento percentual aproximado obtido?",
    "alternativas": [
      {
        "texto": "O ácido salicílico (0,0200 mol) é o reagente limitante; o rendimento percentual de AAS puro é de aproximadamente 70%.",
        "correta": true,
        "porque": "Correta: n(ácido salicílico) = 2,76 / 138,12 ≈ 0,0200 mol; n(anidrido acético) = (5,0 × 1,082) / 102,09 ≈ 0,0530 mol (em excesso de ~2,65×). A massa teórica de AAS é 0,0200 × 180,16 ≈ 3,60 g, e o rendimento é (2,52 / 3,60) × 100% = 70,0%."
      },
      {
        "texto": "O anidrido acético é o reagente limitante; o rendimento percentual é de aproximadamente 26%.",
        "correta": false,
        "porque": "Incorreta: 5,0 mL de anidrido acético correspondem a 5,41 g (0,0530 mol), mais que o dobro da quantidade estequiométrica necessária (0,0200 mol) na razão 1:1."
      },
      {
        "texto": "O ácido salicílico é o reagente limitante, porém o rendimento real é 91%, calculado diretamente pela razão de massas 2,52 / 2,76.",
        "correta": false,
        "porque": "Incorreta: rendimentos químicos devem ser calculados em base molar (ou comparando a massa obtida à massa teórica do produto AAS, 3,60 g), nunca dividindo a massa do produto pela massa do reagente de partida."
      },
      {
        "texto": "O rendimento não pode ser superior a 50% porque metade do ácido salicílico se converte em ácido acético como subproduto.",
        "correta": false,
        "porque": "Incorreta: quem perde metade de sua estrutura como ácido acético (grupo abandonador) é o anidrido acético em excesso, e não o ácido salicílico, que é integralmente incorporado à molécula do AAS."
      }
    ],
    "dicas": [
      "Converta 2,76 g de ácido salicílico em mols dividindo por 138,12 g mol⁻¹.",
      "Calcule a massa de anidrido acético usando m = d × V e depois divida por 102,09 g mol⁻¹."
    ],
    "resolucao": "n(ác. salicílico) = 2,76 / 138,12 = 0,0200 mol; n(anidrido) = (5,0 × 1,082) / 102,09 = 0,0530 mol. Logo o ácido salicílico é o limitante. m_teórica(AAS) = 0,0200 × 180,16 = 3,603 g; rendimento = (2,52 / 3,603) × 100% ≈ 70,0% (CRC-Org #23, #86, #5990; McMurry-7 p. 807).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 807; CRC-Org #23, #86, #5990"},
    "revisao": "ia"
  }
]
```
