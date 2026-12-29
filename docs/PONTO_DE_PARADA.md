# Ponto de parada — Chem Livre

> Atualizado em 29/12/2026. Só o estado atual e o próximo passo (≤ 30 linhas, ≤ 3 KB). Histórico: `docs/arquivo/planos/ponto-de-parada-ate-2026-12-26.md`.

## Estado atual
- Site no ar em https://chemlivre.com.br; inauguração em 01/01/2027.
- Módulos: todas as 7 trilhas `disponivel`. A melhoria segue em público, com o uso e as sugestões (decisão do Gabriel).
- Prontos em 29/12: átomo de Dalton à tabela periódica e ligações químicas (Química Geral), alcenos, alcinos e radicais e conjugação e aromaticidade (Orgânica), misturas e coligativas, diagramas de fases e equilíbrio químico (Físico-Química) e carboidratos, lipídeos e membranas e ácidos nucleicos (Bioquímica). Gestos comuns em `src/components/figura-viva/`. Nenhum contrato de módulo ficou por construir.
- Bancadas: todas as 13 liberadas pelo Gabriel em 28/12 (as novas continuam entrando `em-breve` até ele conferir); precipitação e condutividade, cinética enzimática, calorimetria, dosagem de proteínas, crioscopia, relógio de iodo, recristalização da acetanilida, caseína do leite, aldólica cruzada, ciclo do cobre, cromatografia de aminoácidos, diagrama ternário, esterificação de Fischer, medidas e densidade, volume molar do hidrogênio e corrosão galvânica prontas em 28/12, e teste de chama em 29/12, `em-breve`.
- Equipamentos: espectrofotômetro publicado; os outros 7 `em-breve`.
- Fontes: nenhuma marca `[PENDENTE_FONTE]` nos dados nem no site; falta a cor do FeS.
- Conta: parte 1 pronta em 28/12, testada só com servidor simulado; falta aplicar a migration `0003` e ligar as chaves (passos em `docs/planos/SUPABASE.md`).
- Biblioteca: estante virtual pronta e ligada às referências dos módulos e à trilha por ementa.
- Busca do site pronta (28/12), barra lateral e índices das trilhas e do laboratório refeitos. Auditoria de UX só no fim de todas as tarefas.
- Ilustrações aprovadas: aproveitadas em 28/12 (vidrarias em 12 figuras e quatro esquemas de Inorgânica); as demais repetem figuras interativas que já existem. Pictogramas GHS só os oficiais.
- Documentos reorganizados em 26/12: `COMECE_AQUI.md` (Gabriel), uma lista só de tarefas, prontos em `docs/arquivo/`.
- Provas oficiais: 39 provas e 1.580 questões localizadas e indexadas em 29/12 (`ferramentas/provas-oficiais/`); nenhuma transcrita ainda.

## Próximo passo exato
- Seguir a lista de `docs/planos/PROXIMAS_TAREFAS.md` na ordem (28/12: sem pedir aprovação, tarefas simples em segundo plano).
- Próximo módulo: forças intermoleculares e estados físicos (Química Geral), com contrato completo; depois, os demais da lista, alternando as trilhas (pedido do Gabriel em 29/12: completar todos, um commit local cada). Último push: 29/12 (`9e6092d`); os próximos dependem do OK do Gabriel.
