# Ponto de parada — Chem Livre

> Atualizado em: 13/12/2026 · Leia este arquivo no início de cada sessão nova e atualize (≤ 30 linhas) ao terminar.

## Estado atual
- **Trilha de Inorgânica:** todos os **16 módulos** (8a/8b, 14a/14b; 30 páginas; 1.375 testes) construídos em `estado: em-breve`, sem `push` ainda.
- **Agentes Claude Code (3):** `construtor-de-modulo`, `bancada-laboratorio` e `equipamentos-instrumentacao` (todos em `sonnet`).
- **Trilhas 2 e 3 + Mapa Geral preparados em `docs/` (sem alterar `src/`):** `docs/MAPA_TRILHAS.md` (7 trilhas sem nº fixo de módulos), `docs/PLANO_ANALITICA.md` (**Química Analítica** com 9 módulos + **Análise Instrumental** com 12 módulos, separadas; +5 bancadas e +5 equipamentos), `docs/FONTES_ANALITICA.md` e 5 contratos iniciais (`docs/contratos/analitica-*.md`). Acervo `referencias-texto/`: 1.003 arquivos (24 livros N3).

## Próximo passo exato
1. Roteiro aplicado em 14/12 nos módulos 1, 3–10 (commits por módulo). Ver ✅ em `docs/revisoes/ROTEIRO_CONFERENCIA.md`.
2. **Ainda abertos:** (a) pz da cena 2D `SobreposicaoOA.svelte` seguir o livro (M4); (b) 5 leituras CO/HF p. 135–136 e páginas He₂⁺/NO/3c-4e (M4); (c) moléculas para folhas Dₙ/S₂ₙ (M3); (d) átomo com anel pontilhado (M1); (e) decisões gerais: `<select>`→arrastar, legenda em degradê contínuo, achados moderados da auditoria; (f) conferir imagens do PDF (M6) e o 🇬🇧.
3. Rodar `npm run build` e conferir no navegador a tabela do M1 e a cena de células do M6.

## Aguardando conferência do Gabriel (prioritários)
- **M11:** matriz de Tanabe–Sugano (`d²`/`d⁸`) e `ν₂/B`.
- **M13:** cena Eigen–Wilkins e Q5 de Taube.
- **M14a/14b:** ferroceno (Fig. 13.28), unidade `"nm"` da Tab. 13.3 e números calculados de Wilkinson/Wacker.
- **M15:** Q5 e esquema de blindagem `4f`.
- **M16 & M8b:** `Fe` da oxi-Hb / curvas de Hill ilustrativas; `"3,7 Å"` do `C₆₀`.
