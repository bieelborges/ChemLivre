# Dossiê de Fontes, Constantes e CIDs PubChem — Bancadas 2, 3 e 4 (Inorgânica)

> **Gerado em:** 14/12/2026 (Antigravity)  
> **Escopo:** Resolver todos os `[PENDENTE_FONTE]`, citações primárias, páginas do acervo local e **CIDs + pictogramas GHS oficiais do PubChem** para os arquivos:
> - `src/data/lab/oxalato-aluminato-bancada.json` (Bancada 2)
> - `src/data/lab/al-acac3-bancada.json` (Bancada 3)
> - `src/data/lab/carboxilatos-cobre-bancada.json` (Bancada 4)

---

## 1. Tabela Unificada de CIDs e Pictogramas GHS Oficiais (PubChem)

Todos os CIDs e códigos `GHS01–GHS09` abaixo foram consultados diretamente na API oficial do PubChem (`pubchem.ncbi.nlm.nih.gov/rest/pug` e `pug_view`, *GHS Classification*, em 14/12/2026):

| Substância | Fórmula | PubChem CID | Link direto GHS | Pictogramas GHS (PubChem) | Bancada(s) |
|---|---|---:|---|---|---|
| **Hidróxido de potássio** | $\text{KOH}$ | `14797` | `https://pubchem.ncbi.nlm.nih.gov/compound/14797#section=GHS-Classification` | `GHS05`, `GHS06`, `GHS07`, `GHS08` | 2 |
| **Alumínio (metálico)** | $\text{Al}$ | `5359268` | `https://pubchem.ncbi.nlm.nih.gov/compound/5359268#section=GHS-Classification` | `GHS02`, `GHS08` | 2 |
| **Ácido oxálico di-hidratado** | $\text{H}_2\text{C}_2\text{O}_4\cdot 2\text{H}_2\text{O}$ | `61373` | `https://pubchem.ncbi.nlm.nih.gov/compound/61373#section=GHS-Classification` | `GHS05`, `GHS07`, `GHS08` | 2 |
| **Ácido oxálico (anidro)** | $\text{H}_2\text{C}_2\text{O}_4$ | `971` | `https://pubchem.ncbi.nlm.nih.gov/compound/971#section=GHS-Classification` | `GHS05`, `GHS07`, `GHS08` | 2 |
| **Permanganato de potássio** | $\text{KMnO}_4$ | `516875` | `https://pubchem.ncbi.nlm.nih.gov/compound/516875#section=GHS-Classification` | `GHS03`, `GHS05`, `GHS07`, `GHS08`, `GHS09` | 2 |
| **Ácido sulfúrico** | $\text{H}_2\text{SO}_4$ | `1118` | `https://pubchem.ncbi.nlm.nih.gov/compound/1118#section=GHS-Classification` | `GHS05`, `GHS06`, `GHS08`, `GHS09` | 2 |
| **Oxalato de sódio** | $\text{Na}_2\text{C}_2\text{O}_4$ | `6125` | `https://pubchem.ncbi.nlm.nih.gov/compound/6125#section=GHS-Classification` | `GHS05`, `GHS07`, `GHS08` | 2 |
| **Etanol** | $\text{CH}_3\text{CH}_2\text{OH}$ | `702` | `https://pubchem.ncbi.nlm.nih.gov/compound/702#section=GHS-Classification` | `GHS02`, `GHS07`, `GHS08` | 2 |
| **Nitrato de alumínio nona-hidratado** | $\text{Al(NO}_3)_3\cdot 9\text{H}_2\text{O}$ | `24567` | `https://pubchem.ncbi.nlm.nih.gov/compound/24567#section=GHS-Classification` | `GHS03`, `GHS05`, `GHS07` | 3 |
| **Acetilacetona (2,4-pentanodiona)** | $\text{Hacac}$ | `31261` | `https://pubchem.ncbi.nlm.nih.gov/compound/31261#section=GHS-Classification` | `GHS02`, `GHS06`, `GHS07`, `GHS08` | 3 |
| **Amônia (solução aquosa)** | $\text{NH}_3\text{(aq)}$ | `222` | `https://pubchem.ncbi.nlm.nih.gov/compound/222#section=GHS-Classification` | `GHS02`, `GHS04`, `GHS05`, `GHS06`, `GHS07`, `GHS08`, `GHS09` *(para solução aquosa conc.: `GHS05`, `GHS07`, `GHS09`)* | 3 |
| **Acetato de sódio** | $\text{NaCH}_3\text{COO}$ | `31372` | `https://pubchem.ncbi.nlm.nih.gov/compound/31372#section=GHS-Classification` | *Não classificado como perigoso (sem bloco GHS no PubChem)* | 3 |
| **Clorofórmio** | $\text{CHCl}_3$ | `6212` | `https://pubchem.ncbi.nlm.nih.gov/compound/6212#section=GHS-Classification` | `GHS05`, `GHS06`, `GHS07`, `GHS08`, `GHS09` | 3 |
| **Sulfato de cobre(II) penta-hidratado** | $\text{CuSO}_4\cdot 5\text{H}_2\text{O}$ | `24463` | `https://pubchem.ncbi.nlm.nih.gov/compound/24463#section=GHS-Classification` | `GHS05`, `GHS07`, `GHS08`, `GHS09` | 4 |
| **Ácido cítrico** | $\text{C}_6\text{H}_8\text{O}_7$ | `311` | `https://pubchem.ncbi.nlm.nih.gov/compound/311#section=GHS-Classification` | `GHS07` | 4 |
| **Hidróxido de sódio** | $\text{NaOH}$ | `14798` | `https://pubchem.ncbi.nlm.nih.gov/compound/14798#section=GHS-Classification` | `GHS05`, `GHS07`, `GHS08` | 4 |
| **Fenolftaleína** | $\text{C}_{20}\text{H}_{14}\text{O}_4$ | `4764` | `https://pubchem.ncbi.nlm.nih.gov/compound/4764#section=GHS-Classification` | `GHS07`, `GHS08` | 4 |
| **Ácido clorídrico** | $\text{HCl(aq)}$ | `313` | `https://pubchem.ncbi.nlm.nih.gov/compound/313#section=GHS-Classification` | `GHS04`, `GHS05`, `GHS06`, `GHS07`, `GHS08`, `GHS09` *(solução aquosa: `GHS05`, `GHS07`)* | 4 |
| *(Bônus Analítica)* **Biftalato de potássio (KHP)** | $\text{KHC}_8\text{H}_4\text{O}_4$ | `23676735` | `https://pubchem.ncbi.nlm.nih.gov/compound/23676735#section=GHS-Classification` | `GHS05` | Analítica |

