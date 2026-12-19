# Briefing de Bancada FQ-1: Cinética Química com Variação de Temperatura — Relógio de Iodeto–Persulfato (Arrhenius e Eyring)

> **Contrato obrigatório:** `docs/briefings/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" com previsão por toque e sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/fq-cinetica-arrhenius` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

---

## 1. Objetivo didático

Determinar experimentalmente a ordem parcial em relação ao íon iodeto e ao íon persulfato pelo método das velocidades iniciais (*clock reaction* $\text{I}^- / \text{S}_2\text{O}_8^{2-}$ com tiossulfato limitante e indicador de amido) e medir a dependência térmica da constante de velocidade $k(T)$ em cinco temperaturas controladas por banho termostático ($15\,^\circ\text{C}$ a $45\,^\circ\text{C}$). A partir da linearização de **Arrhenius** ($\ln k \times 1/T$) e de **Eyring** ($\ln(k/T) \times 1/T$), o estudante extrai a energia de ativação $E_a$, o fator pré-exponencial $A$, a entalpia de ativação $\Delta^\ddagger H^\circ$ e a entropia de ativação $\Delta^\ddagger S^\circ$, interpretando o sinal negativo de $\Delta^\ddagger S^\circ$ pela formação de um complexo ativado mais ordenado e carregado entre dois ânions.

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 5 (Físico-Química):** **M13** (`cinetica-integrada-e-mecanismos-complexos` — lei de velocidade, velocidades iniciais e equação de Arrhenius) e **M14** (`dinamica-de-reacao-eyring-e-catalise` — complexo ativado, equação de Eyring e $\Delta^\ddagger H^\circ, \Delta^\ddagger S^\circ$).
- **Módulos da Trilha 2 (Química Analítica):** **M1** (`estatistica-analitica` — regressão linear e propagação de incerteza no ajuste $\ln k \times 1/T$) e **M9** (`volumetria-redox` — estequiometria $\text{I}_2 / \text{S}_2\text{O}_3^{2-}$ e complexo azul iodo–amido).
- **Peças 3D genéricas reutilizadas (`src/data/lab/`):** `frascoReagente.ts` (soluções estoque de $\text{KI}$, $\text{K}_2\text{S}_2\text{O}_8$, $\text{Na}_2\text{S}_2\text{O}_3$, $\text{KNO}_3$/$\text{KCl}$ para força iônica constante, suspensão de amido), `erlenmeyer.ts` / béqueres encamisados, `chapa.ts` (agitador magnético) e `recipienteResiduo.ts` (bombonas GHS).
- **Peças 3D novas específicas da bancada (medidas `[PENDENTE_FONTE]`):** banho termostático circulante genérico com controlador digital de temperatura ($T \pm 0{,}1\,^\circ\text{C}$), cronômetro digital de bancada e micropipetas/pipetas graduadas de vidro.

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Sistema reacional e mecanismo simplificado
1. **Etapa lenta (determinante da velocidade):**
   $$\text{S}_2\text{O}_8^{2-}(\text{aq}) + 2\,\text{I}^-(\text{aq}) \xrightarrow{k} 2\,\text{SO}_4^{2-}(\text{aq}) + \text{I}_2(\text{aq})$$
   - Lei de velocidade empírica típica de $2\text{ª}$ ordem global ($1\text{ª}$ ordem em $[\text{I}^-]$ e $1\text{ª}$ ordem em $[\text{S}_2\text{O}_8^{2-}]$): $v = k\,[\text{S}_2\text{O}_8^{2-}][\text{I}^-]$ (`[PENDENTE_FONTE: artigo primário de cinética do relógio iodeto-persulfato para confirmar ordens e força iônica]`).
