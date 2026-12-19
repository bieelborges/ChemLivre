# Briefing de Bancada B-1: Cinética Enzimática Espectrofotométrica da Fosfatase Alcalina

> **Contrato obrigatório:** `docs/moldes/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/cinetica-enzimatica` · **Estado:** briefing (sem código em `src/`) · **Revisão:** `"revisao": "ia"`

---

## 1. Objetivo didático

Determinar experimentalmente os parâmetros cinéticos de Michaelis–Menten ($K_m$, $V_{\max}$ e $K_m^{\text{ap}}$) da **fosfatase alcalina** acompanhando continuamente, por espectrofotometria visível a $\lambda = 405\text{ nm}$, a hidrólise do substrato cromogênico incolor ***p*-nitrofenilfosfato (pNPP)** em ***p*-nitrofenolato** amarelo e fosfato inorgânico ($\text{HPO}_4^{2-}$). O experimento integra a química de tampões/pH ótimo, a determinação de velocidades iniciais $v_0$ via Lei de Beer ($\mathrm{d}A/\mathrm{d}t = \varepsilon\,b\,v_0$), a construção simultânea da hipérbole $v_0([S])$ e do gráfico duplo-recíproco de Lineweaver–Burk, e a caracterização da **inibição competitiva pelo produto fosfato**.

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 7 (Bioquímica):**
  - [`bioquimica-01-agua-tampoes-aminoacidos`](../contratos/bioquimica-01-agua-tampoes-aminoacidos.md) — tamponamento e dependência da atividade catalítica com o $\text{pH}$ (perfil da fosfatase alcalina em **Lehninger-7**, Fig. 2-22, p. 67).
  - [`bioquimica-03-enzimas-michaelis-menten`](../contratos/bioquimica-03-enzimas-michaelis-menten.md) — dedução de Michaelis–Menten, Lineweaver–Burk e inibição competitiva.
- **Módulos de outras trilhas:**
  - **Química Analítica M2 (`calibracao-e-validacao`):** regressão linear por MQO aplicada às inclinações iniciais $\mathrm{d}A/\mathrm{d}t$ e à reta duplo-recíproca.
  - **Análise Instrumental M5 (`espectrofotometria-uv-vis`):** Lei de Beer–Lambert, leitura cinética em comprimento de onda único e faixa ótima de absorbância.
- **Ligação direta com `/equipamentos`:**
  - [`/equipamentos/espectrofotometro`](/equipamentos/espectrofotometro): reutiliza o espectrofotômetro genérico de feixe único da Bancada 1 (`src/data/equipamentos/espectrofotometro.json`, baseado em **Skoog-Inst5** Fig. 13-17b/13-18, p. 293–294; faixa $340\text{–}950\text{ nm}$, com janela do filtro em $340\text{–}599\text{ nm}$ compatível com $\lambda = 405\text{ nm}$), acrescentando registro temporal $A_{405}(t)$ no modo cinético e cubeta termostatizada/estável. Tocar no aparelho exibe o botão *"Abrir vista explodida em /equipamentos"*.
- **Peças 3D genéricas reutilizadas (`src/data/lab/`):** `frascoReagente.ts`, `recipienteResiduo.ts`, `vidraria.ts` (estante de tubos/cubetas ópticas de $10{,}0\text{ mm}$, micropipetas/pipetas graduadas com ponteira ou pera, cronômetro digital integrado ao espectrofotômetro) e o espectrofotômetro de feixe único (`src/lab/cena/`).

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Química do ensaio contínuo

1. **Hidrólise enzimática do *p*-nitrofenilfosfato (pNPP) catalisada pela fosfatase alcalina (EC 3.1.3.1):**
   $$\text{pNPP}^{2-}(\text{incolor}) + \text{H}_2\text{O} \xrightarrow{\text{Fosfatase Alcalina, }\text{Mg}^{2+}} p\text{-nitrofenolato}^-(\text{amarelo, }405\text{ nm}) + \text{HPO}_4^{2-}$$
   - **Conversão espectrofotométrica para velocidade inicial $v_0$:** pela Lei de Beer ($A_{405}(t) = \varepsilon_{405}\,b\,[P(t)]$), a inclinação linear inicial da curva de absorbância pelo tempo fornece diretamente:
     $$v_0 = \left.\frac{\mathrm{d}[P]}{\mathrm{d}t}\right|_{t \to 0} = \frac{1}{\varepsilon_{405}\,b}\left.\frac{\mathrm{d}A_{405}}{\mathrm{d}t}\right|_{t \to 0}$$
   - **Nota de controle térmico:** todas as cubetas permanecem equilibradas à temperatura constante de ensaio antes da adição da enzima (`[PENDENTE_FONTE]` para temperatura padrão de referência, $25{,}0^\circ\text{C}$ ou $37{,}0^\circ\text{C}$).

