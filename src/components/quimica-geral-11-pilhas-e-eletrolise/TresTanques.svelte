<script lang="ts">
  // Cena 6: três banhos ligados em fila recebem os mesmos elétrons; cada átomo cobra um preço diferente.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, massa } from '../../lib/quimica-geral-11-pilhas-e-eletrolise';
  let { descricao }: { descricao: string } = $props();
  const T = dados.tanques.lista, X = [66, 180, 294], F = dados.faraday.F;
  let e = $state(0);
  const g = (m: number) => m.toFixed(2).replace('.', ','), min = $derived(Math.round((e * 0.01 * F) / 2 / 60));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Três tanques">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 14 60 H 346" class="fio" />{#each Array.from({ length: e }) as _, i (i)}<circle cx={28 + i * 26} cy="60" r="8" class="el" /><text x={28 + i * 26} y="64" text-anchor="middle" class="mini">−</text>{/each}<text x="14" y="34" class="rot">elétrons que passaram: {e} × 0,01 mol{e ? ` (${min} min a 2 A)` : ''}</text>
    {#each T as m, k (m.e)}{@const n = Math.floor(e / m.n)}<path d={`M ${X[k] - 48} 104 V 226 Q ${X[k] - 48} 232 ${X[k] - 42} 232 H ${X[k] + 42} Q ${X[k] + 48} 232 ${X[k] + 48} 226 V 104`} class="vidro-c" /><rect x={X[k] - 45} y="120" width="90" height="109" class="liq" /><path d={`M ${X[k]} 60 V 112`} class="fio" />
      <!-- colher -->
      <path d={`M ${X[k]} 112 V 176`} class="cabo" /><ellipse cx={X[k]} cy="196" rx="16" ry="22" class="colher" />{#each Array.from({ length: n }) as _, i (i)}<circle cx={X[k] - 22 + (i % 2) * 44} cy={212 - Math.floor(i / 2) * 17.5} r="8" class={'at ' + m.e} />{/each}
      <!-- parcela paga do próximo átomo -->
      {#each Array.from({ length: m.n }) as _, i (i)}<circle cx={X[k] - (m.n - 1) * 6.5 + i * 13} cy="252" r="5" class="vaga" class:paga={i < e - n * m.n} />{/each}<text x={X[k]} y="92" text-anchor="end" dx="-8" class="rot-b">{m.ion}</text><text x={X[k]} y="276" text-anchor="middle" class="rot-b">{e ? `${g(massa(n * m.n * 0.01 * F, m.M, m.n))} g` : ''}</text>{/each}
    <path d="M 50 306 H 310" class="eixo" /><circle cx={50 + (e / 12) * 260} cy="306" r="15" class="bot" /><Alca x={50 + (e / 12) * 260} y={306} rotulo="Elétrons que passaram" min={0} max={12} valor={e} texto={`${e} centésimos de mol`} aomover={(p) => (e = lim(Math.round(((p.x - 50) / 260) * 12), 0, 12))} aoseta={(d) => (e = lim(e + d, 0, 12))} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if e === 12}A mesma corrente fez doze pratas, seis cobres e dois cromos. Cromar custa caro: seis elétrons por átomo.
    {:else if e >= 6}{e} de prata, {Math.floor(e / 2)} de cobre, {Math.floor(e / 6)} de cromo. O preço de cada átomo é a carga do íon.
    {:else if e}{e} {e > 1 ? 'pratas prontas' : 'prata pronta'}; {e < 2 ? 'o cobre ainda espera um elétron' : `${Math.floor(e / 2)} de cobre`}; cromo ainda juntando. Continue até doze.
    {:else}Três colheres no mesmo fio: por elas passam os mesmos elétrons. Qual ganha mais metal? Aposte e arraste.{/if}
  </p>
</section>

<style>
  .fio { fill: none; stroke: var(--texto); stroke-width: 3; } .liq { fill: var(--destaque); fill-opacity: 0.12; } .el { fill: var(--destaque); } .mini { font-size: 12px; font-weight: 800; fill: var(--superficie); } .cabo { stroke: var(--texto-secundario); stroke-width: 7; } .colher { fill: var(--texto-secundario); } .at { stroke: var(--texto); stroke-width: 1.6; } .at.Ag { fill: var(--borda); } .at.Cu { fill: var(--solidos); } .at.Cr { fill: var(--redox); } .vaga { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .vaga.paga { fill: var(--destaque); stroke: var(--destaque); } .bot { fill: var(--destaque); }
</style>
