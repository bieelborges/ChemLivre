# Contrato do módulo 3 (Química Geral): Reações em Solução Aquosa e Concentrações (`reacoes-em-solucao`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até a abertura da coleção `quimica-geral`. Família de cor: `[definir com o Gabriel na abertura da coleção; não usar destaque como cor de área]`. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Plano: `docs/planos/PLANO_QUIMICA_GERAL.md` (módulo 7 realocado para M3 no Bloco I).

## 0. Fontes já localizadas
- **Russell-Vol1** (*Química Geral*, Vol. 1, trad. D. Guimarães): Seção 2.8 (*A estequiometria de solução*, p. 101–109: soluto e solvente, concentração molar, preparação em balão volumétrico Fig. 2.5 p. 104, diluição com pipeta de transferência Fig. 2.6 p. 105, neutralização ácido-base e titulação Exs. 2.22–2.26 p. 102–108). **Lacuna registrada:** os Caps. 11–12 listados no Sumário (p. 526–650) não estão presentes no `.txt` extraído (`[PENDENTE_FONTE]`).
- **Brady-Vol1** (*Química Geral*, Vol. 1, 2ª ed., LTC): Seção 2.11 (p. 55–59, concentração molar, diluição e estequiometria em solução, Exs. 2.24–2.26) e **Cap. 6** (*Reações Químicas em Solução Aquosa*, p. 185–199 conferidas no `.txt`: terminologia soluto/solvente e saturação Fig. 6.2 p. 187–188; eletrólitos fortes, fracos e não-eletrólitos Fig. 6.3 p. 189 e Tab. 6.1 p. 190; reações iônicas, equação iônica simplificada e regras de solubilidade p. 192–195, Ex. 6.1–6.2; formação de gases Tab. 6.2 p. 197; início da Seção 6.5 ácidos e bases p. 198–199). **Lacuna registrada:** restante do Cap. 6 (p. 200–224) ausente no `.txt` (`[PENDENTE_FONTE]`).
- **Brady-Vol2** (*Química Geral*, Vol. 2, 2ª ed., LTC): Cap. 14 (*Ácidos e Bases*, p. 515–532) para apoio conceitual às definições de Arrhenius e Brønsted–Lowry em meio aquoso.
- Pontes na plataforma: preparação direta para Analítica M3 (`atividade-e-equilibrios`), M4 (`analitica-qualitativa`) e M7 (`volumetria-acido-base`), além de `<Termo id="acido-bronsted">` e `<Termo id="estado-de-oxidacao">`.

