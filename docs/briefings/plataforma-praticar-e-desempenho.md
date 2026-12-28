# Briefing: praticar, desempenho e percurso (inspirado no OK, passei!)

> 28/12/2026. Visita ao site com a conta do Gabriel, só leitura (nenhum treino foi começado, então a tela de resolver e o resultado não foram vistos).
> **Entregas 1 a 3 aprovadas pelo Gabriel em 28/12 (na fila); 4 a 8 só com o OK dele.** Copiar a ideia, nunca texto, desenho ou questão.
> Completa `plataforma-revisao-e-questoes.md` (caderno de erros, cartões, "Cai em prova"); não repete.

## O que existe hoje no Chem Livre
275 questões comentadas em 54 módulos, com dicas em passos. Elas só aparecem dentro do módulo, e **a resposta do estudante não é guardada**. O painel conta módulos e dias, não acertos.

## Entregas, em ordem (uma por sessão)
1. **Guardar as respostas** (base de todo o resto). Por questão: certa ou errada, data, dicas usadas, salva ou não. `localStorage`, no padrão de `src/lib/progresso.ts`; responder conta como dia de estudo. Conferir o que cabe na sincronização da conta antes de fixar o formato.
2. **Praticar** (`/questoes`): resolver ali mesmo, com questões de vários módulos. Fichas de trilha e tipo; abas Todas, Salvas, Não vistas e Erros; "Treinar 10". Sem `<select>`.
3. **Desempenho** (`/progresso`): 7 dias, 30 dias ou tudo; acertos por trilha; "pontos a rever" por módulo, com link para a cena que explica. Só mostrar porcentagem a partir de 5 respostas.
4. **Meta do dia**: 5, 10 ou 15 questões, escolhida em fichas; barra na página inicial e no painel, ao lado de "continue em…".
5. **Estudar em cartões**: os conceitos do módulo, um por vez (figura, frase curta, "lembrei / não lembrei"). Usa os conceitos já existentes; alimenta a revisão espaçada.
6. **Percurso da trilha**: caminho em que cada parada é um módulo, desenhada com a figura-âncora dele; "você está aqui"; botão para ver em lista. Nada bloqueado: a ordem é sugestão.
7. **Folha do módulo para imprimir ou salvar em PDF**: folha de estilo de impressão (resumo, equações, referências), sem arquivo gerado.
8. **Processos seletivos com conteúdo**: cada seleção ganha a lista de tópicos do edital ligada aos módulos, com quanto já foi estudado e as datas, reaproveitando a agenda de `src/lib/trilha-por-ementa.ts`. Só edital oficial, com link e data de conferência.

## Fica para depois da conta
Grupos de estudo com código, "Minha biblioteca" (cenas, bancadas e livros salvos) e vídeos indicados por estudantes e conferidos.

## Não trazer
Mascotes, cenário de jogo, etapas com cadeado, recurso liberado só por dias seguidos, ranking, formulários com caixas de seleção e contagem de questões como vitrine. "O que mais cai" só com contagem própria e fonte (regra do selo "Cai em prova").

## Pronto quando
Testes do que for lógica, teclado, celular a 390 px, claro e escuro, e nada perdido do progresso já guardado no aparelho.
