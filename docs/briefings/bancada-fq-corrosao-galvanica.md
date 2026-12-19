# Briefing de Bancada FQ-3: Corrosão Galvânica e Proteção Catódica com Indicador Ferroxil

> **Contrato obrigatório:** `docs/briefings/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" com previsão por toque e sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/fq-corrosao-galvanica` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

---

## 1. Objetivo didático

Visualizar espacialmente a separação entre sítios **anódicos** e **catódicos** na corrosão eletroquímica do ferro ($\text{Fe}$) em meio salino aerado usando o **indicador ferroxil** em gel de ágar-ágar: o hexacianoferrato(III) de potássio ($\text{K}_3[\text{Fe(CN)}_6]$) reage com $\text{Fe}^{2+}$ oxidado gerando precipitado **azul da Prússia** nos ânodos, enquanto a **fenolftaleína** torna-se **rósea/magenta** nos cátodos devido à formação de $\text{OH}^-$ pela redução de $\text{O}_2$ dissolvido. O estudante compara três cenários clássicos sobre pregos de aço/ferro: (i) prego dobrado/tensionado isolado (corrosão diferencial por deformação mecânica e aeração), (ii) par galvânico **$\text{Fe–Cu}$** ou **$\text{Fe–Sn}$** (aceleração anódica do ferro) e (iii) proteção catódica por **ânodo de sacrifício ($\text{Fe–Zn}$ ou $\text{Fe–Mg}$)**, interpretando as intersecções nas curvas de polarização de Evans/Tafel ($E_{\text{corr}}$ e $I_{\text{corr}}$).

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 5 (Físico-Química):** **M15** (`eletroquimica-dinamica-e-corrosao` — cinética de eletrodo, equação de Butler–Volmer, gráfico de Tafel, corrente de corrosão $I_{\text{corr}}$, diagramas de Pourbaix e proteção catódica/passivação).
- **Módulos da Trilha 1 (Química Inorgânica):** **M7** (`redox` — potenciais padrão de redução $E^\circ$, Nernst e estabilidade da água) e **M10** (`tlv-e-tom` / `tlv` — complexos cianeto de ferro e intervalo de transferência de carga no azul da Prússia).
- **Módulos da Trilha 2 (Química Analítica):** **M9** (`volumetria-redox`) e **M7** (`volumetria-acido-base` — faixa de transição da fenolftaleína).
- **Peças 3D genéricas reutilizadas (`src/data/lab/`):** `balanca.ts`, `chapa.ts` (aquecimento do ágar até ebulição branda para solubilização), `frascoReagente.ts` ($\text{NaCl}$, $\text{K}_3[\text{Fe(CN)}_6]$, fenolftaleína, ágar-ágar) e `recipienteResiduo.ts` (bombonas GHS).
- **Peças 3D novas específicas da bancada (medidas `[PENDENTE_FONTE]`):** placas de Petri de vidro ($90\text{ mm}$), pregos de ferro/aço (reto e dobrado a $90^\circ$), fios/fitas limpas de $\text{Zn}$, $\text{Mg}$ e $\text{Cu}$ enroláveis sobre os pregos, e lixa fina de limpeza metálica.

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Semirreações eletroquímicas e detecção colorimétrica
1. **Oxidação anódica do ferro (corrosão):**
   $$\text{Fe}(\text{s}) \longrightarrow \text{Fe}^{2+}(\text{aq}) + 2\,e^-$$
2. **Redução catódica do oxigênio dissolvido em meio neutro/aerado:**
   $$\text{O}_2(\text{g}) + 2\,\text{H}_2\text{O}(\text{l}) + 4\,e^- \longrightarrow 4\,\text{OH}^-(\text{aq})$$
   *(em meio ácido sem aeração, também $\text{2 H}^+(\text{aq}) + 2e^- \to \text{H}_2(\text{g})$).*
3. **Detecção do ânodo ($\text{Fe}^{2+}$) — Formação de azul da Prússia (ferroxil):**
   $$\text{Fe}^{2+}(\text{aq}) + \text{K}^+(\text{aq}) + [\text{Fe(CN)}_6]^{3-}(\text{aq}) \longrightarrow \text{KFe}^{\text{III}}[\text{Fe}^{\text{II}}(\text{CN})_6](\text{s})\ \text{(azul intenso)}$$
   - *Nota química:* o complexo azul insolúvel resulta da transferência eletrônica de intervalo misto $\text{Fe(II)}/\text{Fe(III)}$ em ponte cianeto (`[PENDENTE_FONTE: confirmar fórmula estequiométrica e referência primária do ensaio ferroxil em J. Chem. Educ.]`).
