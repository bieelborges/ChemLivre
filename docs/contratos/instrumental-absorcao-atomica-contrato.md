# Contrato do módulo M17 (Análise Instrumental, posição 8 no menu): Espectrometria de Absorção Atômica — Chama e Forno de Grafite (`absorcao-atomica`)

> Revisado em 2026-12-15 (revisor-de-docs).

> Escrito em 14/12/2026 (Antigravity), **sem construção ainda** (a Inorgânica e a Analítica M1–M3 e M5–M9 já estão construídas). Trilha 3 (`instrumental`), módulo M17 (`numero: 8` no frontmatter; a numeração global M10–M21 vale para textos e planos). Família **`elementos` (laranja)**. Formato `visual`. Plano: `docs/planos/PLANO_ANALITICA.md`. Ponte direta: **Equipamento 3** (`/equipamentos/absorcao-atomica`).

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002; cópia do acervo em português, com OCR): Cap. 8 (p. 182–193: espectros atômicos de linhas estreitas $\sim 10^{-3}\text{–}10^{-2}\text{ nm}$ sem bandas rovibracionais, alargamento natural Exemplo 8-1 p. 186, alargamento Doppler Fig. 8-6 e 8-7 p. 186, distribuição de Boltzmann Eq. 8-1 p. 187 e Exemplo 8-2 p. 188) e Cap. 9 (p. 194–214: atomização em chama Tab. 9-1 combustíveis ar-acetileno × $\text{N}_2\text{O}$-acetileno p. 195, perfil de temperatura Fig. 9-3 e perfil de absorbância na chama **Fig. 9-4**, p. 196; atomização eletrotérmica em forno de grafite GFAA Fig. 9-6 e 9-7 p. 198–199; por que lâmpada de cátodo oco HCL é indispensável **Fig. 9-10 e 9-11**, p. 201–202; modulação do feixe contra emissão da chama **Fig. 9-13**, p. 203; correção de fundo com lâmpada contínua de $\text{D}_2$ e efeito Zeeman p. 205–208; interferências químicas de fosfato no $\text{Ca}$ / agente liberador $\text{La}^{3+}$ e supressor de ionização $\text{K}^+$ p. 208–209).
- **Skoog-Fund8** (cópia local em ESPANHOL com OCR): Cap. 28 (p. 851–880, incluindo vapor frio de $\text{Hg}$ Recuadro 28.1 p. 878–879).
- **CRC-84** Seção 10 (*NIST Atomic Transition Probability Tables*, p. 10-95 a 10-134): comprimentos de onda das linhas.

