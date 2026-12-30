<script lang="ts">
  // Termômetro de bulbo: `f` de 0 a 1 é a altura da coluna. (x, y) = centro do bulbo; `h` = comprimento do tubo.
  let { x, y, h = 90, f, marcas = [] }: { x: number; y: number; h?: number; f: number; marcas?: { f: number; t: string }[] } = $props();
  const c = $derived(Math.min(1, Math.max(0, f)));
</script>

<g style="pointer-events: none">
  <path d={`M ${x - 5} ${y - 7} V ${y - h - 6} A 5 5 0 0 1 ${x + 5} ${y - h - 6} V ${y - 7} A 9 9 0 1 1 ${x - 5} ${y - 7} Z`} class="tv" /><circle cx={x} cy={y} r="6" class="tm" /><rect x={x - 2.2} y={y - 8 - (h - 8) * c} width="4.400" height={4 + (h - 8) * c} class="tm" />
  {#each marcas as m, i (i)}<path d={`M ${x + 5} ${y - 8 - (h - 8) * m.f} h 6`} class="mk" /><text x={x + 14} y={y - 4 - (h - 8) * m.f} class="rot">{m.t}</text>{/each}
</g>

<style>.tv { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; } .tm { fill: var(--erro); } .mk { stroke: var(--texto-secundario); stroke-width: 1.4; }</style>
