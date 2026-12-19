# Contrato do módulo 1 (Bioquímica): Água, Tampões Fisiológicos, Aminoácidos e $\text{pI}$ (`agua-tampoes-aminoacidos`)

> Escrito em 14/12/2026 (`revisao: "ia"`), **sem construção** em `src/` até aprovação do mapa mestre e fechamento das trilhas anteriores. Família **`acidos` (verde)** ou família própria da Trilha 7 a definir no tema (`docs/planos/PLANO_BIOQUIMICA.md`). Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa de fontes: [`docs/fontes/trilha-bioquimica-mapa-mestre.md`](../fontes/trilha-bioquimica-mapa-mestre.md). Plano: `docs/planos/PLANO_BIOQUIMICA.md` (consolida M1 `agua-efeito-hidrofobico-e-tamponamento` e M2 `aminoacidos-peptideos-e-ponto-isoeletrico`).

---

## 0. Fontes já localizadas

- **Lehninger-7** (*Principios de Bioquímica*, 7ª ed., Omega):
  - Cap. 2 (*El Agua*, p. 47–74): ligações de hidrogênio e geometria da água (Fig. 2-1, p. 48; Tab. 2-1, p. 48), constante dielétrica $\varepsilon$ (p. 51), efeito hidrofóbico e entropia do solvente (Fig. 2-7 e 2-8, p. 52–53), ionização da água e escala de pH (p. 58–61), curvas de titulação de ácido acético, fosfato e amônio (Fig. 2-16 a 2-18, p. 61–63), equação de Henderson–Hasselbalch (p. 64), histidina como tampão fisiológico (Fig. 2-20 e Exemplo Prático 2-5, p. 65), sistema tampão bicarbonato aberto e $pK_{\text{combinado}} = 6{,}1$ (p. 66–67) e pH ótimo de enzimas (Fig. 2-22, p. 67).
  - Cap. 3 (*Aminoácidos, péptidos y proteínas*, p. 75–114): classificação e propriedades dos 20 L-$\alpha$-aminoácidos (Tab. 3-1 e Fig. 3-5, p. 77–79), absorção UV aromática (Recuadro 3-1, p. 80), formas zwitteriônicas e curvas de titulação de Gly, Glu e His (Fig. 3-9 a 3-12, p. 83–85), condensação peptídica e estabilidade cinética (Fig. 3-13, p. 86), ionização de peptídeos (p. 86–87) e focalização isoelétrica (p. 94–95).
- **McMurry-7** (*Química Orgánica*, 7ª ed., Cengage):
  - Seções 20.3 (p. 756–757) e 24.5 (p. 925–926): razão ácido/base conjugada pela equação de Henderson–Hasselbalch em biomoléculas.
  - Cap. 26 (*Biomoléculas: aminoácidos, péptidos y proteínas*, p. 1016–1029): Tab. 26.1 completa dos 20 aminoácidos (p. 1018–1019), curva de titulação da alanina e cálculo rigoroso de $\text{pI}$ (Fig. 26.1, p. 1022–1024), separação por eletroforese (Fig. 26.2, p. 1025) e planaridade/rotação restrita da ligação amida + ponte dissulfeto (Seção 26.4, p. 1027–1029).
- **CRC-84** (*CRC Handbook*, 84ª ed.): definições terminológicas (`Amino acids`, `Buffer`, `Zwitterions`); valores numéricos específicos de $pK_a$ em função de força iônica marcados `[PENDENTE_FONTE]` caso sejam usados além de Lehninger-7 / McMurry-7.
- Componentes existentes para reaproveitar: `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor`, `Termo`, `QuestaoInterativa`.

---

## 1. Dados: `src/data/bioquimica-agua-tampoes-aminoacidos.json`

Toda entrada deve conter `fonte` (obra + página impressa conferida) e `"revisao": "ia"`.

- `propriedades_agua`:
  - Ângulo $\text{H–O–H} = 104{,}5^\circ$, distância covalente $\text{O–H} = 0{,}0965\text{ nm}$, distância de ligação de hidrogênio $\text{O}\cdots\text{H} = 0{,}177\text{ nm}$ (Lehninger-7 Fig. 2-1, p. 48).
  - Energia de dissociação da ligação de H em água líquida $\approx 23\text{ kJ mol}^{-1}$ vs ligação covalente $\text{O–H}$ $470\text{ kJ mol}^{-1}$ (Lehninger-7 p. 48).
  - Constante dielétrica $\varepsilon$ a $25^\circ\text{C}$: água $78{,}5$, benzeno $4{,}6$ (Lehninger-7 p. 51); $K_w = 1{,}0 \times 10^{-14}\text{ mol}^2\text{ L}^{-2}$ a $25^\circ\text{C}$ (p. 63).
