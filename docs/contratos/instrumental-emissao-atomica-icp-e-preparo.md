# Contrato do módulo 9 (Análise Instrumental): Emissão Atômica (Chama e ICP-OES), ICP-MS e Abertura de Amostras (`emissao-atomica-icp-e-preparo`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 9. Família **`elementos` (laranja)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 8 Seção 8A.4 (p. 187–188: equação de Boltzmann $N_j/N_0 = (P_j/P_0) e^{-E_j/k_B T}$, mostrando sensibilidade extrema da emissão à temperatura $T$!), Cap. 10 (p. 215–234: *Espectrometria de Emissão Atômica* — tocha de plasma indutivamente acoplado ICP Fig. 10-1 p. 216, perfil térmico de $6\,000\text{ a }10\,000\text{ K}$ Fig. 10-4 p. 219, policromadores *échelle* simultâneos × sequenciais p. 222–226, fotometria de chama para $\text{Na/K/Li}$ p. 232) e Cap. 11 (p. 235–248: *Espectrometria de Massa Atômica / ICP-MS* — interface de vácuo diferencial com cones *sampler* e *skimmer* Fig. 11-9 p. 243, quadrupolo e interferências isobáricas/poliatômicas como $^{40}\text{Ar}^{35}\text{Cl}^+$ no $^{75}\text{As}^+$ e $^{40}\text{Ar}^{16}\text{O}^+$ no $^{56}\text{Fe}^+$ Tab. 11-3 p. 246).
- **Skoog-Fund8**: Cap. 28 Seções 28C/28F (p. 866–869, 881–883) e Cap. 36 (p. 1055–1065: *Decomposição e dissolução de amostras* — ácidos minerais $\text{HNO}_3, \text{HCl}, \text{HF}, \text{H}_2\text{O}_2$ em vaso aberto × digestão em forno de micro-ondas fechado sob pressão p. 1058–1060 e fusão alcalina p. 1063).

## 1. Dados: `src/data/instrumental-icp-preparo.json`
- `boltzmann_elementos`: $\text{Na}$ ($589{,}0\text{ nm}, E_j = 2{,}10\text{ eV}, P_j/P_0 = 2$), $\text{Ca}$ ($422{,}7\text{ nm}, 2{,}93\text{ eV}$) e $\text{Zn}$ ($213{,}9\text{ nm}, 5{,}80\text{ eV}$) em $T = 2500\text{ K}$ (chama) vs $6000\text{–}8000\text{ K}$ (ICP) — Skoog-Inst5 Exemplo 8-1, p. 187.
- `interferencias_poliatomicas_icpms`: $^{40}\text{Ar}^+$ sobre $^{40}\text{Ca}^+$, $^{40}\text{Ar}^{16}\text{O}^+$ sobre $^{56}\text{Fe}^+$, $^{40}\text{Ar}^{35}\text{Cl}^+$ sobre $^{75}\text{As}^+$ (mostrando por que evitar $\text{HCl}$ na digestão para ICP-MS e preferir $\text{HNO}_3 + \text{H}_2\text{O}_2$!) — Tab. 11-3 p. 246.
- `metodos_abertura_cap_36`: digestão aberta em chapa × micro-ondas em vaso de PTFE fechado × fusão com $\text{Li}_2\text{B}_4\text{O}_7$ (perda de voláteis $\text{As, Hg, Se}$, tempo, branco de reagentes e teor de sais dissolvidos). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-icp-preparo.ts` + `.test.ts`
- `razaoBoltzmannExcitados(energiaEv, pesoEstatisticoRazao, tempK)` → $N_j / N_0$ ($k_B = 8{,}617333\times 10^{-5}\text{ eV K}^{-1}$, CODATA), reproduzindo Exemplo 8-1 do Skoog ($\text{Na}$ a $2500\text{ K} \Rightarrow 1{,}16\times 10^{-4}$; variação de apenas $10\text{ K}$ muda a emissão em $\sim 4\%$, sem quase mudar $N_0$ da absorção!).
- `diagnosticarInterferenciaIcpMs(massaAlvo, acidoDigestao)` → lista de íons poliatômicos de $\text{Ar, O, H, N, Cl, S}$ naquela razão $m/z$.
- Testes Vitest reproduzindo o cálculo de Boltzmann do Exemplo 8-1 (p. 187–188) e o conflito $^{40}\text{Ar}^{35}\text{Cl}^+ = 75$ quando se digere com $\text{HCl}$.

## 3. Componentes, em `src/components/instrumental-icp-preparo/`
- **Âncora `TochaIcpEBoltzmannVivo.svelte`**: corte da tocha concêntrica de quartzo com bobina de radiofrequência (RF) e argônio ionizado ($6\,000\text{–}10\,000\text{ K}$), acoplado à calculadora viva de Boltzmann: ao subir $T$ da chama comum ($2200\text{ K}$, onde só alcalinos $\text{Na/K/Li}$ brilham bem) até o plasma ($7000\text{ K}$), o aluno vê elementos de alta energia de excitação ($\text{Zn, P, metais refratários}$) passarem a emitir simultaneamente em faixa linear de 5–6 ordens de grandeza, em atmosfera inerte de $\text{Ar}$ (sem formar óxidos refratários!).
- `InterfaceConesIcpMs.svelte`: caminho dos íons do plasma à pressão atmosférica ($1\text{ atm}, 7000\text{ K}$) através dos cones refrigerados *sampler* e *skimmer* até o alto vácuo ($10^{-6}\text{ Torr}$) do analisador de massas, com alerta interativo das interferências poliatômicas do argônio e do ácido escolhido.
- `ComparadorDigestaoAmostra.svelte`: vaso aberto em chapa aquecedora (vapores escapando com perda de $\text{Hg/As/Se}$ e contaminação externa) × frasco fechado de PTFE em micro-ondas ($200\text{–}260\ ^\circ\text{C}$ sob pressão: oxidação rápida pelo $\text{HNO}_3$, menor branco e retenção total de voláteis).

## 4. Texto (`src/content/instrumental/emissao-atomica-icp-e-preparo.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: Lei de Boltzmann ($N_j/N_0$) — por que a chama basta para $\text{Na/K}$, mas o restante da tabela pede plasma de $8\,000\text{ K}$ · (2) anatomia da tocha de ICP-OES: atmosfera inerte de $\text{Ar}$, ausência de autoabsorção e análise multielementar simultânea · (3) do fóton ao íon: acoplando a tocha ao alto vácuo no ICP-MS (*sampler* e *skimmer*) · (4) fantasmas poliatômicos no ICP-MS ($^{40}\text{Ar}^{16}\text{O}^+, {}^{40}\text{Ar}^{35}\text{Cl}^+$) · (5) preparando amostras sólidas: abertura ácida aberta × digestão assistida por micro-ondas em vaso fechado · (6) qual técnica atômica escolher? (FAAS × GFAA × ICP-OES × ICP-MS: custo, faixa linear e limite de detecção).
- Conceitos novos (6): `populacao-de-boltzmann-emissao`, `plasma-indutivamente-acoplado-icp`, `cones-sampler-e-skimmer`, `interferencia-isobarica-e-poliatomica`, `digestao-assistida-por-micro-ondas`, `fotometria-de-chama`.

