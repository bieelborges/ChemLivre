# Contrato do módulo 6: Sólidos iônicos e teoria de bandas (`solidos-ionicos`)

> Rascunho do Claude principal (10/12/2026), **para o Gabriel aprovar antes de qualquer agente começar**. Formato "visual primeiro" (`formato: visual`),
> mesmo fluxo enxuto do módulo 5 (um módulo por vez, Sonnet nos agentes de texto, um revisor só). Família de cor: **Sólidos (amarelo)**.
> Regras do Gabriel valem para tudo: nada de formulário, ficha de item em popover (`CartaoItem`), critérios combináveis, cor em faixa total, legenda em espectro.

## 0. Onde estão as fontes (já conferido, não precisa procurar de novo)
- **Miessler 5ª ed., cap. 7 "Estado sólido cristalino", p. 213–244** (página impressa = PDF − 15; verificado: PDF 228 = p. 213). Seções:
  7.1 fórmulas e estruturas (213–222) · 7.2 termodinâmica, **energia de rede e Madelung** (223–227) · 7.3 **orbitais moleculares e bandas** (227–234) ·
  7.5 ligação em cristais iônicos (236) · **7.6 imperfeições** (237) · 7.7 silicatos (238, fora do escopo). Supercondutividade (7.4): fora.
  Busca: `grep -n "7.2.1 Energia de rede\|7.3 Orbitais moleculares\|7.6 Imperfeições" "referencias-texto/<arquivo do Miessler>"`.
- **CRC 84ª ed.**: "Lattice Energies" (Jenkins e Roobottom, PDF 1965, `referencias-texto/autorais e UFSC__crc handbook.txt`, linha ≈ 159448): valores de U_POT (calculado) e U_BFHC (ciclo de Born–Fajans–Haber), com os dados de entrada. Entalpias de formação, de sublimação, EI e AE: seção 5 do mesmo CRC.
- **Não precisa de PDF novo**: nada deste módulo exige OCR. Shriver e West não estão no acervo; fora do contrato.
- Aulas do Gabriel (`autorais e UFSC__AULAS …`) servem só de **ordem dos tópicos**, nunca de texto.

## 1. Dados (`bibliografo`)
- `src/data/solidos-ionicos.json`, cada entrada com `fonte` (livro + página impressa) e `"revisao": "ia"`; sem página → `[PENDENTE_FONTE]`.
- `estruturas`: NaCl, CsCl, ZnS (blenda e wurtzita), CaF₂, TiO₂ (rutilo) e perovskita só se o Miessler a trouxer em 7.1.3. Por estrutura: posições fracionárias dos íons na célula, N.C. de cada íon, Z (fórmulas por célula), relação de raio (Miessler p. 222). **Posições e Z vêm da geometria da própria estrutura (conferidas pelo Miessler), não de banco externo**: dispensa Crystallography Open Database.
- `born_haber`: para 2 ou 3 sais (NaCl obrigatório; MgO ou CaF₂ opcional): ΔH_f, sublimação, dissociação, EI, AE, U_BFHC do CRC. **Cada valor com página**; o teste confere que a soma do ciclo fecha com o U_BFHC do CRC dentro da tolerância declarada.
- `energia_de_rede`: Madelung por estrutura (Miessler p. 224–225), raio iônico (Shannon, via Miessler). Equação de Born–Landé/Born–Mayer **só com o expoente n da tabela do livro**.
- `defeitos`: definição de Schottky, Frenkel, centros de cor e não estequiometria, com página (Miessler p. 237) e um exemplo por tipo.

## 2. Modelo puro (`construtor-de-ancora`)
- `src/lib/solidos-ionicos.ts` + `.test.ts`:
  - `contagemNaCelula(estrutura)` → cada íon com a fração que pertence à célula (vértice ⅛, aresta ¼, face ½, interior 1) e a fórmula resultante. **Teste: reproduz o Z do Miessler e a fórmula (NaCl 4:4, CsCl 1:1, CaF₂ 4:8, ZnS 4:4).**
  - `cicloBornHaber(sal)` → etapas em ordem, com o ΔH de cada uma; fecha com U_BFHC.
  - `bandasDeHuckel(N)` → autovalores analíticos da cadeia linear, E_k = α + 2β cos(kπ/(N+1)); largura da banda → 4|β| quando N cresce. Sem valor inventado: a unidade é β.
  - `classeDoSolido(lacuna)` → condutor / semicondutor / isolante pela lacuna (Miessler p. 227–230); **a lacuna só vem de valor com fonte** (Si, Ge, C diamante, se o livro trouxer).
- Controle plantado: trocar uma fração (⅛ → ¼) ou um sinal do ciclo deve reprovar um teste.