- `tampoes_fisiologicos`:
  - Ácido acético / acetato ($K_a = 1{,}74 \times 10^{-5}\text{ mol L}^{-1}$, $pK_a = 4{,}76$, p. 61–63).
  - Fosfato intracelular ($\text{H}_2\text{PO}_4^- / \text{HPO}_4^{2-}$: $K_a = 1{,}38 \times 10^{-7}\text{ mol L}^{-1}$, $pK_{a2} = 6{,}86$, p. 61, 63).
  - Cadeia lateral da histidina (imidazol, $pK_R = 6{,}00$, Fig. 2-20 p. 65).
  - Sistema bicarbonato plasmático a $37^\circ\text{C}$ (Lehninger-7 p. 66–67): $pK_a(\text{H}_2\text{CO}_3\text{ real}) = 3{,}57$; $K_h = [\text{H}_2\text{CO}_3]/[\text{CO}_2(\text{d})] = 3{,}0 \times 10^{-3}$; $K_1 = 2{,}7 \times 10^{-4}\text{ mol L}^{-1}$; $K_{\text{comb}} = 8{,}1 \times 10^{-7}\text{ mol L}^{-1}$ ($pK_{\text{comb}} = 6{,}1$); condição fisiológica de referência: $p\text{CO}_2 \approx 4{,}8\text{ kPa}$, $[\text{CO}_2(\text{d})] \approx 1{,}2\text{ mmol L}^{-1}$, $[\text{HCO}_3^-] = 24\text{ mmol L}^{-1}$, $\text{pH} \approx 7{,}4$. *(Nota: valores de referência em `mmol/L` convertidos a unidades SI $\text{mol m}^{-3}$ ou $\text{mol L}^{-1}$ declarados no JSON).*
- `aminoacidos_20`:
  - Lista dos 20 L-$\alpha$-aminoácidos com código 3 letras, código 1 letra, massa molar ($M_r$), $pK_1$ ($\alpha\text{-COOH}$), $pK_2$ ($\alpha\text{-NH}_3^+$), $pK_R$ (quando ionizável), $\text{pI}$, classe de polaridade e índice hidropático de Kyte–Doolittle (McMurry-7 Tab. 26.1, p. 1018–1019; Lehninger-7 Tab. 3-1, p. 77).
  - `[PENDENTE_FONTE]`: conferir no PDF original do Lehninger-7 Tab. 3-1 (p. 77) as linhas de Asn, Gln e Glu (parcialmente ilegíveis por OCR no `.txt`) e reconciliar diferenças de arredondamento com McMurry-7 Tab. 26.1 (ex.: $\text{pI}$ da Pro $6{,}48$ no Lehninger vs $6{,}30$ no McMurry).
- `peptideos_exemplo`:
  - Sequências curtas de teste para o titulador (ex.: `Ala`, `Gly`, `His`, `Asp`, `Lys` e oligopeptídeos como `Ser-Gly-Tyr-Ala-Leu`, Lehninger-7 Fig. 3-14 p. 86, usando os $pK_a$ terminais e de cadeia lateral livres da tabela).

---

## 2. Modelo puro: `src/lib/bioquimica-agua-tampoes-aminoacidos.ts` + `.test.ts`

Todas as funções devem ser puras, tipadas em TypeScript e testadas via Vitest contra exemplos do livro:

