# Banco de questões oficiais

> Decisão do Gabriel em 29/12/2026. As 281 questões interativas feitas com IA **continuam**; este banco é uma coleção **a mais**, inspirada no banco de provas do OK, passei!, para o nível superior.

## O que entra
Provas que a própria banca publica de graça na internet: Enade (Química), EUQ, seleções de mestrado e doutorado em Química, concursos (perito, docente de IF, Petrobras, Anvisa).

## Regras da transcrição
- Enunciado, alternativas e dados **iguais aos da prova**, com uma única exceção: material de terceiros (seção "Questão adaptada"). Nada reescrito, "melhorado" ou completado pela IA. Trecho ilegível: a questão fica fora até alguém conferir o PDF.
- Créditos em toda questão: banca, prova, ano/edição, cargo ou programa, número da questão, link oficial da prova e do gabarito.
- Resposta: só a do **gabarito definitivo**. A IA nunca corrige nem deduz o gabarito; se a conta dela não bater, a questão vai para a lista de conferência do Gabriel.
- O PDF sai só do site oficial da banca e fica em `referencias/provas-oficiais/` (fora do Git).
- Figura da própria banca (gráfico, estrutura, esquema): redesenhar em SVG sem mudar os dados.
- Ler a capa do caderno e o edital: se proibirem a reprodução, anotar aqui e levar ao Gabriel antes de publicar. IFRS: a capa proíbe divulgar; o Gabriel decidiu em 29/12/2026 usar, com créditos. Se a instituição pedir, a questão sai do ar.

## Questão adaptada (decisão do Gabriel, 29/12/2026)
Quando a questão traz **imagem ou texto de terceiros protegido** (foto, tirinha, trecho de livro, artigo ou notícia), ela não fica de fora: é **adaptada**.
- Trocar, refazer ou editar **só o trecho protegido**; o resto fica igual ao da prova.
- Imagem: desenho próprio em SVG com os mesmos dados, ou imagem com licença livre. Texto: reescrito com palavras próprias, mantendo todo dado de que a resposta depende e a citação da fonte original.
- Nunca mudar comando, alternativas nem valores. O gabarito oficial precisa continuar valendo. Se o que se pergunta depende do próprio trecho (interpretar aquele texto ou aquela tirinha), a questão fica fora.
- O estudante vê "Adaptada de [banca, prova, ano, questão]" e uma linha com o que mudou, ao lado do link da prova original.
- O trecho adaptado é feito com IA: `"revisao": "ia"`.
- Anulada: a adaptação não pode tocar na parte que causou a anulação.
- Obra em domínio público ou com licença livre entra como está, com crédito.

## Questões anuladas
Entram numa seção própria, **"Anuladas: o que deu errado?"**, fora do treino e do cálculo de acertos. Cada uma mostra:
1. a questão como saiu na prova;
2. o motivo **oficial**, com link, quando a banca publicou;
3. a discussão química do erro, com livro, edição e página. Sem motivo oficial, dizer "a banca não publicou o motivo; esta é a nossa análise".

Questões com gabarito alterado ou com duas respostas aceitas seguem a mesma ideia e mostram a resposta final.

## Resolução comentada
É opcional e fica separada do gabarito oficial. Feita com IA: selo próprio, `"revisao": "ia"`, fonte citada. Sem resolução segura, mostrar só o gabarito.

## Dados e página
- Coleção nova, separada de `src/content/questoes/`: o esquema atual obriga dicas e o "porquê" de cada alternativa, que a prova não traz.
- Campos: banca, prova, ano, edição, cargo/programa, número, links, situação (`valida`, `anulada`, `alterada`), adaptação (`null` ou o que mudou e o motivo), enunciado, alternativas, gabarito, temas, módulos ligados, resolução (opcional), motivo da anulação.
- Teste automático: reprova questão sem crédito completo, sem link ou sem gabarito definitivo, anulada dentro do treino e questão adaptada sem dizer o que mudou.
- Em `/questoes`: duas entradas, "Praticar" (as interativas) e "Provas oficiais", com filtros por prova, ano, tema e situação, em chips, sem `<select>`.
- Em cada módulo: "Como isso cai em prova", com as questões oficiais do tema.

## Acervo localizado (29/12/2026)
**39 provas com gabarito, 1.580 questões objetivas da parte específica (1.525 sem as repetidas), 52 anuladas (36 com o motivo oficial da banca) e 10 com gabarito alterado.** Nem todas são de Química: há itens de ensino, legislação, física e biologia, a separar na transcrição.

