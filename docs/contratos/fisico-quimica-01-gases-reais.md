# Contrato do módulo 1 (Físico-Química): Gases Ideais, Reais, Fator de Compressibilidade e van der Waals (`gases-reais-e-estados-correspondentes`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até a abertura da coleção `fisico-quimica`. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`. Plano: `docs/planos/PLANO_FISICO_QUIMICA.md`, módulo 1.

---

## 0. Fontes já localizadas
- **Atkins-FQ8** (*Atkins' Physical Chemistry*, 8ª ed., 2006): Cap. 1 (p. 3–27): Seções 1.1–1.2 (lei dos gases perfeitos, Dalton e $R$, Tab. 1.1 p. 4, Tab. 1.2 p. 9, Ex. 1.2–1.3), Seção 1.3 (fator de compressibilidade $Z$, expansão virial Eqs. 1.18–1.19 e temperatura de Boyle, p. 14–17), Seção 1.4 (equação de van der Waals Eqs. 1.21a–b, Justificativa 1.1 do volume excluído $b \approx 4 V_{\text{mol}} N_A$, Exemplo 1.4 p. 18–19, constantes críticas Eq. 1.22 e Tab. 1.7 p. 19–21) e Seção 1.5 (Princípio dos Estados Correspondentes Eq. 1.25, p. 21–22). *Data section*: Tab. 1.4 (segundos coeficientes viriais $B$, p. 991), Tab. 1.5 (constantes críticas $p_c, V_c, T_c, Z_c, T_B$, p. 991) e Tab. 1.6 (coeficientes de van der Waals $a, b$, p. 992).
- **Silva-FQ1** (*Físico-Química*, EdUECE, 2019): Cap. 2 (*Estudo dos gases*, p. 19–34 — apoio conceitual introdutório em pt-BR).
- **CRC-84**: *Van der Waals Constants for Gases* (PDF p. 1020, em $\text{bar L}^2\text{ mol}^{-2}$ e $\text{L mol}^{-1}$) e *Critical Constants* (`[PENDENTE_FONTE]` conferir página impressa da Seção 6 vs PDF p. 803).
- **Moore Vol. 1** (gases): `[PENDENTE_FONTE]` (ausente no acervo; arquivo de Moore disponível é apenas o Vol. 2).
- Componentes já existentes para reaproveitar: `GraficoSVG`, `FormulaViva`, `Cena`, `EntendaMelhor`, `Termo`, `QuestaoInterativa`.

---

## 1. Dados: `src/data/fisico-quimica-01-gases-reais.json`
- `constantes_fisicas`: `R_SI = 8.31447` ($\text{J K}^{-1}\text{ mol}^{-1}$, Atkins-FQ8 Tab. 1.2 p. 9), `p_padrao_Pa = 100000` ($1\text{ bar}$, p. 4), `p_atm_Pa = 101325` ($1\text{ atm}$, Tab. 1.1 p. 4).
- `gases_referencia`: array com `id`, `nome`, `formula`, `M_g_mol`, parâmetros de van der Waals `a_atm_dm6_mol2` e `b_1e2_dm3_mol` (**Atkins-FQ8** Tab. 1.6 p. 992) + equivalentes SI `a_Pa_m6_mol2` e `b_m3_mol`, constantes críticas experimentais `Tc_K`, `pc_atm`, `Vc_cm3_mol`, `Zc_exp`, `TB_K` (**Atkins-FQ8** Tab. 1.5 p. 991) e segundos coeficientes viriais `B_cm3_mol` em 100 K, 273 K, 373 K e 600 K (**Atkins-FQ8** Tab. 1.4 p. 991) para: `He`, `Ne`, `Ar`, `Xe`, `H2`, `N2`, `O2`, `CH4`, `CO2`, `NH3`, `H2O`.
- Toda entrada leva `fonte` (livro + página impressa ou URL oficial) e `"revisao": "ia"`.

---

## 2. Modelo puro: `src/lib/fisico-quimica-01-gases-reais.ts` + `fisico-quimica-01-gases-reais.test.ts`
- `pressaoIdeal(n: number, T: number, V: number): number` → $p = nRT/V$ em $\text{Pa}$ ($T$ em $\text{K}$, $V$ em $\text{m}^3$).
- `pressaoVanDerWaals(Vm: number, T: number, aSI: number, bSI: number): number` → $p = \frac{RT}{V_m - b} - \frac{a}{V_m^2}$ em $\text{Pa}$ (valida $V_m > b$).
- `volumeMolarVanDerWaals(pSI: number, T: number, aSI: number, bSI: number): { raizesReais: number[]; faseVapor: number; faseLiquida?: number }` → resolve a cúbica $V_m^3 - (b + \frac{RT}{p})V_m^2 + \frac{a}{p}V_m - \frac{ab}{p} = 0$ numericamente para encontrar 1 raiz real (supercrítico ou região monofásica) ou 3 raízes reais (abaixo de $T_c$, com construção de Maxwell para pressão de vapor).
- `fatorCompressibilidade(pSI: number, Vm: number, T: number): number` → $Z = \frac{p V_m}{RT}$ (adimensional).
- `constantesCriticasVdw(aSI: number, bSI: number): { Tc: number; pc: number; Vc: number; Zc: number; TB: number }` → $V_c = 3b$, $T_c = \frac{8a}{27Rb}$, $p_c = \frac{a}{27b^2}$, $Z_c = \frac{3}{8} = 0{,}375$, $T_B = \frac{a}{Rb}$.
- `pressaoReduzidaVdw(Vr: number, Tr: number): number` → $p_r = \frac{8 T_r}{3 V_r - 1} - \frac{3}{V_r^2}$ (Eq. 1.25, p. 22).
- `compressibilidadeVirial(Vm: number, T: number, B_m3_mol: number, C_m6_mol2?: number): number` → $Z = 1 + \frac{B(T)}{V_m} + \frac{C(T)}{V_m^2}$ (Eq. 1.19, p. 16).
- **Casos de teste Vitest reproduzindo o livro:**
  1. **Exemplo 1.4 (Atkins-FQ8 p. 19):** para $\text{CO}_2$ a $500\text{ K}$ e $100\text{ atm}$ ($a = 3{,}592\text{ atm dm}^6\text{ mol}^{-2}$, $b = 4{,}267\times 10^{-2}\text{ dm}^3\text{ mol}^{-1}$ do exemplo, e checagem também com $a = 3{,}610, b = 4{,}29\times 10^{-2}$ da Tab. 1.6 p. 992), `volumeMolarVanDerWaals` retorna $V_m \approx 0{,}366\text{ dm}^3\text{ mol}^{-1}$ (vs $0{,}410\text{ dm}^3\text{ mol}^{-1}$ ideal) e $Z < 1$.
  2. **Self-test 1.5 (Atkins-FQ8 p. 19):** argônio a $373{,}15\text{ K}$ ($100\,^\circ\text{C}$) e $100\text{ atm}$ dá $V_m \approx 0{,}298\text{ dm}^3\text{ mol}^{-1}$.
  3. **Invariante de estados correspondentes:** para $Z_c = 3/8$ e qualquer par $(a, b) > 0$, `pressaoReduzidaVdw(1, 1)` retorna exatamente $1$ e $\left(\partial p_r / \partial V_r\right)_{T_r=1} = \left(\partial^2 p_r / \partial V_r^2\right)_{T_r=1} = 0$ no ponto crítico.

---

## 3. Componentes, em `src/components/fisico-quimica-01-gases-reais/`
- **Âncora `SuperficieVanDerWaals.svelte`:** painel duplo sincronizado (isoterma $p \times V_m$ à esquerda com laço de van der Waals tracejado e linha horizontal de Maxwell; gráfico $Z \times p_r$ à direita para múltiplas temperaturas reduzidas $T_r$). O aluno seleciona um gás real da Tab. 1.5/1.6 ou ajusta manualmente $a$ (atração) e $b$ (volume excluído), cruza o ponto crítico $(T_c, p_c, V_c)$ e a temperatura de Boyle $T_B$, e alterna para o modo **"Colapso em Variáveis Reduzidas"** ($p_r, V_r, T_r$) observando todas as curvas convergirem sobre a lei universal de estados correspondentes. Modo prever antes de mostrar a curva: *"Aumentando $a$ com $b$ fixo, o vale de $Z < 1$ fica mais profundo ou mais raso?"*.
- `SimuladorVirialEMicroscopico.svelte`: caixa 2D com partículas de raio configurável (representando $b$) e halo atrativo (representando $a$), mostrando colisões com a parede e comparando a pressão instantânea medida contra $p_{\text{ideal}}$ e a aproximação virial truncada em $B(T)$.
- `ConversorCriticoZ.svelte`: comparador interativo entre $Z_c^{\text{vdW}} = 0{,}375$ e $Z_c^{\text{exp}}$ dos gases da Tab. 1.5 ($\text{He}: 0{,}305$, $\text{CO}_2: 0{,}274$, $\text{H}_2\text{O}: 0{,}227$), evidenciando onde o modelo esférico-isotrópico de 2 parâmetros perde precisão em moléculas polares/com ligação de hidrogênio.
- Todos os componentes operáveis por teclado (`Tab`/setas/Enter), com atributo `descricao` acessível e layout empilhado abaixo de `640 px` (testado a `390 px`).

---

## 4. Texto (`src/content/fisico-quimica/gases-reais-e-estados-correspondentes.mdx`)
- **Convenções declaradas na tela:** $R = 8{,}31447\text{ J K}^{-1}\text{ mol}^{-1}$; estado padrão $p^\circ = 1\text{ bar} = 10^5\text{ Pa}$ (diferenciando de $1\text{ atm} = 101{,}325\text{ kPa}$); volume molar $V_m = V/n$ em $\text{dm}^3\text{ mol}^{-1}$ nos gráficos didáticos e $\text{m}^3\text{ mol}^{-1}$ no núcleo SI.
- **6 cenas** (cada uma com legenda visível $\le 50$ palavras + `<EntendaMelhor>` completo com referência de página):
  1. **Âncora:** isotermas reais vs lei dos gases perfeitos e o colapso dos estados correspondentes.
  2. Do modelo ideal ($pV = nRT$, Dalton e $V_m^\circ$) às pressuposições cinéticas que falham em alta pressão.
  3. Fator de compressibilidade $Z$: competição entre forças atrativas ($Z < 1$) e repulsivas ($Z > 1$).
  4. Expansão virial e temperatura de Boyle ($B(T_B) = 0$, inclinação inicial nula de $Z(p)$).
  5. Equação de van der Waals: volume excluído ($4 V_{\text{mol}}$ por partícula) e redução quadrática de pressão ($a/V_m^2$).
  6. Ponto crítico ($T_c, p_c, V_c$), construção de Maxwell e limites de $Z_c = 3/8$ frente a fluidos polares.
- **Conceitos novos (8):** `gas-ideal`, `fator-de-compressibilidade`, `equacao-virial`, `temperatura-de-boyle`, `equacao-de-van-der-waals`, `volume-excluido`, `ponto-critico`, `principio-dos-estados-correspondentes`.

---

## 5. Questões (5, em `src/content/questoes/gases-reais-01..05.json`)
> Todas as questões possuem enunciados, valores numéricos e alternativas **100% inéditos** (sem copiar exercícios dos livros), com campo `porque` explicando cada alternativa (certa e erradas).

1. `arrastar` — Associar quatro regimes de um gás real ($\text{CH}_4$ a $100\text{ K}$ e $2\text{ MPa}$; $\text{H}_2$ a $298\text{ K}$ e $10\text{ MPa}$; $\text{N}_2$ a $327\text{ K}$ em baixa pressão; qualquer gás quando $p \to 0$) ao comportamento dominante ($Z < 1$ por atração; $Z > 1$ por volume excluído; $Z \approx 1$ com $dZ/dp \to 0$ na temperatura de Boyle; $Z \to 1$).
2. `slider` — Ajustar a temperatura de uma amostra de argônio ($a = 1{,}337\text{ atm dm}^6\text{ mol}^{-2}$, $b = 3{,}20\times 10^{-2}\text{ dm}^3\text{ mol}^{-1}$) até atingir a temperatura de Boyle estimada por van der Waals ($T_B = a / Rb$), comparando com o valor experimental tabulado ($411{,}5\text{ K}$).
3. `multipla` — Um cilindro industrial de $50{,}0\text{ dm}^3$ contém $220\text{ mol}$ de eteno ($\text{C}_2\text{H}_4$, $T_c = 283{,}1\text{ K}$, $p_c = 50{,}50\text{ atm}$) armazenados a $311{,}4\text{ K}$ e $90{,}9\text{ atm}$ ($T_r = 1{,}10$, $p_r = 1{,}80$). Comparar o volume molar previsto pelo modelo ideal com o modelo de van der Waals ($a = 4{,}552\text{ atm dm}^6\text{ mol}^{-2}$, $b = 5{,}82\times 10^{-2}\text{ dm}^3\text{ mol}^{-1}$) e identificar por que $Z < 1$ nessas condições:
   - *Alternativa correta (com `porque`):* $Z < 1$ porque $T_r = 1{,}10$ está logo acima de $T_c$ e $p_r = 1{,}80$ cai no vale em que a redução de pressão por atração intermolecular ($-a/V_m^2$) supera o aumento por volume excluído ($b$), diminuindo $V_m$ em relação ao gás ideal.
   - *3 distratores errados (cada um com `porque` explicando):* (i) afirmar que acima de $T_c$ todo gás tem $Z = 1$ (falso: $T > T_c$ impede liquefação, mas não anula interações até atingir $T_B$); (ii) afirmar que $b$ reduz a pressão no recipiente (falso: o volume excluído reduz o espaço livre $V_m - b$, elevando a frequência de colisões e aumentando $Z > 1$); (iii) confundir pressão reduzida com fração molar de Dalton.
4. `diagrama` — Identificar numa isoterma subcrítica de van der Waals os três pontos característicos da região bifásica (volume de líquido saturado, ramo instável com $(\partial p / \partial V_m)_T > 0$ e volume de vapor saturado definido pela igualdade de áreas de Maxwell).
5. `multipla` — Análise comparativa de três gases na temperatura crítica ($Z_c^{\text{exp}}$: neônio $= 0{,}307$; metano $= 0{,}288$; água $= 0{,}227$) frente à previsão universal $Z_c^{\text{vdW}} = 0{,}375$:
   - *Alternativa correta (com `porque`):* a discrepância crescente do neônio para a água decorre da anisotropia geométrica e das interações direcionais intensas (ligações de hidrogênio na água), que violam a hipótese de esferas rígidas com atração isotrópica de alcance uniforme em van der Waals.
   - *3 distratores errados (com `porque`):* (i) atribuir $Z_c < 0{,}375$ a erro de medida de $R$; (ii) afirmar que a água tem menor $Z_c$ porque possui maior massa molar que o argônio; (iii) dizer que a equação de estados correspondentes exige $Z_c = 1$ para gases poliatômicos.

---

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Padronização de $a(\text{CO}_2)$:** adotar os valores da *Data section* (**Atkins-FQ8** Tab. 1.6, p. 992: $a = 3{,}610\text{ atm dm}^6\text{ mol}^{-2}$, $b = 4{,}29\times 10^{-2}\text{ dm}^3\text{ mol}^{-1}$) no JSON oficial, registrando na nota do teste Vitest a pequena diferença editorial do Exemplo 1.4 (p. 19: $3{,}592$ e $4{,}267$). **Recomendo aprovar.**
2. **Gráfico $Z(p_r, T_r)$ interativo:** calcular em tempo real pela equação reduzida cúbica de van der Waals (e sinalizar claramente onde a curva representa o modelo de 2 parâmetros vs pontos experimentais da Tab. 1.5). **Recomendo aprovar.**

---

## 7. Custo planejado
≈ 0,9 de um módulo médio da Inorgânica (zero 3D; SVG interativo + resolvedor cúbico analítico/numérico leve).