- `hendersonHasselbalch(pKa: number, razaoBaseAcido: number): number` — retorna $\text{pH} = pK_a + \log_{10}([\text{A}^-]/[\text{HA}])$.
- `especiacaoBicarbonatoAberto(pCO2_kPa: number, hco3_mM: number, parametros?: { pKcomb?: number; kHenry_mM_kPa?: number }): { co2Dissolvido_mM: number; razao: number; pH: number; estado: 'acidose' | 'normal' | 'alcalose' }` — modela o sistema aberto pulmão–sangue a $37^\circ\text{C}$ (Lehninger-7 p. 67; nota: validar `kHenry_mM_kPa` a partir da relação $4{,}8\text{ kPa} \leftrightarrow 1{,}2\text{ mM} \Rightarrow 0{,}25\text{ mmol L}^{-1}\text{ kPa}^{-1}$ ou marcar constante física de Henry exata a $37^\circ\text{C}$ `[PENDENTE_FONTE]` se precisar de precisão além de $1{,}2/4{,}8$).
- `fracaoEspeciesAminoacido(pH: number, pKas: Array<{ grupo: string; pKa: number; tipo: 'acido' | 'base' }>): { cargaLiquida: number; fracoesPorGrupo: Array<{ grupo: string; cargaMedia: number; fracaoProtonada: number }> }` — calcula exatamente a carga líquida média $Z(\text{pH}) = \sum_{\text{básicos}} \frac{1}{1 + 10^{\text{pH}-pK_a}} - \sum_{\text{ácidos}} \frac{1}{1 + 10^{pK_a-\text{pH}}}$ para qualquer aminoácido livre ou peptídeo (reaproveitável também sem dependência circular de equilíbrios).
- `calcularPontoIsoeletrico(pKas: Array<{ pKa: number; tipo: 'acido' | 'base' }>): { pI: number; pKInferior: number; pKSuperior: number }` — determina o par de $pK_a$ que flanqueia a espécie de carga formal nula (e resolve $Z(\text{pH}) = 0$ numericamente para peptídeos polifuncionais).
- `curvaTitulacaoEquivalentes(pKas: Array<{ pKa: number; tipo: 'acido' | 'base' }>, passo?: number): Array<{ equivalentesOH: number; pH: number; cargaLiquida: number; capacidadeTamponante: number }>` — gera a curva de titulação completa (de totalmente protonado até totalmente desprotonado) usando frações de dissociação acopladas ao balanço de carga.
- **Casos de teste Vitest reproduzindo o acervo:**
  1. Bicarbonato plasmático em estado normal ($pK_{\text{comb}} = 6{,}1$, $[\text{HCO}_3^-] = 24\text{ mM}$, $[\text{CO}_2(\text{d})] = 1{,}2\text{ mM} \Rightarrow \text{pH} = 7{,}40$, Lehninger-7 p. 67).
  2. Histidina a $\text{pH } 7{,}3$ ($pK_R = 6{,}0 \Rightarrow$ fração protonada do imidazol $= 1/(1 + 10^{1{,}3}) \approx 0{,}048$, Lehninger-7 Exemplo Prático 2-5, p. 65).
  3. Cálculo de $\text{pI}$ para aminoácidos representativos (McMurry-7 p. 1024 / Tab. 26.1): $\text{Ala} = (2{,}34 + 9{,}69)/2 = 6{,}015$ ($\approx 6{,}01$); $\text{Asp} = (1{,}88 + 3{,}65)/2 = 2{,}765$ ($\approx 2{,}77$); $\text{Lys} = (8{,}95 + 10{,}53)/2 = 9{,}74$; $\text{His} = (6{,}00 + 9{,}17)/2 = 7{,}585$ ($\approx 7{,}59$).
  4. Verificar que $Z(\text{pI}) \approx 0$ (tolerância $< 10^{-3}$) para todos os 20 aminoácidos.

---

## 3. Componentes, em `src/components/bioquimica-agua-tampoes-aminoacidos/`

- **Âncora `TampaoAbertoETituladorAA.svelte`**: componente em largura total (`Cena.astro`) com seletor de dois modos integrados por abas fixas (*Sistema Tampão Bicarbonato/Fosfato* e *Titulador de Aminoácidos e Eletroforese*).
  - No modo Tampão: o aluno ajusta $p\text{CO}_2$ (ventilação pulmonar) e $[\text{HCO}_3^-]$ (compensação renal) ou compara um tampão fechado (fosfato, $pK_a = 6{,}86$) vs o tampão aberto sanguíneo ($pK_{\text{comb}} = 6{,}1$), vendo ao vivo o ponto sobre a curva de Henderson–Hasselbalch e a faixa fisiológica $7{,}35\text{–}7{,}45$.
  - No modo Aminoácidos/Peptídeos: o aluno escolhe um dos 20 aminoácidos (ou um peptídeo curto), desliza o pH de $1$ a $13$, observa a curva de titulação destacando os platôs $pK_a \pm 1$ e o ponto de inflexão $\text{pI}$, lê a carga líquida em cada grupo ionizável e vê a migração em direção ao cátodo ($-$) ou ânodo ($+$) numa cuba esquemática de eletroforese.
  - **Modo prever:** *"Antes de liberar o cursor: em $\text{pH } 7{,}4$, a histidina livre tem carga positiva, nula ou negativa?"*