2. **Modelo cinético de Michaelis–Menten e inibição competitiva pelo fosfato ($\text{HPO}_4^{2-}$):**
   $$v_0 = \frac{V_{\max}\,[S]}{\alpha K_m + [S]}, \qquad \alpha = 1 + \frac{[\text{HPO}_4^{2-}]}{K_I}$$
   - **Lehninger-7**, Cap. 6, Eq. 6-28 e Recuadro 6-2 (p. 210–211): o inibidor competitivo aumenta $K_m^{\text{ap}} = \alpha K_m$ sem alterar $V_{\max}^{\text{ap}} = V_{\max}$, mantendo intercepto comum $1/V_{\max}$ no gráfico duplo-recíproco $1/v_0 \times 1/[S]$.

### 3.2. Constantes físico-químicas e parâmetros

| Parâmetro | Valor / status | Fonte conferida no acervo / pendência |
|---|---|---|
| Constante de Michaelis $K_m$ (fosfatase alcalina + *p*-nitrofenilfosfato) | $0{,}1\text{ mmol L}^{-1}$ | **Skoog-Fund8**, Cap. 29, Tab. 29.1, p. 901 |
| Perfil de atividade × pH da fosfatase alcalina | Ótimo alcalino (comparado a pepsina $\sim 1{,}5$ e tripsina $\sim 7\text{–}8$) | **Lehninger-7**, Cap. 2, Fig. 2-22, p. 67 *(valor numérico exato da curva do osso/intestino a conferir `[PENDENTE_FONTE]`)* |
| Comprimento de onda analítico do *p*-nitrofenolato | $405\text{ nm}$ (faixa $340\text{–}599\text{ nm}$ do filtro visível do aparelho) | `docs/planos/PLANO_BIOQUIMICA.md` §3 + `docs/moldes/ESPECIFICACOES.md` *(confirmar espectro completo e $\varepsilon_{405}$ exato `[PENDENTE_FONTE]`)* |
| Absortividade molar $\varepsilon_{405}$ do *p*-nitrofenolato e $pK_a$ do *p*-nitrofenol | `[PENDENTE_FONTE]` *(ordem clássica $\sim 1{,}8\times 10^4\text{ L mol}^{-1}\text{ cm}^{-1}$ em meio fortemente alcalino e $pK_a \approx 7{,}15$ — **não gravar em JSON sem conferir fonte primária N1/N2**)* | `[PENDENTE_FONTE]` |
| Composição exata do tampão alcalino (ex.: dietanolamina ou carbonato/bicarbonato + $\text{MgCl}_2$), faixa exata de $[S]$ ($0{,}02\text{ a }1{,}0\text{ mmol L}^{-1}$) e $K_I$ do fosfato ($\text{HPO}_4^{2-}$) | `[PENDENTE_FONTE]` *(conferir protocolo experimental N2 de bioquímica antes de gerar `cinetica-enzimatica-bancada.json`)* | `[PENDENTE_FONTE]` |
| Alternativa secundária (via $\text{NADH}$ em $340\text{ nm}$ — álcool desidrogenase) | $\varepsilon_{340}(\text{NADH}) = 6\,200\text{ L mol}^{-1}\text{ cm}^{-1}$ | **Lehninger-7**, Cap. 13, p. 523 *(referência para eventual módulo futuro ou variação de bancada)* |

