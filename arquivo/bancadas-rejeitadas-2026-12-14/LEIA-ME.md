# Arquivo: telas rejeitadas das bancadas 2–4 (14/12/2026)

Entrega do commit `4b20da9`, `08c7ac2` e `61eb09f`: só passo a passo com sliders e botões, **sem cena 3D tocável**. Gabriel rejeitou. Arquivadas aqui (fora de `src/`, não entram no site) **como lembrete do que não fazer**.

**Não reutilizar a estrutura.** O molde é a bancada 1 (`BancadaCoAcac` + `Bancada3D` + `src/lab/cena/`), conforme `docs/briefings/CONTRATO_BANCADA_3D.md`.

Mantidos em `src/` (úteis, com testes): `src/lab/modelos/{oxalato-sintese,permanganometria,formula-hidratacao,al-acac-*,cobre-carboxilato}.ts`, `src/lab/motor/{oxalato,al-acac,cobre}.svelte.ts` e `src/data/lab/*-bancada.json`.