- `GaiolaHidrofobica.svelte`: diagrama interativo em SVG que compara solvatação de um íon ($\text{Na}^+/\text{Cl}^-$) versus uma cadeia apolar, permitindo alternar entre moléculas dispersas (gaiolas ordenadas de $\text{H}_2\text{O}$, $\Delta S_{\text{solvente}} < 0$) e fase apolar agregada (liberação de águas ordenadas, $\Delta S_{\text{solvente}} > 0$) com barras termodinâmicas $\Delta H$, $-T\Delta S$ e $\Delta G$.
- `LigacaoPeptidicaPlana.svelte`: esquema interativo da condensação entre dois aminoácidos destacando os 6 átomos coplanares da ligação amida ($\text{C}_\alpha\text{–C(=O)–N–H–C}_\alpha$), as duas estruturas de ressonância ($\text{C=N}^+/\text{O}^-$) e a distinção entre os diedros rígidos ($\omega \approx 180^\circ$) e os giros livres $\phi, \psi$.
- **Acessibilidade e layout (`UX_VISUAL.md`):** todos operáveis por teclado (`Tab` + setas nos controles), com `descricao` textual obrigatória, cartões de detalhes em *popover* colado, controles de posição fixa e empilhamento em coluna única a $390\text{ px}$. Sem formulários de texto, sem emojis e sem gradientes decorativos.

---

## 4. Texto (`src/content/bioquimica/agua-tampoes-aminoacidos.mdx`)

- **6 cenas** (legenda visível $\le 50$ palavras por cena + explicação aprofundada e páginas em `<EntendaMelhor>`):
  1. **Âncora (parte 1):** por que um tampão com $pK_{\text{comb}} = 6{,}1$ sustenta o sangue em $\text{pH } 7{,}4$ — sistema aberto pulmonar e reserva de $\text{CO}_2$.
  2. Ligação de hidrogênio direcional e constante dielétrica da água ($\varepsilon = 78{,}5$): blindagem eletrostática de íons em meio biológico.
  3. Efeito hidrofóbico: não é "repulsão" entre cadeias apolares, mas ganho entrópico do solvente ao desfazer gaiolas ordenadas de água ($\Delta S > 0$).
  4. **Âncora (parte 2):** estrutura geral dos L-$\alpha$-aminoácidos, classificação dos 20 grupos R e equilíbrio zwitteriônico em função do pH.
  5. Curvas de titulação polipróticas, cálculo rigoroso do ponto isoelétrico ($\text{pI}$) e migração em campo elétrico (eletroforese e focalização isoelétrica).
  6. A ligação peptídica: termodinâmica desfavorável na água compensada por barreira cinética elevada ($t_{1/2} \approx 7\text{ anos}$) e caráter parcial de dupla ligação por ressonância.
- **Convenções a declarar na tela:** escala bioquímica de concentração padrão ($1\text{ mol L}^{-1}$ a $\text{pH } 7{,}0$, água a $55{,}5\text{ mol L}^{-1}$ incorporada nas constantes), leitura de sequências peptídicas sempre do N-terminal (esquerda) ao C-terminal (direita), e série estereoquímica L predominante em proteínas (configuração $S$ no sistema CIP para 19 dos 20 aminoácidos padrão, exceto cisteína $R$ por prioridade do enxofre — McMurry-7 p. 1021–1022).
- **Conceitos novos previstos (11):** `ligacao-de-hidrogenio-biologica`, `efeito-hidrofobico`, `composto-anfipatico`, `equacao-henderson-hasselbalch`, `tampao-fisiologico`, `sistema-tampao-bicarbonato`, `aminoacido`, `zwitterion`, `ponto-isoeletrico`, `ligacao-peptidica`, `focalizacao-isoeletrica`.

---

## 5. Questões (5 questões inéditas em `src/content/questoes/agua-tampoes-aminoacidos-01..05.json`)

