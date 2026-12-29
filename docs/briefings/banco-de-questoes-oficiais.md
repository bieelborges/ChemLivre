# Banco de questões oficiais

> Decisão do Gabriel em 29/12/2026. As 281 questões interativas feitas com IA **continuam**; este banco é uma coleção **a mais**, inspirada no banco de provas do OK, passei!, para o nível superior.

## O que entra
Provas que a própria banca publica de graça na internet: Enade (Química), EUQ, seleções de mestrado e doutorado em Química, concursos (perito, docente de IF, Petrobras, Anvisa).

## Regras da transcrição
- Enunciado, alternativas e dados **iguais aos da prova**. Nada reescrito, "melhorado" ou completado pela IA. Trecho ilegível: a questão fica fora até alguém conferir o PDF.
- Créditos em toda questão: banca, prova, ano/edição, cargo ou programa, número da questão, link oficial da prova e do gabarito.
- Resposta: só a do **gabarito definitivo**. A IA nunca corrige nem deduz o gabarito; se a conta dela não bater, a questão vai para a lista de conferência do Gabriel.
- O PDF sai só do site oficial da banca e fica em `referencias/provas-oficiais/` (fora do Git).
- Figura da prova: redesenhar em SVG sem mudar os dados, ou deixar a questão para depois. Foto, tirinha ou texto de terceiros dentro da prova não entra sem licença.
- Ler a capa do caderno e o edital: se proibirem a reprodução, anotar aqui e levar ao Gabriel antes de publicar.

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
- Campos: banca, prova, ano, edição, cargo/programa, número, links, situação (`valida`, `anulada`, `alterada`), enunciado, alternativas, gabarito, temas, módulos ligados, resolução (opcional), motivo da anulação.
- Teste automático: reprova questão sem crédito completo, sem link ou sem gabarito definitivo, e anulada dentro do treino.
- Em `/questoes`: duas entradas, "Praticar" (as interativas) e "Provas oficiais", com filtros por prova, ano, tema e situação, em chips, sem `<select>`.
- Em cada módulo: "Como isso cai em prova", com as questões oficiais do tema.

## Etapas (uma por sessão)
1. **Piloto:** estrutura, teste, página e cerca de 20 questões do Enade Química, com ao menos uma anulada, se houver.
2. Conferência do Gabriel: transcrição, créditos e formato.
3. EUQ. Em 29/12 a página https://euq.sbq.org.br/chamadasi.php mostrava os gabaritos por edição (38 de 2025/2 e 33 de 2025/1 anuladas; 39 de 2026/2 e 10 de 2026/1 com duas respostas); o caderno das provas ainda não foi localizado.
4. Seleções de mestrado e concursos, uma banca por vez.

## Pronto quando
Cada questão foi comparada com o PDF oficial, o teste passa, o build passa e a página foi conferida no navegador, no computador e no celular.
