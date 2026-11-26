# Fontes do Chem Livre

| Arquivo | Origem | Uso |
|---|---|---|
| `GeistSerif-Variable.woff2`, `GeistMono-Variable.woff2` | originais (Vercel, OFL 1.1) | referência, não vão ao site |
| `HubotSans-Variable.woff2` | original (GitHub, OFL 1.1) | referência, não vai ao site |
| `GeistSerif-Subset.woff2`, `GeistMono-Subset.woff2` | recorte (18/11 → 26/11/2026) | **usadas no site** |
| `ChemLivreSans-Variable.woff2` | **versão modificada da Hubot Sans** | **usada no site** |

## Por que "Chem Livre Sans"
A Hubot Sans é licenciada sob a SIL OFL 1.1 com o **nome de fonte reservado** "Hubot Sans".
A OFL proíbe usar esse nome numa versão modificada. Nós modificamos o arquivo
(recorte de caracteres, largura fixada em 100 e pesos limitados a 400–700), então a
versão do site se chama **Chem Livre Sans**. Ela continua sob a OFL 1.1 (`OFL-HubotSans.txt`),
com o copyright original: Copyright (c) 2022, GitHub, https://github.com/github/hubot-sans.

## Recorte
Feito com `pyftsubset` (fontTools). Caracteres mantidos: latim básico, Latim-1 e Latim Estendido-A
(português e nomes estrangeiros), grego (Δ, ε, σ, π…), pontuação geral, sobrescritos e subscritos
(² ³⁺ ₂), setas (→ ⇌) e operadores matemáticos (× − ≈ ≤).