- `ferramentas/provas-oficiais/provas.json`: cada prova, com links oficiais, ressalvas e motivos das anulações.
- `ferramentas/provas-oficiais/indice.json`: cada questão, com página do PDF, gabarito e situação (sem enunciado). `igualA` marca a repetida.
- `python3 ferramentas/provas-oficiais/indexar.py` refaz o índice a partir dos PDFs (só no Mac do Gabriel).

| Prova | Questões | Anuladas |
|---|---|---|
| Inep, Enade 2005: Química (bacharelado, atribuições tecnológicas e licenciatura) | 32 | — |
| Inep, Enade 2008: Química (bacharelado, atribuições tecnológicas e licenciatura) | 33 | 1 |
| Inep, Enade 2011: Química (bacharelado, atribuições tecnológicas e licenciatura) | 42 | 2 |
| Inep, Enade 2014: Química (bacharelado) | 27 | — |
| Inep, Enade 2014: Química (licenciatura) | 27 | — |
| Inep, Enade 2014: Engenharia Química | 27 | — |
| Inep, Enade 2017: Química (bacharelado) | 27 | 1 |
| Inep, Enade 2017: Química (licenciatura) | 27 | — |
| Inep, Enade 2021: Química (bacharelado) | 27 | — |
| Inep, Enade 2021: Química (licenciatura) | 27 | — |
| Inep, Enade 2023: Engenharia Química | 29 | — |
| Inep, Prova Nacional Docente (Enade das Licenciaturas) 2025: Química (licenciatura), caderno 1 | 50 | — |
| Cebraspe, SDS-PE, Polícia Científica 2016: Perito criminal, área 4: Química, Química Industrial ou Engenharia Química | 70 | 3 |
| Cebraspe, Instituto Federal Fluminense 2018: Professor EBTT, Química I | 30 | — |
| Cebraspe, Fundação Universidade de Brasília 2019: Técnico de laboratório, área Química | 70 | 3 |
| Cebraspe, Fundação Universidade de Brasília 2022: Químico | 70 | 2 |
| Cebraspe, Secretaria de Educação de Alagoas 2021: Professor de Química | 70 | 1 |
| Cebraspe, Polícia Civil da Paraíba 2021: Perito oficial químico-legal, área Geral | 30 | 5 |
| Cebraspe, Polícia Civil da Paraíba 2021: Perito oficial químico-legal, área Química | 30 | 4 |
| Cebraspe, Polícia Científica de Alagoas 2022: Perito criminal, Engenharia Química, Bioquímica, Química ou Química Industrial | 40 | 2 |
| Cebraspe, Petrobras, nível técnico 2023: Ênfase 14: Química de Petróleo | 60 | 2 |
| Cebraspe, INPI 2023: Pesquisador P2: Bioquímica, Imunologia, Biologia Celular e Molecular | 70 | 3 |
| Cebraspe, INPI 2023: Pesquisador P5: instrumentos de medição de grandezas físicas, químicas e biomédicas | 70 | 3 |
| Cebraspe, Cagepa 2024: Engenheiro químico | 40 | 2 |
| Cebraspe, Caesb 2024: Engenheiro químico | 40 | 1 |
| Cebraspe, Caesb 2024: Químico | 40 | 2 |
| Cebraspe, Caesb 2024: Técnico químico | 40 | 2 |
| Cebraspe, Ipaam 2025: Analista ambiental, Engenharia Química | 50 | 1 |
| Cebraspe, Ipaam 2025: Analista ambiental, Química | 50 | 1 |
| Fundação Cesgranrio, Eletronuclear 2022: Técnico em Química | 25 | — |
| Fundação Cesgranrio, Eletronuclear 2022: Engenheiro químico | 35 | 1 |
| Fundação Cesgranrio, Eletronuclear 2022: Químico | 35 | 1 |
| Fundação Cesgranrio, Transpetro 2023: Química do Petróleo (nível médio) | 40 | — |
| Fundação Cesgranrio, Transpetro 2023: Engenharia Química | 50 | 2 |
| IFRS, Instituto Federal do Rio Grande do Sul 2014: Técnico de laboratório, área Química (Edital 09/2014) | 30 | — |
| IFRS, Instituto Federal do Rio Grande do Sul 2015: Professor, Química Analítica (Edital 06/2015) | 30 | 1 |
| IFRS, Instituto Federal do Rio Grande do Sul 2016: Professor, Química Ambiental (Edital 27/2015) | 30 | 1 |
| IFRS, Instituto Federal do Rio Grande do Sul 2016: Professor, Engenharia: Termodinâmica e Reatores Químicos (Edital 27/2015) | 30 | — |
| IFRS, Instituto Federal do Rio Grande do Sul 2018: Técnico de laboratório, Química (Edital 21/2018) | 30 | 5 |

