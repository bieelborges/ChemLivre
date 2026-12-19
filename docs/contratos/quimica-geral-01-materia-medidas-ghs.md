# Contrato do módulo 1 (Química Geral): Escalas da Matéria, Medidas e Segurança GHS (`materia-medidas-e-seguranca`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até a abertura da coleção `quimica-geral`. Família de cor: `[definir com o Gabriel na abertura da coleção; não usar destaque como cor de área]`. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Plano: `docs/planos/PLANO_QUIMICA_GERAL.md`, módulo 1.

## 0. Fontes já localizadas
- **Russell-Vol1** (*Química Geral*, Vol. 1, trad. D. Guimarães): Cap. 1 (p. 16–66: Seção 1.2 método científico, p. 19–22; Seção 1.3 matéria, substâncias puras, elementos, compostos, fases e misturas, p. 22–28; Seção 1.4 transformações físicas/químicas, leis ponderais e Exs. 1.1–1.2, p. 29–31; Seção 1.5 energia e escalas de temperatura, p. 32–35; Seção 1.6 exatidão × precisão Fig. 1.7 p. 37, algarismos significativos e arredondamento, p. 38–43; Seção 1.7 SI e prefixos Tabs. 1.3–1.5, p. 43–46; Seção 1.8 análise dimensional e densidade, p. 46–55).
- **Brady-Vol1** (*Química Geral*, Vol. 1, 2ª ed., LTC): Cap. 1 (p. 1–34: unidades SI e prefixos Tabs. 1.1–1.2 p. 9–10; propriedades intensivas/extensivas e densidade p. 15–17, Ex. 1.6 barra de alumínio `14,2 g / 5,26 cm³ = 2,70 g cm⁻³` p. 16, Ex. 1.7 cobre `3,14 g / 8,96 g cm⁻³` p. 16).
- **CRC-84** (*CRC Handbook*, 84ª ed.): constantes e definições SI de base; **GHS / ABNT NBR 14725** (9 pictogramas de perigo, palavras de advertência e classes de incompatibilidade/descarte): `[PENDENTE_FONTE]` (normas externas não extraídas em `referencias-texto/`).
- Escopo e pontes na plataforma: pictogramas previstos em `docs/arquivo/LABORATORIO.md` (p. 168 e 248); ponte direta para Analítica M1 (`<Termo id="exatidao-e-precisao">`, `<Termo id="erro-sistematico">`, `<Termo id="erro-aleatorio">`).

## 1. Dados: `src/data/quimica-geral-01-materia-medidas-ghs.json`
- `niveis_johnstone`: 6 sistemas exemplares (água pura, liga latão $\text{Cu/Zn}$, solução aquosa de $\text{NaCl}$, suspensão areia/água, gelo + água líquida, mistura gasosa $\text{N}_2/\text{O}_2$), cada um com descrição macroscópica, arranjo submicroscópico de partículas (tipo, espaçamento, organização), fórmula/simbologia química, número de fases e classificação (substância simples, composta, mistura homogênea ou heterogênea).
- `prefixos_si`: tabela de múltiplos e submúltiplos ($\text{T}, \text{G}, \text{M}, \text{k}, \text{d}, \text{c}, \text{m}, \mu, \text{n}, \text{p}$) com fator em potência de 10 e exemplo químico real (Russell-Vol1 Tab. 1.5, p. 46; Brady-Vol1 Tab. 1.2, p. 9).
- `vidrarias_e_instrumentos`: proveta ($\pm 0{,}5\text{ mL}$), bureta ($\pm 0{,}05\text{ mL}$), pipeta volumétrica ($\pm 0{,}02\text{ mL}$), balança analítica ($\pm 0{,}0001\text{ g}$), com tolerâncias normativas marcadas `[PENDENTE_FONTE]` até conferência ISO 385/648/4788.
- `densidades_referencia`: sólidos e líquidos comuns ($\text{Al}$, $\text{Cu}$, $\text{H}_2\text{O}$ a $20\,^\circ\text{C}$, etanol, diclorometano) em $\text{g cm}^{-3}$ e $\text{kg m}^{-3}$ (Brady-Vol1 p. 16; demais valores via CRC-84 `[PENDENTE_FONTE]` se não conferidos no arquivo).
- `pictogramas_ghs`: os 9 pictogramas do GHS (identificador, nome em pt-BR, classe de perigo associada, exemplos de reagentes de 1º ano e regra de segregação de resíduos; códigos H/P oficiais marcados `[PENDENTE_FONTE]`).
- Toda entrada leva `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/quimica-geral-01-materia-medidas-ghs.ts` + `.test.ts`
- `contarAlgarismosSignificativos(valorTexto: string)` → `{ significativos: number; casasDecimais: number; notacaoCientifica: string }` (regras de zeros à esquerda vs zeros à direita com e sem vírgula decimal, Russell-Vol1 p. 38–40).
- `arredondarOperacao(operacao: 'soma' | 'subtracao' | 'multiplicacao' | 'divisao', valoresTexto: string[])` → `{ resultadoExato: number; resultadoFormatado: string; significativos: number; casasDecimais: number }` (menor número de casas decimais na soma/subtração; menor número de algarismos significativos na multiplicação/divisão).
- `converterUnidadeDimensional(valor: number, unidadeOrigem: string, unidadeDestino: string)` → `{ valorConvertido: number; fatorAplicado: number; unidadeSI: string }` (inclui temperatura $\text{K} \leftrightarrow \,^\circ\text{C}$, volume $\text{cm}^3 \leftrightarrow \text{mL} \leftrightarrow \text{dm}^3 \leftrightarrow \text{L} \leftrightarrow \text{m}^3$ e densidade $\text{g cm}^{-3} \leftrightarrow \text{kg m}^{-3}$).
- `calcularDensidadeOuVolume(params: { massa_g?: number; volume_cm3?: number; densidade_g_cm3?: number })` → resolve a variável ausente com validação física estrita ($m > 0, V > 0, d > 0$).
- `avaliarSegregacaoResiduo(reagenteA: string, reagenteB: string, frasco: string)` → `{ compativel: boolean; risco: string; orientacao: string }` (impede descarte em pia e mistura de incompatíveis, ex.: solvente clorado com não-clorado ou oxidante com inflamável).
- Casos de teste Vitest: reprodução do Ex. 1.6 de Brady-Vol1 ($14{,}2\text{ g} / 5{,}26\text{ cm}^3 = 2{,}70\text{ g cm}^{-3}$, p. 16), casos de zeros significativos (`"0,00450"` → 3 algarismos; `"2,700"` → 4 algarismos), propagação de casas decimais em soma (`12,4 + 0,58 = 13,0`), e **controle plantado** (misturar resíduo ácido oxidante em frasco de solventes orgânicos inflamáveis deve retornar `compativel: false`, e volume negativo deve lançar erro).

