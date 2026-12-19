# Contrato do módulo 15: Lantanídeos e actinídeos (`lantanideos-e-actinideos`)

> Escrito em 10/12/2026, **sem construção** (aval do Gabriel por módulo). Família **Elementos (laranja)**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Esboço já existe: `src/content/inorganica/lantanideos-e-actinideos.mdx`. Plano: `PLANO_MODULOS.md`, módulo 15.

## 0. Fontes: o problema deste módulo
- **O Miessler não tem capítulo de lantanídeos e actinídeos**; só menções soltas (configuração 4f, p. ~37–40; NC altos e luminescência do Eu, p. ~326–327; contribuição orbital no magnetismo, p. ~352). Shriver, Housecroft, Greenwood e Cotton **não estão no acervo**.
- Acervo do Gabriel (aulas; só ordem de tópicos, não citar): `lantanideos e actinideos`, `Elementos do Bloco F-aula`, `Espectroscopia act e lantanideos`.
- **CRC (texto local)**: raios, configurações, potenciais e propriedades dos elementos: dá para tirar daí os números com página.
- **Shannon, Acta Cryst. A32 (1976) 751**: raios iônicos efetivos (mesmo NC para toda a série): **a obter**; é a fonte certa para a contração lantanídica.
- Orbitais f: forma angular exata (harmônicos esféricos, matemática); curvas radiais **hidrogenoides só como ilustração qualitativa** (decisão do PLANO); a comparação 4f × 5s5p exige funções radiais publicadas (ex.: Hartree–Fock tabelado), **a escolher com o Gabriel**.

## 1. Dados: `src/data/lantanideos.json`
Configurações de La–Lu e Ac–Lr; raios de Ln³⁺ com **um único NC** (Shannon ou CRC, com página); estados de oxidação comuns (Ce⁴⁺, Eu²⁺, Yb²⁺…) com fonte; E° Ln³⁺/Ln (CRC); μ experimentais de Ln³⁺ se houver fonte.

## 2. Modelo puro: `src/lib/lantanideos.ts` + teste
`contracao(serie)` (diferença La³⁺–Lu³⁺ do dado), `termoFundamental(fⁿ)` (reaproveita `src/lib/espectroscopia.ts` do módulo 11), `momentoJ(fⁿ)` = g_J √(J(J+1)) (fórmula de Landé; teste contra valores tabelados de uma fonte), `orbitalF(m)` (harmônicos esféricos, normalização testada). Reutilizar `DistribuicaoRadial` (módulo 1).

## 3. Componentes, em `src/components/lantanideos/`
- **Âncora `ContracaoLantanidica.svelte`**: raios de Ln³⁺ ao longo da série (clicáveis, cartão colado), Zr/Hf ao lado como consequência; prever a tendência antes de ver.
- `OrbitaisF.svelte`: os sete orbitais f (SVG de contorno ou 3D só no clique, Threlte), z vertical.
- `BlindagemDo4f.svelte`: distribuição radial 4f × 5s × 5p (qualitativa até a decisão 2).
- `MagnetismoLn.svelte`: μ de Ln³⁺ por g_J √(J(J+1)) × spin-only (por que o spin-only falha aqui).

## 4. Texto: ≈ 6 cenas: (1) âncora contração · (2) configurações 4f e 5f · (3) por que os 4f ficam "escondidos" · (4) química do Ln³⁺ (NC altos, ligantes duros) · (5) cor e luminescência (bandas finas) · (6) actinídeos e radioatividade (curto). Conceitos novos (≈ 7): contração lantanídica, orbital f, acoplamento Russell–Saunders/J, terras raras, luminescência, actinídeo, transurânico.

## 5. Questões (5): ordenar raios (arrastar); consequência Zr/Hf (múltipla); por que o spin-only falha (múltipla); estado de oxidação incomum (Ce⁴⁺/Eu²⁺) pela configuração (múltipla); banda fina × larga (múltipla).

## Ementa de referência (planos de ensino de graduação do acervo, 2026.2; **só para escopo, nunca citar a disciplina no site**)
- **Contração lantanídica**; **estrutura dos compostos lantanídicos**; **obtenção e propriedades**; **espectroscopia de compostos lantanídicos**; **fluorescência e efeito antena**; aspectos de coordenação e de organometálicos de lantanoides e actinoides; espectros de complexos do bloco f.
- **Acréscimos a este contrato:** a cena de cor e luminescência vira **"efeito antena"** (ligante absorve → transfere ao Ln³⁺ → emissão em linha fina; Eu³⁺ vermelho, Tb³⁺ verde), com esquema de níveis declarado como esquema; nova cena curta "**obtenção e separação**" (troca iônica pela contração) só com fonte; NC altos (Miessler p. ~326–327, já localizado) na cena de química do Ln³⁺.
- Bibliografia básica das ementas (Housecroft 4ª ed., Huheey, Cotton e Wilkinson) tem capítulo de f: **obter um deles resolve a decisão 1**. As aulas de lantanídeos do acervo só dão a ordem dos tópicos.

## 6. Decisões para o Gabriel antes de construir
1. **Fonte principal**: sem livro de inorgânica com capítulo de f no acervo. Opções: (a) obter Shannon 1976 + um livro com capítulo de f (Shriver/Housecroft/Cotton), (b) usar só o CRC local + fórmulas, com o texto mais curto. **Recomendo (a); sem ela, (b) com o módulo marcado como introdutório.**
2. Funções radiais para 4f × 5s5p: qual tabela publicada usar.
3. Actinídeos: só um `EntendaMelhor`, ou cena própria?

## 7. Custo planejado
≈ 1,0 do módulo 5 (mais se for preciso indexar um livro novo com o `extrator-de-textos`).
