# Plano de figuras: módulo 1, Estrutura atômica e tendências periódicas (`estrutura-atomica`)

> Curador de figuras · 09/12/2026 · contratos: `docs/contratos/estrutura-atomica-contrato.md`, `docs/fontes/estrutura-atomica.md`, `docs/arquivo/PLANO_VISUAL.md` (seções 4 e 5)
> Estado: plano para o `construtor-de-visuais`. Nenhuma imagem de terceiros é usada: **todas as figuras são redesenhadas com código** a partir de `src/data/estrutura-atomica.json`, `src/data/slater.json` e fórmulas com fonte.

## 0. Parâmetros de qualidade (valem para toda figura do módulo; vêm das correções do Gabriel em 09/12/2026)
1. **Detalhe de um item = cartão/popover colado ao item**, no padrão do `Termo` e da ficha da `TabelaPeriodica` (atributo `popover`, Esc e clique fora fecham, foco volta ao item). Nunca painel fixo grande, nunca janela arrastável para ficha.
2. **Valores em mapas e tabelas:** critérios *tamanho*, *cor* e *valor* combináveis (ligar vários ao mesmo tempo); tamanhos com **variação grande** (a figura pode deformar; hoje 20% a 100% da casa); cor com **contraste forte** e **legenda como espectro contínuo com os valores** nas pontas e no meio.
3. **Nada de formulário:** só interação direta (tocar, arrastar, deslizar). Todo arrastar tem alternativa por teclado (setas, Enter/espaço).
4. **Sem imagem gerada por IA.**
5. **Redesenhar, nunca copiar do acervo.** `referencias/` serve de orientação; nada dela é publicado.
Além disso (regras do projeto): `descricao` em todo componente; cor nunca é a única pista; versão leve sempre; cada número com `fonte` no JSON; `revisao: "ia"` até o Gabriel marcar.

## 1. Inventário do que já existe (reaproveitar)
| Peça | Onde | Serve a |
|---|---|---|
| `TabelaPeriodica.svelte` (âncora: propriedade × tamanho/cor/valor, ficha em popover, teclado, Z_ef) | `src/components/estrutura-atomica/` | cenas 8 e 9; módulos 8, 14, 15 |
| `CalculadoraSlater.svelte` | idem | cena 3 (cálculo) |
| `escala.css` + `escalaDeCor`, `legendaDaEscala`, `tamanhoDaCasa` | `src/lib/estrutura-atomica.ts` | todo gráfico/mapa com valor (cor e legenda uniformes) |
| `subniveis`, `blindagemSlater`, `zefClementi`, `zefDoElemento` | idem | cenas 2, 3, 6 |
| `DiagramaEnergia.svelte` + `src/lib/diagrama-energia.ts` (níveis, degenerescência, vagas ↑↓) | `src/components/`, `src/lib/` | cena 6 (base do `DiagramaCaixas`) |
| `Orbital3D*.svelte` (3D sob demanda) | `src/components/tlv-e-tom/` | cena 4 (formas s, p, d) |
| `Cena`, `Termo`, `EntendaMelhor`, `Legenda` | `src/components/visuais/` | moldura de todas as cenas |
| Bioicons/Phosphor de `biblioteca-imagens/selecionadas/` | | **nada serve a este módulo** (só vidraria, instrumentos e ícones genéricos; o ícone `sigma.svg`, MIT, poderia enfeitar a cena 2 mas o símbolo σ em KaTeX é melhor e sem crédito). Nenhuma imagem de terceiros entra; **`/creditos` não ganha linha nova por este módulo**. |

Componentes novos necessários: `AtomoComCarga`, `FormulaViva`, `DistribuicaoRadial`, `DiagramaCaixas`, `GraficoSVG` (genérico). Dois deles (`FormulaViva`, `GraficoSVG`) são transversais e devem ser feitos já genéricos.

## 2. Cenas, uma a uma
Convenção: **E** = esforço (baixo/médio/alto); **Peso** = leve (SVG/Svelte, sem 3D) ou 3D sob demanda. Licença de toda figura redesenhada: **CC BY 4.0 (conteúdo do projeto)**; dados com a fonte do JSON. Crédito em `/creditos`: nenhuma imagem de terceiros.