## 3. Componentes, em `src/components/quimica-geral-01-materia-medidas-ghs/`
- **Âncora `ExploradorJohnstoneEGhs.svelte`**: módulo interativo em 2 abas integradas no topo. Na aba *3 Dimensões da Matéria*, o aluno seleciona um sistema (água pura, salmoura, gelo+água, latão, suspensão) e ajusta o zoom contínuo entre o frasco macroscópico, o modelo submicroscópico de partículas e a representação simbólica ($\text{H}_2\text{O}(l)$, $\text{Na}^+(aq)+\text{Cl}^-(aq)$), observando a contagem de fases e componentes. Na aba *Estação de Medida e GHS*, lê um menisco ampliado (com slider de ângulo de visão para evidenciar erro de paralaxe) registrando o valor com o algarismo duvidoso correto e associa reagentes ao pictograma GHS e ao frasco de resíduo adequado.
- `ReguaDeAlgarismosEDimensao.svelte`: painel enxuto em SVG que destaca o dígito incerto na leitura de proveta × bureta × balança analítica e mostra a conversão cúbica $1\text{ dm}^3 = 10^3\text{ cm}^3$ em blocos espaciais (evitando o erro comum de multiplicar por $10$ em vez de $10^3$).
- `MapaPictogramasGhs.svelte`: grade horizontal responsiva dos 9 losangos GHS (vermelho/preto/branco limpo, sem brilho decorativo); clicar ou focar abre popover colado ao item com classe de perigo, EPI obrigatório e regra de descarte.
- Todos operáveis por teclado (`Tab`/setas/Enter), com `descricao` obrigatória e empilhamento em `390 px`.

## 4. Texto (`src/content/quimica-geral/materia-medidas-e-seguranca.mdx`)
- 6 cenas (legenda visível ≤ 50 palavras por cena; texto detalhado e referências em `<EntendaMelhor>`):
  1. (âncora) O triângulo de Johnstone: macroscópico, submicroscópico e simbólico na classificação de substâncias puras e misturas.
  2. Fases, transformações físicas × químicas e propriedades intensivas × extensivas (densidade como razão invariante).
  3. O Sistema Internacional (SI), prefixos métricos e análise dimensional em unidades elevadas ao cubo.
  4. Incerteza instrumental, leitura de menisco e algarismos significativos na bancada (ponte com `<Termo id="exatidao-e-precisao">` e `<Termo id="erro-sistematico">`).
  5. Rotulagem química internacional: os 9 pictogramas GHS, palavras de advertência e ficha de dados de segurança.
  6. Prevenção de incompatibilidades e segregação de resíduos químicos (aquosos ácidos/básicos, metais pesados, orgânicos clorados × não clorados).
- Conceitos novos (8): `substancia-pura-e-mistura`, `niveis-de-johnstone`, `sistema-internacional-unidades`, `algarismos-significativos`, `analise-dimensional`, `densidade`, `pictogramas-ghs`, `segregacao-de-residuos`.