4. **Detecção do cátodo ($\text{OH}^-$):** fenolftaleína vira de incolor para rosa/magenta acima de $\text{pH } 8{,}2\text{–}8{,}3$ (**CRC-84**, p. 8-15; **Skoog-Fund8**, Tab. 14.1, p. 377).
5. **Proteção catódica por ânodo de sacrifício ($\text{Zn}$ ou $\text{Mg}$):**
   $$\text{Zn}(\text{s}) \longrightarrow \text{Zn}^{2+}(\text{aq}) + 2\,e^- \quad \text{ou} \quad \text{Mg}(\text{s}) \longrightarrow \text{Mg}^{2+}(\text{aq}) + 2\,e^-$$
   - Os elétrons fornecidos pelo metal mais redutor fluem para o ferro, forçando a redução de $\text{O}_2$ sobre o aço (halo rosa ao redor do prego de $\text{Fe}$) e suprimindo $\text{Fe} \to \text{Fe}^{2+}$ (ausência de azul da Prússia no prego!).

### 3.2. Constantes e potenciais conferidos no acervo
| Parâmetro / Par redox | Valor conferido | Fonte conferida no acervo |
|---|---|---|
| $\text{Mg}^{2+}(\text{aq}) + 2e^- \to \text{Mg}(\text{s})$ | $E^\circ = -2{,}372\text{ V}$ | **CRC-84**, *Electrochemical Series* (PDF p. 1227) |
| $\text{Zn}^{2+}(\text{aq}) + 2e^- \to \text{Zn}(\text{s})$ | $E^\circ = -0{,}7618\text{ V}$ | **CRC-84**, *Electrochemical Series* (PDF p. 1222, 1226) |
| $\text{Fe}^{2+}(\text{aq}) + 2e^- \to \text{Fe}(\text{s})$ | $E^\circ = -0{,}447\text{ V}$ (e $-0{,}44\text{ V}$ no Atkins-FQ8 p. 948) | **CRC-84**, *Electrochemical Series* (PDF p. 1219); **Atkins-FQ8** p. 948 |
| $\text{Sn}^{2+}(\text{aq}) + 2e^- \to \text{Sn}(\text{s})$ | $E^\circ = -0{,}1375\text{ V}$ (e $-0{,}14\text{ V}$ no Atkins-FQ8 p. 950) | **CRC-84**, *Electrochemical Series* (PDF p. 1221); **Atkins-FQ8** p. 950 |
| $\text{Cu}^{2+}(\text{aq}) + 2e^- \to \text{Cu}(\text{s})$ | $E^\circ = +0{,}3419\text{ V}$ | **CRC-84**, *Electrochemical Series* (PDF p. 1223) |
| $\text{O}_2(\text{g}) + 2\text{H}_2\text{O}(\text{l}) + 4e^- \to 4\,\text{OH}^-(\text{aq})$ | $E^\circ = +0{,}401\text{ V}$ | **CRC-84**, *Electrochemical Series* (PDF p. 1223) |
| $\text{O}_2(\text{g}) + 4\text{H}^+(\text{aq}) + 4e^- \to 2\text{H}_2\text{O}(\text{l})$ | $E^\circ = +1{,}229\text{ V}$ | **CRC-84**, *Electrochemical Series* (PDF p. 1220, 1224) |
| Corrente de corrosão e aproximação de Tafel | $I_{\text{corr}} = j_0 A\, e^{F\Delta E / 4RT}$ ($\alpha = 1/2$); $\ln(-j) = \ln j_0 - \alpha f\eta$ | **Atkins-FQ8**, Cap. 25, Eqs. 25.47 e 25.66 (p. 939, 949) |
| Receita exata do gel ferroxil ($\text{\%}$ ágar, $[\text{NaCl}]$, $[\text{K}_3\text{Fe(CN)}_6]$, vol. fenolftaleína) e densidades de corrente de troca $j_0$ para curvas de Evans | `[PENDENTE_FONTE]` *(conferir artigo primário N2 de ensaio ferroxil e tabela cinética de eletrodos para não inventar $j_0$)* | `[PENDENTE_FONTE]` |

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Fórmula | Papel experimental | Perigos / GHS *(códigos H a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| Hexacianoferrato(III) de potássio | $\text{K}_3[\text{Fe(CN)}_6]$ | Indicador específico de $\text{Fe}^{2+}$ (gera azul da Prússia no ânodo) | Irritante ocular/cutâneo leve; **nunca misturar com ácidos fortes** (risco de liberação de $\text{HCN}$!) `[PENDENTE_FONTE: PubChem]` | **Bombona C (Sais de Ferro / Complexos Cianeto — nunca acidificar!):** armazenar separado de resíduos ácidos |
| Fenolftaleína (solução alcoólica) | $\text{C}_{20}\text{H}_{14}\text{O}_4$ | Indicador alcalino para $\text{OH}^-$ no cátodo ($\text{pH} > 8{,}2$, rosa) | Solvente inflamável; fenolftaleína possui alerta toxicológico crônico `[PENDENTE_FONTE: PubChem]` | Quantidade mínima incorporada no gel segue para sólido/gel contaminado; sobras líquidas do frasco vão para **Bombona B (Orgânicos)** |
| Cloreto de sódio ($\text{NaCl}$) | $\text{NaCl}$ | Eletrólito suporte para fechar a condução iônica no gel | Sem perigos significativos em uso diluído | Integrado ao gel de ágar |
| Ágar-ágar | Polissacarídeo | Matriz gelificante que imobiliza os íons para evitar convecção e revelar halos locais | Não perigoso (cuidado térmico ao aquecer a $\sim 90\,^\circ\text{C}$) | Descarte sólido não perigoso ou segregado conforme protocolo local caso contenha $\text{Cu}^{2+}/\text{Zn}^{2+}$ e cianocomplexos |
| Metais ($\text{Fe}, \text{Zn}, \text{Mg}, \text{Cu}$) | $\text{Fe}, \text{Zn}, \text{Mg}, \text{Cu}$ | Corpos de prova anódicos/catódicos | Limalha/pó de $\text{Mg}$ é inflamável; placas/fios limpos seguros com luvas | Lavar, secar e recolher em **Recipiente de Metais Sólidos** para reaproveitamento/descarte metálico |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)
1. **Zona 1 — Preparo dos Corpos de Prova:** lixa abrasiva, prego reto de ferro, prego dobrado a $90^\circ$ (tensão mecânica residual), fios/fitas de $\text{Cu}$, $\text{Zn}$ e $\text{Mg}$, além de 3 placas de Petri limpas e rotuladas (Placa 1: Fe dobrado; Placa 2: par Fe–Cu; Placa 3: par Fe–Zn / Fe–Mg).
2. **Zona 2 — Preparo do Gel Ferroxil e Incubação:** chapa aquecedora com béquer contendo $\text{NaCl}$ + ágar-ágar, frascos de $\text{K}_3[\text{Fe(CN)}_6]$ e fenolftaleína (adicionados após resfriamento brando abaixo de $60\,^\circ\text{C}$), e bancada iluminada para observar o crescimento dos halos azuis e rosas ao longo de $15\text{–}60\text{ min}$ acelerados no tempo simulado.
3. **Zona 3 — Estação de Resíduos:** recipiente para metais sólidos e bombona segregada para resíduos contendo $[\text{Fe(CN)}_6]^{3-}$ (com aviso explícito de proibição de ácido!).
4. **4 Quadros na parede (clicáveis para ampliar):** (I) Pilha local de corrosão e reação do ferroxil (azul no ânodo, rosa no cátodo); (II) Série eletroquímica comparada ($\text{Mg} < \text{Zn} < \text{Fe} < \text{Sn} < \text{Cu} < \text{O}_2$); (III) Diagrama de Evans ($\log |I| \times E$ mostrando deslocamento de $E_{\text{corr}}$ e $I_{\text{corr}}$); (IV) Zona de imunidade, corrosão e passivação (conceito de Pourbaix $E\text{–pH}$).

