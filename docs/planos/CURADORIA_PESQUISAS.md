# Curadoria de pesquisas e discussões recentes (ideia do Gabriel, 25/12/2026) — só plano, nada construído

**Nome:** a decidir pelo Gabriel ("Em pauta", "Radar da Química", "Química em pesquisa"). Relação com "Para além da sala de aula": seção dela ou página separada (a decidir).

## O que é
Curadoria semanal dos artigos mais recentes e relevantes de Química, no Brasil e no mundo, com critérios transparentes. Nada vai ao ar sem aprovação do Gabriel (`revisado`).

## Fontes (só acesso aberto e oficial)
- Artigos: OpenAlex (filtro por área e afiliação no Brasil), Crossref, SciELO (Química Nova, QNEsc, Rev. Virtual de Química, JBCS), arXiv e ChemRxiv (preprints), Unpaywall (versão livre).
- Divulgação: RSS de Nature Chemistry, JACS, Chemistry World, C&EN.
- Discussões: Reddit (RSS) e Bluesky (API aberta). X e Instagram: sem coleta automática (termos de uso); só lista curada de perfis, conferida pelo Gabriel.

## Critérios de relevância (mostrados na página)
1. Área ligada às trilhas. 2. Revisão por pares (preprint com selo "ainda não revisado"). 3. Seção fixa de pesquisa feita no Brasil. 4. Prioridade para acesso aberto. 5. Atenção recebida (peso baixo). 6. Ligação didática com um módulo (critério próprio do Chem Livre).

## Fluxo
1. Agente semanal busca e pontua: 10–20 candidatos (link, DOI, notas, resumo de 2 frases com palavras próprias).
2. Gabriel aprova, edita ou descarta.
3. Página publica 3–5 destaques por semana (título, autores, revista, link, resumo, módulo, pergunta para discussão); arquivo por mês e área.

## Cuidados
- Nunca copiar resumo original nem figuras; a página diz que é curadoria, não endosso.
- Coleta fora do site estático (tarefa agendada ou GitHub Action semanal → JSON → reconstrução do site).
- Publicações de estudantes ("estou pesquisando…") e discussões: com login e moderação (`SUPABASE.md`).
- Começo sugerido: protótipo só com OpenAlex + SciELO.

## Primeiros exemplos já vistos (tema "IA na análise de espectros")
- Google Research, sistema de agentes que vai do espectro de RMN à estrutura (blog de 23/12/2026; arXiv 2612.28288).
- SpecDeck, descoberta química auditável com agentes (arXiv 2612.13505).
- Omni-Mol, modelo multitarefa para moléculas (arXiv 2502.01074, NeurIPS 2025).
