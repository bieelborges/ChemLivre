// ============================================================
// tom-selecao.svelte.ts — o "quadro de recados" entre as ilhas do módulo 4.
//
// No Astro, cada figura interativa é uma ILHA separada, mas todas importam o MESMO módulo JavaScript:
// um estado guardado aqui é visto por todas (mesma ideia de estrutura-atomica-selecao.svelte.ts).
// Uso: a grade de diatômicas escreve "o aluno quer montar o O₂⁻" e o diagrama de OM (âncora) lê e troca de espécie.
// Não guarda química: só QUAL espécie foi pedida e um contador (para pedir de novo a mesma espécie).
// ============================================================
export const selecaoTOM = $state({
  /** id da espécie pedida (ex.: "O2-"); null = nenhum pedido ainda */
  especie: null as string | null,
  /** muda a cada pedido, mesmo que a espécie seja a mesma */
  pedido: 0,
});

/** Pede à âncora (DiagramaOM) que mostre esta espécie. */
export function levarAoDiagrama(id: string) {
  selecaoTOM.especie = id;
  selecaoTOM.pedido += 1;
}
