# Roteiro de conferência do Gabriel (módulos 1 a 10)

> **Para que serve:** juntar num lugar só tudo o que espera o seu olho de químico antes de um módulo virar `disponivel`.
> Antes ficava espalhado pelo `DIARIO.md` (módulos 1–6) e pelos relatórios `docs/revisoes/*-visual.md` (módulos 7–10).
> Montado em 11/12/2026. Marque `[x]` ao decidir e escreva a decisão ao lado; eu aplico tudo numa leva só.

## Como achar cada página

- **Miessler, Fischer e Tarr, *Química Inorgânica*, 5ª ed. (pt-BR, Pearson, 2014):** página do PDF = **página impressa + 15**
  (conferido no cap. 10; confira o número no cabeçalho da página). Texto pesquisável: `referencias-texto/outros/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.txt`.
  Para ir direto a uma página: procure `=== p. <página do PDF> (PDF) ===` nesse arquivo (ex.: p. 385 impressa → `=== p. 400 (PDF) ===`).
- **CRC Handbook, 84ª ed.:** PDF local em `referencias/`; as páginas da seção 5 e da 8 são frágeis no OCR (ver itens).
- **"No site"** é o arquivo a abrir no VS Code; a página do navegador é `/inorganica/<slug>/`.
- **Edição em inglês do Miessler:** não temos no acervo. Itens marcados 🇬🇧 precisam dela (Biblioteca da UFSC).

---

## Decisões que valem para vários módulos (comece por aqui)

| ✓ | O que decidir | Onde ver |
|---|---|---|
| [ ARRASTAR ] | **Seletores `<select>` no motor de questões** (`QuestaoInterativa`, usado por todos): trocar por botões ‹ › ou arrastar? | `src/components/questoes/` · ex.: Q05 do módulo 3 |
| [ DEGRADE CONTINUO ] | **Legenda de cor dos mapas:** 6 degraus com valor em cada limite, ou degradê contínuo (a regra pedia contínuo)? | Tabela periódica do módulo 1 |
| [ NOVAS FONTES ADICIONADAS EM REFERENCIAS-TEXTO ] | **Fontes lidas só em tabela secundária** (Cordero 2008, Bondi/Mantina, Clementi–Raimondi 1963, hoje da Wikipédia): conferir nos artigos (acesso UFSC/CAPES) | `src/data/estrutura-atomica*.json` |
| [ sem decisão final ainda ] | **Alternadores "teste"** (raio covalente × van der Waals; Slater × Clementi–Raimondi; 3D × 2D e painel × uma pergunta (simetria); livre × guiado e SVG × 3D (TLV/TOM)): escolher o padrão de cada um | nas páginas dos módulos 1, 3 e 4 |
| [ corrigir ] | **Achados moderados da auditoria** (landmark duplicado, alvos de toque pequenos nos termos e em "Reportar erro") | `docs/revisoes/auditoria-ux.md` |

---

