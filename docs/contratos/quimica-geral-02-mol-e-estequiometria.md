# Contrato do módulo 2 (Química Geral): Quantidade de Matéria (Mol), Fórmulas e Reagente Limitante (`mol-e-estequiometria`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até a abertura da coleção `quimica-geral`. Família de cor: `[definir com o Gabriel na abertura da coleção; não usar destaque como cor de área]`. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Plano: `docs/planos/PLANO_QUIMICA_GERAL.md`, módulo 2.

## 0. Fontes já localizadas
- **Russell-Vol1** (*Química Geral*, Vol. 1, trad. D. Guimarães): Cap. 2 (p. 67–101 e 110–116: Seção 2.1 átomos e moléculas, p. 68–69; Seção 2.2 fórmulas moleculares, empíricas e estruturais, p. 69–73; Seção 2.3 massa atômica, molecular e de fórmula unitária, p. 73–76, Exs. 2.1–2.2; Seção 2.4 o mol e o número de Avogadro $6{,}02 \times 10^{23}$, p. 76–81, Exs. 2.3–2.8; Seção 2.5 composição percentual e determinação de fórmula empírica/molecular, p. 81–88, Exs. 2.9–2.14; Seção 2.6 equações químicas e balanceamento, p. 88–90, Exs. 2.15–2.16; Seção 2.7 estequiometria de reações, análise de combustão e reagentes limitantes, p. 91–101, Exs. 2.17–2.21, ex. $3{,}65\text{ g H}_2 + 26{,}7\text{ g O}_2$ p. 100; Seção 2.9–2.10, p. 110–116).
- **Brady-Vol1** (*Química Geral*, Vol. 1, 2ª ed., LTC): Cap. 2 (p. 35–55: Seções 2.1–2.10: mol e razão molar, massas molares, composição centesimal Ex. 2.10 $\text{CHCl}_3$ p. 44 e Ex. 2.11 $\text{Fe}_2\text{O}_3$ p. 44, análise de combustão, reagente limitante e rendimento teórico × real).
- **CRC-84** (*CRC Handbook*, 84ª ed.): massas atômicas padrão (p. 1-12 a 1-14, já consolidadas em `src/data/estrutura-atomica.json`) e constante de Avogadro N1 (`[PENDENTE_FONTE]` se precisar do valor CODATA com 8+ dígitos fora de `estrutura-atomica.json`).