- **Motor matemático a reutilizar/ligar:** `velocidadeMichaelisMenten` e `pontosLineweaverBurk` (de `docs/contratos/bioquimica-03-enzimas-michaelis-menten.md`), `regressaoLinearMQO` (de `docs/contratos/analitica-calibracao.md`) e `espectro.ts` (cor amarela progressiva do *p*-nitrofenolato calculada via CIE 1931 a partir de $A(\lambda)$).

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Fórmula / classe | Papel experimental | Perigos / GHS *(códigos H exatos a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| *p*-Nitrofenilfosfato dissódico (pNPP) | $\text{C}_6\text{H}_4\text{NO}_6\text{PNa}_2$ | Substrato cromogênico incolor hidrolisado pela enzima | Irritante leve; fotossensível/termossensível (manter em frasco âmbar sob refrigeração simbólica) `[PENDENTE_FONTE: PubChem]` | **Bombona C (Aquoso com Compostos Nitroaromáticos / Fenóis):** não descartar no esgoto comum devido ao *p*-nitrofenol gerado |
| *p*-Nitrofenol (produto formado / padrão de calibração) | $\text{C}_6\text{H}_5\text{NO}_3$ | Produto amarelo ($p$-nitrofenolato em meio alcalino) absorvendo a $405\text{ nm}$ | Tóxico se ingerido/inalado, irritante e perigoso para organismos aquáticos `[PENDENTE_FONTE: códigos H PubChem]` | **Bombona C (Aquoso com Fenóis/Nitroaromáticos — GHS06/GHS09)** |
| Fosfatase alcalina (solução estoque enzimática) | Enzima proteica (EC 3.1.3.1) | Catalisador biológico da hidrólise | Baixa toxicidade química; proteína sensível a desnaturação por calor, pH extremo e agitação vigorosa `[PENDENTE_FONTE: SDS]` | **Bombona C / Inativação biológica controlada** (junto ao meio reacional com pNP) |
| Tampão alcalino (pH $\sim 9{,}8$ `[PENDENTE_FONTE]`) + $\text{MgCl}_2$ | Tampão + cofator $\text{Mg}^{2+}$ | Manter o pH ótimo da enzima e ionização completa do *p*-nitrofenolato | Irritante ocular/cutâneo em soluções alcalinas concentradas `[PENDENTE_FONTE: PubChem]` | **Bombona C** após mistura na cubeta; sobras alcalinas puras neutralizadas ou em bombona alcalina |
| Fosfato dissódico ($\text{Na}_2\text{HPO}_4$) | Inibidor competitivo | Fornecer $[\text{HPO}_4^{2-}]$ conhecido para deslocar $K_m^{\text{ap}}$ | Baixa periculosidade em soluções diluídas `[PENDENTE_FONTE: PubChem]` | **Bombona C** (quando misturado ao pNPP/enzima) |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Reagentes em Banho de Gelo Simbólico e Tampões:** frasco âmbar de solução estoque de pNPP, tubo da enzima fosfatase alcalina em bloco frio (para evitar desnaturação térmica), frascos de tampão alcalino (pH ótimo), tampão controle ácido/neutro (para simular erro de pH), solução estoque de inibidor fosfato e água desionizada.
2. **Zona 2 — Preparo das Cubetas:** estante com 12 cubetas ópticas de $10{,}0\text{ mm}$ organizadas em duas fileiras sem sobreposição (6 concentrações crescentes de $[S]$ sem inibidor + 5 concentrações de $[S]$ com $[\text{HPO}_4^{2-}]$ fixo + 1 cubeta controle de branco/tampão).
3. **Zona 3 — Espectrofotômetro UV-Vis (405 nm, modo cinético):** aparelho genérico de feixe único em escala (`41,3 × 21,6 × 34,3 cm`), seletor posicionado em `405 nm`, leitura contínua $A_{405}(t)$ com cronômetro e gráfico ao vivo na tela auxiliar.
4. **Zona 4 — Resíduos:** bombona específica para soluções contendo compostos nitrofenólicos/enzima e recipiente de descarte de ponteiras/cubetas contaminadas.
5. **4 Quadros na parede (clicáveis):** (I) Reação de hidrólise pNPP $\to$ *p*-nitrofenolato ($\lambda = 405\text{ nm}$); (II) Equação de Michaelis–Menten e significado físico de $K_m$ e $V_{\max}$; (III) Linearização de Lineweaver–Burk ($1/v_0 \times 1/[S]$); (IV) Diagnóstico de inibição competitiva pelo fosfato ($\alpha = 1 + [I]/K_I$).

### 5.2. Fluxograma e ações por objeto

1. **Calibrar o espectrofotômetro a $405\text{ nm}$:** ajustar $\lambda = 405\text{ nm}$, zerar `0% T` com o compartimento fechado, inserir a cubeta do **branco** (tampão alcalino + pNPP sem enzima, para descontar eventual hidrólise espontânea basal) e ajustar `100% T` (`0,000 A`).
2. **Preparar a série de substrato sem inibidor:** pipetar tampão alcalino e volumes crescentes de pNPP em 6 cubetas ($[S]$ cobrindo de $\sim 0{,}2\,K_m$ até $\sim 10\,K_m$); manter a enzima fora até o momento exato de cada leitura.
3. **Disparar cada reação e medir a inclinação inicial $\mathrm{d}A_{405}/\mathrm{d}t$:** adicionar a alíquota fixa de fosfatase alcalina à cubeta, misturar suavemente por inversão controlada (sem formar bolhas), inserir imediatamente no espectrofotômetro e registrar a fase linear inicial ($t = 0\text{ a }60\text{ s}$). A solução na cubeta amarela progressivamente de forma coerente com $A_{405}(t)$ via CIE 1931.
4. **Repetir a série na presença do inibidor competitivo fosfato ($\text{HPO}_4^{2-}$):** adicionar concentração fixa de $\text{Na}_2\text{HPO}_4$ às cubetas da segunda série antes da enzima e registrar as novas inclinações iniciais reduzidas.
5. **Analisar nos *popovers* de cálculo:** converter $\mathrm{d}A_{405}/\mathrm{d}t$ em $v_0$ ($\mu\text{mol L}^{-1}\text{ min}^{-1}$), ajustar a hipérbole de Michaelis–Menten e o duplo-recíproco de Lineweaver–Burk, extrair $K_m$, $V_{\max}$, $K_m^{\text{ap}}$ e estimar $K_I$ do fosfato.
6. **Testar o efeito do pH (opcional guiado) e segregar resíduos:** observar queda abrupta da taxa em pH ácido/neutro e arrastar todas as cubetas usadas com *p*-nitrofenolato para a Bombona C apropriada.

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Adicionar a enzima à cubeta e demorar antes de inseri-la no espectrofotômetro (perder a fase inicial linear):** o substrato já se consumiu parcialmente e acumulou fosfato inibidor, achatando a inclinação aparente $\mathrm{d}A/\mathrm{d}t$ e subestimando $v_0$. *Dica:* misturar a enzima somente na cubeta da vez, imediatamente antes de fechar a tampa e iniciar o cronômetro.
2. **Preparar o ensaio em tampão $\text{pH } 6{,}0$ em vez do tampão alcalino ótimo:** duas falhas somam-se — a fosfatase alcalina perde quase toda a atividade catalítica (Fig. 2-22, p. 67) e o *p*-nitrofenol permanece protonado (incolor), suprimindo o sinal em $405\text{ nm}$. *Dica:* conferir o rótulo do tampão alcalino e a faixa ótima da enzima no Quadro I.
3. **Deixar o frasco de fosfatase alcalina fora do bloco frio / agitar formando espuma:** a desnaturação parcial reduz $[E]_T$ ativa e diminui igualmente $V_{\max}$ aparente de toda a série. *Dica:* manter o estoque enzimático refrigerado e homogeneizar por inversão suave.
4. **Usar concentrações de substrato apenas muito acima de $K_m$ ($[S] \gg K_m$) para tentar estimar $K_m$:** todas as leituras caem no platô de pseudo-ordem zero ($v_0 \approx V_{\max}$), tornando $K_m$ indeterminável e o gráfico de Lineweaver–Burk aglomerado junto ao eixo $1/v_0$. *Dica:* distribuir pontos abaixo, em torno e acima de $K_m$ ($0{,}2\,K_m\text{ a }10\,K_m$).

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa, legenda narrada, ajuste linear inicial $R^2 > 0{,}995$ em cada corrida e recuperação de $K_m$ / $V_{\max}$ dentro de `< 5%` no ajuste das duas séries.
- **Lupa molecular (presa à cubeta no compartimento óptico):** mostra moléculas incolores de pNPP colidindo com a enzima (código PDB a confirmar `[PENDENTE_FONTE]`), convertendo-se em *p*-nitrofenolato amarelo que atenua o feixe azul-violeta de $405\text{ nm}$; quando o inibidor $\text{HPO}_4^{2-}$ está presente, vê-se a ocupação reversível do mesmo sítio ativo competindo com pNPP. Ao ativar "Por dentro" no aparelho, abre o caminho óptico até [`/equipamentos/espectrofotometro`](/equipamentos/espectrofotometro).

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Metodologia — Por que medir só os primeiros segundos?):** *Por que a velocidade inicial $v_0$ deve ser tomada na porção linear inicial da curva $A_{405}(t)$, e não após 15 minutos de reação?*
   - **Previsão por toque (3 cenários):** (A) Porque nos primeiros segundos $[S] \approx [S]_0$, ainda não houve depleção apreciável do substrato nem acúmulo do produto fosfato (que é inibidor competitivo) ou reação reversa; (B) Porque a lâmpada de tungstênio esfria depois de 1 minuto; (C) Porque a Lei de Beer só vale nos primeiros 60 segundos após ligar o aparelho.
   - **Revelação:** confirma (A) (Lehninger-7 Cap. 6, p. 201–202).
