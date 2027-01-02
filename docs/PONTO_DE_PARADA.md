# Ponto de parada — Chem Livre

> Atualizado em 02/01/2027. Só o estado atual e o próximo passo (≤ 30 linhas, ≤ 3 KB). Histórico: `docs/arquivo/planos/ponto-de-parada-ate-2026-12-26.md`.

## Estado atual
- Site no ar em https://chemlivre.com.br; inaugurado em 01/01/2027.
- Módulos: todas as 7 trilhas `disponivel`. A melhoria segue em público, com o uso e as sugestões (decisão do Gabriel).
- Prontos a partir de 29/12: as linhas marcadas com [x] em `docs/planos/PROXIMAS_TAREFAS.md` (todas as trilhas que faltavam, um commit local por módulo). Gestos comuns em `src/components/figura-viva/`. Nenhum contrato de módulo ficou por construir.
- Bancadas: todas as 13 liberadas pelo Gabriel em 28/12 (as novas continuam entrando `em-breve` até ele conferir); precipitação e condutividade, cinética enzimática, calorimetria, dosagem de proteínas, crioscopia, relógio de iodo, recristalização da acetanilida, caseína do leite, aldólica cruzada, ciclo do cobre, cromatografia de aminoácidos, diagrama ternário, esterificação de Fischer, medidas e densidade, volume molar do hidrogênio e corrosão galvânica prontas em 28/12, e teste de chama em 29/12, `em-breve`.
- Equipamentos: espectrofotômetro publicado; os outros 7 `em-breve`.
- Fontes: nenhuma marca `[PENDENTE_FONTE]` nos dados nem no site; falta a cor do FeS.
- Conta, parte 2, `/equipe` e `/dados-reais`: no ar desde 02/01 (`e19666c`). Falta o teste do Gabriel com conta real (`docs/planos/SUPABASE.md`).
- Navegação e página inicial refeitas e publicadas em 02/01: lista única em `src/lib/navegacao.ts`.
- Biblioteca: estante virtual pronta e ligada às referências dos módulos e à trilha por ementa.
- Busca do site pronta (28/12), barra lateral e índices das trilhas e do laboratório refeitos. Auditoria de UX só no fim de todas as tarefas.
- Ilustrações aprovadas: aproveitadas em 28/12 (vidrarias em 12 figuras e quatro esquemas de Inorgânica); as demais repetem figuras interativas que já existem. Pictogramas GHS só os oficiais.
- Documentos reorganizados em 26/12: `COMECE_AQUI.md` (Gabriel), uma lista só de tarefas, prontos em `docs/arquivo/`.
- Provas oficiais: 39 provas e 1.580 questões transcritas em 29/12, com página em `/questoes/provas`. 1.212 para resolver, 45 anuladas à mostra; as demais esperam o desenho da figura (239) ou uma cópia legível (9 do IFF 2018).

## Próximo passo exato
- Refazer os módulos com recursos genéricos (faltam 24 de 35), na ordem da lista. Feitos em 30/12: as linhas [x] dessa seção; o último foi gravimetria. Próximo: Analítica, atividade e equilíbrios.
- Seguir a lista de `docs/planos/PROXIMAS_TAREFAS.md` na ordem (28/12: sem pedir aprovação, tarefas simples em segundo plano).
- Módulos das trilhas: todos construídos em 29/12, um commit local cada. Faltam a conferência com os estudantes e a auditoria de UX final. Último push: 02/01 (navegação e página inicial).