### ★ Âncora: Tabela periódica viva
- **Conceito:** as propriedades periódicas como mapa; ver tendência e anomalia de uma vez.
- **Figura:** `TabelaPeriodica` **já pronta (refinada em 09/12/2026)**. Conferir só os parâmetros 1 e 2 em cada módulo que a reutilize (popover colado, tamanho 20–100%, legenda contínua).
- **Erro evitado:** "raio cresce com Z" (o tamanho dos cartões mostra o contrário no período); tratar "sem dado" como zero (casa tracejada).
- **Referência de orientação:** Miessler, cap. 2, Figs. 2.13 e 2.14 (p. 37–38; EI e AE por Z) e Tab. 2.8 (p. 39).
- **E:** pronto · **Peso:** leve · **Fonte/licença:** dados `estrutura-atomica.json` (CRC 84ª, Cordero 2008); sem imagem externa.
- **Inspiração (só estudo, não embutir):** Ptable (ptable.com, marca registrada, sem licença) e tabela da RSC, em `inspiracoes.json`. A lacuna que a nossa preenche: tamanho + cor + valor combináveis.

### Cena 1: O átomo e a carga que ele sente — `AtomoComCarga` (novo)
- **Conceito e o que mostra:** núcleo (Z prótons, N nêutrons), elétrons em camadas, e a ideia de que o que importa para o elétron externo é a carga **líquida** que ele sente. Controle direto: arrastar um deslizador/tocar nos botões −/+ de Z (escolhe o elemento 1–36; teclado: setas) e ver o núcleo crescer e os elétrons se reorganizarem em camadas (configuração do JSON).
- **Erro evitado:** "o elétron externo sente a carga Z inteira" e "elétrons giram como planetas" (as camadas são desenhadas como **nuvens/anéis de densidade**, com aviso de que é esquema e não órbita).
- **Caminho:** 1 (código). SVG com camadas concêntricas a partir de `subniveis(configuracao)`; clicar num elétron/camada abre **popover** com subnível, n, l e nº de elétrons (parâmetro 1).
- **Referência:** Miessler, 2.2.4 (p. 30, conceito de blindagem e Z*).
- **E:** médio · **Peso:** leve (SVG) · **Reaproveita:** é a base da cena 2 (o mesmo componente ganha o modo "cortinas de blindagem").
- **Fonte/licença:** `estrutura-atomica.json` (configuração: CRC p. 1-19/1-20; Miessler Tab. 2.7, p. 31); CC BY 4.0.

### Cena 2: Z_ef = Z − σ — `FormulaViva` (novo, transversal) + `AtomoComCarga` em modo blindagem
- **Conceito:** a fórmula como objeto: **Z**, **σ** e **Z_ef** são símbolos tocáveis ligados à figura. Tocar em σ realça no átomo os elétrons que blindam e desenha "cortinas" semitransparentes entre o núcleo e o elétron-alvo; a barra horizontal mostra Z (inteira), a parte "comida" por σ e o que sobra (Z_ef). Tocar em Z_ef mostra a barra restante.
- **Erro evitado:** confundir Z com Z_ef; achar que a blindagem é igual para todos os elétrons.
- **Caminho:** 1 (código). `FormulaViva`: KaTeX com `\htmlClass`/tokens clicáveis + estado compartilhado com a figura (rune de Svelte); sem JS extra além da ilha. Valores de σ do modelo (`blindagemSlater`); exemplo trabalhado do livro: **O 2p, σ = 3,45, Z* = 4,55** (Miessler, Ex. 2.3, p. 32).
- **Interação:** tocar em símbolo (popover curto com o que é); tocar num elétron muda o alvo; teclado: Tab pelos símbolos, Enter alterna.
- **Referência:** Miessler p. 30–33; barra de Z_ef lembra a barra da `CalculadoraSlater` (reaproveitar o estilo, `escala.css`).
- **E:** médio (o `FormulaViva` genérico é o custo; depois todos os módulos usam) · **Peso:** leve · **Reaproveita:** `FormulaViva` serve a todos os módulos (K, ΔG, E°); `AtomoComCarga` só ao 1.
- **Fonte/licença:** `slater.json` (Miessler p. 30–33), CC BY 4.0.

### Cena 3: Calculando a Z_ef (Slater) — `CalculadoraSlater` (já existe)
- **Conceito:** o aluno agrupa os subníveis e escolhe os fatores; a tela diz por que errou.
- **Figura:** componente pronto. **Falta só:** integrar na `Cena` com a legenda curta, e verificar o parâmetro 1 (a explicação do erro deve aparecer colada ao item errado, não em painel fixo; se hoje é um bloco fixo, **anotar como ajuste ao construtor**).
- **Referência:** Miessler Ex. 2.3 (p. 32–33). **Inspiração aberta:** `zeff` (F. L. S. Bustamante, **MIT**, github.com/chicolucio/zeff) como conferência do cálculo, **não** código copiado; LibreTexts (CC BY-NC-SA) só inspiração de roteiro.
- **E:** baixo · **Peso:** leve · **Licença:** código próprio; se o `zeff` for usado como controle de teste, citar em `/creditos` (já listado em `inspiracoes.json`).