2. **Etapa rápida de captura (relógio químico):**
   $$\text{I}_2(\text{aq}) + 2\,\text{S}_2\text{O}_3^{2-}(\text{aq}) \xrightarrow{\text{muito rápida}} 2\,\text{I}^-(\text{aq}) + \text{S}_4\text{O}_6^{2-}(\text{aq})$$
   - Enquanto houver $\text{S}_2\text{O}_3^{2-}$ em pequena quantidade fixa ($n_{\text{S}_2\text{O}_3^{2-}}$ conhecido, muito menor que $n_{\text{I}^-}$ e $n_{\text{S}_2\text{O}_8^{2-}}$), o $\text{I}_2$ formado é instantaneamente reduzido de volta a $\text{I}^-$ (mantendo $[\text{I}^-]$ praticamente constante no intervalo $\Delta t$). Ao esgotar-se o tiossulfato, o excesso imediato de $\text{I}_2$ (como $\text{I}_3^-$) complexa com o amido gerando coloração azul-escura súbita em $t = \Delta t_{\text{relógio}}$, medindo a velocidade inicial $v_0 \approx \frac{\Delta[\text{S}_2\text{O}_8^{2-}]}{\Delta t} = \frac{[\text{S}_2\text{O}_3^{2-}]_0}{2\,\Delta t}$.