## 1. Dados: `src/data/quimica-geral-03-reacoes-em-solucao.json`
- `solutos_condutividade`: conjunto comparativo baseado em Brady-Vol1 p. 189–190 (Tab. 6.1): eletrólitos fortes ($\text{NaCl}$, $\text{HCl}$, $\text{NaOH}$ — $\alpha \approx 100\%$), eletrólitos fracos (ácido acético $0{,}42\%$, amônia $0{,}42\%$, $\text{HCN}$ $2{,}0 \times 10^{-2}\%$, $\text{HgCl}_2$ $1\%$ em $1{,}00\text{ mol L}^{-1}$) e não-eletrólitos (sacarose, etanol, ureia — $0\%$ de dissociação iônica).
- `regras_solubilidade`: tabela estruturada das 8 diretrizes qualitativas de solubilidade em água a $25\,^\circ\text{C}$ (nitratos/acetatos, cloretos/brometos/iodetos com exceções $\text{Ag}^+, \text{Pb}^{2+}, \text{Hg}_2^{2+}$, sulfatos com exceções $\text{Ba}^{2+}, \text{Sr}^{2+}, \text{Pb}^{2+}$, hidróxidos/carbonatos/fosfatos/sulfetos — Brady-Vol1 p. 194–195).
- `reacoes_aquosas_tipicas`: 6 reações (precipitação $\text{AgNO}_3 + \text{NaCl}$, $\text{Pb(NO}_3)_2 + 2\,\text{KI}$, $\text{BaCl}_2 + \text{Na}_2\text{SO}_4$; neutralização $\text{HCl} + \text{NaOH}$, $\text{H}_2\text{SO}_4 + 2\,\text{NaOH}$; formação de gás $\text{Na}_2\text{CO}_3 + 2\,\text{HCl}$ da Tab. 6.2 p. 197), separando explicitamente equação molecular, iônica completa, íons espectadores e equação iônica líquida.
- `conversoes_concentracao`: referências de molaridade ($M = n/V_{\text{sol}}$), fração mássica ($\%\,\text{m/m}$) e densidade de soluções aquosas comuns (valores de densidade de soluções comerciais marcados `[PENDENTE_FONTE]` se não consultados no CRC-84).
- Toda entrada com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/quimica-geral-03-reacoes-em-solucao.ts` + `.test.ts`
- `calcularMolaridade(params: { massa_g?: number; mols?: number; massaMolar_g_mol?: number; volume_L: number })` → `{ molaridade_mol_L, mols }`.
- `resolverDiluicao(params: { c1?: number; v1_mL?: number; c2?: number; v2_mL?: number })` → resolve a quarta variável por $C_1 V_1 = C_2 V_2$ e retorna também `fatorDiluicao` e `volumeSolventeAdicionado_mL`.
- `misturarSolucoesMesmoSoluto(solucoes: { c_mol_L: number; v_mL: number }[])` → `{ cFinal_mol_L, vTotal_mL, molsTotais }` (conservação de quantidade de matéria antes de eventuais reações).
- `titulacaoEstequiometrica(params: { cTitulante_mol_L: number; vTitulante_mL: number; vAnalito_mL: number; coefTitulante: number; coefAnalito: number })` → `{ cAnalito_mol_L, molsTitulante, molsAnalito }` (estequiometria no ponto de equivalência, cobrindo ácidos monopróticos e polipróticos como $\text{H}_2\text{SO}_4 + 2\,\text{NaOH}$).
- `preverPrecipitacao(especies: { cation: string; anion: string }[])` → consulta as regras qualitativas de solubilidade para retornar `{ precipita: boolean; solidoFormado?: string; espectadores: string[]; equacaoIonicaLiquida: string }`.
- Casos de teste Vitest: preparo de $0{,}250\text{ L}$ com $26{,}8\text{ g}$ de soluto (Russell-Vol1 Ex. 2.22 p. 102 — conferindo o número exato de Russell no texto antes de fixar o esperado), diluição de alíquota de $10{,}00\text{ mL}$ (Ex. 2.24 p. 104), titulação com razão $1:2$ ($\text{H}_2\text{SO}_4$ + $\text{NaOH}$), previsão $\text{Pb}^{2+} + 2\,\text{I}^- \to \text{PbI}_2(s)$ vs $\text{Na}^+ + \text{NO}_3^-$ (solúvel), e **controle plantado** (mistura $C_1 V_1 = C_2 V_2$ com $V_2 < V_1$ na diluição deve lançar erro ou sinalizar concentração impossível por adição de solvente).

## 3. Componentes, em `src/components/quimica-geral-03-reacoes-em-solucao/`
- **Âncora `SimuladorSolucaoEEquacaoIonica.svelte`**: bancada 2D em duas vistas acopladas. Na primeira vista (*Condutividade e Solvatação*), o aluno adiciona $\text{NaCl}$, ácido acético ($\text{CH}_3\text{COOH}$) ou sacarose à água, ligando a lâmpada/condutivímetro para ver o brilho proporcional à população de íons móveis vs moléculas neutras hidratadas. Na segunda vista (*Mistura, Diluição e Íons Espectadores*), mistura dois béqueres reagentes (ex.: $\text{Ag}^+(aq)+\text{NO}_3^-(aq)$ e $\text{Na}^+(aq)+\text{Cl}^-(aq)$) ou dilui em balão volumétrico, com filtro visual que destaca em tempo real os íons espectadores × o sólido precipitado / $\text{H}_2\text{O}$ / $\text{CO}_2(g)$ formado na equação iônica líquida.
- `BalaoVolumetricoEDiluicao.svelte`: esquema do preparo em balão volumétrico + transferência por pipeta (inspirado nas Figs. 2.5–2.6 de Russell-Vol1, p. 104–105), mostrando que o número de mols $n = C_1 V_1$ permanece constante quando se completa o menisco com solvente.
- `MatrizDeSolubilidade.svelte`: tabela cruzada compacta de cátions $\times$ ânions; clicar em uma célula mostra a fórmula do sal, se forma precipitado em água pura e a respectiva equação iônica líquida.
- Todos operáveis por teclado (`Tab`/setas), com `descricao` obrigatória e layout empilhado em `390 px`.

## 4. Texto (`src/content/quimica-geral/reacoes-em-solucao.mdx`)
- 6 cenas (legenda visível ≤ 50 palavras por cena; detalhamento em `<EntendaMelhor>`):
  1. (âncora) Soluto, solvente, hidratação e o que acende a lâmpada: eletrólitos fortes, fracos e não-eletrólitos.
  2. Concentração molar ($C = n/V$): grandeza intensiva e técnica correta de preparo em balão volumétrico.
  3. Diluição ($C_1 V_1 = C_2 V_2$) e mistura de soluções: conservando a quantidade de matéria do soluto.
  4. Equação molecular, iônica completa e iônica líquida: identificando os íons espectadores.
  5. Reações de precipitação e formação de gás ($\text{CO}_2$, $\text{NH}_3$, $\text{H}_2\text{S}$) via dupla troca.
  6. Neutralização ácido–base e titulação estequiométrica até o ponto de equivalência (ponte com `<Termo id="acido-bronsted">` e Analítica M7).
- Conceitos novos (8): `soluto-solvente-e-solvatacao`, `concentracao-molar`, `diluicao`, `eletrolito-forte-e-fraco`, `equacao-ionica-liquida`, `reacao-de-precipitacao`, `neutralizacao-acido-base`, `titulacao-estequiometrica`.

## 5. Questões (5, em `src/content/questoes/reacoes-em-solucao-01..05.json`)
> Todas com enunciados, dados e alternativas 100% inéditos e campo `"porque"` explicando cada alternativa (certa e erradas):
1. **`arrastar`**: classificar 4 solutos aquosos $0{,}50\text{ mol L}^{-1}$ ($\text{KNO}_3$, $\text{CH}_3\text{COOH}$, glicose $\text{C}_6\text{H}_{12}\text{O}_6$, $\text{NH}_3$) quanto à condutividade elétrica esperada (alta / baixa / nula) pela concentração de íons livres.
2. **`slider`**: ajustar o volume (em $\text{mL}$) de solução estoque de $\text{HCl}\ 2{,}40\text{ mol L}^{-1}$ que deve ser pipetado para preparar $250{,}0\text{ mL}$ de solução $0{,}150\text{ mol L}^{-1}$ ($15{,}6\text{ mL}$), com explicação `porque`.
3. **`multipla`** (inédita — equação iônica líquida e espectadores): ao misturar volumes iguais de $\text{Ba(NO}_3)_2(aq)$ e $\text{K}_2\text{SO}_4(aq)$ em concentração $0{,}20\text{ mol L}^{-1}$, observa-se turbidez branca imediata. Qual é a equação iônica líquida correta e quais íons permanecem como espectadores?
   - `A)` $\text{Ba}^{2+}(aq) + \text{SO}_4^{2-}(aq) \to \text{BaSO}_4(s)$; espectadores: $\text{K}^+(aq)$ e $\text{NO}_3^-(aq)$ — *porque* (certa): o sulfato de bário é insolúvel em água segundo as regras de solubilidade, enquanto nitrato e potássio formam apenas sais solúveis que não participam da transformação química líquida.
   - `B)` $2\,\text{K}^+(aq) + 2\,\text{NO}_3^-(aq) \to 2\,\text{KNO}_3(s)$; espectadores: $\text{Ba}^{2+}(aq)$ e $\text{SO}_4^{2-}(aq)$ — *porque* (errada): todos os nitratos e sais de metais alcalinos são solúveis em água; quem precipita é o $\text{BaSO}_4$.
   - `C)` $\text{Ba(NO}_3)_2(aq) + \text{K}_2\text{SO}_4(aq) \to \text{BaSO}_4(s) + 2\,\text{KNO}_3(aq)$; sem espectadores — *porque* (errada): esta é a equação molecular completa, não a equação iônica líquida simplificada pela remoção dos íons invariantes.
   - `D)` $\text{Ba}^{2+}(aq) + 2\,\text{NO}_3^-(aq) + 2\,\text{K}^+(aq) + \text{SO}_4^{2-}(aq) \to \text{BaSO}_4(s) + 2\,\text{KNO}_3(s)$ — *porque* (errada): representa $\text{KNO}_3$ incorretamente como sólido precipitado e mantém os íons espectadores nos dois lados.
4. **`multipla`** (inédita — titulação ácido diprótico × base monohidroxilada): numa titulação estequiométrica, $20{,}00\text{ mL}$ de ácido oxálico ($\text{H}_2\text{C}_2\text{O}_4$) de concentração desconhecida consomem exatamente $32{,}48\text{ mL}$ de $\text{NaOH}\ 0{,}1250\text{ mol L}^{-1}$ até a neutralização completa dos dois prótons ácidos. Qual a molaridade da solução de $\text{H}_2\text{C}_2\text{O}_4$?
   - `A)` $0{,}2030\text{ mol L}^{-1}$ — *porque* (errada): usou razão estequiométrica $1:1$ em vez de $1:2$, superestimando a concentração do ácido pelo dobro.
   - `B)` $0{,}1015\text{ mol L}^{-1}$ — *porque* (certa): $n(\text{NaOH}) = 0{,}03248 \times 0{,}1250 = 4{,}060 \times 10^{-3}\text{ mol}$; pela reação $\text{H}_2\text{C}_2\text{O}_4 + 2\,\text{NaOH} \to \text{Na}_2\text{C}_2\text{O}_4 + 2\,\text{H}_2\text{O}$, $n(\text{H}_2\text{C}_2\text{O}_4) = 2{,}030 \times 10^{-3}\text{ mol}$ em $0{,}02000\text{ L}$, resultando em $0{,}1015\text{ mol L}^{-1}$.
   - `C)` $0{,}4060\text{ mol L}^{-1}$ — *porque* (errada): multiplicou os mols de $\text{NaOH}$ por $2$ ao invés de dividir por $2$.
   - `D)` $0{,}07697\text{ mol L}^{-1}$ — *porque* (errada): inverteu os volumes de titulante e analito na equação de estequiometria.
5. **`diagrama`**: montar o balanço de espécies presentes após misturar excesso de $\text{AgNO}_3(aq)$ com volume limitado de $\text{CaCl}_2(aq)$, indicando quais íons sobram em solução e qual fase sólida se deposita.

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Notação de concentração:** adotar $\text{mol L}^{-1}$ (padrão IUPAC/SI didático) como unidade principal em toda a trilha, registrando `M` apenas como sinônimo usual na legenda inicial (como Russell-Vol1 faz na Seção 2.8). **Recomendo aprovar.**
2. **Escopo de oxirredução em solução:** manter neste módulo apenas as reações de dupla troca (precipitação, neutralização e formação de gás); reações redox e balanceamento por semirreações ficam no M11 (e na Trilha 1 M7). **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio (simulador 2D de partículas solvatadas + condutividade + matriz de solubilidade).
