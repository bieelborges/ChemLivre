# Ponto de parada — Chem Livre

> Atualizado em 28/12/2026. Só o estado atual e o próximo passo (≤ 30 linhas, ≤ 3 KB). Histórico: `docs/arquivo/planos/ponto-de-parada-ate-2026-12-26.md`.

## Estado atual
- Site no ar em https://chemlivre.com.br; inauguração em 01/01/2027.
- Módulos: todas as 7 trilhas `disponivel`. A melhoria segue em público, com o uso e as sugestões (decisão do Gabriel).
- Bancadas: todas as 13 liberadas pelo Gabriel em 28/12 (as novas continuam entrando `em-breve` até ele conferir); precipitação e condutividade e cinética enzimática prontas em 28/12, `em-breve`.
- Equipamentos: espectrofotômetro publicado; os outros 7 `em-breve`.
- Fontes: nenhuma marca `[PENDENTE_FONTE]` nos dados nem no site; falta a cor do FeS.
- Conta: parte 1 pronta em 28/12, testada só com servidor simulado; falta aplicar a migration `0003` e ligar as chaves (passos em `docs/planos/SUPABASE.md`).
- Biblioteca: estante virtual pronta e ligada às referências dos módulos e à trilha por ementa.
- Busca do site pronta (28/12), barra lateral e índices das trilhas e do laboratório refeitos. Auditoria de UX só no fim de todas as tarefas.
- Ilustrações aprovadas: aproveitadas em 28/12 (vidrarias em 12 figuras e quatro esquemas de Inorgânica); as demais repetem figuras interativas que já existem. Pictogramas GHS só os oficiais.
- Documentos reorganizados em 26/12: `COMECE_AQUI.md` (Gabriel), uma lista só de tarefas, prontos em `docs/arquivo/`.

## Próximo passo exato
- **Calorimetria, pela metade (28/12):** feitos dados, modelo, motor, peças 3D (`calorimetro.ts`, `termometroDigital.ts`), `cenaCalorimetria.ts`, `GraficoTemperatura`, `BalancoCalor` e `LupaCalorimetria`. Cena e telas nunca foram abertas no navegador nem passaram pelo build.
- Falta: `Bancada3DCalorimetria.svelte` e `BancadaCalorimetria.svelte` (copiar as da cinética enzimática), página `calorimetria-neutralizacao.astro`, catálogo (`emBreve`), link no módulo, 3 questões, roteiro de conferência, build e navegador.
- Seguir a lista de `docs/planos/PROXIMAS_TAREFAS.md` na ordem (28/12: sem pedir aprovação, tarefas simples em segundo plano).
- Próxima bancada da lista: dosagem de proteínas por Bradford (importa `src/lab/cena/micropipeta.ts` e copia o padrão da cinética enzimática). Último push: 28/12 (`85087b6`); os próximos dependem do OK do Gabriel.