### 3.2. Equações de análise e parâmetros conferidos
| Parâmetro / Equação | Expressão ou valor conferido | Fonte conferida no acervo |
|---|---|---|
| Equação de Arrhenius | $\ln k = \ln A - \frac{E_a}{RT}$ | **Atkins-FQ8**, Cap. 22, Seção 22.5, Eq. 22.29 (p. 807) |
| Equação de Eyring (TST) | $k = \kappa \frac{k_B T}{h} K^\ddagger = \frac{k_B T}{h} \exp\left(\frac{\Delta^\ddagger S^\circ}{R}\right)\exp\left(-\frac{\Delta^\ddagger H^\circ}{RT}\right)$ ($\kappa \approx 1$) | **Atkins-FQ8**, Cap. 24, Seção 24.4–24.5, Eq. 24.53–24.61 (p. 882–884) |
| Relação entre $E_a$ e $\Delta^\ddagger H^\circ$ em solução | $E_a = \Delta^\ddagger H^\circ + RT$ (para reação em fase condensada) | **Atkins-FQ8**, Cap. 24, Seção 24.5 (p. 884) |
| Constantes fundamentais ($R, k_B, h$) | $R = 8{,}31447\text{ J K}^{-1}\text{ mol}^{-1}$; $k_B = 1{,}38065\times 10^{-23}\text{ J K}^{-1}$; $h = 6{,}62607\times 10^{-34}\text{ J s}$ | **Atkins-FQ8** Tab. 1.2 (p. 9) e CODATA |
| Potencial padrão $\text{S}_2\text{O}_8^{2-}/\text{SO}_4^{2-}$ e $\text{I}_2/\text{I}^-$ | $\text{S}_2\text{O}_8^{2-} + 2e^- \to 2\,\text{SO}_4^{2-}$ ($E^\circ = +2{,}01\text{ V}$ `[PENDENTE_FONTE: conferir linha exata PDF 1224]`); $\text{I}_2(s)+2e^- \to 2\,\text{I}^-$ | **CRC-84**, *Electrochemical Series* (PDF p. 1224) |
| Volumes exatos, concentrações de trabalho e $E_a$ experimental de referência do relógio $\text{I}^-/\text{S}_2\text{O}_8^{2-}$ | `[PENDENTE_FONTE]` *(buscar protocolo primário N2 em J. Chem. Educ. mantendo força iônica constante com $\text{KNO}_3$ / $\text{KCl}$, evitando inventar $E_a$ ou $A$)* | `[PENDENTE_FONTE]` |

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Fórmula | Papel experimental | Perigos / GHS *(códigos H a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| Persulfato de potássio ($\text{K}_2\text{S}_2\text{O}_8$) | $\text{K}_2\text{S}_2\text{O}_8$ | Agente oxidante (dispara a reação após mistura) | Oxidante sólido; irritante cutâneo, ocular e respiratório; sensibilizante `[PENDENTE_FONTE: PubChem]` | **Bombona A (Oxidantes / Aquoso Inorgânico):** reduzir excesso de persulfato/iodo residual com tiossulfato de sódio diluído antes da neutralização/descarte |
| Iodeto de potássio ($\text{KI}$) | $\text{KI}$ | Agente redutor; varia-se $[\text{I}^-]_0$ nas corridas de ordem | Baixa toxicidade aguda; atenção à exposição crônica `[PENDENTE_FONTE: PubChem]` | **Bombona A (Soluções Aquosas Inorgânicas / Sais Neutros)** após redução completa de $\text{I}_2$ |
| Tiossulfato de sódio ($\text{Na}_2\text{S}_2\text{O}_3$) | $\text{Na}_2\text{S}_2\text{O}_3$ | Reagente limitante do "relógio" que consome $\text{I}_2$ até o tempo de viragem | Baixo risco; irritação ocular/cutânea leve `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Inorgânico)** |
| Nitrato de potássio ($\text{KNO}_3$) | $\text{KNO}_3$ | Eletrólito inerte para manter força iônica $\mu$ constante entre ensaios | Oxidante sólido; manter longe de redutores concentrados `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Inorgânico)** |
| Amido solúvel (1% m/v) | $(\text{C}_6\text{H}_{10}\text{O}_5)_n$ | Indicador visual do instante em que $\text{S}_2\text{O}_3^{2-}$ se esgota ($\text{I}_3^-$–amido azul) | Não perigoso | Descarte aquoso comum após redução do iodo |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)
1. **Zona 1 — Estação de Soluções e Pipetagem:** frascos rotulados (GHS simplificado) de $\text{KI}$, $\text{K}_2\text{S}_2\text{O}_8$, $\text{Na}_2\text{S}_2\text{O}_3$, $\text{KNO}_3$, amido e água desionizada; suporte de pipetas/micropipetas e tabela de planejamento de corridas (variação de $[\text{I}^-]_0$, $[\text{S}_2\text{O}_8^{2-}]_0$ e força iônica constante).
2. **Zona 2 — Banho Termostático e Reator de Cronometragem:** banho termostático digital ($15\,^\circ\text{C}$ a $45\,^\circ\text{C}$) com termômetro de imersão, suporte para dois tubos/frascos pré-equilibrando termicamente antes da mistura, agitador magnético suave sob o béquer de reação e cronômetro digital de bancada disparado ao verter o persulfato.
3. **Zona 3 — Estação de Resíduos:** bombona de soluções aquosas inorgânicas e frasco de tiossulfato de neutralização para reduzir $\text{I}_2$ residual antes do descarte.
4. **4 Quadros na parede (clicáveis para ampliar):** (I) Método das velocidades iniciais e significado de $\Delta t_{\text{relógio}}$; (II) Linearização de Arrhenius $\ln k \times 1/T$; (III) Equação de Eyring $\ln(k/T) \times 1/T$ e significado de $\Delta^\ddagger H^\circ, \Delta^\ddagger S^\circ$; (IV) Efeito da força iônica $\mu$ na reação entre íons de mesma carga ($\text{S}_2\text{O}_8^{2-} + \text{I}^-$).

### 5.2. Fluxograma e ações por objeto
> Fluxograma interativo com *popovers* de cálculo ao tocar em cada etapa.