### 5.2. Fluxograma e ações por objeto
1. **Lixar e montar os corpos de prova nas 3 placas de Petri:** remover camada de óxido superficial dos pregos e enrolar firmemente fio de $\text{Cu}$ na Placa 2 e fita de $\text{Zn}$ (ou $\text{Mg}$) na Placa 3, mantendo contato metal–metal direto.
2. **Preparar a solução gelificante de ferroxil:** dissolver $\text{NaCl}$ e ágar em água aquecida na chapa; desligar o aquecimento e, ao amornar ($\sim 50\text{–}55\,^\circ\text{C}$), adicionar gotas de $\text{K}_3[\text{Fe(CN)}_6]$ e fenolftaleína sem ferver o indicador.
3. **Verter o gel sobre as placas e acompanhar a evolução temporal:** cobrir os pregos com camada fina de ágar morno; após geleificação (suprime convecção!), avançar o relógio experimental e observar:
   - *Placa 1 (Fe dobrado):* azul da Prússia concentra-se na cabeça, na ponta e na dobra tensionada (regiões de maior energia livre/tensão mecânica $\to$ ânodos) e rosa ao longo da haste lisa (cátodo).
   - *Placa 2 (Fe–Cu):* halo azul intenso espalha-se por todo o prego de ferro ($E^\circ = -0{,}447\text{ V}$), enquanto o fio de cobre ($+0{,}342\text{ V}$) fica cercado por auréola rosa intensa de $\text{OH}^-$.
   - *Placa 3 (Fe–Zn / Fe–Mg):* o halo rosa envolve o prego de ferro (protegido catodicamente como cátodo!), enquanto precipitado branco/gelatinoso de $\text{Zn(OH)}_2$ forma-se ao redor do zinco sacrificado sem azul da Prússia no ferro!
