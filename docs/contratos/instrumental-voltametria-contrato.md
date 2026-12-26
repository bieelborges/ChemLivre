# Contrato do módulo M12 (Análise Instrumental, posição 3 no menu): Voltametria e Polarografia (`voltametria`)

> Revisado em 2026-12-15 (revisor-de-docs).

> Escrito em 14/12/2026 (Antigravity), **sem construção ainda** (a Inorgânica e a Analítica M1–M3 e M5–M9 já estão construídas). Trilha 3 (`instrumental`), módulo M12 (`numero: 3` no frontmatter; a numeração global M10–M21 vale para textos e planos). Família **`redox` (roxo)**. Formato `visual`. Plano: `docs/planos/PLANO_ANALITICA.md`. Ponte: **Bancada A-6** (potenciometria de fluoreto e metais-traço por redissolução anódica).

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002; cópia do acervo em português, com OCR): Cap. 25 (p. 566–596: sinais de excitação Fig. 25-1 e células de 3 eletrodos Fig. 25-2/25-3, p. 568–569; janelas de potencial Fig. 25-4 p. 570; perfis de concentração de Nernst e corrente limite $i_l$ p. 571–576; *Voltametria Cíclica* Seção 25D p. 579–581; polarografia e *Voltametria de Pulso Diferencial / Onda Quadrada* p. 581–589; *Métodos de Redissolução* ASV p. 590–592; ultramicroeletrodos Fig. 25-35 p. 591–593). **Convenção das figuras do livro:** o Skoog usa a americana (potencial negativo à direita, corrente catódica para cima: Fig. 25-5, 25-20, 25-32); o site adota a IUPAC (ver §6).
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005; cópia local em ESPANHOL com OCR): Cap. 23 (p. 675–716; Seção 23D voltametria cíclica p. 704–707 com **Eq. 23.15 e 23.16 na p. 706**; Seção 23E redissolução p. 709–713).

