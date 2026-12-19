# Contrato do módulo 2 (Bioquímica): Estrutura Primária, Secundária, Terciária e Quaternária de Proteínas (`estrutura-proteinas`)

> Escrito em 14/12/2026 (`revisao: "ia"`), **sem construção** em `src/` até aprovação do mapa mestre e fechamento das trilhas anteriores. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa de fontes: [`docs/fontes/trilha-bioquimica-mapa-mestre.md`](../fontes/trilha-bioquimica-mapa-mestre.md). Plano: `docs/planos/PLANO_BIOQUIMICA.md` (consolida M3 `estrutura-3d-e-dobramento-de-proteinas`, M4 `funcao-proteica-ligantes-e-alosteria` e Seção 3.4 de estrutura primária).

---

## 0. Fontes já localizadas

- **Lehninger-7** (*Principios de Bioquímica*, 7ª ed., Omega):
  - Cap. 3, Seção 3.4 (*Estructura de proteínas: estructura primaria*, p. 96–109): degradação de Edman (Fig. 3-25 e 3-27, p. 98–99), clivagem específica por proteases/CNBr (Tab. 3-6, p. 100), espectrometria de massas em tandem (p. 101–102) e síntese em fase sólida (p. 103–104).
  - Cap. 4 (*Estructura tridimensional de las proteínas*, p. 115–156): planaridade do grupo peptídico ($\text{C–N} = 1{,}32\text{ \AA}$, p. 118–119), mapa de Ramachandran $\phi, \psi$ (Fig. 4-3, p. 119), $\alpha$-hélice ($3{,}6$ resíduos/volta, passo $5{,}4\text{ \AA}$, p. 120–122), Tab. 4-1 de ângulos diedros (p. 121), folhas $\beta$ e giros $\beta$ (p. 123–124), dicroísmo circular (Fig. 4-10, p. 125), proteínas fibrosas ($\alpha$-queratina e colágeno `1CGD`, p. 126–131), proteínas globulares (`1MBO`, motivos, domínios e regiões intrinsecamente desordenadas, p. 131–141), estrutura quaternária (`2HHB`, p. 141–142), experimento de Anfinsen na RNase A (Fig. 4-27, p. 144), funil termodinâmico de dobramento (Fig. 4-29, p. 146), chaperonas/GroEL-GroES (p. 147–148) e fibrilas amiloides/príons (p. 149–151).
  - Cap. 5, Seção 5.1 (*Unión reversible de una proteína a un ligando*, p. 157–174): mioglobina (`1MBO`, $P_{50} = 0{,}26\text{ kPa}$, discriminação estérica $\text{O}_2/\text{CO}$ pela His distal E7, p. 160–163), hemoglobina $\alpha_2\beta_2$ e transição $T \leftrightarrow R$ (`1HGA`/`2HHB` estado T, `1BBB` estado R, p. 163–165), equação de Hill ($n_H \approx 3$, Eq. 5-16/5-17, p. 167), modelos MWC e KNF (p. 168–170), efeito Bohr ($\text{His}^{146}\beta$/HC3 + $\text{Asp}^{94}\beta$/FG1, p. 170–171), 2,3-BPG (Fig. 5-18, p. 172) e anemia falciforme ($\text{Glu6Val}$, p. 172–173).
- **McMurry-7** (*Química Orgánica*, 7ª ed., Cengage):
  - Cap. 26, Seções 26.5–26.9 (p. 1030–1040): análise de aminoácidos, mecanismo da degradação de Edman (Fig. 26.4, p. 1032), síntese automatizada de Merrifield (p. 1036–1038) e níveis estruturais (p. 1038–1040).
- **RCSB PDB (CC0):** `1MBO`, `2HHB`, `1HGA`, `1BBB`, `1CGD`, `4TNC` citados em Lehninger-7; resolução, método e seleção de cadeias a confirmar diretamente nos registros do RCSB (`[PENDENTE_FONTE]`).
- **Componentes e conceitos já existentes para reaproveitar:** `Proteina3D` / `Molecula3D` (carregamento 3D preguiçoso apenas no clique), `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor`, `Termo`, `QuestaoInterativa`; termos `grupo-heme`, `cooperatividade`, `equacao-de-hill` já presentes em `src/data/conceitos.json` (ver também ponte com Inorgânica M16 `bioinorganica`).

