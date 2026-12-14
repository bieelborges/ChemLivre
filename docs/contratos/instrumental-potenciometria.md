# Contrato do módulo 1 (Análise Instrumental): Potenciometria e Eletrodos Íon-Seletivos (`potenciometria`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 1. Família **`redox` (roxo)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`. Ponte direta: **Equipamento 2** (`/equipamentos/phmetro-e-eletrodo-vidro`) e **Bancada 6**.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 23 (p. 526–551: eletrodos de referência p. 526–528; eletrodos metálicos de 1ª/2ª espécie p. 528–530; membrana de vidro, hidratação do gel e erro alcalino/ácido Fig. 23-3 a 23-6 p. 530–535; membranas cristalinas $\text{LaF}_3$ e líquidas $\text{Ca}^{2+}/\text{K}^+$ p. 535–538; ISFET p. 538–540; sondas de gás p. 540–542; impedância do voltímetro com Op-Amp p. 543; potenciometria direta, TISAB e titulação p. 544–549).
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 21 (p. 597–642: potencial de junção líquida $E_j$ p. 601–602; Recuadro 21.4 erro de carga p. 623).

## 1. Dados: `src/data/instrumental-potenciometria.json`
- `eletrodos_referencia`: EPH ($0{,}000\text{ V}$), $\text{Ag/AgCl}$ saturado ($+0{,}197\text{ V}$ a $25\ ^\circ\text{C}$, $3{,}5\text{ M}: +0{,}205\text{ V}$) e Calomelano Saturado ECS ($+0{,}241\text{ V}$) — Skoog-Inst5 Tab. 23-1 p. 527.
- `eletrodos_ion_seletivos`: vidro de pH (Corning 015 vs vidro de lítio com menor erro alcalino), cristalino de $\text{LaF}_3:\text{Eu}^{2+}$ ($\text{F}^-$), membrana líquida de valinomicina ($\text{K}^+$, $K_{\text{K,Na}}^{\text{pot}} \approx 10^{-4}$) e trocador cálcico ($\text{Ca}^{2+}$), com faixa linear, pH operacional e coeficientes de seletividade $K_{A,B}^{\text{pot}}$ (Skoog-Inst5 Tab. 23-2/23-3, p. 536–538). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-potenciometria.ts` + `.test.ts`
- `potencialNikolskyEisenman(constanteK, zA, aAnalito, interferentes: { aB: number; zB: number; kAB: number }[], tempK = 298.15)` → $E = K + \frac{RT}{z_A F}\ln\left(a_A + \sum K_{A,B}^{\text{pot}} a_B^{z_A/z_B}\right)$.
- `erroRelativoInterferente(aA, zA, aB, zB, kAB)` → erro percentual na atividade aparente.
- `erroDeCargaMedidor(eCelula, rEletrodoVidroOhms, rEntradaMedidorOhms)` → queda ôhmica mostrando por que um vidro de $10^8\ \Omega$ exige entrada $\ge 10^{12}\ \Omega$ para erro $< 0{,}01\%$ (Skoog-Fund8 Recuadro 21.4, p. 623).
- Testes Vitest validando inclinação de Nernst ($59{,}16\text{ mV/década}$ para $|z|=1$, $29{,}58\text{ mV}$ para $|z|=2$ a $25\ ^\circ\text{C}$), erro alcalino de $\text{Na}^+$ em pH 12 e divisor de tensão $R_{\text{vidro}}/R_{\text{medidor}}$ (controle plantado: multímetro comum de $10\text{ M}\Omega$ derruba $91\%$ do sinal!).

## 3. Componentes, em `src/components/instrumental-potenciometria/`
- **Âncora `SimuladorMembranaNikolsky.svelte`**: corte esquemático do eletrodo íon-seletivo (vidro pH, $\text{LaF}_3$ para $\text{F}^-$ ou valinomicina para $\text{K}^+$) acoplado à curva $E \times \log a_A$. O aluno aumenta a concentração do interferente ($\text{Na}^+$ em pH alto, ou $\text{OH}^-$ no eletrodo de fluoreto) e vê o patamar de perda de linearidade (erro alcalino) surgir exatamente como prevê Nikolsky–Eisenman.
- `PotencialJuncaoEImpedancia.svelte`: duas cenas compactas — mobilidades díspares de $\text{H}^+$ vs $\text{Cl}^-$ gerando $E_j$ (minimizado pela ponte de $\text{KCl}$ equitransferente: $u_{\text{K}^+} \approx u_{\text{Cl}^-}$) e o circuito divisor de tensão do pHmetro.
- `PapelDoTisab.svelte`: comparação visual antes/depois do tampão TISAB na dosagem direta de $\text{F}^-$ (fixa $\mu$ para igualar $\gamma_{\text{F}^-}$, tampona em pH 5–5,5 evitando $\text{HF}$ e $\text{OH}^-$, e liberta $\text{F}^-$ preso a $\text{Al}^{3+}/\text{Fe}^{3+}$ via CDTA).

## 4. Texto (`src/content/instrumental/potenciometria.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: seletividade de membrana e equação de Nikolsky–Eisenman · (2) eletrodos de referência ($\text{Ag/AgCl}$, ECS) e por que o $\text{KCl}$ minimiza o potencial de junção líquida · (3) a membrana de vidro hidratada e os erros alcalino e ácido · (4) membranas cristalinas ($\text{LaF}_3$), líquidas (ionóforos), sondas de gás e ISFET · (5) por que um multímetro comum não mede pH ($R_{\text{vidro}} \sim 100\text{ M}\Omega$) · (6) potenciometria direta, papel do TISAB e calibração operacional do pH.
- Conceitos novos (6): `potencial-de-juncao-liquida`, `potencial-de-contorno-membrana`, `equacao-de-nikolsky-eisenman`, `erro-alcalino`, `coeficiente-de-seletividade-potenciometrico`, `tampao-tisab`.

## 5. Questões (5, em `src/content/questoes/potenciometria-01..05.json`)
1. `multipla`: explicar por que o $\text{KCl}$ concentrado é o eletrólito ideal de ponte salina (mobilidades iônicas quase iguais de $\text{K}^+$ e $\text{Cl}^-$).
2. `slider`: estimar a atividade máxima tolerável de interferente $\text{Na}^+$ para manter erro $< 5\%$ num eletrodo com $K_{A,B}^{\text{pot}}$ conhecido.
3. `arrastar`: associar cada tipo de eletrodo seletivo (vidro silicato, monocristal $\text{LaF}_3:\text{Eu}^{2+}$, membrana com valinomicina, sonda de Severinghaus $\text{CO}_2$) ao mecanismo físico de condução/reconhecimento.
4. `multipla`: calcular/explicar o erro catastrófico de ligar um eletrodo de vidro ($100\text{ M}\Omega$) a um voltímetro de $10\text{ M}\Omega$ de impedância de entrada.
5. `diagrama`: identificar as 3 funções simultâneas do TISAB na determinação potenciométrica de fluoreto em água potável.

## 6. Decisões recomendadas para o Gabriel
1. **Escalas de referência:** permitir alternar o eixo vertical do gráfico entre `mV vs Ag/AgCl (sat.)` e `mV vs EPH` com um botão leve. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
