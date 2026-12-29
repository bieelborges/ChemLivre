<script lang="ts">
  // FusaoAldolica.svelte — as faixas de fusão do bruto e dos cristais na mesma escala, com a faixa da dibenzalacetona pura.
  import { fmt } from '../../../lab/formato';
  import { PF_DBA } from '../../../lab/modelos/aldolica-cruzada';
  import type { BancadaAldolica } from '../../../lab/motor/aldolica-cruzada.svelte';
  let { b }: { b: BancadaAldolica } = $props();
  const min = $derived((b.pfBruto?.[0] ?? 100) < 95 ? 40 : 95);
  const X = (T: number) => 12 + ((Math.max(min, T) - min) / (115 - min)) * 280;
  const marcas = $derived(min === 95 ? [95, 100, 105, 110, 115] : [40, 60, 80, 100, 115]);
  const faixas = $derived([{ nome: 'bruto', f: b.pfBruto, y: 42 }, { nome: 'cristais', f: b.pfPuro, y: 84 }]);
</script>

<div class="fusao-a">
  <p><strong>Faixa de fusão</strong></p>
  <svg viewBox="0 0 304 130" role="img" aria-label={faixas.map((x) => `${x.nome}: ${x.f ? `de ${fmt(x.f[0], 1)} a ${fmt(x.f[1], 1)} graus` : 'ainda não medido'}`).join('; ')}>
    <rect class="puro" x={X(PF_DBA[0])} y="16" width={X(PF_DBA[1]) - X(PF_DBA[0])} height="94" />
    <text class="t" x={X(PF_DBA[1]) + 2} y="12" text-anchor="end">pura: 110 a 111</text>
    <line class="eixo" x1="12" x2="292" y1="110" y2="110" />
    {#each marcas as T, i}<line class="eixo" x1={X(T)} x2={X(T)} y1="110" y2="114" /><text class="t" x={X(T)} y="126" text-anchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}>{T}{i === 0 ? ' °C' : ''}</text>{/each}
    {#each faixas as x, i}
      <text class="t" x="12" y={x.y - 6}>{x.nome}{x.f ? `: ${fmt(x.f[0], 1)} a ${fmt(x.f[1], 1)}` : ': falta medir'}</text>
      {#if x.f}<rect class="faixa" class:final={i === 1} x={X(x.f[0])} y={x.y} width={Math.max(3, X(x.f[1]) - X(x.f[0]))} height="13" rx="3" />{/if}
    {/each}
  </svg>
  <p class="legenda">{b.pfBruto && b.pfBruto[1] < 95 ? 'Muito baixa: há bastante benzalacetona, que funde a 39–42 °C.' : b.pfPuro && b.pfBruto ? 'Mais alta e mais estreita: a impureza saiu.' : 'A impureza puxa a faixa para baixo e a alarga.'}</p>
</div>

<style>
  .fusao-a { display: grid; gap: var(--espaco-1); }
  .fusao-a p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .t { fill: var(--texto); font-family: var(--fonte-texto); font-size: 11px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .puro { fill: var(--destaque-suave); }
  .faixa { fill: var(--aviso); }
  .faixa.final { fill: var(--destaque); }
</style>
