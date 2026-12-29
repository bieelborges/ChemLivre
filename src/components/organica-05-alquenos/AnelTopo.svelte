<script lang="ts">
  // Anel de cinco carbonos visto de cima. Cunha = vem para o leitor; tracejado = vai para trás.
  import type { Centro } from '../../lib/organica-05-alquenos';
  let { c1 = {}, c2 = {}, dupla = false, epoxido = false, aberto = false, ponte = '', r = 30, letra = 11 }: { c1?: Centro; c2?: Centro; dupla?: boolean; epoxido?: boolean; aberto?: boolean; ponte?: string; r?: number; letra?: number } = $props();
  const P = $derived([-36, 36, 108, 180, 252].map((g) => ({ x: Math.cos((g * Math.PI) / 180) * r, y: Math.sin((g * Math.PI) / 180) * r })));
  const rumo = (k: number, desvio: number, L: number) => { const g = ((k ? 36 : -36) + desvio) * (Math.PI / 180); return { x: P[k].x + Math.cos(g) * L, y: P[k].y + Math.sin(g) * L }; };
  const L = $derived(r * 0.62);
  // carbono 1 em cima à direita, 2 embaixo: a cunha fica para fora, o tracejado para o meio da direita
  const G = $derived([c1, c2].flatMap((c, k) => {
    const s = k ? 1 : -1;
    return [
      c.cunha && { k, tipo: 'cunha', t: c.cunha, p: rumo(k, c.traco || epoxido ? s * 42 : 0, L) },
      c.traco && { k, tipo: 'traco', t: c.traco, p: rumo(k, c.cunha ? -s * 32 : 0, L) },
      c.plano && { k, tipo: 'plano', t: c.plano, p: rumo(k, aberto ? s * 42 : 0, L) },
      aberto && { k, tipo: 'dupla', t: 'O', p: rumo(k, -s * 32, L) },
    ].filter((x) => !!x);
  }));
  const cunha = (a: { x: number; y: number }, b: { x: number; y: number }) => { const d = Math.hypot(b.x - a.x, b.y - a.y), nx = (-(b.y - a.y) / d) * 3.4, ny = ((b.x - a.x) / d) * 3.4; return `M ${a.x} ${a.y} L ${b.x + nx} ${b.y + ny} L ${b.x - nx} ${b.y - ny} Z`; };
  const pares = $derived(aberto ? [[1, 2], [2, 3], [3, 4], [4, 0]] : [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]);
</script>

<g class="anel">
  {#each pares as [a, b], k (k)}<line x1={P[a].x} y1={P[a].y} x2={P[b].x} y2={P[b].y} class="lig" />{/each}
  {#if dupla}<line x1={P[0].x - 5} y1={P[0].y + 4} x2={P[1].x - 5} y2={P[1].y - 4} class="lig pi" />{/if}
  {#if epoxido || ponte}
    {@const q = { x: P[0].x + r * 0.62, y: 0 }}
    <line x1={P[0].x} y1={P[0].y} x2={q.x} y2="0" class="traco fino" /><line x1={P[1].x} y1={P[1].y} x2={q.x} y2="0" class="traco fino" />
    <circle cx={q.x} cy="0" r={letra * 0.75} class="fundo" /><text x={q.x} y={letra * 0.36} text-anchor="middle" class="bola-t" style={`font-size:${letra}px`}>{ponte || 'O'}</text>
  {/if}
  {#each G as g, i (i)}
    {#if g.tipo === 'cunha'}<path d={cunha(P[g.k], g.p)} class="cunha" />
    {:else if g.tipo === 'traco'}<line x1={P[g.k].x} y1={P[g.k].y} x2={g.p.x} y2={g.p.y} class="traco" />
    {:else if g.tipo === 'dupla'}{@const s = g.k ? 1.8 : -1.8}<line x1={P[g.k].x + s} y1={P[g.k].y - 1.8} x2={g.p.x + s} y2={g.p.y - 1.8} class="lig" /><line x1={P[g.k].x - s} y1={P[g.k].y + 1.8} x2={g.p.x - s} y2={g.p.y + 1.8} class="lig" />
    {:else}<line x1={P[g.k].x} y1={P[g.k].y} x2={g.p.x} y2={g.p.y} class="lig" />{/if}
    <text x={P[g.k].x + (g.p.x - P[g.k].x) * 1.18 + (g.p.x - P[g.k].x > 3 ? 1 : -2)} y={P[g.k].y + (g.p.y - P[g.k].y) * 1.42 + letra * 0.36} text-anchor={g.p.x - P[g.k].x > 3 ? 'start' : 'middle'} class="bola-t" class:novo={g.t !== 'CH₃'} style={`font-size:${letra}px`}>{g.t}</text>
  {/each}
</g>

<style>
  .lig { stroke-width: 2.2; }
  .pi { stroke: var(--redox); }
  .traco { stroke-width: 6; }
  .traco.fino { stroke-width: 4; }
  .fundo { fill: var(--fundo); }
  .novo { fill: var(--destaque-texto); }
</style>