## 1. Dados: `src/data/instrumental-absorcao-atomica.json`
- `linhas_atomicas`: $\text{Na}$ ($589{,}0\text{ nm}$), $\text{Ca}$ ($422{,}7\text{ nm}$), $\text{Mg}$ ($285{,}2\text{ nm}$), $\text{Fe}$ ($248{,}3\text{ nm}$), $\text{Pb}$ ($283{,}3\text{ nm}$) e $\text{Hg}$ ($253{,}7\text{ nm}$, vapor frio) — CRC-84 Seção 10 (p. 10-95 a 10-134, páginas por elemento no mapa de fontes) e Skoog-Inst5 p. 184, 185 e 200 (a Tab. 9-3 da p. 211 é de **limites de detecção**, não de linhas).
- `chamas_tab_9_1`: ar–gás natural ($1700\text{–}1900\ ^\circ\text{C}$), ar–acetileno ($2100\text{–}2400\ ^\circ\text{C}$) e óxido nitroso–acetileno ($2600\text{–}2800\ ^\circ\text{C}$, necessária para refratários $\text{Al, Si, Ti, V}$) — Tab. 9-1 p. 195.
- `comparativo_faas_gfaa`: volume de amostra, tempo de residência na zona óptica e limites de detecção típicos (Skoog-Inst5 **Tab. 9-3, p. 211**: ex. $\text{Pb}$ $10$ × $0{,}002\text{ ng/mL}$; $\text{Cd}$ $1$ × $0{,}0001$; FAAS × GFAA $100\text{–}1000\times$ menor). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-absorcao-atomica.ts` + `.test.ts`
- `absorbanciaAparenteFonteContinuaVsHCL(larguraLinhaAtomicaNm, larguraFonteOuFendaNm, picoAbsorbanciaReal)` → integra numericamente a transmissão sobre a janela espectral, demonstrando visualmente o princípio da Fig. 9-10, p. 201 (com monocromador comum de $0{,}2\text{ nm}$ e fonte contínua, uma linha atômica de $0{,}002\text{ nm}$ absorve menos de $1\%$ da luz da fenda $\Rightarrow$ sensibilidade nula e perda total de Beer; com HCL de $0{,}001\text{ nm}$, a sensibilidade é máxima!).
- `correcaoFundoDeuterio(sinalHCL, sinalD2)` → $A_{\text{atômica}} = A_{\text{HCL}} - A_{\text{D}_2}$ (porque a linha estreita do analito quase não afeta a média na banda larga do $\text{D}_2$, enquanto fumaça/espalhamento atenua ambos igualmente!).
- `interferenciaQuimicaEIonizacao(elemento, misturaChama, temLantanio, temPotassio)` → fração de átomos livres $M^0$ no caminho óptico. **Modelo qualitativo:** a Tab. 9-2 (frações ionizadas, p. 208) não saiu no OCR do acervo (`[PENDENTE_FONTE]`); só a Fig. 9-17 (efeito do $\text{K}^+$ no $\text{Sr}$, p. 209) e o texto (fosfato no $\text{Ca}$ reduz o sinal a $30\text{–}50\%$, p. 206) são impressos: rotular o resto como ilustração.
- **Reaproveitar, não recriar:** a razão de Boltzmann é a mesma do M18 (`razaoBoltzmannExcitados`): quem for construído primeiro cria a função (em `src/lib/instrumental-*.ts`) e o outro a importa; `aleatorioComSemente` (`src/lib/analitica-estatistica.ts`), `fmt`/`cientifico`, `escala`/`marcas` e `GraficoSVG.svelte`; `regressaoLinearMQO` (`analitica-calibracao.ts`) para a curva de calibração.
- Testes Vitest validando o colapso de absorbância aparente quando $\Delta\lambda_{\text{fonte}} \gg \Delta\lambda_{\text{absorção}}$ e a subtração exata de espalhamento de fundo com $\text{D}_2$.

## 3. Componentes, em `src/components/instrumental-absorcao-atomica/`
- **Âncora `WalshCatodoOcoEChama.svelte`**: zoom espectral comparando a largura da fenda do monocromador ($\sim 0{,}2\text{–}1\text{ nm}$), a linha de absorção do vapor atômico na chama ($\sim 0{,}002\text{–}0{,}005\text{ nm}$) e a linha ainda mais estreita emitida pela **lâmpada de cátodo oco** (princípio de Walsh), junto com o *chopper* separando o sinal pulsado da lâmpada da emissão contínua da própria chama!
- `RampaFornoGrafiteVsChama.svelte`: programa térmico em 4 degraus do forno eletrotérmico (*Secagem* → *Pirólise/Calcinação* → *Atomização* a $2000\text{–}3000\ ^\circ\text{C}$ com fluxo interno de gás inerte, Skoog-Inst5 p. 198 → *Limpeza*); as temperaturas de secagem/pirólise e a parada de fluxo na atomização são `[PENDENTE_FONTE]` (não impressas no acervo), comparando o tempo de residência dos átomos ($\sim 1\text{ s}$ no tubo vs $\sim 10^{-4}\text{ s}$ cruzando a chama!).
- `InterferenciasChamaECorrecaoD2.svelte`: o caso clássico de $\text{Ca}^{2+} + \text{PO}_4^{3-}$ formando pirofosfato refratário na chama ar-acetileno (corrigido adicionando $\text{La}^{3+}$ ou subindo para $\text{N}_2\text{O}$-acetileno) + supressor de ionização ($\text{KCl}$ fornecendo $e^-$ livres por Le Chatelier).

## 4. Texto (`src/content/instrumental/absorcao-atomica.mdx`)
- Frontmatter: `numero: 8`, `area: elementos`, `estado: em-breve`, `formato: visual`. Legendas ≤ 50 palavras; texto longo e páginas em `<EntendaMelhor>`.
- 6 cenas (≤ 50 palavras): (1) âncora: linhas atômicas estreitas ($\sim 10^{-3}\text{ nm}$) e a solução genial da lâmpada de cátodo oco · (2) por que modular a lâmpada (*chopper*): ignorando o brilho contínuo da chama · (3) chama laminar (ar-$\text{C}_2\text{H}_2$ × $\text{N}_2\text{O}$-$\text{C}_2\text{H}_2$) e altura de observação (oxidação × atomização) · (4) forno de grafite (GFAA): rampa térmica e ganho de $1000\times$ em sensibilidade · (5) fumaça e bandas moleculares: correção de fundo por deutério ($\text{D}_2$) e efeito Zeeman · (6) interferências químicas (fosfato no cálcio + agente liberador $\text{La}^{3+}$), ionização e vapor frio de mercúrio.
- Conceitos novos (6; cada um em `src/data/conceitos.json` com `"trilha": "instrumental"`, definição ≤ 40 palavras, fonte com página impressa e `"revisao": "ia"`): `lampada-de-catodo-oco`, `alargamento-doppler-e-de-pressao`, `atomizacao-eletrotermica-gfaa`, `correcao-de-fundo-deuterio-zeeman`, `agente-liberador-e-protetor`, `supressor-de-ionizacao`.

## 5. Questões (5, em `src/content/questoes/absorcao-atomica-01..05.json`)
1. `multipla`: explicar por que substituir a lâmpada de cátodo oco por uma lâmpada halógena comum num AAS com monocromador convencional faz a sensibilidade cair quase a zero.
2. `arrastar`: associar cada aditivo ou recurso de AAS ($\text{LaCl}_3$ na dosagem de $\text{Ca}$, $\text{KCl}$ em chama $\text{N}_2\text{O}$-acetileno, *chopper* modulador, lâmpada de $\text{D}_2$, redução com $\text{SnCl}_2$ a frio) ao problema específico que ele resolve.
3. `diagrama`: ordenar as 4 etapas térmicas de um ciclo de forno de grafite (secagem, pirólise, atomização, limpeza) e indicar em qual etapa o sinal analítico é medido (o detalhe da parada de fluxo é `[PENDENTE_FONTE]`: não cobrar na questão).
4. `multipla`: explicar como a lâmpada contínua de $\text{D}_2$ desconta espalhamento por fumaça/partículas sem subtrair a absorção específica dos átomos do analito.
5. `multipla`: prever o que ocorre com a absorbância de $\text{Al}$ se o operador tentar medi-lo em chama ar-acetileno em vez de $\text{N}_2\text{O}$-acetileno (formação de $\text{Al}_2\text{O}_3$ refratário estável).

## 6. Decisões recomendadas para o Gabriel
1. **Menção moderna em `<EntendaMelhor>`:** anotar em 2 linhas na Cena 1 que a partir dos anos 2000 surgiram espectrômetros HR-CS AAS (fonte contínua de Xe com monocromador *échelle* de $\sim 2\text{ pm}$). O acervo só traz a nota 9 da p. 201 (artigo de 1986 sobre fonte contínua): a citação sobre HR-CS fica `[PENDENTE_FONTE]` até haver fonte primária. **Recomendo aprovar com essa ressalva.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