### Cena 4: Onde estão os elétrons: níveis e orbitais — `DiagramaEnergia` + `Orbital3D` (existem)
- **Conceito:** n e ℓ definem a energia e a forma; s é esférico, p tem lóbulos, d tem quatro lóbulos (e o dz²).
- **Caminho:** 1, reuso. Miniaturas **2D leves** (SVG das formas s, p, d) na cena, com botão "ver em 3D" (carrega `Orbital3D` sob demanda). Popover ao tocar numa forma: n, ℓ, mℓ e número de nós.
- **Erro evitado:** orbital como "caminho" do elétron; no 3D, avisar que o lóbulo é uma superfície de ~90% de probabilidade (convenção, a conferir com Miessler 2.2.2, p. 21–24).
- **Referência:** Miessler, Figs. 2.7 e seguintes (p. 21–24; só orientação).
- **E:** baixo (reuso) · **Peso:** 3D sob demanda com versão leve (miniaturas SVG) · **Reaproveita:** módulos 4, 10, 15.
- **Licença:** código próprio.

### Cena 5: Penetração: por que 2s < 2p — `DistribuicaoRadial` (novo)
- **Conceito:** o gráfico de probabilidade radial P(r) = r²·R(r)² de 2s e 2p (e de 3s, 3p, 3d): o orbital s tem um pico pequeno bem perto do núcleo, que o p não tem; por isso o s "penetra", sente mais carga e fica mais estável.
- **Erro evitado:** achar que o s é "mais interno" em média. No hidrogenoide o pico principal do 2p (≈ 4 a₀) fica mais perto que o do 2s (≈ 5 a₀); o 2s é mais estável por causa do **pico pequeno interno**, que penetra a camada 1s. O texto da legenda deve dizer isso e ser conferido em Miessler p. 21–24 e p. 33 (valores dos picos: calcular pelas funções, não citar de memória).
- **Caminho:** 1 (código). Funções radiais **hidrogenoides** em forma fechada (Miessler, Tab. 2.2, p. 21, a conferir; fórmulas por n e ℓ, com ρ = 2Zr/na₀), calculadas no navegador; valor de Z escolhido (Z = 1, ou Z_ef de Clementi do `slater.json` para um elemento como o Na) e **arrastar um marcador de r** (teclado: setas) que mostra no **cartão colado ao ponto** os valores de P(r) das curvas visíveis.
- **Interação extra (prever antes de ver):** "qual curva é 2s?": tocar numa das duas antes de rotular; depois, ligar/desligar cada curva e ver o preenchimento da região interna (a "cortina" da cena 2 sobre o gráfico: região onde o elétron s está dentro da camada 1s).
- **Cor/legenda:** cada curva com cor e traço **diferentes** (acessível), legenda no próprio gráfico; eixos com unidade (r em a₀ ou pm).
- **Referência:** Miessler, 2.2.2, p. 21–24, Fig. 2.7; p. 33 (por que 0,85 e 1,00). 
- **E:** médio · **Peso:** leve · **Reaproveita:** módulo 15 (4f × 5s, 5d); módulo 4 (forma dos orbitais). Fazer já genérico (n, ℓ, Z_ef) e **testado** (área total = 1; nº de nós = n − ℓ − 1).
- **Fonte/licença:** fórmula do Miessler Tab. 2.2 (**conferir e registrar página**: `[PENDENTE_FONTE]` até o bibliógrafo confirmar a tabela); CC BY 4.0.

