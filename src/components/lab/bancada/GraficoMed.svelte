<script lang="ts">
  // GraficoMed.svelte — a água: três alvos em linha, com a faixa de tolerância de cada vidraria; os metais: a régua de densidades.
  import { fmt } from '../../../lab/formato';
  import { METAIS, VIDRARIAS } from '../../../lab/modelos/medidas-densidade';
  import { CILINDROS, type BancadaMedidas } from '../../../lab/motor/medidas-e-densidade.svelte';
  let { b, tipo }: { b: BancadaMedidas; tipo: 'agua' | 'metais' } = $props();
  const x = (v: number) => 172 + Math.max(-1.05, Math.min(1.05, (v - 10) / 0.6)) * 112;
  const xr = (r: number) => 20 + ((Math.max(2, Math.min(10, r)) - 2) / 8) * 262;
</script>

{#if tipo === 'agua'}
  <svg viewBox="0 0 300 122" role="img" aria-label="Volume que saiu de verdade em cada medida, contra 10 mililitros">
    <line class="alvo" x1={x(10)} x2={x(10)} y1="4" y2="102" />
    {#each VIDRARIAS as v, i}
      {@const y = 20 + i * 32}
      <text class="nome" x="2" y={y + 4}>{v.id === 'pipeta' ? 'Pipeta' : v.nome}</text>
      <rect class="faixa" x={x(10 - v.tol_mL)} y={y - 11} width={x(10 + v.tol_mL) - x(10 - v.tol_mL)} height="22" rx="3" />
      {#each b.volumes(v.id) as V, n}<circle class={v.id} cx={x(V)} cy={y - 6 + n * 6} r="4.5" />{/each}
    {/each}
    {#each [9.5, 10, 10.5] as g}<text class="num" x={x(g)} y="118" text-anchor="middle">{fmt(g, 1)} mL</text>{/each}
  </svg>
{:else}
  <svg viewBox="0 0 300 92" role="img" aria-label="Régua de densidades com alumínio, ferro e cobre e os seus cilindros">
    <line class="eixo" x1="20" x2="282" y1="50" y2="50" />
    {#each METAIS as m}<line class="ref" x1={xr(m.rho)} x2={xr(m.rho)} y1="50" y2="66" /><text class="nome" x={xr(m.rho)} y="78" text-anchor="middle">{m.id}</text><text class="num" x={xr(m.rho)} y="90" text-anchor="middle">{fmt(m.rho, 2)}</text>{/each}
    {#each CILINDROS as c}
      {@const r = b.densidade(c.id)}
      {#if r}<path class="pino" d={`M${xr(r)},48 l-8,-14 a9,9 0 1 1 16,0 z`} /><text class="letra" x={xr(r)} y="33" text-anchor="middle">{c.id}</text><text class="num" x={xr(r)} y="12" text-anchor="middle">{b.densidadeTexto(c.id)}</text>{/if}
    {/each}
  </svg>
{/if}

<style>
  svg { display: block; width: 100%; max-width: 30rem; height: auto; }
  text { font-family: var(--fonte-texto); font-size: 11px; fill: var(--texto); }
  .nome { font-weight: 600; } .num { font-size: 10px; fill: var(--texto-secundario); }
  .alvo { stroke: var(--destaque); stroke-width: 2; }
  .faixa { fill: var(--texto-secundario); fill-opacity: 0.18; }
  circle { stroke: var(--superficie); stroke-width: 1.4; } .bequer { fill: #c7702a; } .proveta { fill: #2f7bc4; } .pipeta { fill: #a05bc0; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 2; } .ref { stroke: var(--texto); stroke-width: 2.4; }
  .pino { fill: var(--destaque); } .letra { fill: var(--superficie); font-weight: 700; }
</style>
