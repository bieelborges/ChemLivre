// ============================================================
// canal.svelte.ts — um "quadro de recados" entre ILHAS diferentes da mesma página.
//
// No Astro, cada componente interativo do MDX é uma ilha separada. Mas as ilhas importam o MESMO módulo JavaScript,
// então um estado guardado aqui é visto por todas. Assim, uma <FormulaViva canal="zef"> escreve "o aluno tocou em σ"
// e uma figura que leia canais.zef realça os elétrons que blindam, mesmo sendo outra ilha.
// (Dentro de UM componente Svelte que monta fórmula e figura juntas, use a prop `ativo` com bind: é mais simples.)
// Não guarda química nenhuma: só QUAL símbolo está ativo em cada canal.
// ============================================================
export const canais = $state<Record<string, string | null>>({});