### Cena 6: Preenchendo: Aufbau, Hund e Pauli — `DiagramaCaixas` (novo)
- **Conceito:** subníveis como caixas (1s, 2s, 2p ×3, 3s…), elétrons como setas ↑↓. Aluno **arrasta** elétrons para as caixas e a figura reprova com o porquê: Pauli (mesma caixa, spins opostos), Hund (espalhar com spins paralelos), Aufbau (menor energia primeiro, 4s antes de 3d). 
- **Interação (sem formulário):** arrastar a seta até a caixa, **ou** teclado (setas movem o cursor de caixa, Enter coloca, Backspace tira). Botão "mostrar o próximo elétron" (modo guiado). Popover colado à caixa com a regra violada.
- **Erro evitado:** ordem 3d antes de 4s no preenchimento; emparelhar antes de espalhar; escrever 3d⁴4s² para o Cr sem saber que é exceção.
- **Caminho:** 1 (código), **generalizando `DiagramaEnergia`**: o novo `DiagramaCaixas` usa o mesmo tipo `Vaga` (`0 | 1 | -1`) de `src/lib/diagrama-energia.ts`; quem valida é o modelo do módulo (`subniveis` + regra de Hund), não o componente. Elemento escolhido por Z (1–36) com setas.
- **Modo "exceções":** Cr e Cu aparecem com a configuração observada (CRC p. 1-19/1-20) e a ordem de Aufbau "esperada" riscada; no popover, o aviso do Miessler (p. 34–35) de que "semipreenchido" é explicação incompleta (troca e repulsão).
- **Referência:** Miessler 2.2.3 (p. 26–28, Tab. 2.6), Fig. 2.9 (p. 29, ordem n + ℓ); Tab. 2.7 (p. 31).
- **E:** médio-alto (arrastar + validação + teclado) · **Peso:** leve · **Reaproveita:** módulos 4 (OM por caixas), 10 (d no campo cristalino), 11 (configurações d^n).
- **Fonte/licença:** CRC 84ª p. 1-19/1-20; Miessler p. 26–35; CC BY 4.0.

### Cena 7: Tendências: raio, eletronegatividade, afinidade (mapa) — **âncora** + `GraficoSVG` do período
- **Conceito:** ver a **mesma** tendência de dois jeitos: no mapa (âncora) e como **linha do período 2 e 3** (Li…Ne, Na…Ar) no `GraficoSVG`, onde quedas e subidas ficam evidentes.
- **Caminho:** 1. `GraficoSVG` (novo, genérico): eixos, série(s), pontos tocáveis (cartão colado ao ponto com o valor, unidade e fonte), marcadores de anomalia, legenda no gráfico. Dados do JSON; escolha de propriedade (raio, EI, AE, χ) por botões; **sem inventar zeros** (sem dado = ponto ausente com marca "sem dado").
- **Erro evitado:** "raio cresce com Z" (curva decrescente por período); "a AE segue a EI" (zigue-zague parecido mas deslocado, Miessler 2.3.2, p. 37–38).
- **Convenções na legenda:** qual raio (covalente de Cordero, vdW parcial, aviso de que Miessler Tab. 2.8 traz outros), Pauling × Allen (decisão 3 do mapa de fontes).
- **Referência:** Miessler Figs. 2.13–2.14 (p. 37–38); Tab. 2.8 (p. 39).
- **E:** médio (o `GraficoSVG` é o custo, e é transversal) · **Peso:** leve · **Reaproveita:** módulos 7 (Frost), 11, 12, 16.
- **Fonte/licença:** dados `estrutura-atomica.json` (CRC p. 10-147/148, 10-178/179, 9-74; Cordero 2008); `[PENDENTE_FONTE]` dos valores de vdW e Clementi **conferidos só de forma secundária** (ver mapa de fontes): a legenda da figura deve dizer "a conferir no artigo" enquanto não houver.

### Cena 8: Energia de ionização: o salto entre camadas (EI sucessiva) — `GraficoSVG`
- **Conceito:** EI₁…EIₙ de um átomo (por exemplo Na, Mg, Al) em escala **logarítmica**: o salto grande revela quantos elétrons há na valência e que a camada interna está muito mais presa.
- **Interação:** tocar num ponto abre cartão com EIₖ e "o elétron removido vem do subnível …"; botão alterna entre Na, Mg, Al, Si.
- **⚠️ Dado:** o JSON tem só EI₁. **EI sucessivas não estão no JSON.** `[PENDENTE_FONTE]`: o bibliógrafo precisa extrair da tabela "Ionization Potentials" do CRC (a seção cobre também os potenciais sucessivos; **a conferir na mesma tabela p. 10-178 em diante**) ou do NIST ASD (URL). Sem isso, **a cena fica bloqueada**; cena substituta de menor impacto: EI₁ ao longo do período (cena 7).
- **Referência:** Miessler 2.3.1 (p. 36–37).
- **E:** baixo (depois do `GraficoSVG`) · **Peso:** leve · **Licença:** dados CRC/NIST (NIST: dados públicos, citar).

