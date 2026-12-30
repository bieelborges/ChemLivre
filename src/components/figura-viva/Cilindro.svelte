<script lang="ts">
  // Cilindro com êmbolo, visto em corte. `y` = face de baixo do êmbolo; `calor` de 0 (frio) a 1 (quente) pinta o gás.
  import type { Snippet } from 'svelte';
  let { x, w, base, topo, y, calor = 0.4, haste = 0, isolado = false, dentro }: { x: number; w: number; base: number; topo: number; y: number; calor?: number; haste?: number; isolado?: boolean; dentro?: Snippet } = $props();
</script>

<g style="pointer-events: none">
  {#if isolado}<path d={`M ${x - 9} ${topo} V ${base + 9} H ${x + w + 9} V ${topo}`} class="la" />{/if}
  <rect {x} {y} width={w} height={Math.max(0, base - y)} style={`fill: color-mix(in srgb, var(--erro) ${Math.round(Math.min(1, Math.max(0, calor)) * 100)}%, var(--destaque)); opacity: 0.2`} />
  {@render dentro?.()}
  {#if haste}<path d={`M ${x + w / 2} ${y - 12} V ${y - 12 - haste}`} class="haste" />{/if}
  <rect x={x + 1.500} y={y - 12} width={w - 3} height="12" rx="2" class="emb" />
  <path d={`M ${x} ${topo} V ${base} H ${x + w} V ${topo}`} class="par-c" />
</g>

<style>
  .par-c { fill: none; stroke: var(--texto); stroke-width: 4; stroke-linejoin: round; } .emb { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.6; } .haste { stroke: var(--texto-secundario); stroke-width: 8; } .la { fill: none; stroke: var(--solidos); stroke-width: 13; stroke-dasharray: 5 2; opacity: 0.75; }
</style>
