# Contrato do módulo 4 (Química Geral): Gases e Teoria Cinética Molecular (`gases-e-tcm`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até a abertura da coleção `quimica-geral`. Família de cor: `[definir com o Gabriel na abertura da coleção; não usar destaque como cor de área]`. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Plano: `docs/planos/PLANO_QUIMICA_GERAL.md` (módulo 3 realocado para M4 no Bloco I).

## 0. Fontes já localizadas
- **Russell-Vol1** (*Química Geral*, Vol. 1, trad. D. Guimarães): Cap. 4 (*Gases*, p. 162–226: Seção 4.1 variáveis $V$, pressão e barômetro, temperatura em K, p. 163–167; Seção 4.2 Lei de Boyle, p. 168–173, Exs. 4.1–4.2; Seção 4.3 Lei de Charles e zero absoluto, p. 174–180, Exs. 4.3–4.6; Seção 4.4 Gay-Lussac, Princípio de Avogadro, Lei do Gás Ideal, determinação de $R$, CNTP e massa molar pela densidade, p. 181–187, Exs. 4.7–4.9; Seção 4.5 Lei de Dalton das pressões parciais, gases coletados sobre água Tab. 4.4 $23{,}76\text{ mmHg}$ a $25\,^\circ\text{C}$ Ex. 4.11 p. 190, e Lei de Graham de difusão/efusão p. 192–196, Exs. 4.12–4.13; Seção 4.6 Teoria Cinético-Molecular e distribuição de energias/velocidades Fig. 4.13, p. 197–203; Seção 4.7 estequiometria de gases, p. 204–207, Exs. 4.14–4.16; Seção 4.8 gases reais e equação de van der Waals, p. 208–215, Ex. 4.17 `10,0 g CH4` p. 211) + Apêndice F (p. 714). **Lacuna OCR registrada:** as células numéricas das Tabs. 4.2, 4.3, 4.4, 4.5 e do Apêndice F foram omitidas na extração de texto do PDF de Russell (`[PENDENTE_FONTE]` para os valores impressos nessas tabelas de Russell).
- **CRC-84** (*CRC Handbook*, 84ª ed.): Seção 6 (*Vapor Pressure of Water from 0 to 370° C*, em kPa; ex.: $0\,^\circ\text{C} \Rightarrow 0{,}61129\text{ kPa}$, $15\,^\circ\text{C} \Rightarrow 1{,}7056\text{ kPa}$) e constantes físicas fundamentais.
- **Atkins-FQ8** (*Physical Chemistry*, 8ª ed.): Cap. 1 (*The Properties of Gases*, Synoptic Table 1.6 e Data section, constantes de van der Waals $a, b$ para $\text{Ar}, \text{CO}_2, \text{He}, \text{Xe}$).
- **Brady-Vol1** Cap. 7 (*Gases*, p. 225–262 no Sumário): ausente no `.txt` extraído (`[PENDENTE_FONTE]`).
- Ponte na plataforma: base direta para Físico-Química M1 (gases reais, fator de compressibilidade $Z$ e distribuição de Maxwell–Boltzmann rigorosa).

