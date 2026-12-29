<script lang="ts">
  // FusaoRecristalizacao.svelte — as duas faixas de fusão na mesma escala, com a linha do sólido puro.
  import { fmt } from '../../../lab/formato';
  import { PF } from '../../../lab/modelos/recristalizacao';
  import type { BancadaRecristalizacao } from '../../../lab/motor/recristalizacao.svelte';
  let { b }: { b: BancadaRecristalizacao } = $props();
  const X = (T: number) => 12 + ((Math.max(95, T) - 95) / 23) * 280;
  const faixas = $derived([
    { nome: 'bruto', f: b.pfBruto, y: 40 },
    { nome: b.pfFinal?.umido ? 'cristais molhados' : 'cristais', f: b.pfFinal, y: 82 },
  ]);
</script>

<div class="fusao-r">
  <p><strong>Faixa de fusão</strong></p>
  <svg viewBox="0 0 304 128" role="img" aria-label={faixas.map((x) => `${x.nome}: ${x.f ? `de ${fmt(x.f.ini, 1)} a ${fmt(x.f.fim, 1)} graus` : 'ainda não medido'}`).join('; ')}>
    <line class="eixo" x1="12" x2="292" y1="108" y2="108" />
    {#each [95, 100, 105, 110, 115] as T}<line class="eixo" x1={X(T)} x2={X(T)} y1="108" y2="112" /><text class="t" x={X(T)} y="124" text-anchor={T === 95 ? 'start' : 'middle'}>{T}{T === 95 ? ' °C' : ''}</text>{/each}
    <line class="puro" x1={X(PF)} x2={X(PF)} y1="16" y2="108" />
    <text class="t" x={X(PF) + 4} y="12" text-anchor="end">puro: {fmt(PF, 2)}</text>
    {#each faixas as x, i}
      <text class="t" x="12" y={x.y - 6}>{x.nome}{x.f ? `: ${fmt(x.f.ini, 1)} a ${fmt(x.f.fim, 1)}` : ': falta medir'}</text>
      {#if x.f}<rect class:final={i === 1} class="faixa" x={X(x.f.ini)} y={x.y} width={Math.max(3, X(x.f.fim) - X(x.f.ini))} height="13" rx="3" />{/if}
    {/each}
  </svg>
  <p class="legenda">{b.pfFinal && b.pfBruto ? (b.pfFinal.fim - b.pfFinal.ini < 2 ? 'Mais alta e bem mais estreita: o sólido está puro.' : 'A faixa ainda é larga: sobrou impureza ou água.') : 'A impureza puxa a faixa para baixo e a alarga.'}</p>
</div>

<style>
  .fusao-r { display: grid; gap: var(--espaco-1); }
  .fusao-r p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .t { fill: var(--texto); font-family: var(--fonte-texto); font-size: 11px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .puro { stroke: var(--texto); stroke-width: 1.6; stroke-dasharray: 3 3; }
  .faixa { fill: var(--aviso); }
  .faixa.final { fill: var(--destaque); }
</style>