---

## 1. Dados: `src/data/bioquimica-estrutura-proteinas.json`

Toda entrada deve incluir `fonte` (obra + página impressa ou código PDB) e `"revisao": "ia"`.

- `geometria_esqueleto_peptidico`:
  - Comprimentos de ligação: $\text{C–N}$ peptídica $= 1{,}32\text{ \AA}$ vs amina $\text{C–N} = 1{,}49\text{ \AA}$ e dupla $\text{C=N} = 1{,}27\text{ \AA}$ (Lehninger-7 Cap. 4, p. 118–119).
  - Parâmetros da $\alpha$-hélice destra: $3{,}6$ resíduos por volta, passo axial de $5{,}4\text{ \AA}$, ponte de hidrogênio intramolecular $\text{C=O}(i) \cdots \text{H–N}(i+4)$ (Lehninger-7 p. 120–121).
- `ramachandran_estruturas_secundarias`:
  - Folha $\beta$ antiparalela: $\phi = -139^\circ$, $\psi = +135^\circ$ (Lehninger-7 Tab. 4-1, p. 121).
  - Giro $\beta$ tipo I ($i+1: -60^\circ, -30^\circ$; $i+2: -90^\circ, 0^\circ$) e tipo II ($i+1: -60^\circ, +120^\circ$; $i+2: +80^\circ, 0^\circ$) — conferir sinal exato de `i+1` no tipo II (`-60°` corrompido para `+602` no OCR).
  - `[PENDENTE_FONTE]`: conferir no PDF original do Lehninger-7 Tab. 4-1 (p. 121) os valores exatos corrompidos por OCR no `.txt` para **hélice $\alpha$ destra** ($\phi = -57^\circ, \psi$ ilegível), **folha $\beta$ paralela** (`1199 +118%` no OCR) e **tripla hélice do colágeno** (`-b1? +153?` no OCR), bem como as fronteiras poligonais das zonas permitida/adicional do mapa de L-Ala (Fig. 4-3, p. 119).
- `proteases_e_clivagem` (Lehninger-7 Tab. 3-6, p. 100 — conferir entradas completas de Tab. 3-6 por OCR `[PENDENTE_FONTE]`): tripsina (C-terminal de Lys, Arg), quimotripsina (C-terminal de Phe, Trp, Tyr), brometo de cianogênio (C-terminal de Met).
- `estruturas_pdb`:
  - `1MBO` (mioglobina, Lehninger-7 Fig. 5-5 p. 162), `2HHB` / `1HGA` (desoxihemoglobina estado T, p. 142, 165), `1BBB` (oxi/estado R hemoglobina, p. 165, 172), `1CGD` (colágeno, p. 130 — confirmar código exato no capítulo 4). Cada entrada deve registrar título, resolução e cadeias após conferência no RCSB PDB (`[PENDENTE_FONTE]`).
- `parametros_ligacao_oxigenio`:
  - Mioglobina: $P_{50} = 0{,}26\text{ kPa}$, $n_H = 1$ (Lehninger-7 p. 160, 167). Discriminação CO/$\text{O}_2$: $\sim 20\,000\times$ no hemo livre vs $\sim 40\times$ na mioglobina (p. 162).
  - Hemoglobina: $n_H \approx 3$ (Fig. 5-14, p. 167); saturação arterial $\approx 96\%$ e venosa $\approx 64\%$ (p. 163); valores numéricos exatos de $P_{50}$ em função de $\text{pH}$ (efeito Bohr) e $[2,3\text{-BPG}]$ marcados `[PENDENTE_FONTE]` para conferência das curvas das Figs. 5-12, 5-16 e 5-17.

---

## 2. Modelo puro: `src/lib/bioquimica-estrutura-proteinas.ts` + `.test.ts`

