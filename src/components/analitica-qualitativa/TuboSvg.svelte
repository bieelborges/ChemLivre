<svelte:options namespace="svg" />

<script lang="ts">
  // Tubo de ensaio: líquido, sólidos assentados no fundo ou em suspensão, bolhas e anel. (x, y) = centro da boca.
  import { cor } from './visual';
  let { x, y, w = 30, h = 110, liquido = 'agua', nivel = 0.7, solidos = [], turvo = false, bolhas = false, anel = false }: {
    x: number; y: number; w?: number; h?: number; liquido?: string; nivel?: number;
    solidos?: { nome?: string; cor: string; quanto: number }[]; turvo?: boolean; bolhas?: boolean; anel?: boolean;
  } = $props();
  const uid = $props.id();
  const r = $derived(w / 2);
  const forma = $derived(`M ${x - r} ${y} V ${y + h - r} A ${r} ${r} 0 0 0 ${x + r} ${y + h - r} V ${y}`);
  const topo = $derived(y + h - nivel * (h - 8));
  const alturaMax = $derived(h * 0.42);
  // sólidos empilhados a partir do fundo
  const camadas = $derived.by(() => {
    let base = y + h;
    return solidos.map((s) => { const a = s.quanto * alturaMax; base -= a; return { cor: s.cor, y: base, a }; });
  });
  const graos = $derived(turvo ? Array.from({ length: 34 }, (_, i) => ({
    gx: x - r + 4 + ((i * 47) % 100) / 100 * (w - 8), gy: topo + 5 + ((i * 29) % 100) / 100 * (y + h - topo - 14), c: solidos[i % Math.max(1, solidos.length)]?.cor ?? 'branco',
  })) : []);
</script>

<g>
  <clipPath id={`${uid}-c`}><path d={`${forma} Z`} /></clipPath>
  <path d={`${forma} Z`} class="vidro" stroke="none" style="stroke: none" />
  <g clip-path={`url(#${uid}-c)`}>
    {#if nivel > 0}
      <rect x={x - r} y={topo} width={w} height={y + h - topo} class="liquido" style={`fill:${cor(liquido)}`} />
      <ellipse cx={x} cy={topo} rx={r} ry="2.6" style="fill: var(--aq-branco); opacity: 0.55" />
    {/if}
    {#if turvo}
      <rect x={x - r} y={topo} width={w} height={y + h - topo} style={`fill:${cor(solidos[0]?.cor ?? 'branco')}; opacity: 0.55`} />
      {#each graos as g, i (i)}<circle cx={g.gx} cy={g.gy} r="1.9" class="solido" style={`fill:${cor(g.c)}`} />{/each}
    {:else}
      {#each camadas as c, i (i)}<rect x={x - r} y={c.y} width={w} height={c.a} class="solido" style={`fill:${cor(c.cor)}`} />{/each}
    {/if}
    {#if anel}<rect x={x - r} y={y + h * 0.62} width={w} height="6" style={`fill:${cor('marrom')}`} />{/if}
    {#if bolhas}{#each [0, 1, 2, 3, 4] as b (b)}<circle cx={x - r + 5 + b * ((w - 10) / 4)} cy={y + h - 16 - (b % 2) * 10} r="2.4" class="bolha" style={`fill: var(--superficie); stroke: var(--texto-secundario); animation-delay:${b * 0.23}s`} />{/each}{/if}
  </g>
  <path d={forma} class="contorno" />
  <line x1={x - r - 3} y1={y} x2={x + r + 3} y2={y} class="contorno" />
  <line x1={x - r + 5} y1={y + 10} x2={x - r + 5} y2={y + h * 0.55} class="reflexo" />
</g>
