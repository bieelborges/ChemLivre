# Ponto de parada — Chem Livre

> Atualizado em: 14/12/2026 · Leia no início de cada sessão e atualize (≤ 30 linhas) ao terminar.

## Estado atual
- **Trilha 1 (Inorgânica):** 16 módulos / 18 páginas conferidos no navegador pelo Gabriel e publicados com `estado: disponivel`. Ajuste visual/design fica para depois.
- **Bancadas 1–4 (`/laboratorio/{co-acac3,oxalato-aluminato,al-acac3,carboxilatos-cobre}`):** aprovadas pelo Gabriel. Bancada 3D no topo, quadros na parede, fluxograma em abas + grade, demonstração narrada lenta, foco de câmera/anticolisão, Discussão do experimento. Molde e regras: `docs/briefings/CONTRATO_BANCADA_3D.md`. Peças compartilhadas e fábrica: `src/lab/cena/`.
- **Páginas temporárias `/laboratorio/pecas` e `/ux-componentes` removidas.**
- 1.538 testes, 35 páginas. **Push:** pendente do `estado: disponivel` (último push parou em `1a61435`).
- **Agentes Claude Code (3):** `construtor-de-modulo`, `bancada-laboratorio`, `equipamentos-instrumentacao`. Só o Claude principal comita.

## Em andamento (outra IA)
- **Antigravity aplica o dossiê** `docs/revisoes/DOSSIE_FONTES_BANCADAS_2_A_4.md` nos JSONs das bancadas 2–4 (autor Young em vez de Boita, CIDs, GHS, contagem de reagentes). Não mexer nesses JSONs até ele terminar; depois conferir `git diff`, testes e build.

## Pendências (depois)
- Fluxograma: ajuste de design (adendo do Gabriel). Também: equações longas em `QuadroAmpliado`; 4º quadro cortado no celular (≤390 px); `ReprodutorDemonstracao` CSS ausente em chunks lazy; "Voltar" da demo não desfaz motor no Al(acac)₃; `banhoDeGelo` opaco; aviso de segurança duplicado na bancada 1; lupa em SVG (não 3Dmol); `auditar-ux.mjs` não cobre páginas do lab.
- Dados `[PENDENTE_FONTE]` restantes nas bancadas: tolerâncias ISO 385/1773/4788, proporções das peças, valores derivados da bancada 1 (A≈0,43; ΔA≈0,039; "≈3,5 g" vs 3,4 g do artigo), fonte da escrita à mão dos quadros.
- **Equipamentos por dentro:** `docs/PLANO_EQUIPAMENTOS.md` (8 aparelhos, 7 briefings prontos). Passo 1: `/equipamentos/index.astro` + `EquipamentoPorDentro.astro` genérico.
- **Fase 6 (Analítica/Instrumental):** só abrir com autorização do Gabriel. Contratos prontos em `docs/contratos/`; planos das trilhas 4–7 em `docs/PLANO_*.md`.
- Possíveis novas bancadas inorgânicas (escopo Experimental II). Nunca citar a disciplina da UFSC no site.
- UdQ: e-mail de autorização é do Gabriel; depois do push, conferir a linha de crédito no site.