- `classificarRamachandran(phi_graus: number, psi_graus: number, residuo?: 'geral' | 'Gly' | 'Pro'): { regiao: 'alfa-direita' | 'alfa-esquerda' | 'beta-antiparalela' | 'beta-paralela' | 'colageno' | 'proibida'; choqueEsterico: boolean }` — avalia ângulos diedros $(\phi, \psi) \in [-180^\circ, 180^\circ]$ segundo os domínios do mapa de Ramachandran (habilitando zonas mais amplas para Gly e restrição em $\phi \approx -60^\circ$ para Pro, Lehninger-7 Fig. 4-3, p. 119).
- `digerirPeptideo(sequencia: string[], reagente: 'tripsina' | 'quimotripsina' | 'cnbr'): string[][]` — simula clivagem específica respeitando a regra de não clivagem quando o resíduo seguinte for `Pro` (conferir exceção de `Pro` na Tab. 3-6, p. 100 `[PENDENTE_FONTE]`) e devolve os fragmentos ordenados.
- `saturacaoHill(pO2_kPa: number, P50_kPa: number, nH: number): number` — calcula $\theta = \frac{p\text{O}_2^{n_H}}{p\text{O}_2^{n_H} + P_{50}^{n_H}}$ e `linearizacaoHill(pO2_kPa, P50_kPa, nH)` para o gráfico $\log(\theta/(1-\theta)) \times \log p\text{O}_2$.
- `transicaoTR(pO2_kPa: number, pH: number, bpg_mM: number): { thetaMb: number; thetaHb: number; p50Efetivo_kPa: number }` — acopla o modelo de Hill ao deslocamento qualitativo/paramétrico de $P_{50}$ por efeito Bohr e $2,3$-BPG (só usar coeficientes numéricos após conferência das Figs. 5-16/5-17 `[PENDENTE_FONTE]`, caso contrário parametrizar deslocamento relativo documentado no teste).
- **Casos de teste Vitest reproduzindo o acervo:**
  1. `saturacaoHill(0.26, 0.26, 1) === 0.5` (mioglobina em $p\text{O}_2 = P_{50} = 0{,}26\text{ kPa}$, Lehninger-7 p. 160–161).
  2. `saturacaoHill(p50, p50, 3) === 0.5` e inclinação igual a $n_H$ no gráfico de Hill (Eq. 5-17, p. 167).
  3. Digestão tríptica e quimotríptica de peptídeo-teste devolvendo exatamente os fragmentos esperados pelas especificidades da Seção 3.4 (p. 98–100).
  4. Classificação de $(\phi = -139^\circ, \psi = +135^\circ)$ como folha $\beta$ antiparalela sem choque estérico (Tab. 4-1, p. 121).

---

## 3. Componentes, em `src/components/bioquimica-estrutura-proteinas/`

- **Âncora `RamachandranEArquitetura3D.svelte`**: componente em largura total com modelo esquemático de dois planos peptídicos rígidos conectados no $\text{C}_\alpha$ acoplado ao **Mapa de Ramachandran** ($\phi \in [-180^\circ, 180^\circ]$ na horizontal, $\psi \in [-180^\circ, 180^\circ]$ na vertical). Arrastar ou usar teclas de seta no par $(\phi, \psi)$ gira os planos peptídicos em tempo real, acende alerta de colisão estérica nas zonas proibidas e destaca as ilhas da $\alpha$-hélice destra, folhas $\beta$ paralela/antiparalela e tripla hélice de colágeno. Seletor de resíduo alterna `Ala (geral)` / `Gly` / `Pro`. Botão explícito carrega sob demanda o visualizador `Proteina3D` (`1MBO`, `2HHB`, `1BBB`, `1CGD` — **3D somente após clique**).
- `MontadorSequenciaEdman.svelte`: laboratório de estrutura primária em que o aluno aplica ciclos de Edman + clivagem por tripsina/quimotripsina sobre peptídeos curtos e alinha sobreposições por arraste/seleção para deduzir a sequência N $\to$ C.
- `CurvaHillETempTR.svelte`: gráfico comparativo mioglobina (hipérbole, $n_H = 1$) vs hemoglobina (sigmoide, $n_H \approx 3$) com seletores de $p\text{H}$ (efeito Bohr) e $[2,3\text{-BPG}]$, mostrando o ganho percentual de liberação de $\text{O}_2$ entre pulmões e tecidos e um diagrama esquemático da transição $T \leftrightarrow R$ ($\text{Fe}^{2+}$ entrando no plano do heme). **Modo prever:** *"Em $\text{pH } 7{,}2$ nos tecidos metabolicamente ativos, a curva da hemoglobina desloca-se para a esquerda ou para a direita?"*
- **Acessibilidade e layout (`UX_VISUAL.md`):** navegação integral por teclado (`Tab`, setas com passo de $5^\circ$ no Ramachandran), `descricao` obrigatória em todos os painéis, *popovers* colados nos motivos estruturais, sem formulários de texto e empilhamento vertical a $390\text{ px}$.