### Cena 9: Exceções à EI (B < Be e O < N) — `GraficoSVG` + `DiagramaCaixas` lado a lado
- **Conceito:** no gráfico da EI do período 2, os dois "dentes": B < Be e O < N. Tocar em B abre o cartão **com as caixas de Be e B** (o elétron 2p é mais fácil de tirar que o 2s: penetração); tocar em O mostra a caixa do 2p⁴ com o par (repulsão de par).
- **Erro evitado:** a explicação decorada "subnível semipreenchido é mais estável" usada para tudo; o cartão apresenta as duas causas separadas (penetração: B; repulsão de par: O), como o Miessler (p. 36–37).
- **Valores (CRC p. 10-178):** Be 9,3227 · B 8,29803 · N 14,53414 · O 13,61806 eV (já no JSON; conferidos pelo bibliógrafo).
- **Prever antes de ver:** o aluno **arrasta a curva** (ou escolhe entre 3 formas prontas) antes de a curva real aparecer; mostra o erro de "linha sempre crescente".
- **E:** baixo-médio (reusa 6 e 7) · **Peso:** leve · **Licença:** CC BY 4.0.

### Cena 10 (opcional, só se sobrar): Estabilização e energia (remover/receber um elétron)
- **Conceito:** diagrama de energia de A → A⁺ + e⁻ (EI) e A + e⁻ → A⁻ (AE), com o sinal convencionado (a AE do CRC é positiva quando o ânion é estável; Miessler a define como ΔU da perda do elétron: **declarar a convenção na figura**).
- **Caminho:** 1, reuso de `DiagramaEnergia`. **E:** baixo · **Peso:** leve.

## 3. Cenas que reaproveitam ou geram componentes para outros módulos
| Componente | Nasce aqui | Reaproveitado em |
|---|---|---|
| `TabelaPeriodica` | sim | 8, 14, 15 |
| `FormulaViva` | sim (genérico) | todos |
| `GraficoSVG` | sim (genérico) | 7, 11, 12, 16 |
| `DistribuicaoRadial` | sim (genérico em n, ℓ, Z_ef) | 4 (forma dos orbitais), 15 (4f × 5s, 5d) |
| `DiagramaCaixas` | sim | 4, 10, 11 |
| `AtomoComCarga` | sim | só 1 (talvez 15, para contração lantanídica) |
| `DiagramaEnergia`, `Orbital3D` | existem | cenas 4 e 10 |

## 4. Fila: impacto visual ÷ esforço
Ordem de construção recomendada (a primeira é a de maior razão):
1. **★ Âncora** (pronta; só conferir popover e legenda).
2. **Cena 3**, `CalculadoraSlater` (pronta, só integrar e ajustar o erro em popover).
3. **Cena 4** (reuso de `Orbital3D`/`DiagramaEnergia` com miniaturas SVG).
4. **Cena 7**, tendências em `GraficoSVG` (alto impacto, desbloqueia 8 e 9; faz o genérico).
5. **Cena 5**, `DistribuicaoRadial` (o gráfico de maior valor didático do módulo; função fechada, leve).
6. **Cena 9**, exceções à EI (aproveita 6 e 7; alto impacto por desfazer um erro clássico).
7. **Cena 2**, `FormulaViva` + blindagem (impacto alto, genérico, mas é o primeiro uso: custo de infraestrutura).
8. **Cena 1**, `AtomoComCarga` (importa para começar, mas o visual é mais simples).
9. **Cena 6**, `DiagramaCaixas` (alto impacto, mas o arrastar com teclado e a validação encarecem; fazer cedo se o módulo 4 já precisar).
10. **Cena 8**, EI sucessiva (**bloqueada pelo dado**; baixo esforço depois que ele existir).
11. **Cena 10**, opcional.

## 5. Pendências e dúvidas
- **[PENDENTE_FONTE] EI sucessivas** (cena 8): não estão em `estrutura-atomica.json`. O bibliógrafo precisa extrair do CRC (conferir se a mesma seção traz) ou do NIST ASD.
- **[PENDENTE_FONTE] Funções radiais hidrogenoides** (cena 5): conferir a **Tabela 2.2 do Miessler** (p. 21) e registrar página; sem isso o componente não deve ir ao ar.
- **Dados conferidos só de forma secundária** (Cordero, Bondi/Mantina, Clementi 1963: via Wikipedia): as figuras 7 e a âncora devem manter a nota "a conferir no artigo" até o Gabriel acessar pela UFSC.
- **Convenção de orbital 3D:** definir com o Gabriel o limite de superfície (ex.: ~90%) escrito na legenda.
- **Decisão do Gabriel:** nas cenas 1 e 2, representar camadas como **anéis nítidos** (didático, mas lembra Bohr) ou **nuvens de densidade** (mais fiel)? Recomendo nuvem + anel pontilhado do raio de máxima densidade.
- **`CalculadoraSlater`:** verificar se a explicação do erro está colada ao item (parâmetro 1); se estiver num painel fixo, ajustar.
- Nenhuma imagem de banco livre foi necessária; **`src/data/creditos-imagens.json` não foi tocado** e não precisa de linha para este módulo.
