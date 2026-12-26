# Contrato do módulo 9: Compostos de coordenação e isomeria (`coordenacao-e-isomeria`)

> Escrito em 10/12/2026. Plano: `docs/arquivo/planos/inorganica-modulos-5-a-10-plano.md` (módulo 9 é o mais caro da rodada: 3D/projeção de isômeros). Família de cor **Coordenação (rosa)**. Formato `visual`.
> Valem `docs/regras/UX_VISUAL.md` e as **12 regras de acessibilidade** (ver `docs/contratos/redox-contrato.md`, cabeçalho). Rodar `node ferramentas/auditar-ux.mjs coordenacao` no fim. **Regra de UX das figuras: z na vertical, x na horizontal.**

## 0. Fontes já localizadas
- **Miessler 5ª ed., cap. 9** (página impressa = PDF − 15; texto: `referencias-texto/outros/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.txt`): 9.1 histórico e Werner; **9.2 Nomenclatura (p. 311–314)**, linhas ≈ 24005–24340; **9.3 Isomerismo (p. 315–330)**: estereoisômeros, tetracoordenados, hexacoordenados, quiralidade Δ/Λ, isomerismo de ligação, de ionização, de hidratação, de coordenação, linhas ≈ 24341–25900; **9.4 números de coordenação e geometrias (p. 330–340)**, 9.4.4 (NC 6) linha ≈ 25904; ligantes comuns (tabela de ligantes, nomes e dentição).
- **IUPAC**: `referencias-texto/colegas:externo__arquivos universidade da quimica (UdQ)__IUPAC Artigo Nomenclatura Inorgânica.txt` (artigo curto, 701 linhas) e `...IUPAC Blue Book.txt` (orgânica; **não serve** para este módulo). O **Red Book completo não está no acervo**: regras de nomenclatura só do Miessler + artigo IUPAC, com página; o resto `[PENDENTE_FONTE]`.
- Apoio de ordem de tópicos: `autorais e UFSC__AULAS 25 E 26 TCC E ISOMERIA`, `autorais e UFSC__10.03__Isomerism.txt`, `QC - Histórico dos Compostos de Coordenação` (nunca copiar texto). Já existe `src/data/simetria.json` com grupos de ponto (ligar cada isômero ao seu grupo de ponto quando houver).

## 1. Dados (`bibliografo`): `src/data/coordenacao.json`
- `geometrias`: por número de coordenação (2 a 6; 7 e 8 só citados) nome, arranjo, ângulos ideais, exemplos do livro, página. Coordenadas **idealizadas** (octaedro: ±x, ±y, ±z; tetraedro; quadrado plano; bipirâmide trigonal) são geometria, não dado de fonte: marcar "idealizada" e a tela avisa.
- `ligantes`: nome como ligante (aqua, amin, cloro, ciano, carbonil, nitrito-κN/κO, oxalato, etilenodiamina, acetilacetonato…), fórmula, carga, dentição, átomo doador, nome do ânion no complexo; cada um com página.
- `nomenclatura`: regras como lista (ordem alfabética dos ligantes, prefixos di/tri e bis/tris, "-ato" para complexo aniônico, nome latino do metal em complexos aniônicos, estado de oxidação em romano, cátion antes do ânion) **cada regra com página** e 2 a 3 exemplos do livro.
- `isomeria`: tipos (geométrica cis/trans, fac/mer, óptica Δ/Λ, ionização, hidratação, ligação, coordenação) com exemplo do livro e página; **contagens de estereoisômeros do livro** (MA₄B₂ = 2, MA₃B₃ = 2, MA₂B₂C₂ = 6 contando o par quiral, MABCDEF = 30, M(AA)₃ = 2): só as que o livro traz, com página, para o teste do modelo.