---

## 4. Texto (`src/content/bioquimica/estrutura-proteinas.mdx`)

- **7 cenas** (legenda visível $\le 50$ palavras por cena + `<EntendaMelhor>` com explicação e página):
  1. Estrutura primária não é só lista: como a sequência determina tudo (degradação de Edman, MS/MS e sobreposição proteolítica).
  2. **Âncora:** por que o esqueleto polipeptídico não gira livremente — os dois diedros $\phi, \psi$ e o mapa de Ramachandran.
  3. Estrutura secundária regular: $\alpha$-hélice destra ($i \to i+4$, macrodipolo), folhas $\beta$ paralelas/antiparalelas e giros $\beta$ ricos em Gly/Pro.
  4. Arquitetura terciária: fibras mecânicas ($\alpha$-queratina e tripla hélice do colágeno) vs proteínas globulares com núcleo hidrofóbico, motivos e domínios.
  5. Termodinâmica do dobramento: experimento de Anfinsen (RNase A), o funil de energia (paradoxo de Levinthal), chaperonas GroEL/GroES e doenças conformacionais (amiloides/príons).
  6. Estrutura quaternária em ação: transição alostérica $T \leftrightarrow R$ da hemoglobina, cooperatividade positiva e equação de Hill ($n_H \approx 3$) comparada à mioglobina.
  7. Modulação fisiológica do transporte de $\text{O}_2$: efeito Bohr ($\text{His}^{146}\beta$), carbaminoemoglobina e $2,3$-BPG no bolso central do tetrâmero.
- **Convenções a declarar na tela:** diedros $\phi$ ($\text{C}_{i-1}\text{–N–C}_\alpha\text{–C}_i$), $\psi$ ($\text{N–C}_\alpha\text{–C}_i\text{–N}_{i+1}$) e $\omega \approx 180^\circ$ (*trans*, exceto ocasionalmente em Pro); distinção explícita entre ligação covalente dissulfeto (estabiliza terciária/quaternária) e interações não covalentes que dirigem o dobramento; reutilização via `<Termo>` dos conceitos `grupo-heme`, `cooperatividade` e `equacao-de-hill` já cadastrados.
- **Conceitos novos previstos (14):** `estrutura-primaria`, `degradacao-de-edman`, `diagrama-ramachandran`, `estrutura-secundaria`, `alfa-helice`, `folha-beta`, `estrutura-terciaria`, `desnaturacao-proteica`, `funil-de-dobramento`, `chaperona`, `estrutura-quaternaria`, `transicao-t-r`, `efeito-bohr`, `bisfosfoglicerato`.

---

## 5. Questões (5 questões inéditas em `src/content/questoes/estrutura-proteinas-01..05.json`)