2. **Cartão 2 (Teoria — Assinatura do fosfato no Lineweaver–Burk):** *Ao comparar a reta controle com a reta obtida em presença de $\text{HPO}_4^{2-}$, ambas cruzam o eixo vertical exatamente no mesmo ponto $1/V_{\max}$. O que isso prova molecularmente?*
   - **Previsão por toque (2 cenários):** (A) Que o fosfato compete pelo mesmo sítio ativo da enzima livre, de modo que excesso suficiente de pNPP ($[S] \to \infty$) desloca o inibidor e restaura $V_{\max}$; (B) Que o fosfato se liga exclusivamente ao complexo ES em um sítio alostérico distinto.
   - **Revelação:** confirma (A) (Lehninger-7 Cap. 6, Eq. 6-28 e Recuadro 6-2, p. 210–211).
3. **Cartão 3 (Metodologia — Escolha da faixa de $[S]$):** *Por que o protocolo inclui pontos com $[S] < K_m$ além de concentrações saturantes?*
   - **Previsão por toque (2 cenários):** (A) Porque em $[S] \gg K_m$ a velocidade depende quase só de $V_{\max}$ (pseudo-ordem zero) e não dá sensibilidade para determinar $K_m$; (B) Porque $V_{\max}$ só pode ser medido quando $[S] \ll K_m$.
   - **Revelação:** confirma (A) (Skoog-Fund8 Cap. 29, Eq. 29.19–29.21, p. 899–900).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "enzimas-michaelis-menten",
    "enunciado": "Em um ensaio espectrofotométrico contínuo da fosfatase alcalina a 405 nm (cubeta de caminho óptico b = 1,00 cm), a fase linear inicial da curva de absorbância pelo tempo apresentou coeficiente angular ΔA₄₀₅/Δt = 0,185 min⁻¹. Considerando para essa condição alcalina uma absortividade molar aparente declarada de ε₄₀₅ = 18.500 L mol⁻¹ cm⁻¹ para o p-nitrofenolato, qual é a velocidade inicial v₀ da reação enzimática?",
    "alternativas": [
      {
        "texto": "10,0 μmol L⁻¹ min⁻¹",
        "correta": true,
        "porque": "Correta: pela Lei de Beer, dA/dt = ε · b · (d[P]/dt). Portanto, v₀ = 0,185 min⁻¹ / (18.500 L mol⁻¹ cm⁻¹ × 1,00 cm) = 1,00 × 10⁻⁵ mol L⁻¹ min⁻¹ = 10,0 μmol L⁻¹ min⁻¹."
      },
      {
        "texto": "0,100 μmol L⁻¹ min⁻¹",
        "correta": false,
        "porque": "Incorreta: corresponde a erro de fator 10² na conversão de mol L⁻¹ (1,00 × 10⁻⁵) para μmol L⁻¹ (1 mol = 10⁶ μmol, logo 10⁻⁵ × 10⁶ = 10,0 μmol L⁻¹)."
      },
      {
        "texto": "100 μmol L⁻¹ min⁻¹",
        "correta": false,
        "porque": "Incorreta: esse valor resulta de usar erroneamente caminho óptico b = 0,10 cm (1 mm) em vez do padrão da cubeta de 10,0 mm (1,00 cm)."
      },
      {
        "texto": "3,42 × 10³ μmol L⁻¹ min⁻¹",
        "correta": false,
        "porque": "Incorreta: provém de multiplicar ΔA/Δt por ε₄₀₅ (0,185 × 18.500 = 3.422,5) em vez de dividir pela absortividade molar conforme exige a Lei de Beer."
      }
    ],
    "dicas": [
      "Escreva a Lei de Beer diferenciada no tempo: dA/dt = ε · b · v₀.",
      "Isole v₀ em mol L⁻¹ min⁻¹ antes de converter para μmol L⁻¹ min⁻¹ (multiplique por 10⁶).",
      "Confira as unidades de caminho óptico: 10,0 mm = 1,00 cm."
    ],
    "resolucao": "Aplicando v₀ = (dA₄₀₅/dt) / (ε₄₀₅ · b) = 0,185 / (18.500 × 1,00) = 1,00 × 10⁻⁵ mol L⁻¹ min⁻¹ = 10,0 μmol L⁻¹ min⁻¹ (Skoog-Fund8 Cap. 26/29; Lehninger-7 Cap. 6).",
    "fonte": { "tipo": "autoral", "referencia": "Skoog-Fund8 Cap. 29 (p. 898–901); Lehninger-7 Cap. 6 (p. 201–204)" },
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "enzimas-michaelis-menten",
    "enunciado": "Na bancada de cinética da fosfatase alcalina com pNPP, a série sem inibidor forneceu K_m = 0,10 mmol L⁻¹ e V_max = 50,0 μmol L⁻¹ min⁻¹. Ao repetir exatamente o mesmo experimento na presença de 0,80 mmol L⁻¹ de fosfato inorgânico (HPO₄²⁻), observou-se no gráfico de Lineweaver–Burk que o intercepto no eixo 1/v₀ permaneceu idêntico (V_max,ap = 50,0 μmol L⁻¹ min⁻¹), mas K_m,ap subiu para 0,30 mmol L⁻¹. Qual é o mecanismo de inibição e a constante de inibição K_I do fosfato?",
    "alternativas": [
      {
        "texto": "Inibição competitiva com K_I = 0,40 mmol L⁻¹.",
        "correta": true,
        "porque": "Correta: V_max invariante e aumento de K_m aparente caracterizam inibição competitiva. Como K_m,ap = α·K_m = 0,30 / 0,10 = 3,0 · K_m, tem-se α = 1 + [I]/K_I = 3,0 ⇒ [I]/K_I = 2,0 ⇒ K_I = 0,80 / 2,0 = 0,40 mmol L⁻¹."
      },
      {
        "texto": "Inibição competitiva com K_I = 0,27 mmol L⁻¹.",
        "correta": false,
        "porque": "Incorreta: 0,27 mmol L⁻¹ (0,80 / 3,0) esquece de subtrair 1 na relação α = 1 + [I]/K_I, confundindo α com a razão [I]/K_I."
      },
      {
        "texto": "Inibição competitiva com K_I = 1,60 mmol L⁻¹.",
        "correta": false,
        "porque": "Incorreta: resulta de multiplicar [I] por (α − 1) (0,80 × 2,0) em vez de dividir [I] por (α − 1)."
      },
      {
        "texto": "Inibição não competitiva pura com K_I = 0,40 mmol L⁻¹.",
        "correta": false,
        "porque": "Incorreta: na inibição não competitiva pura (α = α'), K_m permanece inalterado e V_max diminui pelo fator α; aqui ocorreu exatamente o oposto."
      }
    ],
    "dicas": [
      "Identifique qual tipo de inibição reversível preserva 1/V_max no gráfico duplo-recíproco.",
      "Calcule α = K_m,ap / K_m.",
      "Use α = 1 + [I]/K_I para isolar K_I."
    ],
    "resolucao": "Pelo intercepto comum em 1/V_max, a inibição é competitiva (Lehninger-7 Eq. 6-28, p. 210). De α = K_m,ap / K_m = 0,30 / 0,10 = 3,0 = 1 + (0,80 mmol L⁻¹)/K_I, obtém-se K_I = 0,40 mmol L⁻¹.",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 6, Eq. 6-28 e Recuadro 6-2 (p. 210–211); Skoog-Fund8 Tab. 29.1 (p. 901)" },
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "agua-tampoes-aminoacidos",
    "enunciado": "Durante o preparo da bancada de fosfatase alcalina com pNPP monitorado continuamente a 405 nm, um estudante trocou acidentalmente o frasco de tampão alcalino por um tampão acetato/fosfato a pH 6,0. Ao iniciar o ensaio contínuo, o sinal de absorbância a 405 nm quase não variou ao longo do tempo. Qual explicação conjunta está correta?",
    "alternativas": [
      {
        "texto": "Em pH 6,0 a fosfatase alcalina está longe de seu pH ótimo (atividade catalítica severamente reduzida) e, adicionalmente, o produto eventualmente formado permanece majoritariamente protonado como p-nitrofenol (incolor), sem a banda intensa do ânion p-nitrofenolato em 405 nm.",
        "correta": true,
        "porque": "Correta: conforme a Fig. 2-22 de Lehninger-7 (p. 67), a atividade da fosfatase alcalina despenca fortemente abaixo da faixa alcalina; além disso, a leitura contínua em 405 nm depende da forma aniônica desprotonada (p-nitrofenolato) do produto fenólico."
      },
      {
        "texto": "Em pH 6,0 a enzima atinge velocidade máxima, mas o p-nitrofenolato desloca sua banda de 405 nm para 650 nm fora do filtro azul.",
        "correta": false,
        "porque": "Incorreta: a protonação do grupo fenóxi no p-nitrofenol desloca a absorção para comprimentos de onda menores (UV próximo, incolor ao olho humano), não para 650 nm, e a enzima encontra-se fora de seu pH ótimo."
      },
      {
        "texto": "O tampão em pH 6,0 oxida irreversivelmente o substrato pNPP a gás oxigênio antes da adição enzimática.",
        "correta": false,
        "porque": "Incorreta: o pNPP é um monoéster fosfórico estável que sofre hidrólise lenta, e não oxidação a O₂ por tampões aquosos brandos em pH 6,0."
      },
      {
        "texto": "A água pura tem pH ótimo maior que o tampão alcalino para a fosfatase alcalina, por isso qualquer tampão reduz a reação a zero.",
        "correta": false,
        "porque": "Incorreta: sem tamponamento adequado o pH oscila com a liberação de prótons/espécies fosfato e a enzima não se mantém na janela alcalina ótima."
      }
    ],
    "dicas": [
      "Consulte o perfil de atividade × pH da fosfatase alcalina na Fig. 2-22 do Lehninger-7.",
      "Lembre que o p-nitrofenol só desenvolve cor amarela intensa a 405 nm quando desprotonado a p-nitrofenolato em meio alcalino."
    ],
    "resolucao": "A falha resulta da combinação de dois efeitos do pH ácido/neutro: perda acentuada da atividade catalítica da fosfatase alcalina fora de seu pH ótimo (Lehninger-7 Fig. 2-22, p. 67) e ausência de desprotonação do produto p-nitrofenol à forma cromófora p-nitrofenolato (405 nm).",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 2 Fig. 2-22 (p. 67) e Cap. 6 Fig. 6-15 (p. 208)" },
    "revisao": "ia"
  }
]
```

---

## 7. Pendências `[PENDENTE_FONTE]` antes da implementação em `src/`

1. Conferir em fonte N1/N2 aberta ou manual de laboratório o valor exato de $\varepsilon_{405}$ e $pK_a$ do *p*-nitrofenol / *p*-nitrofenolato na temperatura e força iônica escolhidas para a bancada.
2. Conferir protocolo experimental completo (composição/concentração do tampão alcalino e $\text{MgCl}_2$, concentrações exatas da série de pNPP, $K_I$ exato de $\text{HPO}_4^{2-}$ e temperatura $25^\circ\text{C}$ vs $37^\circ\text{C}$).
3. Conferir códigos H exatos no PubChem para *p*-nitrofenilfosfato dissódico, *p*-nitrofenol, tampão escolhido e $\text{Na}_2\text{HPO}_4$.
4. Escolher e conferir no RCSB PDB (CC0) o código estrutural da fosfatase alcalina para a lupa molecular (ex.: *E. coli* `1ALK` ou equivalente).