## 5. Questões (5, em `src/content/questoes/emissao-atomica-icp-e-preparo-01..05.json`)
1. `multipla`: explicar, usando a distribuição de Boltzmann, por que uma flutuação de $15\text{ K}$ na chama afeta severamente a intensidade de emissão atômica, mas quase não altera a absorbância atômica ($>99{,}9\%$ dos átomos continuam no estado fundamental $N_0$).
2. `multipla`: apontar por que o $\text{HNO}_3$ (com $\text{H}_2\text{O}_2$) é preferido ao $\text{HCl}$ na abertura de amostras destinadas à determinação de arsênio ($^{75}\text{As}$) por ICP-MS quadrupolar simples ($^{40}\text{Ar}^{35}\text{Cl}^+$ em $m/z = 75$).
3. `arrastar`: associar cada técnica atômica (Fotometria de chama simples, FAAS, GFAA, ICP-OES, ICP-MS) ao seu perfil típico (rotina clínica rápida de $\text{Na/K/Li}$; monoelementar em ppm barato; monoelementar ultratraço com $\mu\text{L}$ de amostra; multielementar com 6 décadas lineares; multielementar em ppt + razão isotópica).
4. `multipla`: identificar duas vantagens decisivas da digestão ácida em micro-ondas com frasco fechado frente à digestão em béquer aberto na chapa (temperatura de ebulição do ácido mais alta sob pressão e retenção de elementos voláteis como $\text{Hg, As, Se}$).
5. `diagrama`: localizar na interface do ICP-MS os cones *sampler* e *skimmer*, a zona de vácuo intermediário e a lente iônica que barra fótons neutros.

## 6. Decisões recomendadas para o Gabriel
1. **Escala comparativa final (Cena 6):** desenhar barras horizontais logarítmicas de faixa de trabalho (ppt → %) comparando FAAS, GFAA, ICP-OES e ICP-MS conforme Skoog-Inst5 Fig. 11-14 / Cap. 8–11. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
