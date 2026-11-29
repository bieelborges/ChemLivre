// ============================================================
// estrutura-atomica-selecao.svelte.ts — um "bilhete" compartilhado entre as duas ilhas do módulo 1.
//
// No Astro, cada componente interativo é uma ILHA separada. Mas, no navegador, as ilhas importam o MESMO
// módulo JavaScript; então um estado guardado aqui é visto pelas duas. Analogia: um quadro de recados na
// porta da sala: a Tabela periódica escreve "o aluno escolheu o cloro" e a Calculadora de Slater lê.
// Não guarda química nenhuma: só QUAL elemento foi escolhido.
// ============================================================
export const selecaoAtomica = $state({
  /** Z do elemento que a tabela mandou para a calculadora (null = nenhum ainda) */
  Z: null as number | null,
});
