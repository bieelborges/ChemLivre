<svelte:options namespace="svg" />

<script lang="ts">
  // Béquer do Registro A com largura e altura livres, para figuras que desenham partículas dentro dele.
  // (x, y) é o canto superior esquerdo da parede; `nivel` é a altura do líquido (0 a 1).
  let { x, y, w, h, nivel = 0.85, cor = 'var(--destaque)', opacidade = 0.14, marcas = true }:
    { x: number; y: number; w: number; h: number; nivel?: number; cor?: string; opacidade?: number; marcas?: boolean } = $props();
  const uid = $props.id();
  const r = 12;
  const yL = $derived(y + h * (1 - nivel));
  const d = $derived(`M${x - 10} ${y - 6} L${x} ${y + 2} V${y + h - r} Q${x} ${y + h} ${x + r} ${y + h} H${x + w - r} Q${x + w} ${y + h} ${x + w} ${y + h - r} V${y - 2} Q${x + w} ${y - 6} ${x + w - 4} ${y - 6} Z`);
</script>

<g>
  <defs><clipPath id={`${uid}-b`}><path {d} /></clipPath></defs>
  <path {d} class="corpo" />
  <g clip-path={`url(#${uid}-b)`}>
    <rect {x} y={yL} width={w} height={y + h - yL} fill={cor} fill-opacity={opacidade} />
    <ellipse cx={x + w / 2} cy={yL} rx={w / 2} ry="4" class="menisco" style={`stroke:${cor}`} />
  </g>
  {#if marcas}
    {#each [0.2, 0.4, 0.6, 0.8] as f (f)}<line x1={x + w - 12} x2={x + w} y1={y + h * (1 - f)} y2={y + h * (1 - f)} class="grad" />{/each}
  {/if}
  <path {d} class="contorno" />
</g>

<style>
  .corpo { fill: var(--destaque-suave); fill-opacity: 0.35; }
  .contorno { fill: none; stroke: var(--texto); stroke-width: 2px; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
  .menisco { fill: var(--superficie); fill-opacity: 0.45; stroke-width: 1.2px; vector-effect: non-scaling-stroke; }
  .grad { stroke: var(--texto-secundario); stroke-width: 1px; vector-effect: non-scaling-stroke; }
</style>
