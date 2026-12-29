<script lang="ts">
  // PlacasCorrosao.svelte — as três placas vistas de cima. Antes: pinta-se a previsão. Depois: previsão ao lado do que nasceu.
  import { PLACAS, type Cor } from '../../../lab/modelos/corrosao-galvanica';
  import { CORES, R_PLACA, X_DOBRA, Y_DOBRA, ZONAS } from '../../../lab/cena/zonasPrego';
  import type { BancadaCorrosao } from '../../../lab/motor/corrosao-galvanica.svelte';
  let { b, mostra }: { b: BancadaCorrosao; mostra: 'previsao' | 'real' } = $props();
  const uid = $props.id();
  const pinta = $derived(mostra === 'previsao' && !b.previsto && !b.vertido && b.modo !== 'demonstracao');
  const NOME = { azul: 'azul, o ferro sai', rosa: 'rosa, o oxigênio reage', nada: 'sem cor' };
  const corDe = (p: (typeof PLACAS)[number]['id'], z: (typeof ZONAS)['cobre'][number]['id']): Cor | undefined => (mostra === 'previsao' ? b.previsao[`${p}-${z}`] : b.vertido ? b.corDe(p, z) : undefined);
  const forca = $derived(mostra === 'previsao' ? 0.85 : b.misturado ? 0 : b.halo * 0.95);
</script>

<svg viewBox="0 0 306 116" role="group" aria-label={mostra === 'previsao' ? 'Sua previsão nas três placas' : 'O que apareceu nas três placas'}>
  <filter id={`${uid}-h`} filterUnits="userSpaceOnUse" x="-5" y="-5" width="10" height="10"><feGaussianBlur stdDeviation="0.32" /></filter>
  {#each PLACAS as p, i}
    <g transform={`translate(${51 + i * 102} 50) scale(10.6 -10.6)`}>
      <circle class="gel" r={R_PLACA} class:mistura={mostra === 'real' && b.misturado} />
      {#each ZONAS[p.id] as z}
        {@const c = corDe(p.id, z.id)}
        {#if c && c !== 'nada'}{#each z.riscos as [a, d]}<line x1={a[0]} y1={a[1]} x2={d[0] + 0.01} y2={d[1]} stroke={CORES[c]} stroke-width="1.7" stroke-linecap="round" opacity={forca} filter={`url(#${uid}-h)`} />{/each}{/if}
      {/each}
      {#if p.id === 'dobrado'}<path class="prego" d={`M-2 ${Y_DOBRA} H${X_DOBRA} V-2.1`} /><path class="cab" d={`M-2 ${Y_DOBRA - 0.45} V${Y_DOBRA + 0.45}`} />
      {:else}<path class="prego" d="M-3.3 0 H3.3" /><path class="cab" d="M-3.3 -0.45 V0.45" /><rect class={p.id} x="-0.65" y="-0.42" width="1.3" height="0.84" rx="0.15" />{/if}
      {#each ZONAS[p.id] as z}
        {@const c = corDe(p.id, z.id)}
        {#if pinta}
          <g class="toque" role="button" tabindex="0" aria-label={`${p.nome}, ${z.nome}: ${c ? NOME[c] : 'sem previsão'}. Tocar troca a cor`} transform={`translate(${z.marca[0]} ${z.marca[1]})`} onclick={() => b.pintar(`${p.id}-${z.id}`)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.pintar(`${p.id}-${z.id}`); } }}>
            <circle class="area" r="1.15" /><circle class="bola" r="0.62" fill={!c ? 'var(--superficie)' : c === 'nada' ? '#ffffff' : CORES[c]} />
            {#if !c}<text transform="scale(1 -1)" y="0.36" text-anchor="middle">?</text>{:else if c === 'nada'}<path class="risco" d="M-0.35 -0.35 L0.35 0.35" />{/if}
          </g>
        {/if}
      {/each}
    </g>
    <text class="nome" x={51 + i * 102} y="112" text-anchor="middle">{p.nome}</text>
  {/each}
</svg>

<style>
  svg { display: block; width: 100%; max-width: 32rem; height: auto; }
  .gel { fill: #f3ecbd; stroke: var(--texto-secundario); stroke-width: 0.12; } .mistura { fill: #a48bbb; }
  .prego { fill: none; stroke: #6c7681; stroke-width: 0.42; stroke-linecap: round; } .cab { stroke: #6c7681; stroke-width: 0.3; }
  .cobre { fill: #c8703f; } .zinco { fill: #dfe6ee; stroke: #7d8791; stroke-width: 0.1; }
  .toque { cursor: pointer; } .area { fill: transparent; } .bola { stroke: #1d2430; stroke-width: 0.14; } .risco { stroke: #1d2430; stroke-width: 0.14; }
  .toque:focus-visible { outline: none; } .toque:focus-visible .bola { stroke: var(--destaque); stroke-width: 0.3; }
  .toque text { font-size: 1.05px; font-weight: 700; fill: var(--texto); } .nome { font-family: var(--fonte-texto); font-size: 10.5px; fill: var(--texto); }
</style>