4. **Inspecionar o diagrama de Evans/Tafel acoplado:** tocar em cada placa abre no painel lateral o cruzamento das retas de Tafel anódica e catódica mostrando por que $I_{\text{corr}}(\text{Fe–Cu}) > I_{\text{corr}}(\text{Fe})$ e por que o acoplamento com $\text{Zn}$ empurra o potencial misto do $\text{Fe}$ abaixo de seu potencial de equilíbrio (zona de imunidade).
5. **Segregar resíduos:** retirar metais sólidos para reciclagem e destinar o gel com ferricianeto à bombona específica sem contato ácido.

### 5.3. Erros de bancada simulados (mínimo 4)
1. **Não lixar os metais antes de enrolar $\text{Zn}$ ou $\text{Cu}$:** óxidos isolantes rompem o contato elétrico direto entre os metais, impedindo a proteção catódica na Placa 3 e fazendo o prego enferrujar normalmente.
2. **Verter o ferroxil sem ágar (só água salina):** a convecção dispersa $\text{Fe}^{2+}$ e $\text{OH}^-$ por toda a placa, misturando tudo num caldo turvo sem localizar ânodos e cátodos.
3. **Enrolar estanho ($\text{Sn}$) ou cobre ($\text{Cu}$) achando que "protege" um prego riscado:** igual à folha-de-flandres riscada (**Atkins-FQ8** p. 950), o metal mais nobre transforma o ferro exposto em ânodo pequeno e acelera sua corrosão localizada!
4. **Misturar sobra de ferricianeto com ácido forte na estação de resíduos:** alerta crítico de segurança bloqueando o descarte com explicação sobre geração de gás cianídrico ($\text{HCN}$).

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"
- **Modo demonstração:** $\ge 6\text{ s}$ por etapa ($0{,}5\times / 1\times / 2\times$, legenda narrada), comparando lado a lado as 3 placas de Petri e destacando os potenciais da série eletroquímica.
- **Lupa molecular (presa às placas de Petri):** mostra átomos de $\text{Fe}$ na ponta/dobra perdendo elétrons e liberando $\text{Fe}^{2+}$ (capturado por $[\text{Fe(CN)}_6]^{3-}$), enquanto os elétrons viajam pelo metal até a superfície lisa (Placa 1), fio de $\text{Cu}$ (Placa 2) ou retornam do $\text{Zn}$ para o $\text{Fe}$ (Placa 3) para reduzir $\text{O}_2 + 2\text{H}_2\text{O} \to 4\text{OH}^-$ (com aviso explícito de escala).