## 1. Dados: `src/data/instrumental-voltametria.json`
- `sinais_excitacao`: varredura linear, pulso diferencial (DPV), onda quadrada (SWV) e triangular (VC) — Fig. 25-1 Skoog-Inst5 p. 568–569.
- `pares_voltametricos`: $\text{[Fe(CN)}_6]^{3-}/\text{[Fe(CN)}_6]^{4-}$ (reversível, $n=1$, $\Delta E_p \approx 59\text{ mV}$), par quase-reversível/irreversível e mistura $\text{Cd}^{2+}/\text{Pb}^{2+}/\text{Cu}^{2+}$ para redissolução anódica ($E_{1/2}$ polarográficos vs ECS da Tab. 25-1, p. 584: $\text{Cd}^{2+}$ $-0{,}59\text{ V}$, $\text{Pb}^{2+}$ $-0{,}40\text{ V}$, $\text{Cu}^{2+}$ $+0{,}02\text{ V}$ em meio não complexante; **o livro não dá potenciais de pico de ASV**: esses ficam `[PENDENTE_FONTE]` ou são rotulados como aproximação do $E_{1/2}$). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-voltametria.ts` + `.test.ts`
- `ondaVoltametricaHidrodinamica(e, eMeiaOnda, n, iLimite)` → equação da onda reversível $E = E_{1/2} - \frac{0{,}05916}{n}\log\left(\frac{i}{i_l - i}\right)$ (Skoog-Inst5 **Eq. 25-13**, p. 575; a Eq. 25-8 é só um passo intermediário), mostrando que $i_l \propto c_A$ e $E_{1/2}$ identifica a espécie.
- `voltamogramaCiclicoSimulado(vVarredura_mV_s, n, cAnalito, reversibilidade)` → `{ potencial, corrente, epa, epc, deltaEp, ipcSobreIpa }`, obedecendo Randles–Ševčík ($i_p = 2{,}686\times 10^5\, n^{3/2} A D^{1/2} v^{1/2} c$; **Skoog-Fund8 Eq. 23.16, p. 706** — o Skoog-Inst5 não imprime a fórmula) e $\Delta E_p = 0{,}0592/n\text{ V}$ no limite reversível a $25\ ^\circ\text{C}$ (Skoog-Inst5 p. 580; Fund8 Eq. 23.15 imprime $0{,}059/n$).
- `picoRedissolucaoAnodica(tempoDeposicaoS, cTracoPpb)` → ganho de pré-concentração linear com o tempo de deposição sob agitação controlada.
- **Reaproveitar, não recriar:** `INCLINACAO_NERNST` e `FARADAY` (`src/lib/redox.ts`); `adicaoDePadraoVolumeFixo`, `regressaoLinearMQO` e `figurasDeMerito` (`src/lib/analitica-calibracao.ts`) para a quantificação de $\text{Pb}^{2+}$ por adição de padrão (Q4) e LOD; `aleatorioComSemente`/`normaisPadrao` (`src/lib/analitica-estatistica.ts`) para ruído do traçado; `fmt`/`cientifico` e `escala`/`marcas` (`src/components/analitica-calibracao/escala.ts`) nos eixos.
- Testes Vitest validando $E = E_{1/2}$ quando $i = i_l/2$, escalonamento $i_p \propto \sqrt{v}$ em voltametria cíclica difusional e $\Delta E_p = 59{,}2\text{ mV}$ para $n = 1$.

## 3. Componentes, em `src/components/instrumental-voltametria/`
- **Âncora `VoltamogramaCiclicoEDifusao.svelte`**: tela dividida sincronizada — à esquerda o voltamograma cíclico ("bico de pato") sendo traçado na ida e na volta ao variar a velocidade de varredura $v$ e a cinética de transferência eletrônica; à direita o **perfil espacial de concentração $[\text{Ox}](x)$ e $[\text{Red}](x)$ na camada de difusão** junto à superfície do eletrodo de trabalho, explicando visualmente *por que* a corrente sobe até um pico e cai ($t^{-1/2}$) quando a vizinhança do eletrodo esgota o reagente!
- `CelulaTresEletrodosECapacitancia.svelte`: esquema da célula (eletrodo de trabalho onde ocorre a reação, contra-eletrodo que carrega a corrente e eletrodo de referência com $i \approx 0$ sem queda $iR$) + comparação entre varredura linear e pulso diferencial/onda quadrada descontando a corrente capacitiva da dupla camada.
- `EtapasRedissolucaoASV.svelte`: linha do tempo interativa em 3 atos (*Deposição/pré-concentração* sob agitação → *Repouso* → *Varredura anódica* gerando picos intensos para $\text{Cd}^{2+}, \text{Pb}^{2+}, \text{Cu}^{2+}$ em nível de $\mu\text{g L}^{-1}$).

## 4. Texto (`src/content/instrumental/voltametria.mdx`)
- Frontmatter: `numero: 3`, `area: redox`, `estado: em-breve`, `formato: visual`. Legendas ≤ 50 palavras; texto longo e páginas em `<EntendaMelhor>`.
- 6 cenas (≤ 50 palavras): (1) âncora: voltametria cíclica, camada de difusão e diagnóstico de reversibilidade ($\Delta E_p$, $i_p \propto \sqrt{v}$) · (2) por que usar 3 eletrodos e eletrólito de suporte (eliminar migração e queda $iR$) · (3) onda voltamétrica estacionária: potencial de meia-onda $E_{1/2}$ e corrente limite $i_l$ · (4) o inimigo da sensibilidade: corrente capacitiva × faradaica e métodos de pulso (DPV e SWV) · (5) redissolução anódica (ASV): pré-concentrando traços em ppb no próprio eletrodo · (6) oxigênio dissolvido (desareação com $\text{N}_2$) e ultramicroeletrodos.
- Conceitos novos (6; cada um em `src/data/conceitos.json` com `"trilha": "instrumental"`, definição ≤ 40 palavras, fonte com página impressa e `"revisao": "ia"`): `potenciostato-tres-eletrodos`, `eletrolito-de-suporte` (grafia corrigida), `potencial-de-meia-onda`, `corrente-capacitiva-vs-faradaica`, `voltametria-ciclica`, `voltametria-de-redissolucao`.

## 5. Questões (5, em `src/content/questoes/voltametria-01..05.json`)
1. `arrastar`: associar cada peça da célula voltamétrica (eletrodo de trabalho, eletrodo de referência, contra-eletrodo, eletrólito de suporte, purga com $\text{N}_2$) à sua função exata.
2. `multipla`: interpretar um voltamograma cíclico cujo pico de corrente dobra ao quadruplicar a velocidade de varredura $v$ ($i_p \propto \sqrt{v}$: processo controlado por difusão) e possui $\Delta E_p = 59\text{ mV}$.
3. `multipla`: explicar como a voltametria de pulso diferencial (DPV) baixa o limite de detecção de $10^{-5}\text{ M}$ para $10^{-8}\text{ M}$ (amostragem da corrente no fim do pulso, quando a corrente capacitiva já decaiu exponencialmente).
4. `slider`: determinar a concentração de $\text{Pb}^{2+}$ (em ppb) por redissolução anódica a partir do aumento da corrente de pico após adição de padrão.
5. `diagrama`: identificar as duas ondas de redução do $\text{O}_2$ dissolvido ($\text{O}_2 \to \text{H}_2\text{O}_2 \to \text{H}_2\text{O}$) que interferem em potenciais catódicos se a célula não for desareada.

## 6. Decisões recomendadas para o Gabriel
1. **Convenção do voltamograma cíclico:** adotar a convenção moderna **IUPAC** ($E$ crescendo para a direita, correntes anódicas positivas para cima), mencionando numa frase em `<EntendaMelhor>` que o próprio Skoog (Fig. 25-5, 25-20, 25-32) usa a convenção americana, com potencial negativo à direita. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio.