```json
[
  {
    "tipo": "arrastar",
    "modulo": "agua-tampoes-aminoacidos",
    "enunciado": "Classifique cada cadeia lateral ou biomolécula segundo seu comportamento dominante em solução aquosa tamponada a pH 7,40.",
    "pares": [
      { "item": "Aspartato (pK_R = 3,65)", "categoria": "Carga líquida negativa (−1) no grupo R" },
      { "item": "Lisina (pK_R = 10,53)", "categoria": "Carga líquida positiva (+1) no grupo R" },
      { "item": "Histidina (pK_R = 6,00)", "categoria": "Predominantemente neutra (~96%), capaz de tamponar próximo à neutralidade" },
      { "item": "Isoleucina (cadeia alifática ramificada)", "categoria": "Apolar; tende ao núcleo hidrofóbico para maximizar a entropia da água" }
    ],
    "porque": "A pH 7,40, grupos com pK_R muito abaixo de 7,4 (Asp) estão desprotonados (−1); grupos com pK_R muito acima de 7,4 (Lys) estão protonados (+1); o imidazol da His (pK_R = 6,00) encontra-se 1,4 unidade acima do pK_R (razão base/ácido ≈ 25:1, logo ~96% neutro, mas ainda atua em catálise e tamponamento); e a isoleucina impulsiona o efeito hidrofóbico por minimizar a ordenação da água.",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 2 (p. 53, 65) e Cap. 3 Tab. 3-1 (p. 77); McMurry-7 Tab. 26.1 (p. 1018–1019)" },
    "revisao": "ia"
  },
  {
    "tipo": "slider",
    "modulo": "agua-tampoes-aminoacidos",
    "enunciado": "Para uma solução diluída de histidina (pK_1 = 1,82; pK_R = 6,00; pK_2 = 9,17), ajuste o pH até o valor exato em que a forma neutra do anel imidazólico esteja em concentração 10 vezes maior que a forma imidazólio protonada.",
    "min": 3.0,
    "max": 10.0,
    "passo": 0.1,
    "unidade": "pH",
    "resposta": 7.0,
    "tolerancia": 0.1,
    "porque": "Pela equação de Henderson–Hasselbalch aplicada à ionização do imidazol (pK_R = 6,00), pH = pK_R + log([His^0]/[HisH^+]) = 6,00 + log(10) = 7,00. Nesse pH, os grupos α-carboxila (pK_1 = 1,82) e α-amino (pK_2 = 9,17) permanecem praticamente 100% desprotonado e protonado, respectivamente.",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 2 Exemplo Prático 2-5 (p. 65) e Cap. 3 Tab. 3-1 (p. 77)" },
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "agua-tampoes-aminoacidos",
    "enunciado": "Em um quadro de acidose metabólica parcialmente descompensada a 37 °C, a gasometria arterial indica [HCO₃⁻] = 18,0 mmol L⁻¹ e concentração aparente de CO₂ dissolvido igual a 1,80 mmol L⁻¹. Adotando pK_combinado = 6,10 para o sistema bicarbonato aberto, qual é o pH sanguíneo calculado?",
    "alternativas": [
      {
        "texto": "7,10",
        "correta": true,
        "porque": "Correta: aplicando a equação de Henderson–Hasselbalch com o pK aparente combinado do sistema CO₂(d)/HCO₃⁻ a 37 °C, pH = 6,10 + log(18,0 / 1,80) = 6,10 + log(10) = 7,10 (acidose clínica)."
      },
      {
        "texto": "4,57",
        "correta": false,
        "porque": "Incorreta: 4,57 resulta de empregar o pK_a verdadeiro do H₂CO₃ isolado (3,57 a 37 °C) diretamente sobre a concentração total de CO₂ dissolvido, ignorando o equilíbrio de hidratação K_h = [H₂CO₃]/[CO₂(d)] = 3,0 × 10⁻³."
      },
      {
        "texto": "5,10",
        "correta": false,
        "porque": "Incorreta: esse valor decorre da inversão do quociente no logaritmo, calculando 6,10 + log(1,80 / 18,0) = 6,10 − 1,00 = 5,10, o que troca numerador (base conjugada) e denominador (ácido conjugado)."
      },
      {
        "texto": "7,40",
        "correta": false,
        "porque": "Incorreta: 7,40 corresponde à razão fisiológica normal [HCO₃⁻]/[CO₂(d)] = 24 / 1,2 = 20; aqui a razão caiu pela metade (10), reduzindo o pH em log(2) ≈ 0,30 unidade."
      }
    ],
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 2 Seção 2.3 (p. 66–67)" },
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "agua-tampoes-aminoacidos",
    "enunciado": "Considere o tripeptídeo H₂N–Asp–His–Lys–COOH com valores aproximados de pK_a: α-COOH (C-terminal) = 2,2; β-COOH (Asp) = 3,7; imidazol (His) = 6,0; α-NH₃⁺ (N-terminal) = 9,6; ε-NH₃⁺ (Lys) = 10,5. Qual é o ponto isoelétrico (pI) desse tripeptídeo e para qual eletrodo ele migra em eletroforese tamponada a pH 7,0?",
    "alternativas": [
      {
        "texto": "pI = 7,80; em pH 7,0 apresenta carga líquida levemente positiva e migra para o cátodo (−).",
        "correta": true,
        "porque": "Correta: abaixo de pH 2,2 a carga é +3; entre 2,2 e 3,7 é +2; entre 3,7 e 6,0 é +1; entre 6,0 e 9,6 (N-ter +1, Lys +1, C-ter −1, Asp −1, His 0) a espécie eletricamente neutra (Z = 0) predomina, logo pI = (6,0 + 9,6)/2 = 7,80. Como pH 7,0 < pI, uma pequena fração (~9%) de His permanece protonada, gerando carga líquida positiva (~+0,09) e migração lenta rumo ao cátodo (−)."
      },
      {
        "texto": "pI = 4,85; em pH 7,0 apresenta carga líquida negativa e migra para o ânodo (+).",
        "correta": false,
        "porque": "Incorreta: 4,85 resulta da média errônea entre pK_R(Asp) = 3,7 e pK_R(His) = 6,0; nesse intervalo a carga formal dominante é +1 (pois Lys e N-ter estão protonados e apenas C-ter e Asp estão ionizados), não 0."
      },
      {
        "texto": "pI = 6,40; em pH 7,0 apresenta carga líquida negativa e migra para o ânodo (+).",
        "correta": false,
        "porque": "Incorreta: 6,40 corresponde à média aritmética simples de todos os cinco pK_a listados ((2,2+3,7+6,0+9,6+10,5)/5 = 6,40), procedimento matematicamente inválido porque nem todos os grupos flanqueiam a espécie zwitteriônica neutra."
      },
      {
        "texto": "pI = 10,05; em pH 7,0 permanece imóvel na origem por estar totalmente neutro.",
        "correta": false,
        "porque": "Incorreta: (9,6 + 10,5)/2 = 10,05 flanqueia a espécie de carga formal −1 (C-ter −1, Asp −1, Lys +1, His 0, N-ter 0), e nunca a espécie neutra."
      }
    ],
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 3 Seção 3.2 (p. 86–87, 94–95); McMurry-7 Seção 26.2 (p. 1024)" },
    "revisao": "ia"
  },
  {
    "tipo": "diagrama",
    "modulo": "agua-tampoes-aminoacidos",
    "enunciado": "No diagrama termodinâmico da coalescência de duas cadeias apolares em água a 25 °C, identifique o papel correto de cada etapa na variação de entalpia (ΔH), entropia da água (ΔS_água) e energia livre (ΔG).",
    "nos": [
      "Estado inicial: solutos apolares separados cercados por gaiolas rígidas de H₂O (baixa entropia do solvente)",
      "Agregação hidrofóbica: liberação das moléculas de H₂O ordenadas para o seio líquido (ΔS_água > 0)",
      "Resultado termodinâmico: −TΔS < 0 supera eventuais custos entálpicos, tornando ΔG < 0 espontâneo"
    ],
    "porque": "O efeito hidrofóbico é dirigido primordialmente pelo aumento de entropia da água liberada das camadas de solvatação estruturadas ao redor das regiões apolares, e não por uma atração covalente ou repulsão intrínseca entre hidrocarbonetos e água.",
    "fonte": { "tipo": "autoral", "referencia": "Lehninger-7 Cap. 2 Seção 2.1 e Fig. 2-8 (p. 51–53)" },
    "revisao": "ia"
  }
]
```

---

## 6. Decisões recomendadas para o Gabriel antes de construir

1. **Fonte primária para a tabela dos 20 aminoácidos:** usar **McMurry-7** Tab. 26.1 (p. 1018–1019) como base numérica completa conferida no `.txt` e conferir visualmente apenas as 3 linhas truncadas por OCR em **Lehninger-7** Tab. 3-1 (p. 77) + divergência de Pro (`6,48` vs `6,30`). **Recomendo aprovar.**
2. **Escopo do módulo consolidado:** manter Água + Tampões + Aminoácidos/pI neste módulo único com abas fixas na âncora (ou desmembrar de volta em M1 e M2 se a densidade de cenas passar de 6). **Recomendo validar se prefere 1 página consolidada (6 cenas) ou as 2 páginas separadas de `PLANO_BIOQUIMICA.md`.**

---

## 7. Custo planejado

≈ 0,95 de um módulo médio (gráficos 2D reativos em SVG para titulação/tampões + esquema vetorial de solvatação e ligação peptídica, zero 3D pesado).
