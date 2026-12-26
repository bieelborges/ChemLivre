# Briefing: Estante Virtual Filtrável (`/biblioteca`)

> 26/12/2026. Melhora navegação, busca e usabilidade mobile de `src/pages/biblioteca/index.astro`, mantendo a identidade visual da estante 3D.

## Problema atual
- Clássicos, Livros das Trilhas e centenas de obras das bibliografias da UFSC ficam numa única prateleira horizontal 3D.
- As 3 barras de botões no topo apenas rolam o scroll (`scrollTo`), sem filtrar.
- Não há busca textual, modo de grade para listas grandes, navegação anterior/próximo na ficha nem estado na URL.

## Escopo da reforma (`EstanteBiblioteca.svelte`)
1. **3 abas principais (Segmented Control):**
   - `Clássicos` (domínio público / leitura no site)
   - `Livros das Trilhas` (obras ligadas aos módulos do Chem Livre)
   - `Bibliografias UFSC (QMC)` (catálogo por área e disciplina)
2. **Busca instantânea + filtros reais combináveis:**
   - Campo de busca único (filtra por título, autor, módulo e código de disciplina, ex.: `Skoog`, `QMC 5305`).
   - Chips contextuais à aba ativa:
     - *Clássicos:* período + toggle "Já tem texto para ler".
     - *Trilhas:* área/trilha + idioma (`PT` / `EN` / `ES`).
     - *UFSC (QMC):* área + toggle "Só bibliografia básica" + ordenação (*Mais indicados*, *Ano*, *A–Z*).
   - Contador vivo (`Mostrando X de Y obras`) e botão `Limpar filtros`.
3. **Alternância `Estante 3D ↔ Grade`:**
   - *Estante 3D* como padrão em *Clássicos* e *Trilhas* (com `scroll-snap-type: x mandatory` no celular).
   - *Grade* (cards limpos com capa, título legível, autor e selos de disciplinas) disponível em 1 clique e padrão em *Bibliografias UFSC* (e recomendada no mobile).
4. **Ficha (`<dialog>`) e URL sincronizada:**
   - Botões `← Anterior` / `Próximo →` (e setas do teclado) para folhear os livros do resultado filtrado sem fechar o modal.
   - Transformar `Ajuda nos módulos:` em chips clicáveis apontando para cada módulo do site.
   - Sincronizar filtros na query string (`?aba=trilhas&q=Skoog&modulo=10`) via `history.replaceState` para links diretos vindos dos módulos e de `/trilha-por-ementa`.
5. **Performance:** renderizar apenas a aba/filtro ativo (sem centenas de `<template>` ocultos no HTML inicial).

## Pronto quando
Busca, filtros, abas, alternância Estante 3D/Grade, URL sincronizada e ficha com navegação funcionam em desktop e celular (`390 px`), sem regressão em `biblioteca.test.ts` nem em `auditar-ux.mjs`.
