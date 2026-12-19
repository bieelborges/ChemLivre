# Briefing para o Antigravity — textos do módulo 12 (Equilíbrio em complexos)

> **Divisão de trabalho (13/12/2026, decisão do Gabriel):** o **Antigravity escreve os textos** (MDX, glossário, questões); o **Claude Code** faz modelos, figuras interativas, testes, conferência de fonte, integração e commit.
> Salve a entrega em `docs/entregas-externas/equilibrio-em-complexos/` (não escreva em `src/` nem comite). O Claude confere, ajusta e integra.

## Antes de escrever, leia (nesta ordem, são curtos)
1. `docs/contratos/equilibrio-em-complexos.md` (seções 4 e 5 e "Acréscimos": as cenas e as 5 questões).
2. `docs/fontes/equilibrio-em-complexos.md` (mapa de fontes **já conferido**, com página impressa) e `src/data/equilibrio-complexos.json` (os números).
3. Um módulo pronto, só para copiar o formato: `src/content/inorganica/campo-cristalino-e-campo-ligante.mdx` (cabeçalho, imports, `<Cena>`, `<Legenda>`, `<EntendaMelhor>`, `<Termo>`) e `src/content/questoes/campo-cristalino-e-campo-ligante-01.json`.
4. `docs/regras/UX_VISUAL.md` (11 regras; a legenda fica sob o título e a figura ocupa a largura toda).

## Entregue (4 coisas)
1. **`equilibrio-em-complexos.mdx`** — módulo "visual primeiro": cabeçalho com `estado: em-breve` e `formato: visual`; uma `<Cena>` por conceito, **toda cena com figura**; legenda **≤ 50 palavras** (uma frase de ação: "arraste…", "compare…"); o texto longo vai para `<EntendaMelhor>` **com fonte e página**.
2. **`conceitos.json`** — só as entradas novas (≈ 7: constante de formação, constante global β, função de formação, efeito quelato, efeito macrocíclico, criptando, constante de estabilidade). Confira com `grep` se o `id` já existe em `src/data/conceitos.json`. Formato idêntico às entradas de lá: `id`, `nome`, `definicao` (≤ 40 palavras), `fonte` com página impressa, `revisao: "ia"`, `modulo_principal`, `cena`, `tambem_em`.
3. **`equilibrio-em-complexos-01.json` a `-05.json`** — 5 questões **novas** (enunciado, dados e alternativas próprios), com `dicas` em passos, `resolucao` e o **porquê** de cada alternativa errada. As do contrato: (1) ler a fração dominante no gráfico (ação); (2) β a partir de K; (3) ΔH × ΔS do quelato; (4) ordenar K₁…K₄ (arrastar); (5) ΔG de um K do livro. Números **só** do JSON. Para ΔG use −RT ln K, T = 298,15 K, R = 8,314 J mol⁻¹ K⁻¹.
4. **Uma lista curta de dúvidas** (`duvidas.md`): tudo o que ficou `[PENDENTE_FONTE]` ou que você não tem certeza.

## Cenas e componentes (o Claude constrói as figuras; use estes nomes e props)
Importe de `../../components/equilibrio-complexos/<Nome>.svelte` e use `client:visible`. **A prop `descricao` é obrigatória** e é você quem a escreve: diga o que a figura mostra e como operá-la pelo teclado.

| Cena | Componente | Ideia |
|---|---|---|
| 1 (âncora, `ancora`) | `FormacaoPorEtapas` | o aluno move log[L] e vê as frações de M, ML, ML₂…; prever onde ML₂ domina antes de ver |
| 2 | — | K por etapa × β global: **sem figura própria, então não é cena**: vira `<EntendaMelhor>` da âncora |
| 3 | `EscadaDeK` | por que K₁ > K₂ (fator estatístico e eletrostático) |
| 4 | `EfeitoQuelatoEmParticulas` | quelato: 2 monodentados por 1 bidentado, leitura entrópica, ΔH e ΔS da Tab. 10.2 |
| 4b | `EstavelLabil` | termodinâmica × cinética (só com o que o Miessler traz, p. 432 e p. 444; link para o módulo 13) |
| 5 | `CriptandosLogK` | efeito macrocíclico e criptandos (Fig. 8.7), rigidez do ligante |
| 6 | `DeltaGeK` | ΔG° = −RT ln K e a ponte com a termodinâmica |

## Regras
- **Não invente valor, página nem fonte.** Cite só páginas que estão no mapa `docs/fontes/equilibrio-em-complexos.md`. Mais duas fontes, já conferidas pelo Claude: **Housecroft & Sharpe, 2ª ed., p. 181–182** (K por etapa e β; tendência) e **p. 186** (efeito macrocíclico, log K₁ = 23,9 × 28,0); **Cotton & Wilkinson, cap. 21** (fator estatístico Kₙ₊₁/Kₙ = (N−n)/(n+1), Tab. 21-3, Ni²⁺/NH₃; **sem página impressa ainda: escreva `[PENDENTE_FONTE]`**). Qualquer outra afirmação com número ou página: `[PENDENTE_FONTE]`.
- **Palavras próprias**; nada copiado de livro, apostila ou prova. Fórmulas em `\ce{...}`; unidades no SI.
- **Declare na tela** (na âncora ou na janela certa): (a) tudo em **concentração**, não em atividade (convenção do livro); (b) o K₁ do Cu²⁺/NH₃ diverge entre páginas: 20 000 (p. 385) × 17 000 (Tab. 10.1); (c) a Tab. 10.2 (p. 351) tem erros de impressão que foram corrigidos no JSON (veja o campo no JSON).
- Sem formulário e sem caixas de digitar nas questões: use os tipos `multipla`, `arrastar` e `slider` (veja o esquema em `src/content.config.ts`).
- Nunca marque `revisao` como `comunidade` ou `autor`: sempre `"ia"`.

## Como será conferido
O Claude Code roda `npm run testar`, `npm run build` e a auditoria de UX, confere cada número e página contra o livro, e devolve a lista do que falhou.