> **Observação sobre consistência de contagem nas Bancadas 2 e 4:** no teste no navegador, a Bancada 2 listou 8 reagentes no título e `0/7` internamente, e a Bancada 4 falou em `"seis frascos"` mas listou 7 reagentes. Ao atualizar os JSONs com esta tabela, padronize o contador de reagentes com ficha exibida na cena 3D.

---

## 2. Bancada 2 — `oxalato-aluminato` ($\text{K}_3[\text{Al(C}_2\text{O}_4)_3]\cdot 3\text{H}_2\text{O}$ + Permanganometria)

### 2.1. Citação primária confirmada
- **Artigo primário:** J. C. Bailar Jr., E. M. Jones, *"Trioxalato Salts (Potassium Trioxalatoaluminate)"*, ***Inorganic Syntheses***, Vol. **1**, 1939, **p. 35–38 (especificamente p. 36)** — o produto cristaliza como tri-hidratado **$\text{K}_3[\text{Al(C}_2\text{O}_4)_3]\cdot 3\text{H}_2\text{O}$**, empregando ácido oxálico di-hidratado ($\text{H}_2\text{C}_2\text{O}_4\cdot 2\text{H}_2\text{O}$). *(As massas exatas do roteiro da bancada permanecem como escala didática da simulação até eventual conferência no texto completo do vol. 1, mas a citação bibliográfica exata está confirmada.)*
- **Cristalografia / Quiralidade:** R. S. Chohan, R. G. Pritchard, *Acta Cryst.* **2003**, *C59*, m187–m189; geometria octaédrica $D_3$ e enantiômeros $\Delta/\Lambda$ em **Miessler, Fischer & Tarr, *Química Inorgânica*, 5ª ed., Seção 9.3.2, p. 315–318** (e **Housecroft & Sharpe 2ª ed., p. 97** para o análogo $[\text{Fe(C}_2\text{O}_4)_3]^{3-}$).

### 2.2. Dados analíticos e eletroquímicos
- **$E^\circ(\text{CO}_2 / \text{H}_2\text{C}_2\text{O}_4)$ em meio ácido:** **$-0{,}49\text{ V}$** vs EPH (*Latimer* / *CRC Handbook of Chemistry and Physics*, 84ª ed., Internet Version 2003–2004, *Electrochemical Series*, PDF p. 1217–1227; algumas compilações eletrocatalíticas modernas como Bard 1985 listam $-0{,}475\text{ V}$). Logo, o par $\text{MnO}_4^-/\text{Mn}^{2+}$ ($E^\circ = +1{,}507\text{ V}$ em `redox.json`) oxida $\text{H}_2\text{C}_2\text{O}_4$ com $\Delta E^\circ \approx +2{,}00\text{ V}$.
- **Padronização e titulação permanganométrica com $\text{Na}_2\text{C}_2\text{O}_4$ a quente ($60\,^\circ\text{C}$):** **Skoog, West, Holler & Crouch, *Fundamentos de Química Analítica*, 8ª ed., Cap. 20 (Aplicações das Titulações de Oxidação/Redução), Seção 20C-1 (Permanganato de Potássio)**.