**Caderno comentado pela banca:** os três da Caesb 2024 trazem a justificativa oficial de cada alternativa.

### Em espera
- **Inep, Enade (2026):** O gabarito publicado é o preliminar.
- **Inep, Enade (2026):** O gabarito publicado é o preliminar.
- **Inep, Prova Nacional Docente (2026):** O PDF do gabarito (imagem) não diz se é o definitivo; prova de setembro de 2026.
- **Fundação Cesgranrio, Transpetro (2026):** Gabarito de 07/12/2026, ainda não definitivo.
- **Fundação Cesgranrio, Sema-MT (2026):** Gabarito não encontrado na página.
- **IFMG, Ouro Preto, Edital 92/2024 (2024):** Gabarito definitivo não encontrado.
- **IFSP, Edital 233/2015 (2015):** Gabarito definitivo não encontrado.
- **IFRS, Editais 11/2013 e 19/2016 (2013 e 2016):** Provas baixadas; gabarito definitivo não localizado.
- **IQSC-USP, Seleção de pós-graduação (2018 a 2026):** 15 semestres com prova objetiva, sem gabarito publicado encontrado.

### Discursivas de pós-graduação (fora do piloto)
- **UFC (2014 a 2020):** Discursivas, muitas com gabarito da banca; as folhas suplementares são © IUPAC e ficam de fora.
- **UFSM (2017 a 2025):** Discursivas; só a de 2025 (3ª janela) tem gabarito.
- **UEG (2023 a 2026):** Discursivas com gabarito da banca.
- **UnB (2025):** Discursiva com gabarito; cita exercícios adaptados de livro de terceiros.
- **Udesc (2016 a 2026):** Discursivas; gabarito só em 2016/2 (somatórias) e 2017/1 (Analítica).
- **UFMG (2012 a 2021):** Discursivas; espelho de respostas só em 2021.

### Cuidados na transcrição
- O texto do PDF perde índices, expoentes e fórmulas e mistura colunas: transcrever olhando a página, nunca copiar direto.
- Várias questões citam livro, artigo ou site de terceiros: vale a seção "Questão adaptada".
- Enade 2005 e 2008 e Prova Nacional Docente 2025: o gabarito publicado não traz a palavra "definitivo".
- Polícia Civil da Paraíba 2021 (área Geral): a questão 68 está anulada no gabarito, mas a lista de motivos repete a 67.

### Ainda não procurado a fundo
UFRJ, UFPA, Unifesspa, Ufes e Ifal (técnicos e docentes), Olimpíada Brasileira de Química, Petrobras e Transpetro de 2010 a 2018 (só achadas em sites de terceiros), outras bancas (FGV, Vunesp, IBFC, Instituto AOCP).

## Feito em 29/12/2026
- As 39 provas transcritas em `src/content/provas-oficiais/` (um arquivo por prova). O crédito, os links e o gabarito não são digitados ali: vêm de `ferramentas/provas-oficiais/`.
- Marcas do texto: explicadas no início de `src/lib/texto-prova.ts`. Regras do que aparece: `src/lib/provas-oficiais.ts`, com o teste ao lado.
- Página `/questoes/provas`, uma página por prova e "Anuladas: o que deu errado?".
- Questão com figura por desenhar (`figurasPendentes`) ou PDF ilegível (`fora`) não aparece; a página da prova lista os números.

## Falta
1. Redesenhar as figuras em SVG.
2. Tema e módulo de cada questão, com o filtro por tema e o "Como isso cai em prova".
3. Discussão química das anuladas, com fonte.
4. Conferência do Gabriel: transcrição, créditos e formato.
5. EUQ. Em 29/12 a página https://euq.sbq.org.br/chamadasi.php mostrava os gabaritos por edição (38 de 2025/2 e 33 de 2025/1 anuladas; 39 de 2026/2 e 10 de 2026/1 com duas respostas); o caderno das provas ainda não foi localizado.
6. Seleções de mestrado e mais concursos, uma banca por vez.

## Pronto quando
Cada questão foi comparada com o PDF oficial, o teste passa, o build passa e a página foi conferida no navegador, no computador e no celular.
