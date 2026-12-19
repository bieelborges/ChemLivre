# Briefing para o Antigravity — textos do módulo 13 (Mecanismos de reação em complexos)

> **Divisão de trabalho (13/12/2026):** o **Antigravity escreve os textos** (MDX, glossário, questões); o **Claude Code** faz modelos, figuras interativas, conferência de fonte, integração e commit.
> Salve a entrega em `docs/entregas-externas/mecanismos-de-reacao/` (não escreva em `src/` nem comite). Regras gerais e formato das entregas: igual ao briefing `docs/briefings/equilibrio-em-complexos-textos.md` (leia a seção "Entregue" e "Regras" dele).

## Leia antes
1. `docs/contratos/mecanismos-de-reacao.md` (seções 4 e 5 e "Acréscimos").
2. `docs/fontes/mecanismos-de-reacao.md` (mapa **já conferido**, com página impressa) e `src/data/mecanismos.json` (os números).
3. Um módulo pronto como modelo de formato: `src/content/inorganica/campo-cristalino-e-campo-ligante.mdx` e `src/content/questoes/campo-cristalino-e-campo-ligante-01.json`. Regras de layout: `docs/regras/UX_VISUAL.md`.

## Entregue
`mecanismos-de-reacao.mdx` (cabeçalho `estado: em-breve`, `formato: visual`; legenda ≤ 50 palavras; texto longo em `<EntendaMelhor>` com fonte e página), `conceitos.json` (≈ 8 entradas novas: lábil, inerte, mecanismo associativo, dissociativo, de intercâmbio, efeito trans, influência trans, esfera interna/externa; confira antes com `grep` se o `id` já existe em `src/data/conceitos.json`), `mecanismos-de-reacao-01.json` a `-05.json` (5 questões novas) e `duvidas.md`.

## Cenas e componentes (o Claude constrói as figuras; use estes nomes e props)
Importe de `../../components/mecanismos/<Nome>.svelte`, com `client:visible`. **`descricao` é obrigatória**: você a escreve (o que a figura mostra e como operar pelo teclado).

| Cena | Componente | Ideia |
|---|---|---|
| 1 (âncora, `ancora`) | `SintetizeACisplatina` | o aluno escolhe a ordem de adição a partir de [PtCl₄]²⁻ (ou [Pt(NH₃)₄]²⁺), prevê onde o ligante entra e vê o efeito trans; resultado cis ou trans |
| 2 | `EscalaDeLabilidade` | log k da troca de água (Tab. 12.1, p. 432); lábil × inerte; ligação com o campo cristalino (módulo 10) |
| 3 | `PerfilAD` | vias A, D e I (esquema qualitativo; leis de velocidade p. 434–436) |
| 4 | `EigenWilkins` | pré-equilíbrio de par iônico + troca; curva k_obs × [X⁻] (**modelo derivado**; constantes do Problema 12.7, p. 463) |
| 5 | — | quadrado plano, efeito trans e estereoquímica: **sem figura própria**, vira `<EntendaMelhor>` da âncora |
| 6 | `EsferaInternaExterna` | Taube: Co³⁺/Cr²⁺ com Cl⁻ em ponte, passo a passo (p. 455) |

## Pontos de conteúdo que exigem cuidado
- **Efeito trans** (cinético, σ + π, série de Chernyaev, p. 452) × **influência trans** (termodinâmica, só σ, p. 453): o Miessler distingue; **mantenha a distinção** e diga que as duas ordens diferem (CO e CN⁻).
- Os nomes "cisplatina" e "transplatina" não aparecem no cap. 12 do Miessler (só no cap. 1, p. 8): cite assim.
- "Eigen–Wilkins" e "Ray–Dutt" estão só no Housecroft 2ª ed. (páginas **impressas**, já conferidas: Eigen–Wilkins p. 772–773; torções de Bailar e Ray–Dutt p. 776; Marcus p. 780–781). O Miessler descreve o pré-equilíbrio na p. 436 e as torções na p. 448.
- A forma k_obs = k₂K₁[Y]/(1+K₁[Y]) é **derivada** (o Miessler não a escreve assim): diga isso.
- **Fotoquímica** e **Marcus** (só Housecroft, p. 780–781): se entrarem, só num `<EntendaMelhor>`; fotoquímica sem fonte → `[PENDENTE_FONTE]`.
- Tab. 12.14 e 12.11 **não foram conferidas na imagem**: não use números delas.
- Questões do contrato: ordem de adição para o isômero pedido (arrastar); lábil ou inerte pela configuração dⁿ (múltipla); lei de velocidade de uma via (múltipla); ler log k na escala (ação); esfera interna × externa no experimento de Taube (múltipla). Números só do JSON.

## Regras e conferência
Iguais às do briefing do módulo 12: nada de valor, página ou fonte inventados; palavras próprias; `\ce{...}`; sem formulário; `revisao: "ia"`. O Claude confere cada número e página, roda `npm run testar`, `npm run build` e a auditoria de UX, e devolve a lista do que falhou.
