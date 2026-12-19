# Ponto de parada — Chem Livre

> Atualizado em: 14/12/2026 · Leia no início de cada sessão e atualize (≤ 30 linhas) ao terminar.

## Estado atual
- **FASE 5 ENCERRADA (14/12/2026).** Site no ar em https://chemlivre.com.br (base '/', CNAME).
- **Trilha 1 (Inorgânica):** 16 módulos / 18 páginas conferidos no navegador pelo Gabriel e publicados com `estado: disponivel`. Ajuste visual/design fica para depois.
- **Bancadas 1–4 (`/laboratorio/{co-acac3,oxalato-aluminato,al-acac3,carboxilatos-cobre}`):** aprovadas pelo Gabriel. Bancada 3D no topo, quadros na parede, fluxograma em abas + grade, demonstração narrada lenta, foco de câmera/anticolisão, Discussão do experimento. Molde e regras: `docs/briefings/CONTRATO_BANCADA_3D.md`. Peças compartilhadas e fábrica: `src/lab/cena/`.
- **Páginas temporárias `/laboratorio/pecas` e `/ux-componentes` removidas.**
- 1.538 testes, 35 páginas. Push feito; dossiê das bancadas 2–4 aplicado (`6a54779`).
- **Agentes Claude Code (3):** `construtor-de-modulo`, `bancada-laboratorio`, `equipamentos-instrumentacao`. Só o Claude principal comita.

## Pendências (depois)
- Fluxograma: ajuste de design (adendo do Gabriel). Também: equações longas em `QuadroAmpliado`; 4º quadro cortado no celular (≤390 px); `ReprodutorDemonstracao` CSS ausente em chunks lazy; "Voltar" da demo não desfaz motor no Al(acac)₃; `banhoDeGelo` opaco; aviso de segurança duplicado na bancada 1; lupa em SVG (não 3Dmol); `auditar-ux.mjs` não cobre páginas do lab.
- Dados `[PENDENTE_FONTE]` restantes nas bancadas: tolerâncias ISO 385/1773/4788, proporções das peças, valores derivados da bancada 1 (A≈0,43; ΔA≈0,039; "≈3,5 g" vs 3,4 g do artigo), fonte da escrita à mão dos quadros.
- **Equipamentos por dentro:** `docs/PLANO_EQUIPAMENTOS.md`. Feitos (19/12/2026): motor genérico `EquipamentoPorDentro.astro` + adaptadores em `src/components/equipamentos/modelos/` (espectrofotômetro, phmetro), catálogo `/equipamentos`, **Equipamento 2 pHmetro** (`em-breve`; gerador `ferramentas/gerar-phmetro.mjs`, dados `phmetro-e-eletrodo-vidro.json`; falta o Gabriel conferir e `[PENDENTE_FONTE]`). Próximos: FTIR, CLAE, CG, AA, RMN, EM (copiar o padrão: JSON + gerador + página + adaptador).
- **FASE 6 (19/12/2026): todos os módulos de texto/SVG construídos e commitados, `em-breve`** (2.444 testes, 55 páginas). Analítica M1–M3, M5–M9 (**M4 parado**: falta livro de qualitativa); Instrumental M10–M21 (12 módulos, `src/content/instrumental/`). Moldes: `src/lib/{analitica,instrumental}-*.ts`, `src/components/{analitica,instrumental}-*/`.
- **Agentes:** `revisor-de-docs` (rodadas Analítica e Instrumental feitas). Cuidado: Python em docs com strings brutas (já corrompeu \alpha/\text).
- **Falta na Fase 6:** (1) conferência do Gabriel módulo a módulo (`docs/revisoes/ROTEIRO_CONFERENCIA.md`) e respostas às dúvidas de cada relatório; (2) menu/home com as trilhas Analítica e Instrumental + `/creditos` das figuras próprias; (3) `ferramentas/status-projeto.mjs` só lê Inorgânica; (4) bancadas A-3…A-6 (A-2 feita em 19/12/2026, `em-breve`, sem commit: `/laboratorio/titulacao-acido-base`, molde para as próximas) e Equipamentos 2–6 (3D pesado, briefings em `docs/briefings/`); (5) M4 Qualitativa; (6) alvos de toque de 28 px nos botões `Termo` (global); (7) conferir fontes `[PENDENTE_FONTE]` (CRC página impressa, OCR do Skoog).
- **Pendentes do Gabriel:** respostas às dúvidas por módulo (M3: μ≤0,1 M; M7: curva n prótons e critério de indicador; M8: K'≥10⁸; M9: n=2 nos indicadores, 0,05916 V); conferir t(60;99%)=2,66 (Skoog p. 150), tolerância balão 100 mL; Skoog espanhol (OCR) com páginas divergentes; citar ou não "von Weimarn" (nota de margem p. 319). Bancadas A-3…A-6 e Equipamentos 2–6 ainda não construídos (3D pesado).
- **Preparação documental pronta em `docs/` (sem commit):**
  - `docs/fontes/`: 12 fontes de Instrumental (`instrumental-*.md`), 9 de Analítica (`analitica-*.md`) e 4 mapas-mestres das Trilhas 4–7 (`trilha-{quimica-geral,organica,fisico-quimica,bioquimica}-mapa-mestre.md`).
  - `docs/briefings/`: 5 bancadas de Analítica (`bancada-analitica-*.md`) e 7 bancadas das Trilhas 4–7 (`bancada-{organica,fq,bioquimica}-*.md`).
  - `docs/contratos/` e `docs/entregas-externas/`: 9 contratos de Analítica, 12 de Instrumental e 15 contratos iniciais das Trilhas 4–7 (`{quimica-geral,organica,fisico-quimica,bioquimica}-0*.md`); entregas externas de Analítica M1–M9 (`conceitos.json`, `questoes.json`, `texto.mdx`) em `docs/entregas-externas/analitica-*/`.
- Possíveis novas bancadas inorgânicas (escopo Experimental II). Nunca citar a disciplina da UFSC no site.
- UdQ: e-mail de autorização é do Gabriel; depois do push, conferir a linha de crédito no site.
