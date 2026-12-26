# Briefing: Motor de Questões, Caderno de Erros e "Cai em Prova"

> 26/12/2026. Consolida as ideias pedagógicas da antiga seção B3 (`docs/arquivo/planos/proximas-tarefas-ate-2026-12-26.md`) (inspirações: Provy, Volta e StudyFetch). Pós-lançamento (v1.1+).

## Escopo (4 entregas incrementais)

1. **Dica socrática (passo 0 das `dicas`):**
   - Permitir uma primeira dica em formato de pergunta curta que direciona o aluno a observar o modelo interativo/gráfico antes de revelar a explicação completa.
   - Retrocompatível com todas as questões existentes em `src/content/questoes/*.json`.

2. **Dois novos tipos no motor de questões:**
   - **`flashcard` ("Lembrei / Não lembrei"):** frente com conceito/estrutura/reação, verso com resposta e fonte; alimenta diretamente a fila de revisão.
   - **`lacuna` (omissão de palavra):** ideal para nomenclatura IUPAC, reagentes de grupo e termos-chave (aceita normalização de acentos/espaços).

3. **Caderno de erros / "Minha revisão":**
   - Registrar automaticamente questões erradas ou marcadas como "Não lembrei" em `localStorage` (e sincronizar em `public.revisoes` quando o usuário estiver logado).
   - Página ou aba dedicada em `/progresso` para refazer apenas os itens pendentes com espaçamento simples (`1 → 3 → 7 → 14` dias).

4. **Selo "Cai em prova":**
   - Metadado opcional por tema/módulo indicando recorrência em provas públicas brasileiras (EUQ, concursos de químico, ENADE), contado pela equipe com campos obrigatórios `fonte` (edital/prova/ano) e `revisado: true`.
   - Nunca exibir estatística sem fonte verificável.

## Pronto quando
Cada entrega tem testes unitários no motor de questões/revisão, acessibilidade por teclado conferida e zero quebra nas questões atuais.
