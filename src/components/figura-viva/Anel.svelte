<script lang="ts" module>
  /** Vértice k do hexágono (0 em cima, sentido horário), a uma distância r do centro. */
  export const vert = (x: number, y: number, r: number, k: number) => { const t = (Math.PI / 3) * k - Math.PI / 2; return { x: x + r * Math.cos(t), y: y + r * Math.sin(t) }; };
</script>
<script lang="ts">
  // Anel de seis carbonos com grupos presos: duplas em k → k+1; `quebrado` tira o preenchimento aromático.
  let { x, y, r = 48, subs = {}, duplas = [0, 2, 4], quebrado = false, dist = 25 }: { x: number; y: number; r?: number; subs?: Record<number, string>; duplas?: number[]; quebrado?: boolean; dist?: number } = $props();
  const pts = $derived(Array.from({ length: 6 }, (_, k) => vert(x, y, r, k)).map((p) => `${p.x},${p.y}`).join(' '));
</script>

<g style="pointer-events: none">
  <polygon points={pts} class="an" class:quebrado />
  {#each duplas as k (k)}{@const a = vert(x, y, r - 9, k)}{@const b = vert(x, y, r - 9, (k + 1) % 6)}<line x1={a.x + (b.x - a.x) * 0.1} y1={a.y + (b.y - a.y) * 0.1} x2={b.x - (b.x - a.x) * 0.1} y2={b.y - (b.y - a.y) * 0.1} class="lig" />{/each}
  {#each Object.entries(subs) as [k, t] (k + t)}{@const a = vert(x, y, r, +k)}{@const b = vert(x, y, r + dist, +k)}{@const m = vert(x, y, r + dist - 11, +k)}
    <line x1={a.x} y1={a.y} x2={m.x} y2={m.y} class="lig" /><text x={b.x + ([1, 2].includes(+k) ? -5 : [4, 5].includes(+k) ? 5 : 0)} y={b.y + (+k === 0 ? 2 : +k === 3 ? 9 : 5)} text-anchor={[1, 2].includes(+k) ? 'start' : [4, 5].includes(+k) ? 'end' : 'middle'} class="simb gr">{t}</text>{/each}
</g>

<style>
  .an { fill: var(--acidos-suave); stroke: var(--texto); stroke-width: 2.4; stroke-linejoin: round; transition: fill 0.3s; } .an.quebrado { fill: var(--superficie); } .gr { font-size: 15px; }
</style>
