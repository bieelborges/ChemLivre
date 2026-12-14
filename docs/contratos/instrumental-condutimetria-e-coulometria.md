# Contrato do módulo 2 (Análise Instrumental): Condutimetria, Eletrogravimetria e Coulometria (`condutimetria-e-coulometria`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 2. Família **`redox` (roxo)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 22 Seção 22E (p. 518–522: condução eletrolítica, polarização de concentração e cinética) e Cap. 24 (p. 552–565: *Coulometria* — eletrólise a potencial controlado × corrente constante, eficiência de corrente de 100%, titulações coulométricas e Karl Fischer coulométrico).
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 22 (p. 643–674: queda ôhmica $iR$, sobrepotencial, eletrogravimetria de $\text{Cu}^{2+}$ e coulometria).
- **Atkins-FQ8** (*Physical Chemistry*, 8ª ed., 2006) + **CRC-84** (Seção 5): Lei da migração independente de Kohlrausch e condutividades molares iônicas limite $\lambda_i^\circ$ em água a $25\ ^\circ\text{C}$ ($\text{H}^+ = 349{,}6$, $\text{OH}^- = 199{,}1$, $\text{K}^+ = 73{,}5$, $\text{Na}^+ = 50{,}1$, $\text{Cl}^- = 76{,}3$, $\text{CH}_3\text{COO}^- = 40{,}9\text{ S cm}^2\text{ mol}^{-1}$).

## 1. Dados: `src/data/instrumental-condutimetria-coulometria.json`
- `condutividades_ionicas_limite`: $\lambda_i^\circ$ a $25\ ^\circ\text{C}$ de 12 cátions e ânions comuns (**CRC-84** Seção 5 / Atkins-FQ8 Tab. 21.6), destacando o mecanismo de Grotthuss de $\text{H}_3\text{O}^+$ e $\text{OH}^-$.
- `titulacoes_condutimetricas`: perfis de 4 sistemas ($\text{HCl}+\text{NaOH}$, $\text{CH}_3\text{COOH}+\text{NaOH}$, $\text{HCl}+\text{NH}_3$, $\text{AgNO}_3+\text{NaCl}$).
- `sistemas_coulometricos`: reagentes gerados in situ (Tab. 24-1 de Skoog-Inst5, p. 562: $\text{Br}_2, \text{I}_2, \text{OH}^-, \text{Ag}^+, \text{Ce}^{4+}$ e Karl Fischer). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-condutimetria-coulometria.ts` + `.test.ts`
- `condutividadeSolucao(especies: { cMolL: number; lambda0: number }[], constanteCelulaCm_1)` → `{ kappa_mS_cm, G_mS }` (com correção de diluição $V_0/(V_0 + V)$).
- `curvaTitulacaoCondutimetrica(sistema, cAnalito, vAnalito, cTitulante)` → decomposição da condutância total nas retas individuais de cada íon ($\text{H}^+, \text{Cl}^-, \text{Na}^+, \text{OH}^-$)!
- `massaOuMolsFaraday(cargaCoulombs, nEletrons, massaMolar)` → $m = \frac{Q \cdot \text{MM}}{n F}$ ($F = 96\,485{,}33212\text{ C mol}^{-1}$, CODATA) e `decaimentoCorrentePotenciostatica(i0, k, t)` → $i(t) = i_0 e^{-kt}$ ($Q = i_0/k$).
- Testes Vitest validando o formato em "V" agudo de $\text{HCl}+\text{NaOH}$ (mínimo exato no PE porque $\text{H}^+$ rápido é trocado por $\text{Na}^+$ lento, e depois sobra $\text{OH}^-$ rápido) e equivalência coulométrica exata de Faraday.

## 3. Componentes, em `src/components/instrumental-condutimetria-coulometria/`
- **Âncora `TituladorCondutimetricoDecomposto.svelte`**: gráfico de condutância corrigida $G_{\text{corr}} \times V_{\text{titulante}}$ que mostra **simultaneamente a soma total e as retas tracejadas da contribuição de cada íon individual** ($\lambda_i c_i$). O aluno vê imediatamente por que ácidos muito fracos ou muito diluídos (onde a potenciometria falha!) dão interseção linear nítida na condutimetria, e por que se usa corrente alternada (CA $\sim 1\text{ kHz}$) na célula para evitar eletrólise/polarização.
- `CelulaPotencialAplicado.svelte`: decomposição de $E_{\text{aplicado}} = E_{\text{cátodo}} - E_{\text{ânodo}} - iR - \eta$ na eletrogravimetria, mostrando por que operar a corrente fixa sem despolarizador leva à evolução de $\text{H}_2$ quando $[\text{Cu}^{2+}]$ cai.
- `CoulometroFaradayVivo.svelte`: comparativo entre **coulometria potenciostática** (área sob a exponencial $i(t)$) e **titulação coulométrica amperostática** ($Q = i \cdot t$, onde o "titulante" é o elétron cronometrado com precisão de microssegundos!).

## 4. Texto (`src/content/instrumental/condutimetria-e-coulometria.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: condutividade iônica de Kohlrausch e as retas da titulação condutimétrica · (2) mecanismo de salto protônico ($\text{H}_3\text{O}^+/\text{OH}^-$) e uso de corrente alternada na célula ($K_{\text{cél}}$) · (3) queda ôhmica $iR$, polarização de concentração e sobrepotencial $\eta$ · (4) eletrogravimetria com e sem controle de potencial do cátodo · (5) Lei de Faraday e coulometria potenciostática ($\int i\,\text{d}t$) · (6) titulações coulométricas ($i \cdot t$ constante) e dosagem de traços de água por Karl Fischer coulométrico.
- Conceitos novos (6): `condutividade-molar-ionica`, `constante-de-celula-condutimetrica`, `polarizacao-de-concentracao`, `sobrepotencial`, `coulometria-potenciostatica`, `titulacao-coulometrica`.

## 5. Questões (5, em `src/content/questoes/condutimetria-e-coulometria-01..05.json`)
1. `arrastar`: associar 4 curvas condutimétricas de formatos diferentes ("V" simétrico profundo, patamar quase horizontal → subida, descida suave → patamar horizontal, subida lenta → subida íngreme) aos pares ácido-base/precipitação correspondentes.
2. `multipla`: explicar por que a condutimetria exige tensão alternada (CA) em vez de corrente contínua (CC) e excesso de eletrólito de suporte estraga a medida.
3. `slider`: calcular a massa em microgramas de água determinada num titulador coulométrico de Karl Fischer ($2\text{ mol } e^- \equiv 1\text{ mol H}_2\text{O}$) a partir de corrente constante $i$ e tempo $t$.
4. `multipla`: explicar por que a titulação coulométrica dispensa preparo e padronização de soluções instáveis como $\text{Br}_2$ ou $\text{Cu}^+$, desde que a eficiência de corrente seja de $100\%$.
5. `diagrama`: identificar na equação $E_{\text{apl}} = E_{\text{cél}} - iR - \eta$ o termo ligado à transferência lenta de carga na superfície do eletrodo (sobrepotencial cinético).

## 6. Decisões recomendadas para o Gabriel
1. ** Correção de volume na condutimetria:** incluir na âncora um botão "Corrigir diluição: $G \cdot (V_0 + V)/V_0$" para o aluno ver a curva arqueada virar duas semirretas perfeitas! **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
