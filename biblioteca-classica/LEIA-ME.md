# biblioteca-classica/ — oficina de tradução (fora do site)

Pipeline descrito em `PLANO_AGENTES_BIBLIOTECA_CLASSICA.md`. Fica fora de `src/` porque guarda material de trabalho, não páginas.

- `obras/<nº>-<nome>/` (fonte, OCR, blocos, avaliações, saída): **nunca vai ao Git** (ver `.gitignore`). Mesmo em domínio público, PDFs e transcrições de terceiros ficam só no Mac.
- `estilo/`, `agentes/`, `scripts/` e este arquivo podem ir ao Git (são nossos).
- **Publicar uma obra:** copiar `obras/<nº>-<nome>/06_final/livro.pt.md` para `src/content/biblioteca/<slug>.md`, com o `slug` de `src/data/biblioteca.json` e o cabeçalho:

```yaml
---
n: 7
fonte: "R. Boyle, The Sceptical Chymist (Londres, 1661), cópia do Project Gutenberg: <URL>"
traducao: "Tradução do Chem Livre"
revisao: ia
---
```

Capítulos com `## Título`: o leitor monta o sumário sozinho. A página `/biblioteca/<slug>` troca o "Em breve" pelo texto no próximo build.
- **Planilha mudou?** `node ferramentas/gerar-biblioteca.mjs` regenera `src/data/biblioteca.json`.
- Só obras em domínio público no Brasil (autor morto há mais de 70 anos, contados de 1º de janeiro). Bohr (nº 35) só em 2033; tradução inglesa dos Hoover do De Re Metallica só em 2035.
