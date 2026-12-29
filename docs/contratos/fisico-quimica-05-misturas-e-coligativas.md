# Contrato do módulo 5 (Físico-Química): misturas, soluções reais e propriedades coligativas (`misturas-solucoes-reais-e-coligativas`)

> Escrito em 29/12/2026. Um módulo por sessão. Mapa: `docs/fontes/trilha-fisico-quimica-mapa-mestre.md`.

## Como pedir (sessão nova, sem subagente)
> Construa o módulo 5 de Físico-Química seguindo `docs/contratos/fisico-quimica-05-misturas-e-coligativas.md`. Testes e build só no fim; um commit.

**Arquivos:** `src/content/fisico-quimica/misturas-solucoes-reais-e-coligativas.mdx` (`numero: 5`, `area: redox`, `formato: visual`), `src/data/fisico-quimica-05-misturas.json`, `src/lib/fisico-quimica-05-misturas.ts` e `.test.ts`, `src/components/fisico-quimica-05-misturas/`, questões `misturas-solucoes-reais-e-coligativas-01..05.json`.

**Cuidado especial:** o Gabriel achou os gráficos de Físico-Química pouco didáticos. Aqui o protagonista é sempre o frasco, o êmbolo ou a membrana.

## O que NÃO repetir
Debye–Hückel e atividade de íons ficam em Analítica (`atividade-e-equilibrios`): só o link. Destilação, azeótropo e eutético ficam no módulo 6.

## Fontes conferidas em 29/12/2026
Atkins e de Paula, *Physical Chemistry*, 8ª ed. (no texto do acervo, página impressa = página DJVU − 28):
- Lei de Henry e solução diluída ideal: Eq. 5.26 e Exemplo 5.3, p. 146. Pressões a 35 °C, em kPa, por x(clorofórmio): 0 → 0 e 46,3; 0,20 → 4,7 e 33,3; 0,40 → 11 e 23,3; 0,60 → 18,9 e 12,3; 0,80 → 26,7 e 4,9; 1 → 36,4 e 0 (clorofórmio e acetona). K = 23,3 kPa (acetona) e 22,0 kPa (clorofórmio).
- Henry em molalidade, Tab. 5.1, 298 K, kPa kg mol⁻¹, p. 147: CO₂ 3,01 × 10³; H₂ 1,28 × 10⁵; N₂ 1,56 × 10⁵; O₂ 7,92 × 10⁴. Ilustração 5.2: O₂ a 21 kPa → 0,29 mmol/kg (o texto usa 7,9 × 10⁴; com 7,92 dá 0,27).
- Solução regular e ΔmisG = nRT(x_A ln x_A + x_B ln x_B + β x_A x_B), duas fases para β > 2: p. 149–150.
- Coligativas nascem da queda de μ do solvente; soluto não volátil e insolúvel no sólido: p. 150–151. Ebulioscopia: p. 152. Tab. 5.2, K kg mol⁻¹, p. 153: benzeno 5,12 e 2,53; fenol 7,27 e 3,04; água 1,86 e 0,51; cânfora K_f 40.
- Osmose e Π = [B]RT: p. 154–155. Exemplo 5.4 (PVC em ciclo-hexanona, 298 K, ρ = 0,980 g/cm³), c em g/dm³ e h/c em cm g⁻¹ dm³, p. 155–156: 1,00 → 0,28; 2,00 → 0,36; 4,00 → 0,503; 7,00 → 0,729; 9,00 → 0,889; M ≈ 1,2 × 10² kg/mol.
- Água: fusão 6,008 kJ/mol a 273,15 K; vaporização 40,656 kJ/mol a 373,15 K: Tab. 2.3.

**Não usar** as pressões parciais de O₂ no sangue do texto da p. 147: o valor dado para o sangue arterial (5,3 kPa) contraria o Lehninger, p. 165 (pulmões 13,3 kPa; tecidos cerca de 4 kPa).

