# Contrato do módulo 16: Bioinorgânica, opcional (`bioinorganica`)

> Escrito em 10/12/2026, **sem construção** (aval do Gabriel por módulo; o módulo é **opcional** no plano aprovado). Família **Coordenação (rosa)** (decisão de 17/11/2026). Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Esboço já existe: `src/content/inorganica/bioinorganica.mdx`. Plano: `PLANO_MODULOS.md`, módulo 16.

## 0. Fontes: o problema deste módulo
- **O Miessler não tem capítulo de bioinorgânica**; só menções (hemoglobina e enzimas, p. ~1 do prefácio/intro; **cisplatina**, cap. 1 e cap. 12, com referência de revisão). Nenhum livro de bioinorgânica no acervo (Lippard & Berg, Kaim, Crichton: **a obter**).
- **RCSB PDB**: estruturas de domínio público (CC0), citáveis por código; os códigos **a escolher e conferir** (ex.: mioglobina, hemoglobina oxi/desoxi, anidrase carbônica, cisplatina–DNA).
- Curvas de saturação (equação de Hill, P₅₀, n): parâmetros de literatura **a conferir**; não usar de memória.
- Já existem: `Molecula3D` (3Dmol, carrega no clique: serve para PDB), módulo 13 (síntese da cisplatina), módulo 10 (spin alto/baixo do Fe no heme), módulo 12 (constantes).

## 1. Dados: `src/data/bioinorganica.json`
Códigos PDB escolhidos (com título e resolução da página do PDB), P₅₀ e n de Hill da mioglobina e hemoglobina com fonte (artigo ou livro com página), raio/spin do Fe²⁺ desoxi × oxi (com fonte), metais essenciais (tabela curta com fonte).

## 2. Modelo puro: `src/lib/bioinorganica.ts` + teste
`saturacao(pO2, P50, n)` (Hill; testes nos limites: S(P₅₀) = 0,5; n = 1 dá hipérbole), `efeitoBohr(pH)` **só se houver fonte para o deslocamento de P₅₀**, senão fora.

## 3. Componentes, em `src/components/bioinorganica/`
- **Âncora `HemeECurva.svelte`**: sítio heme (versão leve SVG; 3D do PDB só no clique) com o Fe entrando no plano ao ligar O₂, ao lado das curvas de mioglobina × hemoglobina; prever qual satura primeiro.
- `MetaisEssenciais.svelte`: mapa curto (elemento → função), cartão colado.
- `CisplatinaNoDNA.svelte`: estrutura do PDB no clique + o caminho de síntese (link para o módulo 13).
- `AnidraseCarbonica.svelte`: sítio do Zn²⁺ e o mecanismo em etapas (se houver fonte com página).

## 4. Texto: ≈ 5 cenas: (1) âncora heme e curva · (2) por que o Fe muda de spin ao ligar O₂ (ponte com o módulo 10) · (3) metais essenciais · (4) metaloenzimas: anidrase carbônica · (5) fármacos metálicos: cisplatina. Conceitos novos (≈ 6): grupo heme, cooperatividade, equação de Hill, metaloenzima, sítio ativo, metalofármaco.

## 5. Questões (5): ler P₅₀ no gráfico (ação); cooperatividade (múltipla); spin do Fe e posição no anel (múltipla); papel do Zn²⁺ (múltipla); cisplatina × transplatina (múltipla, com o módulo 13).

## Ementa de referência (planos de ensino de graduação do acervo, 2026.2; **só para escopo, nunca citar a disciplina no site**)
- **Nenhuma ementa de Inorgânica do acervo cobre bioinorgânica** (só metalofármacos aparecem indiretamente). Isso confirma o módulo como **opcional** e de baixa prioridade: recomendo deixá-lo por último ou fora da primeira versão do site.

## 6. Decisões para o Gabriel antes de construir
1. **Fazer ou não** (é opcional). Se sim, **obter um livro de bioinorgânica** ou escolher 2–3 artigos de revisão abertos como fonte principal: sem isso, o módulo não tem base com página.
2. Escolher os códigos PDB.
3. Efeito Bohr: entrar só com fonte numérica; senão, só texto.

## 7. Custo planejado
≈ 0,9 do módulo 5, mais a indexação da fonte nova.
