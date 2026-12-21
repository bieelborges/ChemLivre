# Relatório da Fase 6 — Revisão (21/12/2026)

> Entrega prevista em `PLANO_MODULOS.md` §11: celular, acessibilidade, opinião de alunos e guia "como criar uma nova área". Medição automática: `ferramentas/auditar-ux.mjs` (59 páginas × 2 telas × 2 temas = 236 execuções); relatório bruto em `docs/revisoes/auditoria-ux.md`.

## 1. Decisões que mudaram a fase
- **Módulos publicados sem esperar conferência (Gabriel, 21/12):** os 35 módulos das trilhas novas estão `disponivel`. A conferência fica para depois, com sugestões dos estudantes, para não depender de um único olhar (risco de viés). Bancadas e equipamentos seguem `em-breve`.
- **Fontes:** os `[PENDENTE_FONTE]` restantes (~200) estão com o Antigravity.

## 2. Acessibilidade e celular (auditoria automática)
| Medida | 1ª rodada (21/12, manhã) | Rodada final |
|---|---|---|
| Achados (linhas do relatório) | 198 → 145 (após as correções da manhã) | 84 (32 de alvos, 52 de cenas carregadas) |
| axe *serious* / *moderate* | 2 / 2 | 0 / 0 |
| Controles sobrepostos | 23 | 0 |
| Texto < 12 px | 6 | 0 |
| Alvos de toque pequenos (itens) | 1.537 | 387 |

**Correções feitas:**
- Peças comuns: `FichaSvg` (área de toque de 60 unidades no celular, ≈ 44 px), `Regua` (alça de 44 px com o círculo desenhado por dentro), `Termo` (área de toque ampliada também para os lados), `GraficoSVG` (pontos com alvo de 44 px), `<summary>` com 44 px de altura (global), "Reportar erro" com 44 px.
- Módulos: âncora da estatística (alças de viés e s maiores), `NewmanEnergia`, `LaboratorioMM` (alça visível pequena + alvo invisível de 44 px), linhas de pKa e de janelas de solvente (Ácidos e bases) com 44 px no celular; `role="img"` com botões dentro virou `group` (Teste Q e fluxograma); nome duplicado de região no Pareamento HSAB; número atômico da tabela periódica e rótulos da simetria em 12 px.
- Auditor corrigido (eram falsos positivos): conteúdo de `<details>` fechado não conta como visível; o glossário conta com a área ampliada; `sub`/`sup` não entram em "texto miúdo"; tolerância de 0,5 px no arredondamento de SVG escalado.

**Ainda abertos (387 itens em 30 páginas, lista em `auditoria-ux.md`):** fichas e peças de SVG desenhadas à mão (sem `FichaSvg`) que ficam com 26–40 px no celular, sobretudo Orgânica 1, 3 e 4, Simetria (funções), FQ 1 e 3 e QG 4. Correção: trocar pela `FichaSvg` ou aumentar o retângulo de toque, componente a componente.

**Exceções aceitas (não corrigidas de propósito):**
- Elementos densos em que um alvo de 44 px cobriria o vizinho e pioraria o toque: partículas da bancada de estequiometria e dos microestados, casas da tabela do par inerte (24 px de largura no celular), orbitais em escala (TLV/TOM), barras finas de log K e de momento magnético. O critério WCAG 2.5.8 admite o espaçamento como alternativa; o uso pelo teclado entra no teste manual (seção 5).
- "Cenas carregadas" (52): é aviso de quantidade de texto por cena, não defeito de acessibilidade; entra na conferência com os estudantes.

## 3. Opinião de alunos
- Canal: o "Reportar erro" do rodapé ganhou a categoria **"Sugestão de melhoria"** (issue pública no GitHub ou e-mail, sem dado pessoal; `src/lib/reportar.ts`).
- **Falta (Gabriel):** convidar a primeira turma ou grupo de teste e combinar o prazo da rodada.

## 4. Guia "como criar uma nova área"
- `docs/regras/GUIA_NOVA_AREA.md`: pontos de contato no código, passo a passo do módulo e armadilhas já vividas.

## 5. O que fica para depois (fora do alcance automático)
- Teste manual com leitor de tela (VoiceOver/NVDA) e teclado ponta a ponta em 3 módulos de amostra.
- Pendências pequenas da Fase 5 (fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demo no Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada 1): nenhum documento descreve o defeito; o Gabriel precisa dizer o que está errado em cada uma.
- Conferência de conteúdo (`ROTEIRO_CONFERENCIA.md`, equipamentos 1.2–1.5 e licença NIST) com os estudantes.
- Bancadas das trilhas novas (20 abertas), em sessões próprias.