```json
[
  {
    "tipo": "arrastar",
    "modulo": "estrutura-proteinas",
    "enunciado": "Associe cada nível da hierarquia estrutural das proteínas ao seu princípio estabilizador ou definição característica.",
    "pares": [
      { "item": "Estrutura primária", "categoria": "Ordem linear de resíduos unidos por ligações peptídicas covalentes (e pontes dissulfeto)" },
      { "item": "Estrutura secundária", "categoria": "Padrões locais repetitivos (hélice α, folha β) mantidos por ligações de H no esqueleto" },
      { "item": "Estrutura terciária", "categoria": "Dobramento 3D completo de uma cadeia polipeptídica dirigido por interações entre grupos R e efeito hidrofóbico" },
      { "item": "Estrutura quaternária", "categoria": "Associação espacial de duas ou mais subunidades polipeptídicas em um oligômero funcional" }
    ],
    "porque": "A estrutura primária define a conectividade covalente; a secundária organiza segmentos locais via ligações de H entre C=O e N−H da cadeia principal; a terciária consolida o enovelamento global pelas cadeias laterais e efeito hidrofóbico; e a quaternária acopla múltiplas cadeias (como o tetrâmero α₂β₂ da hemoglobina).",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 3 (Fig. 3-23, p. 96) e Cap. 4 (p. 116–142)" },
    "revisao": "ia"
  },
  {
    "tipo": "slider",
    "modulo": "estrutura-proteinas",
    "enunciado": "Para uma globina monomérica não cooperativa (coeficiente de Hill n_H = 1) com P₅₀ = 0,26 kPa, ajuste a pressão parcial de oxigênio (pO₂) até atingir exatamente 80% de saturação dos sítios de ligação (θ = 0,80).",
    "min": 0.1,
    "max": 3.0,
    "passo": 0.02,
    "unidade": "kPa",
    "resposta": 1.04,
    "tolerancia": 0.05,
    "porque": "Para ligação hiperbólica (n_H = 1), θ = pO₂ / (pO₂ + P₅₀). Isolando pO₂ quando θ = 0,80: 0,80 · (pO₂ + 0,26) = pO₂ ⇒ 0,20 · pO₂ = 0,208 ⇒ pO₂ = 4 × P₅₀ = 1,04 kPa.",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 5 Seção 5.1, Eq. 5-10 (p. 160–162)" },
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "estrutura-proteinas",
    "enunciado": "Um hexapeptídeo puro foi submetido a três ensaios independentes: (I) um ciclo da degradação de Edman liberou o derivado PTH-Ala; (II) a digestão completa com tripsina produziu os fragmentos (Ala, Phe, Gly, Lys) e (Val, Tyr); (III) a digestão completa com quimotripsina gerou apenas os fragmentos (Ala, Phe) e (Gly, Lys, Val, Tyr), sem liberar nenhum aminoácido livre. Qual é a sequência N → C do hexapeptídeo?",
    "alternativas": [
      {
        "texto": "Ala–Phe–Gly–Lys–Val–Tyr",
        "correta": true,
        "porque": "Correta: o ciclo de Edman fixa Ala no extremo N-terminal. Como a quimotripsina cliva no lado C-terminal de resíduos aromáticos (Phe, Tyr) e gerou (Ala, Phe), Phe ocupa a posição 2. A tripsina cliva no lado C-terminal de Lys; logo, o fragmento tríptico (Ala, Phe, Gly, Lys) impõe Gly na posição 3 e Lys na posição 4. Por fim, não houve aminoácido livre após quimotripsina, o que prova que Tyr está no extremo C-terminal (posição 6) e Val na posição 5."
      },
      {
        "texto": "Ala–Phe–Gly–Lys–Tyr–Val",
        "correta": false,
        "porque": "Incorreta: se Tyr estivesse na posição 5, a quimotripsina clivaria a ligação Tyr–Val e liberaria Val como aminoácido livre, contrariando o enunciado."
      },
      {
        "texto": "Ala–Gly–Phe–Lys–Val–Tyr",
        "correta": false,
        "porque": "Incorreta: nessa ordem a quimotripsina produziria o tripeptídeo (Ala, Gly, Phe) e o tripeptídeo (Lys, Val, Tyr), e não (Ala, Phe) e (Gly, Lys, Val, Tyr)."
      },
      {
        "texto": "Phe–Ala–Gly–Lys–Val–Tyr",
        "correta": false,
        "porque": "Incorreta: contradiz o ensaio de Edman, pois o derivado feniltioidantoína (PTH) obtido no primeiro ciclo identificou Ala — e não Phe — como resíduo N-terminal."
      }
    ],
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 3 Seção 3.4 e Tab. 3-6 (p. 98–100); McMurry-7 Seção 26.6 (p. 1031–1033)" },
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "estrutura-proteinas",
    "enunciado": "No experimento clássico de Anfinsen, a ribonuclease A (RNase A, com 4 pontes dissulfeto nativas) foi desnaturada em ureia 8 mol L⁻¹ e β-mercaptoetanol, perdendo totalmente sua atividade catalítica. Caso o pesquisador remova primeiro o β-mercaptoetanol por diálise — permitindo a reoxidação dos tióis — mantendo ainda a ureia 8 mol L⁻¹ no meio, e só depois remova a ureia, o que acontece?",
    "alternativas": [
      {
        "texto": "Formam-se pontes dissulfeto aleatórias ('embaralhadas') estabilizando conformações não nativas, e a enzima recupera menos de ~1% da atividade (corrigível com traço de tiol redutor para rearranjo).",
        "correta": true,
        "porque": "Correta: na presença de ureia 8 mol L⁻¹, a cadeia polipeptídica permanece desenovelada e flexível, de modo que os oito resíduos de Cys oxidam-se estatisticamente em pares aleatórios (apenas 1 em 105 combinações possíveis é a nativa). Ao remover a ureia depois, as ligações dissulfeto erradas aprisionam a proteína em formas inativas."
      },
      {
        "texto": "A RNase A recupera imediatamente 100% da atividade porque as pontes dissulfeto dirigem o dobramento antes mesmo da remoção do agente caotrópico.",
        "correta": false,
        "porque": "Incorreta: as pontes dissulfeto estabilizam uma estrutura terciária já formada, mas não são o motor primário do dobramento correto quando as interações fracas e o efeito hidrofóbico estão anulados pela ureia."
      },
      {
        "texto": "A proteína precipita irreversivelmente em fibrilas β-amiloides idênticas ao colágeno sem formar nenhuma ponte dissulfeto.",
        "correta": false,
        "porque": "Incorreta: ao retirar o β-mercaptoetanol em presença de O₂ dissolvido, os grupos −SH oxidam-se formando pontes dissulfeto aleatórias ('scrambled RNase'), e não estruturas de tripla hélice do colágeno."
      },
      {
        "texto": "A ligação peptídica é hidrolisada pela ureia, impedindo qualquer renaturação posterior.",
        "correta": false,
        "porque": "Incorreta: a ureia rompe interações não covalentes (ligações de H e solvatação hidrofóbica), mas não hidrolisa ligações peptídicas covalentes."
      }
    ],
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 4 Seção 4.4 e Fig. 4-27 (p. 144)" },
    "revisao": "ia"
  },
  {
    "tipo": "diagrama",
    "modulo": "estrutura-proteinas",
    "enunciado": "Ordene a cadeia causal estrutural da cooperatividade positiva na transição T → R da hemoglobina ao ligar O₂.",
    "nos": [
      "Ligação de O₂ atrai o Fe²⁺ para o plano do anel porfirínico do hemo",
      "A His proximal (F8) desloca-se acompanhando o Fe²⁺ e puxa a hélice α F",
      "A interface α₁β₂ desliza, rompendo pares iônicos que estabilizavam o estado T (como His¹⁴⁶β–Asp⁹⁴β)",
      "A cavidade central do 2,3-BPG fecha-se e a afinidade por O₂ das subunidades vizinhas aumenta (estado R)"
    ],
    "porque": "A comunicação alostérica entre as quatro subunidades da hemoglobina é puramente mecânico-conformacional: o movimento sub-angstrom do ferro no plano do heme propaga-se pela hélice F até os contatos α₁β₂, convertendo o tetrâmero do estado T (baixa afinidade) para o estado R (alta afinidade).",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 5 Seção 5.1, Figs. 5-9, 5-10 e 5-18 (p. 164–166, 171–172)" },
    "revisao": "ia"
  }
]
```

---

## 6. Decisões recomendadas para o Gabriel antes de construir

1. **Conferência visual da Tab. 4-1 e Tab. 3-6 do Lehninger-7:** antes de gravar `src/data/bioquimica-estrutura-proteinas.json`, conferir no PDF/edição impressa os sinais/dígitos de $(\phi, \psi)$ da $\alpha$-hélice, folha $\beta$ paralela e colágeno (p. 121) e a regra de bloqueio por Pro na clivagem tríptica/quimotríptica (p. 100), ambos marcados `[PENDENTE_FONTE]`. **Recomendo aprovar.**
2. **Reaproveitamento da família e 3D:** manter `Proteina3D` carregando PDBs do RCSB apenas sob clique do usuário, mantendo SVG 2D interativo (mapa de Ramachandran + curvas de Hill) como representação principal imediata, evitando duplicação com Inorgânica M16 (`bioinorganica`) por meio de `<Termo>` compartilhado. **Recomendo aprovar.**

---

## 7. Custo planejado

≈ 1,1 de um módulo médio (SVG reativo de Ramachandran + simulador de Hill + reaproveitamento preguiçoso de `Proteina3D`).