## 1. Dados: `src/data/quimica-geral-04-gases-e-tcm.json`
- `constantes_r_unidades`: valores da constante universal dos gases $R$ em múltiplos sistemas compatíveis ($8{,}3144\text{ J mol}^{-1}\text{ K}^{-1} = 8{,}3144\text{ kPa dm}^3\text{ mol}^{-1}\text{ K}^{-1}$ conferido em Brady-Vol2 PDF p. 5; equivalente $0{,}082057\text{ atm L mol}^{-1}\text{ K}^{-1}$ e $62{,}364\text{ mmHg L mol}^{-1}\text{ K}^{-1}$ marcados `[PENDENTE_FONTE]` até confirmação no CRC-84/Apêndice B de Russell).
- `pressao_vapor_agua`: tabela de $0\,^\circ\text{C}$ a $40\,^\circ\text{C}$ extraída do **CRC-84** Seção 6 (em kPa, com conversão para mmHg via $1\text{ atm} = 101{,}325\text{ kPa} = 760\text{ mmHg}$), mais o ponto $25\,^\circ\text{C} = 23{,}76\text{ mmHg}$ conferido em Russell-Vol1 p. 190.
- `gases_tcm_e_vdw`: $\text{He}$, $\text{Ne}$, $\text{Ar}$, $\text{Xe}$, $\text{H}_2$, $\text{N}_2$, $\text{O}_2$, $\text{CO}_2$, com massas molares e parâmetros de van der Waals $a$ ($\text{atm dm}^6\text{ mol}^{-2}$) e $b$ ($10^{-2}\text{ dm}^3\text{ mol}^{-1}$) de **Atkins-FQ8** Synoptic Table 1.6 (ex.: $\text{Ar}: a=1{,}337, b=3{,}20$; $\text{CO}_2: a=3{,}610, b=4{,}29$; $\text{He}: a=0{,}0341, b=2{,}38$; $\text{Xe}: a=4{,}137, b=5{,}16$; demais gases marcados `[PENDENTE_FONTE]` se não presentes na Data section).
- Toda entrada com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/quimica-geral-04-gases-e-tcm.ts` + `.test.ts`
- `leiGasIdeal(params: { p_atm?: number; v_L?: number; n_mol?: number; t_K?: number })` → resolve a variável ausente com $R = 0{,}082057\text{ atm L mol}^{-1}\text{ K}^{-1}$ (também aceita conversão automática a partir de $\text{kPa}$, $\text{mmHg}$, $\text{mL}$ e $^\circ\text{C}$).
- `massaMolarPorDensidade(densidade_g_L: number, p_atm: number, t_K: number)` → $M = d R T / p$.
- `pressaoParcialDalton(componentes: { id: string; mols: number }[], pTotal_atm: number)` → `{ fracoesMolares, pressoesParciais_atm }` e `corrigirColetaSobreAgua(pTotal_mmHg: number, pVaporAgua_mmHg: number)` → `pGasSeco_mmHg`.
- `razaoEfusaoGraham(molarA_g_mol: number, molarB_g_mol: number)` → $v_A / v_B = \sqrt{M_B / M_A}$ e `velocidadeRms(molar_kg_mol: number, t_K: number)` → $u_{\text{rms}} = \sqrt{3 R T / M}$.
- `pressaoVanDerWaals(n_mol: number, v_L: number, t_K: number, a_atm_L2_mol2: number, b_L_mol: number)` → $p = \frac{n R T}{V - n b} - \frac{a n^2}{V^2}$, além do fator de compressibilidade $Z = p V / (n R T)$.
- Casos de teste Vitest: reprodução da densidade da fosfina ($1{,}26\text{ g L}^{-1}$ a $50{,}0\,^\circ\text{C}$ e $747\text{ mmHg} \Rightarrow M \approx 34{,}0\text{ g mol}^{-1}$, Russell-Vol1 Ex. 4.9 p. 186), correção da coleta sobre água ($745 - 23{,}76 = 721\text{ mmHg}$ a $25\,^\circ\text{C}$, Russell-Vol1 Ex. 4.11 p. 190), razão de efusão de Graham ($\text{He}$ vs $\text{Xe}$ e $\text{H}_2$ vs gás X de $M \approx 26{,}0\text{ g mol}^{-1}$, Russell-Vol1 Ex. 4.12 p. 195), comparação ideal × van der Waals para $\text{CO}_2$ com $a, b$ de Atkins-FQ8 Tab. 1.6, e **controle plantado** (temperatura $\le 0\text{ K}$ ou volume $V \le n b$ em van der Waals deve lançar erro explícito).

## 3. Componentes, em `src/components/quimica-geral-04-gases-e-tcm/`
- **Âncora `CamaraCineticaGases.svelte`**: câmara 2D de partículas elásticas em SVG/Canvas leve. O aluno move o êmbolo ($V$), aquece/resfria ($T$ em $\text{K}$), ou injeta um 2º gás ($\text{He}$ leve × $\text{Xe}$ pesado), vendo simultaneamente: (a) taxa de colisões nas paredes e manômetro de pressão parcial de cada componente (Dalton); (b) histograma de velocidades mostrando por que partículas mais leves são mais rápidas na mesma $T$ ($\frac{1}{2} m \overline{u^2} \propto T$) e escapam mais depressa por um orifício de efusão (Graham).
- `CurvaLeisEmpiricas.svelte`: gráfico interativo alternando isotermas de Boyle ($p \times V$ e $p \times 1/V$) e isóbaras de Charles ($V \times T$ extrapolando para $-273{,}15\,^\circ\text{C}$ / $0\text{ K}$).
- `ColetaSobreAguaEIdealidade.svelte`: diagrama compacto do frasco coletor invertido sobre água (subtraindo $p_{\text{H}_2\text{O}}(T)$ da pressão atmosférica) acoplado a um medidor do desvio $Z = pV/nRT$ para gases reais ($\text{He}$ vs $\text{CO}_2$ em alta pressão).
- Todos operáveis por teclado (`Tab`/setas), com `descricao` obrigatória e layout empilhado em `390 px`.

## 4. Texto (`src/content/quimica-geral/gases-e-tcm.mdx`)
- 6 cenas (legenda visível ≤ 50 palavras por cena; deduções em `<EntendaMelhor>`):
  1. (âncora) Câmara cinética: pressão como impacto molecular, temperatura como energia cinética média e difusão/efusão de Graham.
  2. Variáveis de estado ($p, V, T, n$) e as leis empíricas (Boyle, Charles/zero absoluto e Avogadro).
  3. A equação de estado do gás ideal ($pV = nRT$), CNTP ($22{,}4\text{ L mol}^{-1}$ a $0\,^\circ\text{C}, 1\text{ atm}$) e massa molar pela densidade.
  4. Misturas gasosas: Lei de Dalton das pressões parciais e coleta de gases sobre água.
  5. Estequiometria em fase gasosa: volumes proporcionais em $T$ e $p$ constantes (Gay-Lussac).
  6. Limites do modelo ideal: volume excluído ($b$) e atrações intermoleculares ($a$) na equação de van der Waals (ponte para Físico-Química M1).
- Conceitos novos (8): `pressao-e-barometro`, `leis-empiricas-dos-gases`, `equacao-do-gas-ideal`, `volume-molar-cntp`, `lei-de-dalton-pressoes-parciais`, `lei-de-graham-efusao`, `teoria-cinetico-molecular`, `gas-real-e-van-der-waals`.

## 5. Questões (5, em `src/content/questoes/gases-e-tcm-01..05.json`)
> Todas com enunciados, dados e alternativas 100% inéditos e campo `"porque"` explicando cada alternativa (certa e erradas):
1. **`arrastar`**: associar 4 transformações ou fenômenos gasosos (dobrar $T$ absoluta a $V$ fixo, comprimir o êmbolo à metade a $T$ fixa, abrir um orifício com mistura equimolar de $\text{He}$ e $\text{N}_2$, elevar a pressão para $300\text{ atm}$ em $\text{CO}_2$) ao princípio físico predominante (Charles/Amontons, Boyle, Graham, desvios de van der Waals).
2. **`slider`**: ajustar a temperatura em kelvins necessária para triplicar a pressão de uma amostra gasosa rígida inicialmente a $250\text{ K}$ ($750\text{ K}$), explicando o `porque` da escala absoluta.
3. **`multipla`** (inédita — Dalton + coleta sobre água): um volume de $240\text{ mL}$ de gás hidrogênio é recolhido por deslocamento de água a $25{,}0\,^\circ\text{C}$ ($p_{\text{H}_2\text{O}} = 23{,}8\text{ mmHg}$), quando a pressão atmosférica local é $752{,}0\text{ mmHg}$ e os níveis de água interno e externo estão igualados. Qual é a pressão parcial do $\text{H}_2$ seco e quantos mols de $\text{H}_2$ há no frasco?
   - `A)` $752{,}0\text{ mmHg}$ e $9{,}71 \times 10^{-3}\text{ mol}$ — *porque* (errada): desconsiderou a pressão de vapor da água saturando o frasco, superestimando a quantidade de $\text{H}_2$.
   - `B)` $728{,}2\text{ mmHg}$ e $9{,}40 \times 10^{-3}\text{ mol}$ — *porque* (certa): pela Lei de Dalton, $p_{\text{H}_2} = 752{,}0 - 23{,}8 = 728{,}2\text{ mmHg} = 0{,}9582\text{ atm}$; usando $n = pV/RT$ com $V = 0{,}240\text{ L}$ e $T = 298{,}15\text{ K}$, obtém-se $9{,}40 \times 10^{-3}\text{ mol}$.
   - `C)` $775{,}8\text{ mmHg}$ e $1{,}00 \times 10^{-2}\text{ mol}$ — *porque* (errada): somou a pressão de vapor da água à pressão total em vez de subtraí-la.
   - `D)` $728{,}2\text{ mmHg}$ e $1{,}12 \times 10^{-1}\text{ mol}$ — *porque* (errada): subtraiu corretamente a pressão de vapor, mas substituiu $T = 25\text{ K}$ em Celsius em vez de $298{,}15\text{ K}$.
4. **`multipla`** (inédita — TCM e efusão de Graham): dois recipientes idênticos à mesma temperatura contêm separadamente gás $\text{Ne}$ ($20{,}18\text{ g mol}^{-1}$) e um gás monoatômico nobre desconhecido $Y$. Se o tempo necessário para efundir $10{,}0\text{ mL}$ de $Y$ através do mesmo micro-orifício é $2{,}55$ vezes maior que o tempo para o mesmo volume de $\text{Ne}$, qual é a massa molar estimada e a identidade de $Y$?
   - `A)` $51{,}5\text{ g mol}^{-1}$ (próximo ao $\text{Cr}$) — *porque* (errada): usou proporcionalidade linear ($2{,}55 \times 20{,}18$) sem elevar a razão ao quadrado conforme a Lei de Graham.
   - `B)` $131{,}2\text{ g mol}^{-1}$ ($\text{Xe}$) — *porque* (certa): como o tempo é inversamente proporcional à velocidade de efusão, $t_Y / t_{\text{Ne}} = v_{\text{Ne}} / v_Y = \sqrt{M_Y / M_{\text{Ne}}}$; logo $M_Y = (2{,}55)^2 \times 20{,}18 = 131{,}2\text{ g mol}^{-1}$, compatível com xenônio ($\text{Xe}$).
   - `C)` $3{,}10\text{ g mol}^{-1}$ ($\text{He}$) — *porque* (errada): inverteu a razão na Lei de Graham, atribuindo massa molar menor ao gás mais lento.
   - `D)` $79{,}1\text{ g mol}^{-1}$ ($\text{Kr}$ aproximado) — *porque* (errada): aplicou potência incorreta na raiz em vez de $(2{,}55)^2$.
5. **`diagrama`**: interpretar um gráfico de distribuição de velocidades moleculares ($f(v) \times v$) com três curvas sobrepostas ($\text{He}$ a $300\text{ K}$, $\text{N}_2$ a $300\text{ K}$ e $\text{N}_2$ a $900\text{ K}$), associando cada curva à sua espécie/temperatura e identificando em qual par as energias cinéticas médias translacionais são iguais.

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Definição de CNTP:** declarar explicitamente na tela a convenção didática clássica adotada em Russell-Vol1 ($0\,^\circ\text{C} / 273{,}15\text{ K}$ e $1\text{ atm} \Rightarrow 22{,}414\text{ L mol}^{-1}$) e mencionar em nota a atualização IUPAC de $1\text{ bar}$ ($10^5\text{ Pa} \Rightarrow 22{,}711\text{ L mol}^{-1}$). **Recomendo aprovar.**
2. **Constantes de van der Waals:** adotar **Atkins-FQ8** (Synoptic Table 1.6 e Data section) como fonte primária para $a$ e $b$, já que as células da Tab. 4.5 de Russell não foram extraídas pelo OCR. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,95 de um módulo médio (simulador cinético 2D em Canvas/SVG com colisões elásticas + curvas de distribuição de velocidades).