1. **Ambientalizar e equilibrar soluções no banho:** selecionar a temperatura alvo ($T \in \{15, 22, 30, 37, 45\}\,^\circ\text{C}$), pipetar $\text{KI}$, $\text{Na}_2\text{S}_2\text{O}_3$, amido e $\text{KNO}_3$ no béquer A e $\text{K}_2\text{S}_2\text{O}_8$ no tubo B; aguardar os rótulos vivos confirmarem equilíbrio térmico com o banho ($\Delta T < 0{,}2\,^\circ\text{C}$).
2. **Disparar a corrida cinética:** verter o tubo B no béquer A e acionar o cronômetro simultaneamente; acompanhar a solução límpida até o aparecimento súbito da cor azul intensa do complexo $\text{I}_3^-$–amido, parando o cronômetro para registrar $\Delta t$.
3. **Determinar ordens parciais (a $T$ fixa):** repetir dobrando $[\text{I}^-]_0$ e depois dobrando $[\text{S}_2\text{O}_8^{2-}]_0$ (compensando a força iônica com $\text{KNO}_3$) e ler o cálculo automático de $m$ e $n$ no *popover*.
4. **Varrer temperaturas (Arrhenius e Eyring):** executar 5 corridas em temperaturas distintas mantendo concentrações idênticas; acompanhar em tempo real os pontos plotados em $\ln k \times 10^3/T$ e $\ln(k/T) \times 10^3/T$.
5. **Tratar e segregar resíduos:** adicionar gotas de $\text{Na}_2\text{S}_2\text{O}_3$ até descolorir o azul de iodo–amido e arrastar o conteúdo à bombona aquosa inorgânica.

### 5.3. Erros de bancada simulados (mínimo 4)
1. **Misturar sem aguardar equilíbrio térmico no banho:** a reação ocorre em temperatura intermediária desconhecida, deslocando o ponto fora da reta de Arrhenius e reduzindo $R^2$. *Dica:* aguardar a leitura do termômetro no béquer igualar o setpoint do banho.
2. **Esquecer o indicador de amido ou o tiossulfato:** sem amido, a mudança gradual de amarelo pálido ($\text{I}_3^-$) dificulta identificar $\Delta t$ preciso; sem tiossulfato, o sistema azulará imediatamente na mistura ($t \approx 0$). *Dica:* conferir a composição do béquer A no fluxograma antes de verter $\text{K}_2\text{S}_2\text{O}_8$.
3. **Variar $[\text{I}^-]_0$ sem compensar força iônica com $\text{KNO}_3$:** como $\text{S}_2\text{O}_8^{2-}$ e $\text{I}^-$ têm cargas negativas iguais, aumentar $\mu$ sem controle acelera a reação pelo efeito salino cinético primário, falseando a ordem parcial.
4. **Atraso no disparo/parada do cronômetro:** erro sistemático em $\Delta t$ nas corridas mais rápidas ($45\,^\circ\text{C}$), achatando a inclinação $-E_a/R$.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"
- **Modo demonstração:** $\ge 6\text{ s}$ por etapa ($0{,}5\times / 1\times / 2\times$, pausar, passo a passo, voltar), legenda narrada e ajuste final com $R^2 > 0{,}99$ e erro $< 5\%$ nos parâmetros de Arrhenius/Eyring recuperados.
- **Lupa molecular (presa ao béquer reacional):** mostra colisões entre $\text{S}_2\text{O}_8^{2-}$ e $\text{I}^-$ superando a barreira $E_a$ com maior fração de Boltzmann conforme $T$ sobe, produção de $\text{I}_2$ imediatamente capturado por $\text{S}_2\text{O}_3^{2-}$ e, no instante em que o último $\text{S}_2\text{O}_3^{2-}$ desaparece, encaixe de $\text{I}_3^-$ na hélice do amido (com aviso explícito de escala molecular).