## 1. Dados: `src/data/quimica-geral-02-mol-e-estequiometria.json`
- `reacoes_estequiometricas`: 5 reações balanceadas para a bancada interativa (combustão de propano, síntese de amônia $\text{N}_2 + 3\,\text{H}_2 \to 2\,\text{NH}_3$, formação de água $2\,\text{H}_2 + \text{O}_2 \to 2\,\text{H}_2\text{O}$, redução de $\text{Fe}_2\text{O}_3$ por $\text{CO}$ e precipitação de $\text{AgCl}$ ou decomposição de $\text{CaCO}_3$), com coeficientes, massas molares derivadas de `estrutura-atomica.json`, estado físico e contexto aplicado.
- `compostos_analise_elementar`: 4 pares (fórmula empírica × molecular, ex.: $\text{CH}_2\text{O}$ × ácido acético/glicose; $\text{C}_2\text{H}_4\text{O}$ × ácido butírico $\text{C}_4\text{H}_8\text{O}_2$, Russell-Vol1 Ex. 2.12 p. 83; $\text{CHCl}_3$, Brady-Vol1 Ex. 2.10 p. 44) com porcentagens mássicas e razão molar $M_{\text{mol}}/M_{\text{emp}}$.
- `escalas_de_mol`: massa e volume molar de amostras macroscópicas de 1 mol ($\text{Fe}$, $\text{Cu}$, $\text{H}_2\text{O}$, $\text{NaCl}$, $\text{C}_{12}\text{H}_{22}\text{O}_{11}$) para visualizar que $1\text{ mol}$ mantém o mesmo número de entidades, mas muda massa e volume conforme a massa molar e a densidade.
- Toda entrada com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/quimica-geral-02-mol-e-estequiometria.ts` + `.test.ts`
- `calcularMassaMolar(formula: Record<string, number>, tabelaMassas: Record<string, number>)` → `{ massaMolar_g_mol: number; composicaoPercentual: Record<string, number> }`.
- `converterMassaMolsParticulas(params: { massa_g?: number; mols?: number; particulas?: number; massaMolar_g_mol: number })` → `{ massa_g, mols, particulas }` usando $N_A = 6{,}02214076 \times 10^{23}\text{ mol}^{-1}$ (ou valor declarado na constante do módulo).
- `determinarFormulaEmpiricaEMolecular(percentuaisOuMassas: Record<string, number>, massasAtomicas: Record<string, number>, massaMolarAproximada?: number)` → `{ razoesBrutas, multiplicadorInteiro, formulaEmpirica, formulaMolecular }`.
- `resolverEstequiometriaLimitante(reagentes: { id: string; coef: number; massa_g: number; massaMolar: number }[], produtos: { id: string; coef: number; massaMolar: number }[], massaRealProdutoPrincipal_g?: number)` → `{ limitanteId, molsReagidosMax, excessoPorReagente_mol, excessoPorReagente_g, rendimentoTeorico_g, rendimentoPercentual }`.
- `verificarBalanceamento(reagentes: { formula: Record<string, number>; coef: number }[], produtos: { formula: Record<string, number>; coef: number }[])` → `{ balanceada: boolean; balancoPorElemento: Record<string, { esquerda: number; direita: number }> }`.
- Casos de teste Vitest: reprodução da composição centesimal de $\text{CHCl}_3$ (Brady-Vol1 Ex. 2.10, p. 44: $10{,}06\%\text{ C}$, $0{,}84\%\text{ H}$, $89{,}09\%\text{ Cl}$), identificação de $\text{O}_2$ como limitante em $3{,}65\text{ g H}_2 + 26{,}7\text{ g O}_2$ (Russell-Vol1 Ex. 2.21, p. 100), multiplicador inteiro de fórmula empírica $\to$ molecular, e **controle plantado** (equação não balanceada para um único elemento deve retornar `balanceada: false`; reagente com massa zero deve dar rendimento teórico zero).

## 3. Componentes, em `src/components/quimica-geral-02-mol-e-estequiometria/`
- **Âncora `BancadaLimitanteParticulas.svelte`**: o aluno escolhe uma reação (ou altera os deslizadores de massa em gramas / número de conjuntos moleculares dos dois reagentes). À esquerda vê a balança em gramas e o conversor $m \to n$; ao centro, o reator submicroscópico agrupa reagentes na razão estequiométrica exata até esgotar o reagente limitante, deixando as moléculas/fórmulas em excesso intactas; à direita, compara barras de rendimento teórico × rendimento real obtido.
- `ComparadorUmMol.svelte`: mostra lado a lado cilindros/frascos virtuais com $1{,}00\text{ mol}$ de $\text{C}$, $\text{Fe}$, $\text{H}_2\text{O}$ e $\text{NaCl}$, exibindo massa na balança e contagem fixa $N_A$ para desfazer a confusão "1 mol = mesma massa".
- `DecodificadorFormulaEmpirica.svelte`: passo a passo visual (massa % $\to$ mols relativos $\to$ divisão pelo menor $\to$ multiplicação para inteiro $\to$ razão $M_{\text{molecular}}/M_{\text{empírica}}$) para transformar análise elementar em fórmula molecular.
- Todos operáveis por teclado (`Tab`/setas), com `descricao` obrigatória e layout responsivo em `390 px`.

## 4. Texto (`src/content/quimica-geral/mol-e-estequiometria.mdx`)
- 6 cenas (legenda visível ≤ 50 palavras por cena; deduções e exemplos resolvidos em `<EntendaMelhor>`):
  1. (âncora) Reagente limitante, excesso e rendimento teórico × real (partículas e gramas juntos).
  2. Leis ponderais (Lavoisier e Proust) e por que uma equação química exige balanceamento atômico.
  3. Massa atômica relativa ($\text{u}$), massa molecular × massa de fórmula unitária e a ponte do mol ($N_A$).
  4. Da análise elementar à fórmula empírica e à fórmula molecular (e o papel da análise de combustão).
  5. Cálculos estequiométricos em série: massa $\to$ mol $\to$ razão estequiométrica $\to$ mol $\to$ massa.
  6. Rendimento percentual, pureza de reagente e por que reações reais raramente atingem $100\%$.
- Conceitos novos (8): `lei-da-conservacao-das-massas`, `lei-das-proporcoes-definidas`, `unidade-de-massa-atomica`, `constante-de-avogadro-e-mol`, `massa-molar`, `formula-empirica-e-molecular`, `reagente-limitante`, `rendimento-percentual`.

## 5. Questões (5, em `src/content/questoes/mol-e-estequiometria-01..05.json`)
> Todas com enunciados, dados e alternativas 100% inéditos e campo `"porque"` explicando cada alternativa (certa e erradas):
1. **`arrastar`**: ordenar a sequência lógica de conversão para calcular a massa de produto formado a partir da massa de um reagente sólido (massa do reagente $A$ $\to$ mols de $A$ via $M_A$ $\to$ mols de produto $B$ pela razão estequiométrica $\to$ massa de $B$ via $M_B$), com `porque` por etapa.
2. **`slider`**: ajustar a massa de $\text{H}_2$ (g) necessária para consumir integralmente $42{,}0\text{ g}$ de $\text{N}_2$ ($M = 28{,}01\text{ g mol}^{-1}$) na síntese de amônia ($\text{N}_2 + 3\,\text{H}_2 \to 2\,\text{NH}_3$), sem deixar excesso de nenhum reagente ($\approx 9{,}07\text{ g}$), com feedback explicando o `porque`.
3. **`multipla`** (inédita — fórmula empírica e molecular): um composto orgânico oxigenado utilizado como intermediário industrial contém $54{,}53\%\text{ C}$, $9{,}15\%\text{ H}$ e $36{,}32\%\text{ O}$ em massa, e sua massa molar determinada por espectrometria de massas é $88{,}11\text{ g mol}^{-1}$. Quais são suas fórmulas empírica e molecular?
   - `A)` $\text{CH}_2\text{O}$ e $\text{C}_3\text{H}_6\text{O}_3$ — *porque* (errada): erro na razão molar carbono/oxigênio ($4{,}54 / 2{,}27 = 2{,}00$, e não $1{,}00$); além disso $\text{C}_3\text{H}_6\text{O}_3$ teria massa molar próxima de $90{,}08\text{ g mol}^{-1}$.
   - `B)` $\text{C}_2\text{H}_4\text{O}$ e $\text{C}_4\text{H}_8\text{O}_2$ — *porque* (certa): dividindo as porcentagens pelas massas atômicas ($4{,}54\text{ mol C}$, $9{,}08\text{ mol H}$, $2{,}27\text{ mol O}$) e dividindo pelo menor valor ($2{,}27$), obtém-se $\text{C}_2\text{H}_4\text{O}$ ($M_{\text{emp}} = 44{,}05\text{ g mol}^{-1}$); como $88{,}11 / 44{,}05 \approx 2$, a fórmula molecular é $\text{C}_4\text{H}_8\text{O}_2$.
   - `C)` $\text{C}_2\text{H}_4\text{O}$ e $\text{C}_2\text{H}_4\text{O}$ — *porque* (errada): encontrou corretamente a fórmula empírica, mas esqueceu de multiplicar os índices pela razão $M_{\text{molecular}} / M_{\text{empírica}} = 2$.
   - `D)` $\text{C}_4\text{H}_8\text{O}_2$ e $\text{C}_8\text{H}_{16}\text{O}_4$ — *porque* (errada): dobrou a fórmula molecular sem necessidade, o que corresponderia a $176{,}2\text{ g mol}^{-1}$.
4. **`multipla`** (inédita — reagente limitante e rendimento percentual): na reação $2\,\text{Al}(s) + 3\,\text{Br}_2(l) \to 2\,\text{AlBr}_3(s)$, misturam-se $10{,}8\text{ g}$ de alumínio ($26{,}98\text{ g mol}^{-1}$) com $79{,}9\text{ g}$ de bromo líquido ($159{,}81\text{ g mol}^{-1}$), isolando-se $71{,}2\text{ g}$ de $\text{AlBr}_3$ ($266{,}69\text{ g mol}^{-1}$). Qual é o reagente limitante e o rendimento percentual?
   - `A)` $\text{Al}$ é limitante; rendimento de $66{,}7\%$ — *porque* (errada): $10{,}8\text{ g Al}$ equivalem a $0{,}400\text{ mol}$, que exigiriam $0{,}600\text{ mol de Br}_2$, mas só há $0{,}500\text{ mol de Br}_2$ disponível; portanto, o $\text{Br}_2$ acaba primeiro.
   - `B)` $\text{Br}_2$ é limitante; rendimento de $80{,}1\%$ — *porque* (certa): $n(\text{Al}) = 0{,}400\text{ mol}$ e $n(\text{Br}_2) = 0{,}500\text{ mol}$; pela estequiometria $2:3$, o bromo limita a reação a $\frac{2}{3}(0{,}500) = 0{,}333\text{ mol de AlBr}_3$ ($88{,}9\text{ g}$ teóricos); $71{,}2 / 88{,}9 = 80{,}1\%$.
   - `C)` $\text{Br}_2$ é limitante; rendimento de $66{,}7\%$ — *porque* (errada): identificou corretamente o limitante, mas calculou o rendimento teórico usando os $0{,}400\text{ mol}$ de $\text{Al}$ em excesso ($106{,}7\text{ g}$).
   - `D)` Não há limitante; rendimento de $78{,}5\%$ — *porque* (errada): somou diretamente as massas dos reagentes ($10{,}8 + 79{,}9 = 90{,}7\text{ g}$) como rendimento teórico, ignorando que parte do alumínio permanece sem reagir.
5. **`diagrama`**: em um diagrama submicroscópico de partículas para $2\,\text{CO}(g) + \text{O}_2(g) \to 2\,\text{CO}_2(g)$ com $6$ moléculas de $\text{CO}$ e $5$ moléculas de $\text{O}_2$ iniciais, identificar o painel final correto ($6$ moléculas de $\text{CO}_2$ e $2$ moléculas de $\text{O}_2$ residuais, com explicação `porque` para os painéis incorretos que violam conservação de átomos ou razão $2:1$).

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Valor de $N_A$:** usar a definição exata SI pós-2019 ($6{,}02214076 \times 10^{23}\text{ mol}^{-1}$) declarada no código/fórmula viva, observando na nota histórica que Russell/Brady impressos usam $6{,}02 \times 10^{23}$ ou $6{,}022 \times 10^{23}$. **Recomendo aprovar.**
2. **Nomenclatura preliminar:** manter regras básicas de compostos binários/ternários apenas como glossário de apoio no `<EntendaMelhor>`, deixando a sistemática completa para a Trilha 1 (Inorgânica M9) e M6. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio (simulador de partículas em SVG + modelo estequiométrico puro reaproveitado por todos os cálculos da plataforma).