## Módulo 1 — Estrutura atômica (`estrutura-atomica`)

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| [ ] | 🇬🇧 **2s impresso com um fator 2 a mais** (Tab. 2.4). Se o inglês confirmar, registrar em `/correcoes` | Miessler p. 20 | `src/content/inorganica/estrutura-atomica.mdx` (cena da função de onda) |
| [ conferir depois ] | **Penetração 2s × 2p:** qual página citar na frase | Miessler p. 33 e p. 35 | mesmo MDX, cena da distribuição radial |
| [ novem de probabilidade com anel pontilhado (para destacar as camadas/niveis eletrônicos) ] | **Átomo:** camadas como nuvem com anel pontilhado, ou anéis nítidos (mais didático, mas lembra Bohr)? | — | âncora do módulo |
| [ conferir depois ] | Extensão de B/Be para Mg/Al na questão 3 | — | `src/content/questoes/estrutura-atomica-03.json` |
| ✅ [ no celular fica muito grande ainda, tem muito texto (por exemplo: "Sobre esta propriedade (definição, fonte e convenção)" o parênteses desnecessário; ou "Calculada aqui pelas regras de Slater, para o elétron mais externo (maior n). É uma aproximação: compare com Clementi–Raimondi na Calculadora de Slater." - os conceitos poderiam ser explicados no popover em vez de ocupar espaço na janela; e escolher entre van der waals e covalente é desnecessário - manter somente o Covalente.] | Tabela periódica: 18 grupos no desktop; no celular rola para o lado com aviso. Aprovado? | — | âncora, no celular | **Aplicado:** só raio covalente (alternador e linha de vdW removidos), textos encurtados; revisar no celular.
| ✅ [ no modo tamanho na tabela periódica os elementos estão em formato de quadrado arredondado ao invés de círculos (formato de um átomo esférico) deixar o modo cor e valor como principais e o tamanho como secundário ] | Detalhes técnicos: círculo mínimo de H e He no modo "tamanho"; texto técnico no cartão do elemento | — | âncora | **Aplicado:** círculos, ordem Cor · Valor · Tamanho, padrão só cor.

## Módulo 3 — Simetria (`simetria`)

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| ✅ [ existem as duas conformações eclipsada e estrelada, e ja existe um texto explicando isso no fluxograma ] | **Ferroceno:** o CRC dá D₅h; o Miessler dá D₅d para o alternado, e o osmoceno é o D₅h da Tab. 4.4. Como o site conta isso? | Miessler p. 87–88; CRC p. 9-32 | `simetria.mdx` e `src/data/simetria.json` | Já explicado no fluxograma.
| [ manter no módulo e citar Miessler, 5ª ed., cap. 4 (seção de Polaridade, p. 92-94) ] | **Polaridade × grupo de ponto:** sem fonte com página; fica fora até haver uma? (o Atkins do acervo está em `.djvu`) | — | — | **Atenção:** a seção de polaridade do Miessler está no cap. 3, seção 3.3, p. 66–67 (não achei polaridade nas p. 92–94 do cap. 4). A regra grupo de ponto ↔ dipolo segue `[PENDENTE_FONTE]`; o módulo já traz a explicação com 3.3.
| ✅ [ deixar explicito essa dedução e explicar ] | **Raman da água deduzido:** o livro dá as vibrações (2A₁ + B₁) e a regra do Raman, mas não escreve o Raman da H₂O | Miessler p. 102–103, 110, 626 | `simetria.mdx:426` (Entenda melhor da redução) | Já escrito como dedução nossa.
| ✅ [ deixar explicito que foi deduzido e explicar ] | Interpretações nossas: regra do eixo principal pelo S₂ₙ; "CHFClBr é quiral"; "σd divide o ângulo" | — | `simetria.mdx` (fluxograma e cenas de operações) |
| [ buscar molécula desses grupos de pontos ] | Folhas Dₙ e S₂ₙ do fluxograma sem molécula de teste | — | fluxograma | **Pendente:** exige escolher moléculas e desenhá-las.

## Módulo 4 — TLV e TOM (`tlv-e-tom`)

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| [ preferir sempre pelo livro oficial ] | **Convenção do sinal do pz:** o site diz "soma = ligante"; o Miessler (nota III) diz "diferença = ligante". Qual ensinar? | Miessler p. 120 | `tlv-e-tom.mdx` (cena dos OM de p) | **Pendente:** a cena 2D de sobreposição (`SobreposicaoOA.svelte`) ainda usa o sinal do site no pz; os orbitais 3D já seguem o livro. Precisa trocar soma/diferença e conferir no navegador.
| ✅ [ conferir no código qual critério a malha 3D usa (isovalor/fração do máximo ou integral de 90% de probabilidade) e escrever esse critério exato na legenda ] | **Limite das superfícies 3D dos orbitais:** fração do máximo ou 90% de probabilidade? Escrever na legenda | — | âncora 3D |
| ✅ [ manter como paramagnético (1 elétron em pi*) e adicionar nota explicando a população térmica do estado 2Pi_3/2 em temperatura ambiente (vs. 2Pi_1/2 a 0 K) ] | **Magnetismo do NO:** paramagnético pelo estado ²Π do CRC; o ²Π₁/₂ isolado tem momento quase nulo | CRC (estado ²Π) | `tlv-e-tom.mdx` e `src/data/tlv-e-tom*.json` |
| [ revisar as 5 leituras pendentes confrontando diretamente com o texto das p. 135-136 do Miessler ] | **Leituras qualitativas do CO e do HF:** 5 das 10 sem teste | Miessler p. 135–136 | `src/data/tlv-e-tom*.json` | **Pendente:** requer leitura das p. 135–136.
| ✅ [ manter apenas o rótulo de geometria sem desenhar lóbulos d, explicando na legenda a baixa participação real dos orbitais d em elementos representativos ] | **sp³d e sp³d²:** só rótulo de geometria, sem lóbulos d? | — | cena de híbridos |
| ✅ [ manter e deixar explícito na legenda que os esquemas foram construídos a partir das regras de hibridização e ligações sigma/pi do Miessler (p. 127, 159-162) ] | **Eteno e etino** montados pelas regras do livro (o livro não desenha os dois na seção de híbridos) | Miessler p. 71, 77, 127, 159–162, Tab. 8.1 p. 246 | `tlv-e-tom.mdx:104–106` |
| [ buscar e citar as páginas correspondentes no próprio Miessler (cap. 5, ~p. 123-124 para He2+, ~p. 134-136 para NO e ~p. 156-158 / cap. 8 para hipervalência 3c-4e) ] | NO e He₂⁺ sem fonte de livro; hipervalência de PCl₅ e SF₆ por 3c-4e sem fonte | — | `tlv-e-tom.mdx` | **Pendente:** busca das páginas (He₂⁺, NO, 3c-4e) no Miessler.
| ✅ [ ok ] | Ordem dos OM de B₂ a N₂ como padrão do site; NH₃ 106,6° (Miessler) × 106,7° (CRC); nota da p. 128 (O₂⁻) e nota XI da p. 135 | Miessler p. 128, 135 | `tlv-e-tom.mdx` |

## Módulo 5 — Ácidos e bases (`acidos-e-bases`)

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| ✅ [ conferir visualmente no PDF do Miessler (p. 202 e tabelas do cap. 6) e corrigir o E_B do dietilsulfeto para 0,339 (padrão Drago-Wayland), além de validar a coluna do Cl- ] | Conferir na imagem: Tab. 6.13, 6.16, 6.17 (E_B do dietilsulfeto 0,399 × 0,339) e a coluna do Cl⁻ | Miessler p. 202 e tabelas do cap. 6 | `src/data/acidos-e-bases*.json` | **Aplicado:** EB = 0,339; conferir a imagem.
| ✅ [ manter a citação da 84ª ed. do CRC (o rodapé © 2000 é normal para tabelas não alteradas) e buscar os pKa dos ácidos fortes no próprio Miessler (cap. 6, p. 176-182) ou adicionar nota explicando que são valores estimados em meio não aquoso devido ao efeito nivelador da água ] | Edição do CRC (cabeçalho diz 84ª, páginas "© 2000") e pKa de HCl, HBr, HI, HNO₃ (sem fonte) | CRC | mesmo JSON | **Aplicado:** nota do efeito nivelador; pKa de HCl/HBr/HI/HNO₃ seguem `[PENDENTE_FONTE]`.
| ✅ [ manter Cr3+ como ácido duro na Q01 (está correto pela classificação de Pearson) e conferir apenas o número exato da página (200 ou 201) da Tabela 6.14 no PDF do Miessler para o Zn2+ ] | Zn²⁺ na p. 200 ou 201? Cr³⁺ como "duro" na Q01 | Miessler p. 200–201 | `src/content/questoes/acidos-e-bases-01.json` | **Resolvido:** Zn²⁺ está na Tab. 6.15, p. 202.
| ✅ [ autorizado, desde que nao se comercialize ] | Autorizar o pedido de reuso de figuras da UdQ | — | rascunho em `docs/regras/REFERENCIAS.md` | **O e-mail não foi enviado: envio é com você.**

## Módulo 6 — Sólidos iônicos e bandas (`solidos-ionicos`)

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| ✅ [ ajustar levemente o ângulo da câmera/projeção (sair da diagonal isométrica pura) ou reduzir o raio das esferas no modo "rede" para que nenhum íon fique oculto ou sobreposto ] | Célula do NaCl: dois íons se sobrepõem no desenho isométrico. Aceitável? | — | âncora |
| ✅ [ manter a figura e a explicação do par cátion-ânion (Schottky) vs. intersticial (Frenkel), adicionando Shriver & Atkins (ou West) como fonte bibliográfica de estado sólido ] | **Schottky e Frenkel:** o CRC só define "átomo ou íon que sai do lugar"; a figura mostra o par cátion–ânion (sem fonte). Trazer West/Shriver ou deixar? | CRC p. 5-1/5-2 | cena dos defeitos | **Aplicado:** esferas menores; falta só conferir visualmente.
| [ conferir os valores numéricos diretamente nas imagens das páginas do PDF (Miessler p. 223 e 225; CRC p. 5-1/5-2) para corrigir eventuais falhas de OCR ] | Conferir na imagem | Miessler p. 223 e 225; CRC p. 5-1/5-2 | `src/data/solidos-ionicos*.json` | **Pendente:** exige olhar as imagens do PDF.
| ✅ [ aceitar qualquer ordem termodinamicamente válida que feche o ciclo de Hess, exibindo a sequência clássica padrão apenas como exemplo comentado na resolução ] | Q2 (ordem do ciclo de Born–Haber): aceitar só uma ordem ou qualquer ordem válida? | — | `src/content/questoes/solidos-ionicos-02.json` | **Aplicado:** o motor aceita qualquer ordem válida (`respostasEquivalentes`).

## Módulo 7 — Redox (`redox`) · relatório: `docs/revisoes/redox-visual.md`

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| [ ] | A escada `LatimerParaFrost` aparece 3 vezes (N, Mn, Cl); a regra 4 do UX pede não repetir. Trocar as cenas 4 e 5 por tabela/cartão? | — | `redox.mdx` (3 usos) |
| ✅ [ destacar que o dado foi deduzido ] | E° derivados (MnO₂/Mn³⁺ 0,907; ClO⁻/Cl₂ 0,324) na escada sem asterisco | CRC (Tab. 1 e 2) | `src/components/redox/LatimerParaFrost.svelte` |
| ✅ [ nao entendi, encontre outra fonte para a equação de nerst ] | Equação de Nernst citada no "Electrochemical Series" do CRC, que não a traz | CRC PDF 1217–1227 | `src/data/conceitos.json` (`equacao-de-nernst`) |
| ✅ [ nao tenho livro fisico ] | Páginas do CRC todas `[PENDENTE_FONTE]`; provável 8-21. Confirmar no livro físico | CRC seção 8 | `src/data/redox*.json` | **Nota:** sem livro físico: CRC mantido `[PENDENTE_FONTE]`.
| ✅ [ dois conceitos diferentes que podem ser associados a energia, a questão poderia discutir esses dois conceitos e cálculos ] | Q1 pergunta "a mais estável" em vez de "o oxidante mais forte" (contrato). Aceitar? | — | `src/content/questoes/redox-01.json` |
| ✅ [ decida o que diz a fonte mais recente ] | 0,841 V (Tab. 2) como valor preferido para ClO⁻? | CRC Tab. 2 | cena "ph" |

## Módulo 8a — Blocos s e p, grupos 1, 2 e 13 (`blocos-s-e-p-a`) · relatório: `docs/revisoes/blocos-s-e-p-a-visual.md`

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| ✅ [ destacar que isso foi deduzido sem corroboração das fontes consultadas ] | Li "anomalia do 2º período" é classificação nossa (o livro só dá o produto da combustão) | Miessler p. 256 | âncora (contorno do Li) |
| ✅ [ manter as 6 cenas atuais com B < Be ] | 6 cenas em vez de 7; a Q3 virou B < Be. Trocar por uma anomalia do livro (F–F, HF fraco, Be covalente)? | — | `blocos-s-e-p-a.mdx`, Q3 |
| ✅ [ manter equações balanceadas para os produtos majoritários com O2 puro, mas adicionar uma nota explícita quando a reação ocorrer "no ar" (devido à formação paralela de nitretos com N2, como no caso do Li e Mg) ] | Generalização das equações, óxidos balanceados pelo bibliógrafo, combustão "no ar" | Miessler p. 255–256, 260 | `src/data/blocos-s-e-p-a*.json` |
| [ destacar as exceções ] | Q2: "reagir com facilidade = ionizar com facilidade" vale só no grupo 2 (o Li contradiz no grupo 1) | Miessler p. 260, Tab. 8.3 | `src/content/questoes/blocos-s-e-p-a-02.json` |

## Módulo 9 — Coordenação e isomeria (`coordenacao-e-isomeria`) · relatório: `docs/revisoes/coordenacao-e-isomeria-visual.md`

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| ✅ [ padronizar segundo as diretrizes da IUPAC/SBQ para química de coordenação (ligante NH3 = amina, ex: hexa-aminaferro(II)), corrigindo a página para 312 ] | **Grafia de NH₃:** o livro usa "amina" (Tab. 9.2), "amino" (regra 5) e "hexa-aminaferro(II)". Qual o site adota (SBQ?) | Miessler p. 312, 314, 463 | `src/data/coordenacao*.json` (cita p. 311: corrigir para 312) |
| ✅ [ buscar através das novas fontes ] | "niquelato" sem exemplo em nenhuma fonte; "cromato" tem (p. 463) | Miessler p. 314, 463 | `src/lib/nomenclatura.ts` (`METAIS`) | **Aplicado (14/12):** niquelato com exemplo de material de aula (sem página); falta a página impressa.
| ✅ [ buscar a pagina ] | Grupo de ponto nos cartões de geometria sem página | Miessler cap. 4 ou `simetria.json` | `GeometriasPorNC` | **Aplicado:** p. 83 e 88 citadas; demais páginas a conferir.
| ✅ [ nomenclatura de compostos há regras diferentes, busque todas as regras de nomenclatura e destaque as diferenças ] | Parênteses: o livro responde "Dicloroetilenodiaminoplatina(II)"; o modelo dá "dicloro(etilenodiamina)platina(II)" (segue a regra 3 do próprio livro) | Miessler p. 314 × p. 616 | `src/lib/nomenclatura.ts` |

## Módulo 10 — Campo cristalino e campo ligante (`campo-cristalino-e-campo-ligante`) · relatório: `docs/revisoes/campo-cristalino-e-campo-ligante-visual.md`

| ✓ | O que conferir ou decidir | Livro (pág. impressa) | No site |
|---|---|---|---|
| ✅ [ O que a tradução em português diz (p. 385): ao comentar o desdobramento das bandas no espectro UV-Vis causado pela distorção tetragonal, a tradução troca high-spin por "spin baixo" ao mencionar as duas bandas de absorção do \(\text{Cr(II)}\), embora na mesma página liste corretamente o \(\text{Cr(II)}\) de spin alto (\(d^{4}\), \(t_{2g}^{3}e_{g}^{1}\)) entre os exemplos principais de distorção de Jahn-Teller forte (junto com \(\text{Co(II)}\) de spin baixo, \(d^{7}\), e \(\text{Cu(II)}\), \(d^{9}\)  ] | 🇬🇧 **Cr(II) "de spin baixo"** com duas bandas: a mesma página só cita Jahn–Teller forte para o Cr(II) de spin alto. Conferir a frase no inglês (seção do Jahn–Teller, cap. 10) | Miessler p. 385 (PDF 400) | `campo-cristalino-e-campo-ligante.mdx:262` e `src/data/campo-cristalino.json` (exemplos Jahn–Teller) |
| ✅ [ ok ] | **Novos níveis t₁g + t₂u** (modos π) no diagrama do campo ligante | Miessler cap. 10 (GOL π) | `src/components/campo-cristalino/CampoLiganteOM.svelte` |
| ✅ [ ] | Q4: "OH⁻, com mais pares livres e carga negativa, doa π mais que a água" vai além do livro | Miessler p. 380 (nota XIX) | `src/content/questoes/campo-cristalino-e-campo-ligante-04.json` |
| ✅ [ ] | Spin alto: citar p. 363, Tab. 10.5 (p. 364) e nota da Tab. 10.7 (p. 366), não só o parágrafo da p. 365 | Miessler p. 363–366 | Entenda melhor da âncora e da cena `spin` |

---

## Fora dos módulos (laboratório e equipamentos, para o fim)

- [ manter as descrições funcionais das peças e controles baseadas no manual do Spectronic 20 e adicionar uma nota explicativa na bancada 3D justificando o transformador como regulador de tensão da lâmpada (sem necessidade de citação bibliográfica formal) ] Funções das 14 peças e 5 controles do espectrofotômetro (`src/data/equipamentos/espectrofotometro.json`); transformador sem fonte na bancada 3D.
- [ conferir densidades, teores e pictogramas GHS nas FISPQ padrão dos reagentes; citar Inorganic Syntheses (Vol. 5, p. 188) ou Girolami para a síntese e solubilidade em etanol; e sinalizar na legenda que a curva ε(λ) foi digitalizada a partir do artigo original de Barnum (1961) ] Bancada [Co(acac)₃]: densidades e teores (`src/data/lab/co-acac3-bancada.json`), solubilidade em etanol (sem fonte), equação da 2ª etapa, curva ε(λ) lida à mão do Barnum, pictogramas GHS.
- [ manter como documentação técnica interna vinculando os modelos exatos (Spectronic 20 e códigos de vidraria DWK) para rastreabilidade da modelagem 3D ] `docs/moldes/ESPECIFICACOES.md`: manual do Spectronic 20 e catálogo DWK.
- [ ] Bancada A-3 (`/laboratorio/dureza-edta`, `src/data/lab/dureza-edta.json`): olhar no navegador (cor vinho → azul, balão, frascos em fila, bureta de 25 mL); conferir protocolo da Seção 37E / APHA 2340 C (massas, tampão, alíquotas), faixas de classificação da dureza (60/120/180 mg/L), pH de 4,5 sem tampão e 11,6 com excesso (valores didáticos), medidas do balão de 250 mL e pictogramas GHS.
- [ ] Bancada A-4 (`/laboratorio/ferro-fenantrolina`, `src/data/lab/ferro-fenantrolina.json`): olhar no navegador (duas estantes de balões, cor laranja-avermelhada, cubeta indo ao aparelho, as duas retas no gráfico); conferir ε(510 nm) = 1,11×10⁴ (Seção 37N-2), volumes de hidroxilamina/fenantrolina/tampão, pH e tempo de reação, balão de 50 mL (Ø 50 × 130 mm), códigos GHS dos reagentes, forma da banda (gaussiana didática) e as escolhas da simulação (matriz 0,80; 60% Fe³⁺; branco de reagentes A = 0,03; luz espúria 1%).
- [ ] Bancada A-5 (`/laboratorio/clae-analgesicos`, `src/data/lab/clae-analgesicos.json`): olhar no navegador (cromatógrafo de 5 módulos, botão de φ girando e o cromatograma andando, válvula LOAD/INJECT, SPE em 3 toques); conferir o protocolo real (massa, fase móvel, λ de cada composto, volumes do SPE), pKa de paracetamol e cafeína, GHS dos reagentes, retenção/pratos (do modelo do M21, exemplo nosso), o comprimido fictício (250/65/250 mg declarados; verdadeiros 238/63,4/247) e as escolhas da simulação (fatores de resposta, k < 0,5 integra com a frente do solvente, recuperação do SPE 98,5% × 60%, pressão com coluna suja).
- [ ] Bancada A-6a (`/laboratorio/fluoreto-ise`, `src/data/lab/fluoreto-ise.json`): olhar no navegador (béquer sobre a chapa, eletrodo descendo, visor em mV que estabiliza, lupa do cristal, reta se desenhando); conferir Ka do HF, coeficiente k(F⁻/OH⁻), α do F⁻ em γ, receita e μ do TISAB (Seção 37J), tempo de resposta do eletrodo, GHS dos reagentes e as escolhas da simulação (L = −280 mV, eficiência 98,5%, 65% do F⁻ preso ao Al³⁺ sem TISAB, amostra 0,80 mg/L e pH 7,4).
- [ ] Bancada A-6b (`/laboratorio/metais-asv`, `src/data/lab/metais-asv.json`): olhar no navegador (célula com tampa e 3 eletrodos que desce, bolhas de N₂, cilindro com válvula, tela do potenciostato desenhando os picos, lupa da gota de Hg); conferir potenciais de pico (Pb −0,40 V é aproximação do E½; referência Ag/AgCl), protocolo de eletrólito e filme de Hg (Seção 37M), GHS e as escolhas da simulação (amostra 8/15/20 µg/L, sensibilidades, τ de purga 100 s, ruído, padrão misto 2 mg/L, 0,100 mL por adição).
- [ ] Extração ácido-base (`/laboratorio/extracao-acido-base`, `src/data/lab/extracao-acido-base.json`): olhar no navegador (torneira que se arrasta, funil invertido para aliviar o CO₂, camadas, lupa, CCD). Conferir: o amarelo **some** no HCl e volta com o NaOH (o briefing dizia que ia para o béquer 2); a partição usa o log P octanol–água no lugar do acetato de etila; perdas, Rf e limite visível da mancha (4% em mol) são escolhas didáticas; fenol e bicarbonato no cartão da discussão
- [ ] Titulação da glicina (`/laboratorio/titulacao-glicina`, `src/data/lab/titulacao-glicina.json`): olhar no navegador (torneira que se arrasta, curva e carga média, bolha no eletrodo, mancha que se arrasta na fita). Conferir: a correção do pK₁ pelo H⁺ livre (o pH lido no meio do 1º patamar é ≈ 2,47, não 2,34); pI pela média, porque no salto cada gota muda ≈ 1 unidade de pH; terceiro tampão de calibração (10,01); concentrações, ruído e efeito da bolha são escolhas didáticas; eletroforese em papel com tampões de pH 1, 6 e 11 é simplificada; GHS05 e H290 nas soluções diluídas de HCl e NaOH
- [ ] Precipitação e condutividade (`/laboratorio/precipitacao-condutividade`, `src/data/lab/precipitacao-condutividade.json`): olhar no navegador (tubos que se arrastam, lâmpada que apaga em 10,00 mL, lupa que conta os íons, marcador no cruzamento das retas). Conferir: κ é a soma dos íons à diluição infinita, sem desconto pela concentração (no KCl 0,01 mol/L o desconto real é de ≈ 6%); parte do sulfato em excesso vira HSO₄⁻ (pKa₂ 1,99), e por isso a subida é um pouco curva; Ag₂SO₄ não turva nesta diluição (Q < Kps); calibração com KCl acrescentada ao briefing; lâmpada em série, ruído e 0,10 mmol de KCl na célula suja são escolhas didáticas; GHS é da substância pura ou concentrada
- [ ] Cinética enzimática (`/laboratorio/cinetica-enzimatica`, `src/data/lab/cinetica-enzimatica.json`): olhar no navegador (micropipeta que gira ao arrastar, traço de 15 min que deita, fim da reta arrastado para perto do começo, marcador em metade de Vmáx, retas que se cruzam no eixo vertical, lupa dos sítios). **Abrir os documentos originais**, vistos só em trechos de busca: Kₘ 1,5 mmol/L e tampão dietanolamina pH 9,8 (Sigma-Aldrich, P5778) e Kᵢ do fosfato ≈ 1,8 mmol/L (Le-Vinh 2022, *Adv. Therapeutics* 2100219). Conferir: o Skoog (Fund. 8ª ed., Tab. 29.1, p. 901) dá Kₘ 0,1 mmol/L, sem dizer pH nem tampão; Fernley e Walker (1967) descrevem inibição mista com parte competitiva dominante, e o modelo é só competitivo; Vmáx, atividade quase nula em pH 6 e perda de 20% por cubeta fora do frio são escolhas didáticas
- [ ] Calorimetria (`/laboratorio/calorimetria-neutralizacao`, `src/data/lab/calorimetria-neutralizacao.json`): olhar no navegador (botão da chapa, tampa e béquer que se arrastam, copo em corte, reta levada até a mistura, conta montada no desenho, lupa dos íons). Conferir: a constante do copo (30 a 50 J/K), a perda de calor, o atraso da sonda e o ruído são simulados; o ΔH usado é o de diluição infinita (−55,8 kJ/mol), não corrigido para 1 mol/L; ionização do ácido acético −0,41 kJ/mol (CRC-84, p. 1193 do PDF); **o briefing mandava a mistura para a pia, mas sobra ácido (pH ≈ 1,3), e aqui ela vai para a bombona**; GHS é da substância pura ou concentrada
- [ ] Dosagem de proteínas por Bradford (`/laboratorio/dosagem-de-proteinas`, `src/data/lab/dosagem-de-proteinas.json`): olhar no navegador (micropipeta que gira, troca de ponteira, cor que muda ao arrastar o tempo, reta puxada até os padrões, amostra fora da faixa e diluída). Conferir: intensidade e velocidade da cor, cor do branco, resto na ponteira (2 µL) e concentração da amostra são simulados; a amostra é de albumina (o soro da caseína do briefing ficou de fora, porque a BSA daria outro valor); composição do reagente e formas do corante vêm do manual da Bio-Rad; do artigo de Bradford (1976) não há resumo aberto, e a ligação à arginina vem de Compton e Jones (1985); o reagente vai à bombona de ácidos e bases mesmo com um pouco de metanol; GHS é das substâncias puras
- [ ] Crioscopia (`/laboratorio/crioscopia`, `src/data/lab/crioscopia.json`): olhar no navegador (tubo que se arrasta ao gelo e de volta, alça do agitador, pó na parede, duas retas com alças, fração que troca de lado, régua dos três candidatos, lupa com as linhas de μ). Conferir: o desconhecido é a bifenila, com solubilidade em cicloexano da IUPAC (Solubility Data Series 58, p. 169, x = 0,19 a 298 K); o exemplo do dímero (ácido benzoico em benzeno, 242 g/mol) vem do livro do NCERT, classe XII, p. 24–25; ritmo de resfriamento, sobrefusão, ruído, erro fixo da sonda e um quarto do pó na parede são simulados; as duas retas dão M de 1 a 3% acima do real, porque a curva da solução não é reta; ponto do cicloexano 6,7 °C (o CRC-84 dá 6,6); massa molar do fenantreno tirada do antraceno, que tem a mesma fórmula; Triton College usa ácido láurico, e aqui o solvente é cicloexano, como no roteiro da Indiana University East
- [ ] Relógio de iodo: cinética e Arrhenius (`/laboratorio/cinetica-arrhenius`, `src/data/lab/cinetica-arrhenius.json`): olhar no navegador (provetas da receita, botão do banho, béquer A vertido no B, parar no azul, barras de tempo, reta puxada pelas pontas, Eyring, gotas de tiossulfato no resíduo). Conferir: Ea 51,39 e ΔH‡ 48,91 kJ/mol de Ahmed e col. (Pakistan J. Sci. Ind. Res. 1979, 22, 128, Tabela 3); a tabela desse artigo diz k em min⁻¹, mas o valor só bate com a constante de Burns (1965, p. 55) se for lido em s⁻¹, e o site usou a de Burns; efeito salino com √μ/(1+√μ), porque a lei-limite não vale a 0,20 mol/L; atraso da mão, ruído e ritmo do banho são simulados; o cronômetro corre acelerado; destino do resíduo escolhido pelo site.
- [ ] Caseína do leite (`/laboratorio/caseina-do-leite`, `src/data/lab/caseina-do-leite.json`): olhar no navegador (caixa que verte, botão da chapa, palpite na régua de pH, fio e gotas com o leite talhando, lupa das cargas, gelo, Büchner, massa contra 2,72 g, biureto nos dois tubos). Conferir: a curva de sólido contra pH é didática, com máximo em 4,6 (nenhuma tabela pH a pH foi achada; um resumo do AGRIS/FAO fala em mínimo entre 3,75 e 4 para caseinato de sódio); o volume de ácido é simulado (cerca de 13 mL de ácido acético a 5%; o roteiro do Triton College usa 5 mL e gotas); gordura do leite integral, perdas e água do sólido molhado são escolhas do site; o soro ir para a pia depende da norma de cada laboratório.
- [ ] Recristalização da acetanilida (`/laboratorio/recristalizacao-acetanilida`, `src/data/lab/recristalizacao-acetanilida.json`): olhar no navegador (fio de água com a curva ao lado, frasco que sai da chapa e volta, transbordo com o carvão, funil quente ou frio, raspar o vidro, gelo, Büchner, balança, duas faixas de fusão, barra de cada grama). Conferir: só dois valores de solubilidade têm fonte (0,52 g/100 mL a 20 °C, CRC; 5,50 a 100 °C, UC Santa Cruz), e a curva entre eles é ilustrativa; o roteiro da UC Santa Cruz dá 0,53 a 0 °C, quase igual ao valor de 20 °C, e por isso a conta para em 20 °C mesmo com o gelo; o bruto ter 4,75 g de acetanilida em 5,0 g, as perdas e o efeito de cada erro na fusão são escolhas do site; na bancada, a solução nunca cristaliza sozinha ao esfriar devagar, para mostrar a raspagem; destino da água-mãe escolhido pelo site.
