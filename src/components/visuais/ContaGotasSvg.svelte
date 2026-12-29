<svelte:options namespace="svg" />

<script lang="ts">
  // Conta-gotas adaptado de "dropper plastic" (OpenClipart, via Bioicons, CC0 1.0): contorno original, cores dos tokens. Ponta em (0, 0), corpo para cima.
  let { altura = 90, cor = 'var(--erro-suave, var(--borda))' }: { altura?: number; cor?: string } = $props();
  const k = $derived(altura / 93);
  const T = 'translate(-73.854 -38.715) scale(.13524)';
</script>

<g transform={`scale(${k}) translate(-4.3 -92.7)`}>
  <path d="M547.09 309.4s.792-21.978 30.714-22.143c29.923-.165 30.714 22.143 30.714 22.143v142.14c-1.553 5.687-3.937 11.189-13.929 15v338.57c-11.093 6.06-4.643 51.548-10.714 167.86h-12.15c-3.87-115.83.53-164.61-10.71-167.86V466.54c-4.78-3.906-10.016-4.156-13.929-15z" transform={T} style={`fill:${cor}`} class="corpo" />
  {#each [778, 717, 655, 593, 537] as y (y)}<path d={`M567.5 ${y}c10.8-2.950 21.300-1.500 25 .7`} transform={T} class="traco-c" />{/each}
  <path d="M1.922 24.333c1.306-.535 3.817-.363 4.637.096" class="cinta" />
</g>

<style>
  .corpo { stroke: var(--texto); stroke-width: 9; stroke-linejoin: round; }
  .traco-c { fill: none; stroke: var(--texto-secundario); stroke-width: 5; }
  .cinta { fill: none; stroke: var(--texto); stroke-width: 0.5; }
</style>
