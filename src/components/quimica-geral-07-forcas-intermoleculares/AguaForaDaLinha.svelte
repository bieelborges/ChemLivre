<script lang="ts">
  // Cena 2: prolongar a reta H2Te, H2Se, H2S até o período 2 e descobrir quanto a água foge dela.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, previsto } from '../../lib/quimica-geral-07-forcas-intermoleculares';
  let { descricao }: { descricao: string } = $props();
  const F = dados.hidretos.familias.map((f) => ({ grupo: f.grupo, p: f.pontos.map((x) => ({ n: x[0] as string, t: x[1] as number })) }));
  let g = $state(20), solto = $state(false), fam = $state(0);
  const X = (k: number) => 66 + k * 60, Y = (t: number) => 138 - t * 1.02;
  const f = $derived(F[fam]), prev = $derived(previsto(f.p.map((x) => x.t))), dif = $derived(Math.round(f.p[0].t - prev));
  const sin = (v: number) => String(Math.round(v)).replace('-', '−');
  const COR = ['agua', 'hal', 'nit', 'car'];
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="A água fora da linha">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 36 24 V 316" class="eixo" /><path d={`M 36 ${Y(0)} H 268`} class="guia-c" />
    {#each [100, 0, -100] as t (t)}<text x="32" y={Y(t) + 4} text-anchor="end" class="rot">{sin(t)}</text>{/each}<text x="6" y="16" class="rot">ebulição, °C</text>
    {#each [2, 3, 4, 5] as p, k (p)}<text x={X(k)} y="326" text-anchor="middle" class="rot">{p}</text>{/each}<text x="340" y="326" text-anchor="end" class="rot">período</text>
    {#if solto}{#each F as q, j (q.grupo)}{#if j !== fam}<polyline points={q.p.map((x, k) => `${X(k)},${Y(x.t)}`).join(' ')} class="outra" />{/if}{/each}{/if}
    <polyline points={f.p.slice(1).map((x, k) => `${X(k + 1)},${Y(x.t)}`).join(' ')} class="fam" />
    {#if solto}<line x1={X(1)} y1={Y(f.p[1].t)} x2={X(0)} y2={Y(prev)} class="guia-c" /><line x1={X(0)} x2={X(0)} y1={Y(prev)} y2={Y(f.p[0].t) + 8} class="salto" /><circle cx={X(0)} cy={Y(prev)} r="5" class="vaz" />{/if}
    {#each f.p as x, k (x.n)}{#if k > 0 || solto}<circle cx={X(k)} cy={Y(x.t)} r="7" class="pt" /><text x={k === 3 ? X(k) : X(k) + 12} y={Y(x.t) + (k === 3 ? -14 : k ? 18 : -4)} text-anchor={k === 3 ? 'middle' : 'start'} class="rot-b">{x.n}</text>{/if}{/each}
    {#if !solto}<circle cx={X(0)} cy={Y(g)} r="11" class="alca vazia" /><text x={X(0)} y={Y(g) + 4} text-anchor="middle" class="bola-t">?</text><text x={X(0)} y={Y(g) - 18} text-anchor="middle" class="rot-b">H₂O: {sin(g)} °C</text>
      <Alca x={X(0)} y={Y(g)} rotulo="Seu palpite para a ebulição da água pela linha" min={-160} max={110} valor={Math.round(g)} texto={`${Math.round(g)} graus Celsius`} cursor="ns-resize" aomover={(p) => (g = lim((138 - p.y) / 1.02, -160, 110))} aoseta={(d) => (g = lim(g + d * 5, -160, 110))} />{/if}
    <!-- quem segura a água: cada molécula com quatro vizinhas -->
    {#if solto}
      {#each F as q, j (q.grupo)}<rect x="284" y={58 + j * 50} width="70" height="44" class="toque" role="button" tabindex="0" aria-label={`Família de ${q.p[0].n}`} onclick={() => (fam = j)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fam = j; } }} />
        <g class="cart" class:viva={j === fam} transform={`translate(300 ${80 + j * 50})`}><circle r="10" class={COR[j]} />{#each Array([2, 1, 3, 4][j]) as _, i (i)}{@const a = [[0.6, 2.5], [0.8], [0.5, 1.57, 2.64], [0.4, 1.3, 2.2, 4.7]][j][i]}<circle cx={14 * Math.cos(a)} cy={14 * Math.sin(a)} r="4.4" class="hid" />{/each}<text x="24" y="5" class="rot-b">{q.p[0].n}</text></g>{/each}
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if solto && fam === 0}A linha apontava para {sin(prev)} °C (seu palpite: {sin(g)}). A água ferve a 100. São {dif} °C a mais, por causa das ligações de hidrogênio. Toque nas outras famílias.
    {:else if solto && fam === 3}CH₄ quase não foge da linha: o carbono não segura os elétrons com força e não tem par livre.
    {:else if solto}{f.p[0].n} também foge: {dif} °C acima da linha. N, O e F são pequenos, atraem muito os elétrons e têm pares livres.
    {:else}Os três parentes da água já estão no gráfico. Arraste a bolinha até onde a linha aponta e confira.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { solto = !solto; fam = 0; }}>{solto ? 'Outro palpite' : 'Conferir'}</button>
</section>

<style>
  .fam { fill: none; stroke: var(--destaque); stroke-width: 2.4; } .outra { fill: none; stroke: var(--texto-secundario); stroke-width: 1.3; opacity: 0.5; } .pt { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.5; } .vaz { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.8; } .salto { stroke: var(--erro); stroke-width: 3; }
  .cart { pointer-events: none; opacity: 0.6; } .cart.viva { opacity: 1; } .cart circle { stroke: var(--texto); stroke-width: 1.3; } .cart.viva circle { stroke: var(--destaque); stroke-width: 2.2; } .agua { fill: var(--erro-suave); } .hal { fill: var(--acidos-suave); } .nit { fill: var(--redox-suave); } .car { fill: var(--borda); } .hid { fill: var(--superficie); }
</style>