## 5. Questões (5, em `src/content/questoes/materia-medidas-e-seguranca-01..05.json`)
> Todas com enunciados, dados e alternativas 100% inéditos e campo `"porque"` explicando cada alternativa (certa e erradas):
1. **`arrastar`**: classificar 4 sistemas reais (ar filtrado seco, suspensão de $\text{BaSO}_4$ em água, fio de cobre eletrolítico, mistura água + gelo a $0\,^\circ\text{C}$) quanto a substância pura simples, substância pura composta, mistura homogênea ou mistura heterogênea (feedback com `porque` por par).
2. **`slider`**: ajustar o registro da leitura de um menisco em bureta graduada a cada $0{,}1\text{ mL}$ (entre $18{,}3\text{ mL}$ e $18{,}4\text{ mL}$, fundo do menisco no terceiro décimo acima de $18{,}3$) para expressar o volume com o número correto de algarismos significativos ($18{,}33\text{ mL}$), explicando o `porque` da casa estimada.
3. **`multipla`** (inédita — cálculo dimensional + algarismos significativos): uma liga experimental de densidade $7{,}85\text{ g cm}^{-3}$ tem volume medido de $12{,}4\text{ cm}^3$ por deslocamento de líquido em proveta; pede-se a massa em quilogramas respeitando os algarismos significativos.
   - `A)` $0{,}09734\text{ kg}$ — *porque* (errada): manteve 4 algarismos significativos, ignorando que ambos os fatores experimentais ($7{,}85$ e $12{,}4$) limitam o resultado a 3 algarismos significativos.
   - `B)` $0{,}0973\text{ kg}$ — *porque* (certa): $7{,}85 \times 12{,}4 = 97{,}34\text{ g} = 0{,}09734\text{ kg}$; arredondando para 3 algarismos significativos (os zeros à esquerda não contam) obtém-se $0{,}0973\text{ kg}$.
   - `C)` $0{,}10\text{ kg}$ — *porque* (errada): arredondou para apenas 2 algarismos significativos, descartando um dígito confiável da medida.
   - `D)` $97{,}3\text{ kg}$ — *porque* (errada): aplicou os algarismos significativos corretos, mas omitiu a conversão de gramas para quilogramas ($1\text{ kg} = 10^3\text{ g}$).
4. **`multipla`** (inédita — segurança GHS e descarte): ao finalizar uma prática envolvendo diclorometano ($\text{CH}_2\text{Cl}_2$, solvente organoclorado volátil) e solução residual contendo íons $\text{Cu}^{2+}$ e ácido nítrico diluído, qual procedimento atende às regras de segregação e GHS?
   - `A)` Reunir tudo no frasco de resíduos orgânicos não halogenados para reduzir o volume de descarte — *porque* (errada): solventes clorados exigem incineração específica (risco de formação de $\text{HCl}$/dioxinas) e não devem ser misturados a solventes não halogenados nem a soluções aquosas oxidantes.
   - `B)` Descartar a fase aquosa ácida de cobre na pia com água corrente em excesso e evaporar o diclorometano na bancada aberta — *porque* (errada): metais pesados ($\text{Cu}^{2+}$) são ecotóxicos e proibidos na rede de esgoto, e vapores de $\text{CH}_2\text{Cl}_2$ exigem manipulação exclusiva em capela de exaustão.
   - `C)` Segregar o $\text{CH}_2\text{Cl}_2$ no frasco de resíduos orgânicos halogenados (na capela) e encaminhar a solução ácida de $\text{Cu}^{2+}$ ao frasco de metais pesados aquosos — *porque* (certa): separa resíduos incompatíveis segundo classe química e perigo GHS, evitando toxicidade aquática na pia e exposição inalatória fora da capela.
   - `D)` Neutralizar a mistura inteira com $\text{NaOH}$ sólido dentro do frasco de vidro fechado — *porque* (errada): neutralização em recipiente fechado libera calor e pode gerar sobrepressão ou volatilização brusca do $\text{CH}_2\text{Cl}_2$.
5. **`diagrama`**: completar um fluxograma de identificação de grandeza e unidade no SI associando uma amostra líquida imiscível (densidade $1{,}60\text{ g cm}^{-3} = 1{,}60 \times 10^3\text{ kg m}^{-3}$) à camada inferior sob água ($0{,}998\text{ g cm}^{-3}$) e indicando o impacto da temperatura sobre a densidade.

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Fonte oficial do GHS / ABNT NBR 14725:** aprovar a inserção de referência normativa oficial (UN GHS Purple Book ou ABNT NBR 14725 vigente) antes de preencher códigos H/P detalhados no JSON (atualmente marcados `[PENDENTE_FONTE]`). **Recomendo aprovar.**
2. **Convenção de algarismos significativos em constantes e fatores exatos:** declarar na tela que fatores de definição do SI (como $1\text{ kg} = 1000\text{ g}$ exato) têm precisão infinita e não reduzem os algarismos significativos do cálculo. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio (SVGs reativos 2D + leitura de menisco + grade GHS; nenhuma cena 3D exigida).