## Cenas
1. **Âncora: o soluto que segura o solvente.** Um béquer com moléculas de solvente que evaporam e voltam. O aluno arrasta partículas de soluto para dentro e a pressão no manômetro cai. Ao lado, três linhas de μ (sólido, líquido, vapor) contra T: só a do líquido desce, e os cruzamentos se afastam. O mesmo gesto mostra ebulição subindo e fusão descendo.
2. **Raoult: dois líquidos no mesmo frasco.** O aluno puxa a divisória que separa A de B e muda a composição despejando um no outro. Moléculas na superfície e no vapor na proporção certa; o ponto anda nas retas de pressão.
3. **Quando A gosta (ou não) de B.** Pares de moléculas que se atraem mais ou menos: o aluno aproxima dois pares e sente a força, regulando β. A curva de G entorta e, com β > 2, o líquido do frasco se separa em duas camadas. Depois, os pontos reais de acetona e clorofórmio, com a tangente de Henry e a reta de Raoult que ele arrasta até encostar.
4. **Henry: a garrafa.** Empurrar o êmbolo sobre a água e ver mais gás dissolver; soltar de repente e ver as bolhas. Comparar CO₂ e O₂ no mesmo êmbolo.
5. **Gelo, sal e panela.** Um termômetro no líquido: juntar partículas e ver o gelo derreter em temperatura menor. O aluno troca o solvente pelo frasco e descobre por que a cânfora serve para medir massa molar. Contar partículas: um sal que se separa em dois íons vale por dois, no ideal.
6. **Osmose: empurrar de volta.** Tubo em U com membrana. A água passa e a coluna sobe sozinha; o aluno empurra o êmbolo até parar o fluxo, e essa pressão é Π. Depois, a reta de h/c do PVC, puxada até os pontos, dá a massa molar.

## Modelo e contas de conferência
- `raoult`, `henry`, `gMistura(x, beta)`, `composicoesDasFases(beta)`, `kf`, `kb`, `pressaoOsmotica`, `massaMolarOsmometria(pontos)`.
- ΔmisG/nRT em x = 0,5, ideal = −0,693 (−1,72 kJ/mol a 298,15 K); ΔmisS = +5,76 J K⁻¹ mol⁻¹.
- β = 2,5: fases em x = 0,145 e 0,855. β = 3: 0,071 e 0,929. β = 1,9: uma fase só (controle).
- K_f(água) calculado = 1,86; K_b = 0,513 K kg mol⁻¹, com M = 18,015 g/mol.
- Π de 0,10 mol/L a 298,15 K = 248 kPa, uma coluna de água de cerca de 25 m.
- PVC por mínimos quadrados: intercepto 0,2046, inclinação 0,0756, M = 126 kg/mol (o livro lê 0,21 no gráfico e dá 120).
- **Aviso:** acetona e clorofórmio **não** cabem num β único. O melhor ajuste (β ≈ −0,88) daria K = 15,1 e 19,2 kPa, longe de 22,0 e 23,3. Na cena 3, os pontos reais são os da tabela, ligados por curva suave; o β é só do par genérico, e a tela diz isso.

## Conceitos novos
`lei-de-raoult`, `lei-de-henry`, `solucao-regular`, `propriedades-coligativas`, `pressao-osmotica`, `atividade`. Nenhum desses ids existe hoje.

## Questões (5)
1. `arrastar`: ordenar três soluções aquosas de mesma molalidade (glicose, NaCl, CaCl₂) pela temperatura de congelamento, no limite ideal.
2. `slider`: abaixamento crioscópico de um soluto em benzeno, com K_f da tabela.
3. `multipla`: desvio negativo de Raoult significa atração A–B mais forte ou mais fraca?
4. `multipla`: por que a ebulição sobe pouco e a fusão desce mais, na água?
5. `slider`: massa molar por pressão osmótica, com números próprios.

## Erros comuns a tratar na tela
O sal não "esquenta" a água ao subir a ebulição; soluto não tapa a superfície (a causa é a entropia de mistura); Π não é uma pressão que a solução já exerce parada no copo.

## Ligações
Módulo 4 (μ e fases); bancadas de crioscopia e do diagrama ternário (em breve); Analítica, atividade e equilíbrios.