## 2. Modelo puro (`construtor-de-ancora`): `src/lib/isomeria.ts` e `src/lib/nomenclatura.ts` + testes
- `isomeria.ts`: enumera os **estereoisômeros de um octaedro** dados 6 sítios com rótulos (e quelantes que ocupam pares cis), por permutações módulo o grupo de rotações do octaedro (24 operações), separando **diastereoisômeros** e **pares enantioméricos** (compara com a imagem especular). API sugerida: `isomeros('MA2B2C2')`, `ehQuiral(arranjo)`, `grupoDePontoAproximado(arranjo)` (só quando o `simetria.json` tiver o grupo). **Testes contra os números do livro** (MA₄B₂ = 2; MA₃B₃ = 2; MA₂B₂C₂ = 6 com um par quiral; MABCDEF = 30; M(AA)₃ = 2 enantiômeros) e **controle plantado** (trocar uma rotação do grupo deve reprovar a contagem).
- `nomenclatura.ts`: `nomeDoComplexo({metal, estadoDeOxidacao, ligantes, carga})` aplica as regras do JSON (ordem alfabética sem contar prefixo, bis/tris para nomes compostos, -ato, romano); testes com os exemplos do livro/IUPAC e um controle plantado (embaralhar a ordem alfabética reprova).

## 3. Componentes, em `src/components/coordenacao/` (sem 3Dmol; sem Three; SVG próprio com projeção e rotação)
- **Âncora `IsomerosLadoALado.svelte`** (`descricao`; prop `formula?` "MA4B2" | "MA3B3" | "M(AA)3" | "MA2B2C2"): o aluno escolhe a fórmula (botões), o recurso mostra os isômeros calculados pelo modelo em **dois painéis girantes** (botões ‹ › de giro em degraus de 30°, setas do teclado, z na vertical), e o teste **"são sobreponíveis?"**: gira um dos isômeros até tentar coincidir e responde (sim/não); o recurso confere com o modelo; cartão colado a cada ligante (nome, carga, dentição). Sem arrastar obrigatório; **celular: um isômero por vez com botão "trocar"**.
- `ConstrutorDeNomes.svelte`: o aluno monta o complexo com **peças** (metal e estado de oxidação por botões, ligantes por botões de lista) e o **nome se escreve sozinho, regra por regra** (cada regra destaca a parte do nome); sem campo de digitar.
- `GeometriasPorNC.svelte`: cartões enxutos (NC 2 a 6) com a figura em projeção e o exemplo; não repete a âncora.
- `TiposDeIsomeria.svelte`: mapa (árvore) estrutural × estereoisomeria com um exemplo por folha em cartão (ionização, hidratação, ligação, coordenação, geométrica, óptica).

## 4. Texto (`redator-de-modulo`): `src/content/inorganica/coordenacao-e-isomeria.mdx` (esboço já existe)
≈ 7 cenas: (1) âncora isômeros lado a lado · (2) geometrias por número de coordenação · (3) ligantes e quelatos (dentição) · (4) nomenclatura: construtor · (5) isomeria estrutural (ionização, hidratação, ligação, coordenação) · (6) estereoisomeria: cis/trans, fac/mer · (7) quiralidade Δ/Λ. Conceitos novos (≈ 12): número de coordenação, ligante, quelato, dentição, ligante ambidentado, isomeria geométrica, fac/mer, enantiômero, Δ/Λ, isomeria de ionização/hidratação/ligação, esfera de coordenação. Werner em **uma** frase em "Entenda melhor" com página. Convenções declaradas: geometrias idealizadas; nome pela IUPAC (Miessler 5ª ed.), com a regra "ordem alfabética ignora prefixos". `estado: em-breve`.

## 5. Questões (`banco-de-questoes`, 5): (1) nomear [Co(NH₃)₅Cl]²⁺ ou semelhante com peças (arrastar), (2) contar isômeros de MA₂B₄/MA₃B₃ (múltipla), (3) fac × mer (múltipla), (4) Δ/Λ de [M(AA)₃] e sobreponibilidade (múltipla), (5) ligante ambidentado e isomeria de ligação (múltipla). Todos os nomes e contagens vêm do JSON/modelo.

## 6. Limites e riscos
Red Book completo ausente: nomenclatura só do que o Miessler traz; regras de casos raros (ligantes em ponte, organometálicos) ficam fora e dizem "pendente". 3D rigoroso é caro: **ficar em SVG com projeção**; se o resultado não ficar legível, relatar antes de partir para Three. Modelo ocupa a parte de maior risco de erro (contagem de isômeros): o revisor reconta por força bruta.

## 7. Custo planejado
Bibliógrafo (Sonnet) → roteirista (Sonnet) ‖ âncora (**modelo grande, orçamento folgado**; é o módulo mais pesado) ‖ questões (Sonnet) → **um** revisor → correções numa só mensagem → auditor. Alvo ≈ 2 do módulo 5.