### 5.5. Discussão do experimento (cartões de previsão por toque)
1. **Cartão 1 (Teoria — Prego dobrado):** *Por que a dobra de $90^\circ$, a ponta e a cabeça do prego ficam azuis enquanto o corpo liso fica rosa?* (Previsão por toque $\to$ revela que o trabalho mecânico a frio aumenta a energia interna/potencial químico local dos átomos de Fe nas regiões tensionadas, tornando-as anódicas em relação à haste menos tensionada).
2. **Cartão 2 (Metodologia — Papel do ágar-ágar e do $\text{NaCl}$):** *O que aconteceria se removêssemos o $\text{NaCl}$ ou o ágar-ágar da placa?* (Previsão por toque $\to$ revela que sem $\text{NaCl}$ a resistência iônica do meio atrasa drasticamente a corrosão, e sem ágar a convecção destrói a resolução espacial dos halos azul e rosa).
3. **Cartão 3 (Teoria — Zinco vs Estanho sobre aço riscado):** *Se um casco de aço revestido com zinco sofrer um risco profundo comparável a outro revestido com estanho ($E^\circ_{\text{Sn}^{2+}/\text{Sn}} = -0{,}138\text{ V}$), qual prego sofre corrosão acelerada no risco?* (Previsão por toque $\to$ revela que o estanho é mais nobre que o ferro ($-0{,}447\text{ V}$), tornando o aço exposto o ânodo; já o zinco ($-0{,}762\text{ V}$) sacrifica-se protegendo o aço mesmo riscado — **Atkins-FQ8** p. 950).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "eletroquimica-dinamica-e-corrosao",
    "enunciado": "Em um ensaio com indicador ferroxil em gel de ágar salino (NaCl), um prego de ferro puro (E°(Fe²⁺/Fe) = −0,447 V) teve metade de sua haste firmemente enrolada com fita de zinco metálico (E°(Zn²⁺/Zn) = −0,762 V), enquanto outro prego idêntico foi enrolado com fio de cobre (E°(Cu²⁺/Cu) = +0,342 V). Após 40 minutos em contato com o ar, quais colorações serão observadas junto à superfície exposta do ferro em cada placa?",
    "alternativas": [
      {
        "texto": "Na placa Fe–Zn, o prego de ferro fica cercado por halo rosa (cátodo protegido) sem formação de azul da Prússia; na placa Fe–Cu, o ferro fica intensamente azul (ânodo corroído) e o cobre fica cercado por halo rosa.",
        "correta": true,
        "porque": "Correta: como E°(Zn²⁺/Zn) < E°(Fe²⁺/Fe) < E°(Cu²⁺/Cu), no par Fe–Zn o zinco atua como ânodo de sacrifício oxidando-se preferencialmente e fornecendo elétrons ao ferro, onde O₂ reduz a OH⁻ (rosa com fenolftaleína); no par Fe–Cu, o ferro é o metal menos nobre, oxidando-se a Fe²⁺ (azul da Prússia com ferricianeto) enquanto O₂ reduz sobre o cobre (rosa)."
      },
      {
        "texto": "Em ambas as placas o prego de ferro fica cercado de azul da Prússia, pois tanto Zn quanto Cu apenas catalisam a oxidação do ferro pelo oxigênio.",
        "correta": false,
        "porque": "Incorreta: zinco não catalisa a oxidação do ferro; por ter potencial padrão mais negativo (−0,762 V vs −0,447 V), ele polariza catodicamente o ferro e assume a reação anódica."
      },
      {
        "texto": "Na placa Fe–Zn, o ferro fica azul e o zinco fica rosa porque o zinco forma uma película azul de hexacianoferrato.",
        "correta": false,
        "porque": "Incorreta: o íon Zn²⁺ não forma azul da Prússia com [Fe(CN)₆]³⁻ (forma precipitado branco/amarelado com ferro/ferricianeto apenas em certas condições, nunca azul da Prússia), e os elétrons saem do zinco para o ferro."
      },
      {
        "texto": "Na placa Fe–Cu, o fio de cobre fica azul pela formação de Cu²⁺ com ferricianeto e o ferro permanece intacto com halo rosa.",
        "correta": false,
        "porque": "Incorreta: como E°(Cu²⁺/Cu) = +0,342 V é muito superior a −0,447 V, o cobre é o cátodo termodinamicamente protegido pelo ferro na pilha galvânica Fe–Cu."
      }
    ],
    "dicas": [
      "Compare os potenciais padrão de redução (CRC-84): o metal de menor E° sofre oxidação (ânodo).",
      "Lembre o que cada indicador detecta no gel ferroxil: K₃[Fe(CN)₆] revela Fe²⁺ (azul) e fenolftaleína revela OH⁻ gerado no cátodo (rosa)."
    ],
    "resolucao": "Pela série eletroquímica (CRC-84 PDF p. 1219, 1222–1223), Zn (−0,762 V) protege catodicamente o Fe (−0,447 V), deslocando a redução de O₂ (+0,401 V em meio neutro/básico) para a superfície do Fe (halo rosa). Já Cu (+0,342 V) acelera a oxidação anódica do Fe, produzindo Fe²⁺ e azul da Prússia no prego e OH⁻ no cobre (Atkins-FQ8 Cap. 25.13, p. 948–950).",
    "fonte": {"tipo": "autoral", "referencia": "Atkins-FQ8 Cap. 25.13 p. 948–950; CRC-84 PDF p. 1219, 1222, 1223"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "eletroquimica-dinamica-e-corrosao",
    "enunciado": "Duas chapas idênticas de aço-carbono foram riscadas até expor o metal base e mergulhadas em névoa salina aerada: a chapa X recebeu originalmente revestimento de zinco (galvanização) e a chapa Y recebeu revestimento de estanho (folha-de-flandres). Considerando os potenciais padrão de redução (Zn²⁺/Zn = −0,762 V; Fe²⁺/Fe = −0,447 V; Sn²⁺/Sn = −0,138 V) e a razão de áreas entre ânodo e cátodo, o que ocorre no risco?",
    "alternativas": [
      {
        "texto": "A chapa Y (estanho) sofre corrosão severa e localizada no ferro exposto, pois o aço atua como pequeno ânodo acoplado a uma grande área catódica de estanho; já na chapa X (zinco), o revestimento se oxida ao redor mantendo o ferro do risco catodicamente protegido.",
        "correta": true,
        "porque": "Correta: quando a película de Sn (−0,138 V) é rompida, o Fe (−0,447 V) torna-se o ânodo; como toda a superfície extensa de Sn reduz O₂ (alta corrente catódica total I_c), a conservação de carga (I_a = I_c) concentra uma enorme densidade de corrente anódica j_a no pequeno risco de Fe. No caso do Zn (−0,762 V), o próprio Zn permanece como ânodo sacrificial."
      },
      {
        "texto": "A chapa X corrói o ferro mais rápido porque o zinco tem potencial mais negativo e atrai mais oxigênio para o risco.",
        "correta": false,
        "porque": "Incorreta: o potencial mais negativo do zinco torna o zinco mais facilmente oxidável que o ferro, convertendo o ferro em cátodo imune enquanto houver zinco eletricamente conectado."
      },
      {
        "texto": "Ambas as chapas sofrem exatamente a mesma taxa de corrosão no ferro porque o risco expôs a mesma área de aço ao oxigênio.",
        "correta": false,
        "porque": "Incorreta: a área exposta de ferro não atua isoladamente; o contato elétrico com o revestimento forma uma célula galvânica cuja polaridade e razão de áreas anódica/catódica alteram drasticamente I_corr."
      },
      {
        "texto": "Nenhuma das duas chapas corrói em meio salino porque Zn²⁺ e Sn²⁺ precipitam instantaneamente cloretos insolúveis que selam o risco.",
        "correta": false,
        "porque": "Incorreta: ZnCl₂ e SnCl₂ são sais solúveis em água e o íon Cl⁻ na verdade facilita a ruptura de filmes passivantes."
      }
    ],
    "dicas": [
      "Ordene Zn, Fe e Sn pelo potencial padrão de redução.",
      "Use o balanço de corrente de corrosão I_corr = j_a·A_a = j_c·A_c (Atkins-FQ8 Eq. 25.67, p. 949) para avaliar o efeito de um ânodo muito pequeno."
    ],
    "resolucao": "Como E°(Sn²⁺/Sn) > E°(Fe²⁺/Fe) > E°(Zn²⁺/Zn), um risco no estanho expõe o ferro como ânodo de pequena área acoplado a um cátodo grande de estanho, acelerando a corrosão por pite/fresta do ferro; já o zinco protege o ferro sacrificialmente mesmo após danos mecânicos no revestimento (Atkins-FQ8 Cap. 25.13, p. 949–950; CRC-84 PDF p. 1219, 1221–1222).",
    "fonte": {"tipo": "autoral", "referencia": "Atkins-FQ8 Cap. 25.13 p. 949–950; CRC-84 PDF p. 1219, 1221–1222"},
    "revisao": "ia"
  }
]
```