## Dados: `src/data/fisico-quimica-05-misturas.json`
- `acetona_cloroformio`: `T_C: 35`, `pontos[]` (`x_cloroformio`, `p_cloroformio_kPa`, `p_acetona_kPa`), `K_henry_kPa`, `fonte`.
- `henry_agua_298K[]`: `gas`, `K_kPa_kg_mol`, `fonte`.
- `crioebulio[]`: `solvente`, `Kf`, `Kb` (nulo na cânfora, com motivo), `fonte`.
- `agua`: `Tf_K`, `Tb_K`, `dHfus_kJ`, `dHvap_kJ`, `M_g_mol`, `fonte`.
- `pvc_ciclohexanona`: `T_K`, `rho_g_cm3`, `pontos[]` (`c`, `h_sobre_c`), `M_livro_kg_mol`, `fonte`.

## Figuras, uma a uma
Em todas: par de teclado para cada gesto (Tab até a peça, setas movem, Enter solta), `role="status"` com uma frase do que acabou de acontecer, e "Recomeçar" discreto como única ficha. Em 390 px a figura principal vem primeiro e o gráfico desce para baixo dela. Molde de gesto: `src/components/fisico-quimica-03-segunda-e-terceira-leis/CarnotMaquina.svelte`; regras de arrasto em `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.
1. **`SolutoSeguraSolvente.svelte` (âncora).** Frasco fechado com líquido, vapor e manômetro. *Gesto:* arrastar partículas de soluto do pote para o líquido e de volta. As de solvente continuam trocando entre líquido e vapor; com soluto, sobra menos vapor e a coluna do manômetro baixa. Ao lado, as três linhas de μ(T): só a do líquido desce, e os dois cruzamentos deslizam. *Previsão:* levar uma seta para cima ou para baixo em "ponto de ebulição" e em "ponto de fusão". *Limite:* até x = 0,2, com aviso de que a escala das linhas foi ampliada.
2. **`DoisLiquidosRaoult.svelte`.** Dois líquidos separados por uma divisória móvel e um êmbolo por cima. Puxar a divisória muda a composição sem mudar o total. Retirada a parede, as moléculas se misturam e o vapor mostra outra proporção: mais do volátil. O ponto anda nas retas p_A, p_B e total. Líquidos genéricos A e B, com pressões escolhidas por nós e isso escrito no popover.
3. **`ParesQueSeAtraem.svelte`.** Em cima, duas moléculas A e B ligadas por uma mola: esticar ou apertar muda β, de −2 a +3. Embaixo, o frasco e a curva ΔmisG. Com β > 2 surgem dois mínimos, o líquido fica turvo e se separa em camadas com as composições calculadas. Um segundo momento, com os pontos reais de acetona e clorofórmio: o aluno gira uma reta presa na origem até tangenciar os primeiros pontos (Henry) e outra até o líquido puro (Raoult).
4. **`GarrafaDeGas.svelte`.** Garrafa com êmbolo, gás em cima e água embaixo. Empurrar aumenta a pressão e as moléculas entram; a marca de "dissolvido" sobe em proporção. Soltar depressa faz nascer bolhas. Duas garrafas lado a lado, CO₂ e O₂, no mesmo êmbolo: a de CO₂ dissolve cerca de 26 vezes mais.
5. **`GeloSalPanela.svelte`.** Um recipiente com termômetro, do gelo à fervura. O aluno puxa o termômetro para aquecer ou esfriar e pinga soluto; a água congela e ferve em temperaturas novas. Trocar o frasco (água, benzeno, cânfora) muda o tamanho do efeito. Soltar um cristal de sal faz duas partículas se separarem. O texto lembra que as fórmulas valem para solução diluída.
6. **`EmpurrarAOsmose.svelte`.** Tubo em U com membrana ao centro. A água atravessa nos dois sentidos, com saldo para a solução, e a coluna sobe. Um êmbolo do lado da solução: empurrar reduz o saldo até zero, e aí a pressão é Π; empurrar mais inverte o fluxo (osmose reversa). Segundo momento: os cinco pontos do PVC e uma reta que o aluno gira e sobe até encaixar; o intercepto vira massa molar.

## Convenções ditas na tela
x é fração molar no líquido; b é molalidade; K_H em kPa kg mol⁻¹ (quanto maior, menos o gás dissolve); atividade a = γx com referência no líquido puro para o solvente; T em kelvin nas fórmulas.

## Questões escritas (passar para o JSON com as dicas)
1. **`arrastar`.** Mesma molalidade, limite ideal, da temperatura de congelamento mais alta para a mais baixa: glicose, NaCl, CaCl₂. *Porque:* uma, duas e três partículas por fórmula. Avisar que sais reais se afastam desse limite.
2. **`slider`.** "Dissolve-se 1,50 g de um soluto não volátil, de massa molar 150 g/mol, em 50,0 g de benzeno. Quanto cai o ponto de fusão?" Resposta 1,02 K; tolerância 0,04; faixa 0 a 5. *Resolução:* b = 0,0100 mol/0,0500 kg = 0,200 mol/kg; ΔT = 5,12 × 0,200.
3. **`multipla`.** "A pressão de vapor de uma mistura fica abaixo da prevista por Raoult. O que isso sugere?"
   - ✔ A e B se atraem mais do que A com A e B com B. *Porque:* presas com mais força, menos moléculas escapam.
   - A e B se repelem. *Porque não:* isso aumentaria a pressão, um desvio positivo.
   - Os líquidos não se misturam. *Porque não:* a separação aparece com desvio positivo forte.
   - O vapor virou líquido e a lei deixou de existir. *Porque não:* há sempre troca entre as fases; o que mudou foi a força entre as moléculas.
4. **`multipla`.** "Na água, por que K_f é maior que K_b?"
   - ✔ Fundir exige muito menos energia que vaporizar. *Porque:* K = RT²M/ΔH, e a queda de ΔH pesa mais que a de T².
   - O soluto congela junto com a água. *Porque não:* a dedução supõe que ele fica fora do sólido.
   - O gelo é menos denso que a água. *Porque não:* a densidade não entra em K_f.
   - O soluto age mais no frio. *Porque não:* o efeito vem da entropia da mistura, nas duas pontas.
5. **`slider`.** "Uma solução com 5,00 g/dm³ de um polímero tem pressão osmótica de 0,310 kPa a 298,15 K. Qual a massa molar, em kg/mol, no limite ideal?" Resposta 40; tolerância 1; faixa 0 a 100. *Resolução:* M = cRT/Π = 5,00 × 8,314 × 298,15/310.

## Regras que valem para todas as cenas
- **Manipular a própria figura.** O aluno arrasta átomos, êmbolos, moléculas ou níveis. Nada de linha de botões nem de fichas dentro do SVG para escolher casos. Ficha só onde não existe gesto natural.
- **O gráfico nunca vem sozinho:** ele acompanha o objeto que está sendo mexido, com o ponto andando junto.
- **Prever antes de ver** com um gesto na figura (levar uma seta, soltar um marcador), sem campo de texto nem `<select>`.
- Teclado (setas e Enter), `descricao`, alvo de 44 px no celular, `prefers-reduced-motion`, claro e escuro, só cores dos tokens.
- Legenda de até 50 palavras; o resto em `EntendaMelhor` e `Termo`. Sem recurso repetido entre as cenas.
- Padrão visual: módulos da Inorgânica. Ler `docs/regras/UX_VISUAL.md` e `docs/regras/ESTILO_ILUSTRACAO.md` antes de desenhar.
- Dados com `fonte` e `"revisao": "ia"`; página com `estado: disponivel`.

## Pronto quando
- Testes do modelo reproduzem as contas de conferência, com um controle plantado (um caso errado que precisa falhar).
- Cada cena conferida no navegador em 1280 px e 390 px, nos dois temas, só pelo teclado e só pelo toque.
- 5 questões novas com `porque` em cada alternativa e dicas em passos; conceitos novos no glossário.
- `npm run testar:curto`, build e `git status` limpos; um commit local. A auditoria de UX fica para o fim do projeto.
