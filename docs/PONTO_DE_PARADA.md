# Ponto de parada — Chem Livre

> Atualizado em: 14/12/2026 · Leia este arquivo no início de cada sessão nova e atualize (≤ 30 linhas) ao terminar.

## Estado atual
- **Trilha 1 (Inorgânica):** todos os **16 módulos** (8a/8b, 14a/14b; 30 páginas; 1.375 testes) construídos em `estado: em-breve`, sem `push` ainda. Roteiro aplicado em 14/12 nos módulos 1 e 3–10 (ver ✅ em `docs/revisoes/ROTEIRO_CONFERENCIA.md`).
- **Agentes Claude Code (3):** `construtor-de-modulo`, `bancada-laboratorio` e `equipamentos-instrumentacao` (todos em `sonnet`).
- **Trilhas 2 a 7 planejadas em `docs/` (sem alterar `src/`):** `docs/MAPA_TRILHAS.md` (99 módulos); **Analítica (9/9 contratos)** e **Instrumental (12/12 contratos)** comitados em `docs/PLANO_ANALITICA.md` e `docs/contratos/`; planos prontos para Orgânica (20), Físico-Química (17), Química Geral (11) e Bioquímica (12). Acervo `referencias-texto/`: 1.003 arquivos (24 livros N3).

## Próximo passo exato (Claude Code — fechar revisão da Trilha 1 em `src/`)
1. **Aplicar Dossiê 1 (`docs/revisoes/DOSSIE_FONTES_M1_M3_M4_M6_M7.md`):** fator 2 de $R_{2s}$ (M1), polaridade + $\text{S}_8\ D_{4d}$ + folhas $D_3/S_4$ (M3), 5 leituras CO/HF nas p. 134–136 + páginas $\text{He}_2^+/\text{NO}/\text{SF}_6$ (M4), Madelung $\text{TiO}_2 = 2{,}3850$ + defeitos (M6) e citação da ed. eletrônica do CRC 84ª ed. + Nernst/Comproporcionamento (M7), junto com o código visual pendente (`pz` 2D no M4, anel pontilhado no M1 e decisões gerais de UX).
2. **Aplicar Dossiê 2 (`docs/revisoes/DOSSIE_CONFERENCIA_M8B_M11_A_M16.md`):**
   - **M8b:** explicitar cavidade interna livre de $3{,}7\text{ Å}$ vs gaiola de $\sim 7{,}1\text{ Å}$ do $\text{C}_{60}$ (*Miessler* p. 274, Endofulerenos) + `He` no frontmatter.
   - **M11:** manter matriz secular $2\times 2$ exata de Tanabe–Sugano (provado que `21,5` em *Miessler* Fig. 11.14 p. 419 é errata por `22,5` / $\sqrt{505} = 22{,}47$) + harmonizar $\varepsilon_{d\text{–}d}$.
   - **M12 & M13:** 3 microajustes textuais no M12; rotular Eigen–Wilkins como $I_d$ (*Miessler* p. 463) e separar na Q5 o experimento de Taube $[\text{Co(NH}_3)_5\text{Cl}]^{2+} + \text{Cr}^{2+}$ com $^{*}\text{Cl}^-$ (*Housecroft* p. 777–778) da autotroca com $^{51}\text{Cr}$ (*Miessler* p. 455). (OCR da p. 454 confirmado: *"orbitais $\pi$ ou $p$"*.)
   - **M14a/14b:** ordem do ferroceno ($e_{2g} < a_{1g} < e_{1g}^*$, Fig. 13.28 p. 496 + nota XVIII p. 495) e errata `"nm"` $\to$ `Å` (Tab. 13.3 p. 485) confirmadas; corrigir soma da alt. 4 na Q5 do 14a e adicionar nota sobre NC/EO derivados no 14b.
   - **M15 & M16:** reformular Q5 de $\text{Ln}^{3+}$ ($\text{Ce}^{3+}\ 4f\text{–}5d$ vs $\text{Eu}^{3+}$ LMCT/antena, *Housecroft* p. 745–746 / *Cotton* p. 1061), interseção de 3 orbitais $f$ e errata `"Lu"` $\to$ `"Yb"`; corrigir citação de Cotton p. 871 na oxi-Hb e adotar $P_{50}$ reais nas curvas de Hill (*Lehninger 7e* p. 162–171 + *Cotton* Fig. 25-E-2 p. 870).
3. Rodar `npm test`, `npm run build` e conferir no navegador com o Gabriel para virar os módulos para `estado: disponivel`.

## Pendências antes da Fase 6
- **Bancadas adicionais de Inorgânica:** hoje só há a Bancada 1 (`[Co(acac)₃]`). Definir com o Gabriel novas práticas antes de abrir a Fase 6. Escopo interno N4b (nunca citar nem copiar; procedimentos vêm de *Inorg. Syntheses*, *JACS*, *J. Chem. Educ.*): QMC5136 (`Al(acac)₃`; `K₃[Al(C₂O₄)₃]`; alúmen de Cr/K; resinas de troca iônica; carboxilatos de Cu(II)) e QMC5134 (síntese, reatividade, UV-Vis/IV e eletroquímica de complexos).
- **Fase 6 (Analítica/Instrumental):** aguardar fechamento da Inorgânica (contratos M1–M21 já prontos em `docs/contratos/`).
- **Bancadas de Inorgânica construídas (14/12):** `oxalato-aluminato`, `al-acac3`, `carboxilatos-cobre` (1.442 testes, build ok; dados provisórios `[PENDENTE_FONTE]`, valores do roteiro a trocar pelos artigos primários; CIDs PubChem pendentes; sem auditoria de UX nem teste no navegador). Dúvidas de cada agente estão no relatório da sessão.

- **14/12/2026 · bancadas 2–4 REJEITADAS pelo Gabriel** (só passo a passo, sem cena 3D). Contrato novo em `docs/briefings/CONTRATO_BANCADA_3D.md` + briefings revisados. Fase A (peças 3D compartilhadas e `cena.ts` generalizado) antes de refazer as telas; modelos e motores seguem. Aguardando OK do Gabriel para começar.
- **15/12/2026 · bancadas 2–4 refeitas em 3D** (molde da bancada 1) sobre peças compartilhadas (`src/lab/cena/`, página de conferência provisória `/laboratorio/pecas`). 1.523 testes, 34 páginas. Gabriel ainda não conferiu no navegador; dados `[PENDENTE_FONTE]`; capturas dos agentes em scratchpad. Pendente: UX audit, celular, 3Dmol, defeito do gelo opaco em `banhoDeGelo`, pHmetro como peça compartilhada.
- **15/12/2026 · correções do Gabriel aplicadas nas bancadas 2–4** (3D no topo, quadros na parede, fluxograma+popovers, demonstração lenta narrada, foco/oclusão/anticolisão, Discussão no lugar das Perguntas; contrato §7). 1.537 testes, 35 páginas. Pendente: ele conferir; celular fraco (janela de ações grande, vista geral pequena); CSS do `ReprodutorDemonstracao` não sai em chunk lazy (contornado com :global no cobre); remover páginas provisórias `/laboratorio/pecas` e `/laboratorio/ux-componentes`; aplicar quadros/fluxograma à bancada 1?
