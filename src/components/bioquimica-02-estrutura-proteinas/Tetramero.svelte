<script lang="ts">
  // Hemoglobina: quatro subunidades com heme. `aberta` (0 = R, apertada e cheia; 1 = T, com a cavidade central livre) gira um par sobre o outro.
  let { x, y, r = 30, cheios, aberta, bpg = false, acido = 0 }: { x: number; y: number; r?: number; cheios: number; aberta: number; bpg?: boolean; acido?: number } = $props();
  const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
  const g = $derived(r * (0.86 + 0.16 * aberta));
</script>

<g style="pointer-events: none">
  {#each S as [a, b], i (i)}<g style={`transform: translate(${x + a * g}px, ${y + b * g}px) rotate(${b * aberta * 9}deg)`} class="sub"><rect x={-r * 0.92} y={-r * 0.92} width={r * 1.84} height={r * 1.84} rx={r * 0.6} class={i % 3 ? 'be' : 'al'} /><path d={`M ${-r * 0.42} 0 L 0 ${-r * 0.3} L ${r * 0.42} 0 L 0 ${r * 0.3} Z`} class="heme" />{#if i < cheios}<circle cx={-r * 0.12} cy="0" r={r * 0.17} class="o2" /><circle cx={r * 0.16} cy="0" r={r * 0.17} class="o2" />{/if}{#if i < acido}<text x={a * r * 0.5} y={b * r * 0.62 + 4} text-anchor="middle" class="h">H⁺</text>{/if}</g>{/each}
  {#if bpg}<g style={`transform: translate(${x}px, ${y}px)`}><path d="M 0 -11 L 11 0 L 0 11 L -11 0 Z" class="bpg" /></g>{/if}
</g>

<style>
  .sub { transition: transform 0.45s ease-in-out; } @media (prefers-reduced-motion: reduce) { .sub { transition: none; } }
  .al { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2; } .be { fill: var(--elementos-suave); stroke: var(--elementos); stroke-width: 2; } .heme { fill: var(--superficie); stroke: var(--erro); stroke-width: 2; }
  .o2 { fill: var(--erro); } .h { font-size: 11px; font-weight: 700; fill: var(--texto); } .bpg { fill: var(--redox); stroke: var(--superficie); stroke-width: 1.5; }
</style>