## 3. Componentes (reaproveitam o que já existe)
- **Âncora `CelulaExplodida.svelte`**: a célula se abre e o aluno toca em cada tipo de posição (vértice, aresta, face, interior) para ver a fração; soma até chegar à fórmula. Alternativa: setas. 3D simplificado em SVG isométrico (versão leve é a principal; Three só se sobrar orçamento, e carregado no clique). Cartão por íon com raio, N.C. e Madelung via `CartaoItem`.
- `BornHaber.svelte`: diagrama de energia montado passo a passo (o aluno escolhe a próxima etapa, a escada cresce); reaproveita `DiagramaEnergia.svelte` e `GraficoSVG.svelte`.
- `BandasDeOrbitais.svelte`: botões ‹ › para N (1, 2, 4, 8, 16, 32…) e os níveis se juntam em banda; marca o nível de Fermi e mostra condutor/isolante pela ocupação. Reaproveita `DiagramaEnergia`.
- `DefeitosEmCristal.svelte`: animação 2D de Schottky e Frenkel (SVG leve, em loop curto, com pausa).
- Tudo com `descricao`, teclado e versão leve; **sem `<select>`**, sem campo de digitar.

## 4. Texto (`redator-de-modulo`)
Cenas (≈ 8), legenda ≤ 50 palavras: (1) âncora célula unitária explodida · (2) NaCl, CsCl, ZnS, CaF₂: empacotamento e buracos · (3) relação de raio e seus limites · (4) energia de rede e Madelung · (5) ciclo de Born–Haber · (6) solubilidade e HSAB (ponte com o módulo 5) · (7) de orbitais a bandas · (8) condutor, semicondutor, isolante e defeitos.
Convenções a declarar na tela: energia de rede como **energia liberada ao formar o sólido** (ou a do processo inverso: dizer qual); relação de raio como **regra aproximada**; raios de Shannon, com a coordenação.
Conceitos novos no glossário (≈ 10): célula unitária, número de coordenação, constante de Madelung, energia de rede, ciclo de Born–Haber, banda de valência, banda de condução, lacuna, defeito de Schottky, defeito de Frenkel. Reaproveitar os de `conceitos.json` (ex.: HSAB, orbital molecular, raio iônico).

## 5. Questões (`banco-de-questoes`, 5, enunciados novos)
(1) arrastar: contar a fração de cada posição e obter a fórmula · (2) ordenar etapas do ciclo de Born–Haber · (3) slider/leitura: com N crescente, o que acontece com a largura da banda · (4) múltipla: Schottky × Frenkel (qual aparece em AgBr, qual em NaCl) · (5) múltipla: condutor × semicondutor × isolante pela ocupação das bandas. Questões 1, 3, 4, 5 **não dependem de número de livro** (só de contagem e de conceito): são as indicadas para rascunho externo (ver `docs/briefings/solidos-ionicos-questoes.md`).

## 6. Decisões (aprovadas em 10/12/2026: "seguir com sugestões", ou seja, o primeiro item de cada)
1. **Estruturas no plano:** NaCl, CsCl, ZnS e CaF₂ (as quatro do Miessler 7.1.2) + rutilo só em "Entenda melhor"? *(recomendado; perovskita e silicatos ficam para depois)* · ou incluir a perovskita.
2. **Célula explodida:** SVG isométrico leve, sem Three *(recomendado, mais barato e funciona no celular)* · ou 3D com Three.js carregado no clique.
3. **Born–Haber:** só NaCl completo + um sal de carga 2+ (MgO ou CaF₂) *(recomendado)* · ou três sais.
4. **Semicondutores (dopagem n/p, diodos, pontos quânticos):** só uma frase e "Entenda melhor" *(recomendado)* · ou cena própria.
5. **Fonte única:** Miessler + CRC (+ Shannon citado pelo Miessler) *(recomendado)*; Shriver e West não estão no acervo.

## 7. Custo planejado
Ordem e modelos: `bibliografo` (Sonnet, busca no texto indexado) → em paralelo `redator-de-modulo` (Sonnet), `construtor-de-ancora` (modelo grande só no modelo puro e na âncora; as demais figuras em Sonnet) e `banco-de-questoes` (Sonnet; questões 2 pode vir do rascunho externo) → **um** `revisor-de-fontes` no fim → correções numa mensagem só. Sem curadores separados. Alvo: ≈ o mesmo custo do módulo 5.
**Economia extra:** nenhum agente abre PDF (tudo está em `referencias-texto/`); o bibliografo recebe as linhas do grep acima prontas; o rascunho das questões 1, 3, 4 e 5 e dos textos de "Entenda melhor" pode ir ao modelo externo.
