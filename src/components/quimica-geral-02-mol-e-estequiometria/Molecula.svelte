<script lang="ts" module>
  type A = [string, number, number];
  /** Átomos de cada molécula, em unidades de raio (centro em 0, 0). */
  export const FORMAS: Record<string, A[]> = {
    H2: [['H', -0.6, 0], ['H', 0.6, 0]], N2: [['N', -0.75, 0], ['N', 0.75, 0]], O2: [['O', -0.8, 0], ['O', 0.8, 0]],
    H2O: [['H', -1, 0.7], ['H', 1, 0.7], ['O', 0, -0.1]], NH3: [['H', -1.05, 0.6], ['H', 1.05, 0.6], ['H', 0, -1.15], ['N', 0, 0]], CO2: [['O', -1.4, 0], ['O', 1.4, 0], ['C', 0, 0]], CO: [['C', -0.75, 0], ['O', 0.75, 0]],
    C3H8: [['H', -2.6, 0.1], ['H', -1.7, 1.25], ['H', -1.9, -1.1], ['H', -0.55, -1.75], ['H', 0.55, -1.75], ['H', 1.9, -1.1], ['H', 1.7, 1.25], ['H', 2.6, 0.1], ['C', -1.5, 0.1], ['C', 1.5, 0.1], ['C', 0, -0.65]],
    Fe: [['Fe', 0, 0]], Fe2O3: [['O', -1.75, 0.55], ['O', 0, 0.75], ['O', 1.75, 0.55], ['Fe', -0.95, -0.4], ['Fe', 0.95, -0.4]],
  };
  const R: Record<string, number> = { H: 0.62, C: 1, N: 1, O: 0.95, Fe: 1.15 };
</script>
<script lang="ts">
  let { id, x = 0, y = 0, r = 7, giro = 0 }: { id: string; x?: number; y?: number; r?: number; giro?: number } = $props();
</script>

<g transform={`translate(${x} ${y}) rotate(${giro}) scale(${r})`} style="pointer-events: none">{#each FORMAS[id]! as [e, a, b], i (i)}<circle cx={a} cy={b} r={R[e]} class={`e-${e}`} />{/each}</g>

<style>
  circle { stroke: var(--texto); stroke-width: 0.14; } .e-H { fill: var(--superficie); } .e-C { fill: var(--texto-secundario); } .e-N { fill: var(--destaque); } .e-O { fill: var(--erro); } .e-Fe { fill: var(--elementos); }
</style>
