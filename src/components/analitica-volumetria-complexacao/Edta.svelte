<script lang="ts">
  // EDTA esquemático centrado em (0,0): dois N e quatro braços COO⁻. `prende` (0–6): quantos sítios levam H⁺. `fechado` 0–1: braços recolhidos no metal.
  let { prende = 0, fechado = 0, e = 1, metal = '' }: { prende?: number; fechado?: number; e?: number; metal?: string } = $props();
  const ab = [[-34, -40], [34, -40], [-52, -2], [52, -2]], fe = [[-14, -46], [14, -46], [-29, -22], [29, -22]];
  // ordem em que os prótons ficam presos: os N seguram por último (K₃ e K₄ são de amônio)
  const P = $derived(ab.map((a, i) => ({ x: a[0]! + (fe[i]![0]! - a[0]!) * fechado, y: a[1]! + (fe[i]![1]! - a[1]!) * fechado })));
  const N = [[-15, 12], [15, 12]];
</script>

<g transform={`scale(${e})`}>
  <path d="M -15 12 L -7 24 H 7 L 15 12" class="ca" />
  {#each P as p, i (i)}{@const n = N[i % 2]!}<path d={`M ${n[0]} ${n[1]} Q ${n[0]! * 1.5 + (p.x - n[0]!) * 0.3} ${(n[1]! + p.y) / 2 + 6} ${p.x} ${p.y}`} class="ca" />{/each}
  {#if metal}<circle cx="0" cy="-20" r="15" class="me" opacity={fechado} /><text y="-16" text-anchor="middle" class="bola-t" opacity={fechado}>{metal}</text>{/if}
  {#each N as n, i (i)}<circle cx={n[0]} cy={n[1]} r="8" class="n" /><text x={n[0]} y={n[1]! + 4} text-anchor="middle" class="bola-t">N</text>{#if prende > i}<circle cx={n[0]! + (i ? 9 : -9)} cy={n[1]! + 8} r="5" class="h" />{/if}{/each}
  {#each P as p, i (i)}<circle cx={p.x} cy={p.y} r="8.500" class="o" /><text x={p.x} y={p.y + 4} text-anchor="middle" class="bola-t">O</text>{#if prende > i + 2}<circle cx={p.x} cy={p.y - 10} r="5" class="h" />{/if}{/each}
</g>

<style>.ca { fill: none; stroke: var(--texto); stroke-width: 2.4; } .n { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.8; } .o { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.8; } .h { fill: var(--erro); stroke: var(--superficie); stroke-width: 1; } .me { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2.4; }</style>