### 5.5. Discussão do experimento (cartões de previsão por toque)
1. **Cartão 1 (Metodologia — Papel do tiossulfato limitante):** *Por que mantemos a concentração inicial de $\text{S}_2\text{O}_3^{2-}$ muito menor que as de $\text{I}^-$ e $\text{S}_2\text{O}_8^{2-}$ e idêntica em todas as corridas?* (Previsão por toque entre 3 cenários $\to$ revela que isso fixa $\Delta[\text{S}_2\text{O}_8^{2-}]$ consumido até o sinal visual e mantém $[\text{I}^-]$ quase constante, tornando $1/\Delta t \propto v_0$).
2. **Cartão 2 (Teoria — Sinal de $\Delta^\ddagger S^\circ$):** *No gráfico de Eyring da reação entre os dois ânions $\text{S}_2\text{O}_8^{2-}$ e $\text{I}^-$, espera-se que a entropia de ativação $\Delta^\ddagger S^\circ$ seja positiva ou negativa?* (Previsão por toque $\to$ revela que dois íons livres formam um único complexo ativado triplamente carregado $[\text{S}_2\text{O}_8\cdots\text{I}]^{3-}$ com forte eletrostrição das moléculas de água ao redor, reduzindo graus de liberdade e tornando $\Delta^\ddagger S^\circ < 0$).
3. **Cartão 3 (Metodologia — Banho frio vs quente):** *Se um colega disparou a mistura a $45\,^\circ\text{C}$ antes que as soluções aquecessem (estando ainda a $28\,^\circ\text{C}$), para que lado o ponto cai no gráfico $\ln k \times 1/T$?* (Previsão por toque $\to$ revela que $k$ medido será menor que o esperado para $45\,^\circ\text{C}$, subestimando $E_a$).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "cinetica-integrada-e-mecanismos-complexos",
    "enunciado": "Em um experimento de relógio químico iodeto–persulfato conduzido a 298 K com força iônica constante (mantida com KNO₃) e mesma quantidade fixa de Na₂S₂O₃ limitante, a corrida padrão levou 48,0 s para azular. Numa segunda corrida à mesma temperatura, dobrou-se apenas [I⁻]₀ (reduzindo KNO₃ para manter μ igual) e o tempo até o aparecimento da cor azul caiu para 24,1 s. Que conclusão cinética decorre desse resultado?",
    "alternativas": [
      {
        "texto": "A velocidade inicial dobrou quando [I⁻]₀ dobrou, indicando reação de primeira ordem em relação ao íon iodeto.",
        "correta": true,
        "porque": "Correta: como o número de mols de tiossulfato consumidos até a viragem é idêntico nas duas corridas, v₀ ∝ 1/Δt; a queda de 48,0 s para 24,1 s significa aumento de ≈ 2,0 vezes em v₀ ao dobrar [I⁻]₀, logo 2^m ≈ 2 ⇒ ordem parcial m = 1."
      },
      {
        "texto": "A reação é de ordem zero em relação ao iodeto porque o iodeto consumido é regenerado pelo tiossulfato.",
        "correta": false,
        "porque": "Incorreta: a regeneração de I⁻ pelo S₂O₃²⁻ mantém [I⁻] praticamente constante ao longo da janela Δt de uma corrida, mas aumentar [I⁻]₀ entre corridas distintas ainda acelera a etapa lenta se I⁻ participar do estado de transição."
      },
      {
        "texto": "A ordem parcial em relação ao iodeto é 2, pois a constante de velocidade k duplicou ao dobrar [I⁻]₀.",
        "correta": false,
        "porque": "Incorreta: dobrar a velocidade ao dobrar a concentração corresponde a expoente 1 (2¹ = 2), não 2 (2² = 4); além disso, k depende da temperatura e não da concentração do reagente."
      },
      {
        "texto": "O tempo caiu à metade porque o tiossulfato passou a reagir diretamente com o amido em excesso de iodeto.",
        "correta": false,
        "porque": "Incorreta: o amido forma complexo colorido apenas com tri-iodeto/I₂ após o consumo total do tiossulfato; ele não reage diretamente com S₂O₃²⁻."
      }
    ],
    "dicas": [
      "Lembre que, para uma mesma quantidade de tiossulfato limitante, a velocidade inicial média é inversamente proporcional ao tempo Δt.",
      "Calcule a razão (1/24,1) / (1/48,0) e compare com a razão das concentrações iniciais de I⁻."
    ],
    "resolucao": "Com Δ[S₂O₃²⁻] fixo entre as corridas, v₀ = [S₂O₃²⁻]₀/(2 Δt). Reduzir Δt de 48,0 s para 24,1 s duplica v₀ (fator 1,99) quando [I⁻]₀ duplica, confirmando ordem parcial igual a 1 em I⁻ (Atkins-FQ8 Cap. 22, p. 794–797).",
    "fonte": {"tipo": "autoral", "referencia": "Atkins-FQ8 Cap. 22, Seção 22.2, p. 794–797"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "dinamica-de-reacao-eyring-e-catalise",
    "enunciado": "Para uma reação bimolecular estudada em solução entre 288 K e 318 K, a regressão linear de Arrhenius ln(k / L mol⁻¹ s⁻¹) × (10³ K / T) forneceu coeficiente angular igual a −6,25. Em seguida, os mesmos dados foram plotados segundo Eyring como ln(k / T) × (10³ K / T). Qual é a relação correta entre a energia de ativação E_a e a entalpia de ativação Δ‡H° a 298 K?",
    "alternativas": [
      {
        "texto": "E_a ≈ 52,0 kJ mol⁻¹ e Δ‡H° = E_a − RT ≈ 49,5 kJ mol⁻¹, pois em solução a barreira de entalpia de ativação é menor que E_a por uma parcela térmica RT ≈ 2,48 kJ mol⁻¹.",
        "correta": true,
        "porque": "Correta: pela equação de Arrhenius, E_a = −(inclinação) × R × 10³ K = 6,25 × 8,3145 × 10³ J mol⁻¹ = 51,97 kJ mol⁻¹; na teoria do estado de transição em fase líquida (Atkins-FQ8 p. 884), E_a = Δ‡H° + RT, logo Δ‡H° = 51,97 − 2,48 = 49,49 kJ mol⁻¹."
      },
      {
        "texto": "E_a e Δ‡H° são numericamente idênticas em qualquer temperatura porque o termo pré-exponencial k_B T/h não depende de T.",
        "correta": false,
        "porque": "Incorreta: o fator pré-exponencial da equação de Eyring é diretamente proporcional a T, o que introduz a diferença RT entre E_a e Δ‡H° quando se deriva ln k em relação a 1/T."
      },
      {
        "texto": "Δ‡H° é maior que E_a por 2RT porque duas moléculas reagem para formar o complexo ativado.",
        "correta": false,
        "porque": "Incorreta: o termo Δ‡n·RT só aparece com fator Δ‡V·p ou 2RT para gases ideais bimoleculares (E_a = Δ‡H° + 2RT em fase gasosa com Δ‡n = −1); em solução condensada, a variação de volume é desprezível e E_a = Δ‡H° + RT."
      },
      {
        "texto": "A inclinação negativa −6,25 indica uma reação com barreira de ativação negativa, cuja velocidade diminui quando se aquece o banho.",
        "correta": false,
        "porque": "Incorreta: no gráfico de ln k × 1/T, o coeficiente angular vale −E_a/R; portanto, inclinação negativa (−6,25) significa E_a > 0 e crescimento exponencial de k com o aumento de T."
      }
    ],
    "dicas": [
      "Multiplique o módulo da inclinação (6,25 × 10³ K) por R = 8,3145 J K⁻¹ mol⁻¹.",
      "Lembre da diferença entre ln k e ln(k/T) ao derivar em relação a 1/T."
    ],
    "resolucao": "Da reta ln k × (10³ K/T), E_a = 6,25 × 8,3145 kJ mol⁻¹ = 52,0 kJ mol⁻¹. Pela relação de Eyring em solução, Δ‡H° = E_a − RT = 52,0 − 2,48 = 49,5 kJ mol⁻¹ (Atkins-FQ8 Cap. 22.5 p. 808 e Cap. 24.5 p. 884).",
    "fonte": {"tipo": "autoral", "referencia": "Atkins-FQ8 Cap. 22 p. 807–808 e Cap. 24 p. 883–884"},
    "revisao": "ia"
  }
]
```
