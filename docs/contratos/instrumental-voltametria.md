# Contrato do módulo 3 (Análise Instrumental): Voltametria e Polarografia (`voltametria`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 3. Família **`redox` (roxo)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`. Ponte: **Bancada 6** (metais-traço por redissolução anódica).

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 25 (p. 566–596: sinais de excitação Fig. 25-1 p. 567; potenciostato de 3 eletrodos Fig. 25-3 p. 568; perfis de concentração de Nernst e corrente limite $i_l$ p. 571–576; *Voltametria Cíclica* Seção 25D p. 579–581; polarografia e *Voltametria de Pulso Diferencial / Onda Quadrada* p. 581–589; *Métodos de Redissolução* ASV p. 590–592; ultramicroeletrodos p. 592–593).
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 23 (p. 675–716).

## 1. Dados: `src/data/instrumental-voltametria.json`
- `sinais_excitacao`: varredura linear, pulso diferencial (DPV), onda quadrada (SWV) e triangular (VC) — Fig. 25-1 Skoog-Inst5 p. 567.
- `pares_voltametricos`: $\text{[Fe(CN)}_6]^{3-}/\text{[Fe(CN)}_6]^{4-}$ (reversível, $n=1$, $\Delta E_p \approx 59\text{ mV}$), par quase-reversível/irreversível e mistura $\text{Cd}^{2+}/\text{Pb}^{2+}/\text{Cu}^{2+}$ para redissolução anódica ($E_{1/2}$ da Tab. 25-1 / Ap. 3). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-voltametria.ts` + `.test.ts`
- `ondaVoltametricaHidrodinamica(e, eMeiaOnda, n, iLimite)` → equação da onda reversível $E = E_{1/2} - \frac{0{,}05916}{n}\log\left(\frac{i}{i_l - i}\right)$ (Skoog-Inst5 Eq. 25-8, p. 575), mostrando que $i_l \propto c_A$ e $E_{1/2}$ identifica a espécie.
- `voltamogramaCiclicoSimulado(vVarredura_mV_s, n, cAnalito, reversibilidade)` → `{ potencial, corrente, epa, epc, deltaEp, ipcSobreIpa }`, obedecendo Randles–Ševčík ($i_p \propto n^{3/2} A D^{1/2} v^{1/2} C$) e $\Delta E_p \approx 59{,}2/n\text{ mV}$ no limite reversível a $25\ ^\circ\text{C}$ (p. 580).
- `picoRedissolucaoAnodica(tempoDeposicaoS, cTracoPpb)` → ganho de pré-concentração linear com o tempo de deposição sob agitação controlada.
- Testes Vitest validando $E = E_{1/2}$ quando $i = i_l/2$, escalonamento $i_p \propto \sqrt{v}$ em voltametria cíclica difusional e $\Delta E_p = 59{,}2\text{ mV}$ para $n = 1$.

## 3. Componentes, em `src/components/instrumental-voltametria/`
- **Âncora `VoltamogramaCiclicoEDifusao.svelte`**: tela dividida sincronizada — à esquerda o voltamograma cíclico ("bico de pato") sendo traçado na ida e na volta ao variar a velocidade de varredura $v$ e a cinética de transferência eletrônica; à direita o **perfil espacial de concentração $[\text{Ox}](x)$ e $[\text{Red}](x)$ na camada de difusão** junto à superfície do eletrodo de trabalho, explicando visualmente *por que* a corrente sobe até um pico e cai ($t^{-1/2}$) quando a vizinhança do eletrodo esgota o reagente!
- `CelulaTresEletrodosECapacitancia.svelte`: esquema da célula (eletrodo de trabalho onde ocorre a reação, contra-eletrodo que carrega a corrente e eletrodo de referência com $i \approx 0$ sem queda $iR$) + comparação entre varredura linear e pulso diferencial/onda quadrada descontando a corrente capacitiva da dupla camada.
- `EtapasRedissolucaoASV.svelte`: linha do tempo interativa em 3 atos (*Deposição/pré-concentração* sob agitação → *Repouso* → *Varredura anódica* gerando picos intensos para $\text{Cd}^{2+}, \text{Pb}^{2+}, \text{Cu}^{2+}$ em nível de $\mu\text{g L}^{-1}$).

## 4. Texto (`src/content/instrumental/voltametria.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: voltametria cíclica, camada de difusão e diagnóstico de reversibilidade ($\Delta E_p$, $i_p \propto \sqrt{v}$) · (2) por que usar 3 eletrodos e eletrólito de suporte (eliminar migração e queda $iR$) · (3) onda voltamétrica estacionária: potencial de meia-onda $E_{1/2}$ e corrente limite $i_l$ · (4) o inimigo da sensibilidade: corrente capacitiva × faradaica e métodos de pulso (DPV e SWV) · (5) redissolução anódica (ASV): pré-concentrando traços em ppb no próprio eletrodo · (6) oxigênio dissolvido (desareação com $\text{N}_2$) e ultramicroeletrodos.
- Conceitos novos (6): `potenciostato-tres-eletrodos`, `eletrlito-de-suporte`, `potencial-de-meia-onda`, `corrente-capacitiva-vs-faradaica`, `voltametria-ciclica`, `voltametria-de-redissolucao`.

## 5. Questões (5, em `src/content/questoes/voltametria-01..05.json`)
1. `arrastar`: associar cada peça da célula voltamétrica (eletrodo de trabalho, eletrodo de referência, contra-eletrodo, eletrólito de suporte, purga com $\text{N}_2$) à sua função exata.
2. `multipla`: interpretar um voltamograma cíclico cujo pico de corrente dobra ao quadruplicar a velocidade de varredura $v$ ($i_p \propto \sqrt{v}$: processo controlado por difusão) e possui $\Delta E_p = 59\text{ mV}$.
3. `multipla`: explicar como a voltametria de pulso diferencial (DPV) baixa o limite de detecção de $10^{-5}\text{ M}$ para $10^{-8}\text{ M}$ (amostragem da corrente no fim do pulso, quando a corrente capacitiva já decaiu exponencialmente).
4. `slider`: determinar a concentração de $\text{Pb}^{2+}$ (em ppb) por redissolução anódica a partir do aumento da corrente de pico após adição de padrão.
5. `diagrama`: identificar as duas ondas de redução do $\text{O}_2$ dissolvido ($\text{O}_2 \to \text{H}_2\text{O}_2 \to \text{H}_2\text{O}$) que interferem em potenciais catódicos se a célula não for desareada.

## 6. Decisões recomendadas para o Gabriel
1. **Convenção do voltamograma cíclico:** adotar a convenção moderna **IUPAC** ($E$ crescendo para a direita, correntes anódicas positivas para cima), mencionando numa frase em `<EntendaMelhor>` que livros americanos antigos (polarografia clássica) invertiam o eixo para potencial negativo à direita. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio.
