# Radar de eventos (ideia do Gabriel, 21/12/2026) — só plano, nada construído

**Objetivo:** ajudar o estudante a incrementar o currículo Lattes mostrando onde apresentar e publicar trabalho: congressos (por exemplo SBQ Sul), encontros regionais, jornadas de iniciação científica e outros eventos que aceitam resumos e artigos.

## Por que importa (dado de edital real)
O edital do PPGQ/UDESC, doutorado 2027/1 (Edital 11/2026, PDF indicado pelo Gabriel), dá peso 2 ao currículo Lattes e 8 à prova escrita: NF = (CL × 2 + PE × 8) / 10. Na tabela de pontos (Anexo II), "trabalhos apresentados em eventos científicos com comissão científica formalmente constituída" valem até 2,0 pontos no conjunto:
- oral: internacional 1,0 · nacional 0,40 · regional 0,20; painel: internacional 0,50 · nacional 0,20 · regional 0,10 (não somam oral e painel do mesmo trabalho: vale o maior);
- "comissão científica" = o evento avalia os trabalhos (revisão por pares ou equivalente), comprovado por certificado ou anais;
- prêmios acadêmicos em congresso: 1,0 por item; artigos completos pelo Qualis (A1 3,0 até B4 0,60); iniciação científica, monitoria e extensão: 0,5 por semestre.
Cada programa tem a sua tabela: o radar deve apontar para a do edital, nunca supor.

## Escopo mínimo (primeira versão, estática, sem backend)
- Página `/radar-de-eventos` com cartões: nome, abrangência (regional, nacional, internacional), área, cidade/online, datas (inscrição, submissão de resumo, evento), modalidades (oral, painel, artigo completo), se tem comissão científica e anais, link oficial.
- Filtro por **tocar** (abrangência, área, mês), sem formulário.
- Ligação com `/processos-seletivos`: "como isso pontua" (exemplo do edital UDESC) e com a trilha do tema (o evento da área X leva às trilhas X).
- Dados em `src/data/eventos.json`, cada evento com `fonte` (URL oficial) e `revisao: "ia"`; data sem fonte → `[PENDENTE_FONTE]`; mostrar "conferido em dd/mm/aaaa" e lembrar de conferir no site do evento (datas mudam).

## O que NÃO fazer
- Não prometer pontuação nem aceitação; não copiar chamadas de trabalho (texto próprio + link).
- Não listar evento sem página oficial (evento predatório/pago sem avaliação não conta como comissão científica): critério explícito na curadoria.

## Perguntas ao Gabriel antes de construir
1. Quais eventos entram primeiro? (SBQ Sul, Reunião Anual da SBQ, encontros regionais da UFSC, jornadas de IC.) Envie os links oficiais; eu não invento datas.
2. Quem atualiza as datas a cada ano (manual por você, ou tarefa agendada que só lembra de conferir)?
3. Fase 2 (precisa de Supabase): alertas por e-mail e "meu plano de eventos" no `/progresso`.