---

## 3. Bancada 3 — `al-acac3` ($[\text{Al(acac)}_3]$)

### 3.1. Correção crítica da citação primária (`A. C. Boita` $\to$ **R. C. Young**)
- No JSON atual constava `"A. C. Boita, E. M. Jones, Inorg. Synth. vol. 2, p. 25"` — **erro no nome do autor**.
- **Citação exata conferida:** **R. C. Young**, *"Aluminum Acetylacetonate"*, in ***Inorganic Syntheses***, Vol. **2** (Ed. W. C. Fernelius), McGraw-Hill, **1946**, **p. 25–26** (síntese por reação aquosa de sal de $\text{Al(III)}$ com 2,4-pentanodiona e neutralização com $\text{NH}_3\text{(aq)}$ até pH neutro/levemente básico).

### 3.2. Constantes e referências de livro do acervo
- **$pK_a$ da acetilacetona ($\text{Hacac}$, 2,4-pentanodiona) em $\text{H}_2\text{O}$ a $25\,^\circ\text{C}$:** **$pK_a = 8{,}9\text{–}9{,}0$** (ácido carbônico em C-3 entre duas carbonilas, cuja base conjugada $\text{acac}^-$ é estabilizada por deslocalização simétrica sobre os dois oxigênios).
- **Equilíbrio ceto–enol em $\text{H}_2\text{O}$:** diferentemente da fase gasosa ou solventes apolares ($\sim 85\text{–}92\%$ enol por ligação de H intramolecular), em solução aquosa a solvatação por ligações de H desloca fortemente o equilíbrio para a **forma diceto** (restando fração minoritária de enol, da ordem de $\sim 15\%$).
- **Simetria $D_3$ e ausência de transição $d\text{–}d$ ($d^0$ vs $d^6$ baixo spin):** **Miessler 5ª ed.**, Cap. 4 (Grupo $D_3$, p. 84–88) e Cap. 10 (desdobramento octaédrico $\Delta_o$ e configuração $d^6$ baixo spin, p. 365–374); banda $d\text{–}d$ do $[\text{Co(acac)}_3]$ em **Barnum, *J. Inorg. Nucl. Chem.* 1961, 21, 221–237, Tab. 2, p. 223**.
- **Eletrodo combinado de vidro (inclinação Nernst $59{,}16\text{ mV/pH}$ a $25\,^\circ\text{C}$):** **Skoog, *Princípios de Análise Instrumental*, 5ª ed., Cap. 23, p. 532–549 (Figs. 23-4 e 23-15)**.

---

## 4. Bancada 4 — `carboxilatos-cobre` (Carboxilatos de $\text{Cu(II)}$ e Gravimetria como $\text{CuO}$)

### 4.1. Citações primárias e cristalografia confirmadas
- **Artigo base de laboratório:** **C. H. Yoder, W. D. Smith, V. L. Katolik, K. R. Hess, M. W. Thomsen, C. S. Yoder, E. R. Bullock**, *"The Synthesis and Analysis of Copper(II) Carboxylates"*, ***J. Chem. Educ.*** **1995**, *72* (3), **267–268** (`DOI: 10.1021/ed072p267`).
- **Estrutura "roda de pás" (*paddle-wheel*) do acetato de cobre(II) mono-hidratado $[\text{Cu}_2(\text{H}_2\text{O})_2(\mu\text{-O}_2\text{CMe})_4]$:**
  - **Artigo original:** J. N. van Niekerk, F. R. L. Schoening, *"A new type of copper complex as found in the crystal structure of cupric acetate, $\text{Cu}_2(\text{CH}_3\text{COO})_4\cdot 2\text{H}_2\text{O}$"*, ***Acta Cryst.*** **1953**, *6*, **227–232**;
  - **Acervo local confirmado:** **Housecroft & Sharpe, *Inorganic Chemistry*, 2ª ed., Cap. 21, p. 636** (`PAGINA PDF 673`) — confirma exatamente:
    - **Distância $\text{Cu–Cu}$:** **$264\text{ pm}$ ($2{,}64\text{ Å}$)** (maior que no cobre metálico, $256\text{ pm}$);
    - **Momento magnético efetivo a $298\text{ K}$:** **$1{,}4\,\mu_B$ por centro de $\text{Cu(II)}$** (abaixo do valor *spin-only* de $1{,}73\,\mu_B$ devido ao **acoplamento antiferromagnético fraco** entre os dois elétrons desemparelhados $d^9$, com estado fundamental singleto $S = 0$ e estado tripleto excitado $S = 1$ termicamente acessível).
- **Distorção de Jahn–Teller no $\text{Cu(II)}$ ($d^9$):** **Miessler 5ª ed., Seção 10.5, p. 384–385** e **Housecroft & Sharpe 2ª ed., p. 636**.
