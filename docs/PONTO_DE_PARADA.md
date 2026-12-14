# Ponto de parada — Chem Livre

> Atualizado em: 13/12/2026 · Leia este arquivo no início de cada sessão nova e atualize (≤ 30 linhas) ao terminar.

## Estado atual
- **Trilha de Inorgânica:** todos os **16 módulos** (8a/8b, 14a/14b; 30 páginas; 1.370 testes) construídos em `estado: em-breve`, sem `push` ainda.
- **Agentes Claude Code (3):** `construtor-de-modulo`, `bancada-laboratorio` e `equipamentos-instrumentacao` (todos em `sonnet`).
- **Mudanças locais pendentes de commit:** enxugamento de `CLAUDE.md`/`DIARIO.md`, novos 3 agentes, `npm run status`, `npm run testar:curto` e marcações do Gabriel em `docs/revisoes/ROTEIRO_CONFERENCIA.md`.

## Próximo passo exato
1. Abrir **nova sessão** no Claude Code (para ativar o novo `CLAUDE.md` e os 3 agentes) e rodar `npm run status`.
2. Commitar as otimizações de fluxo/agentes + `ROTEIRO_CONFERENCIA.md`.
3. Aplicar em lote as decisões já marcadas em `docs/revisoes/ROTEIRO_CONFERENCIA.md` (módulos 1–10) e rodar `npm run testar:curto` + `npm run build` + `auditar-ux`.

## Aguardando conferência do Gabriel (prioritários)
- **M11:** matriz de Tanabe–Sugano (`d²`/`d⁸`) e `ν₂/B`.
- **M13:** cena Eigen–Wilkins e Q5 de Taube.
- **M14a/14b:** ferroceno (Fig. 13.28), unidade `"nm"` da Tab. 13.3 e números calculados de Wilkinson/Wacker.
- **M15:** Q5 e esquema de blindagem `4f`.
- **M16 & M8b:** `Fe` da oxi-Hb / curvas de Hill ilustrativas; `"3,7 Å"` do `C₆₀`.
