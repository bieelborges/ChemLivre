<script lang="ts">
  // Cena 3: bateria de carro. Seis células de 2 V em série; uma virada não só deixa de somar: subtrai.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { emSerie } from '../../lib/quimica-geral-11-pilhas-e-eletrolise';
  let { descricao }: { descricao: string } = $props();
  let c = $state<number[]>([]);
  const V = $derived(emSerie(c)), X = (i: number) => 42 + i * 55, k = $derived(Math.max(0, V) / 12);
  const poe = () => { c = [...c, c.length === 2 ? -1 : 1]; }, vira = (i: number) => { c = c.map((x, j) => (j === i ? -x : x)); };
</script>

{#snippet cel(s: number)}<rect x="-24" y="-34" width="48" height="68" rx="7" class="cx" /><rect x={s > 0 ? 2 : -20} y="-24" width="8" height="48" class="pb2" /><rect x={s > 0 ? -12 : 6} y="-24" width="8" height="48" class="pb" /><text x={s > 0 ? 17 : -15} y="-22" text-anchor="middle" class="sinal">+</text><text x={s > 0 ? -18 : 17} y="-22" text-anchor="middle" class="sinal">−</text>{/snippet}
<section role="group" class="bloco fv" data-area="solidos" aria-label="Seis em fila">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <!-- farol -->
    <path d={`M 214 26 L 354 ${26 - 20} V 92 L 214 74 Z`} class="luz" style={`opacity:${k * k * 0.7}`} /><path d="M 214 22 Q 168 24 168 50 Q 168 76 214 78 Z" class="farol" /><text x="14" y="56" class="v">{V}<tspan font-size="17"> V</tspan></text>
    <path d="M 14 170 V 100 H 176 V 78 M 346 170 V 100 H 200 V 78" class="fio" /><path d="M 14 170 H 346" class="fio" />
    {#each [0, 1, 2, 3, 4, 5] as i (i)}{#if i >= c.length}<rect x={X(i) - 24} y="136" width="48" height="68" rx="7" class="lugar" />{/if}{/each}
    {#each c as s, i (i)}<!-- svelte-ignore a11y_click_events_have_key_events --><g role="button" tabindex="0" class="toque" aria-label={`Célula ${i + 1}, ${s > 0 ? 'a favor' : 'invertida'}: virar`} transform={`translate(${X(i)} 170)`} onclick={() => vira(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vira(i); } }}><g class:ruim={s < 0}>{@render cel(s)}</g></g>{/each}
    {#if c.length < 6}<Peca casa={{ x: 180, y: 262 }} w={56} h={76} raio={48} mostrarLugares={false} alvos={[{ id: 'n', x: X(c.length), y: 170, nome: `lugar ${c.length + 1}` }]} rotulo="Célula de 2 volts" aoencaixar={poe}><g>{@render cel(c.length === 2 ? -1 : 1)}</g></Peca><text x="224" y="266" class="rot">{6 - c.length} para encaixar</text>{:else}<text x="180" y="256" text-anchor="middle" class="rot">toque numa célula para virá-la</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if V === 12}12 volts: seis células empurrando no mesmo sentido. É a bateria do carro por dentro.
    {:else if c.includes(-1) && c.length === 6}{V} V, e não 12. {c.filter((x) => x < 0).length > 1 ? 'Há células viradas' : 'Uma célula está virada'}: além de não ajudar, {c.filter((x) => x < 0).length > 1 ? 'elas gastam' : 'ela gasta'} o trabalho das vizinhas. Ache e vire.
    {:else if c.includes(-1)}{V} V. Esperava {c.length * 2}? Olhe os sinais de + e −.
    {:else if c.length}{c.length} {c.length > 1 ? 'células' : 'célula'}: {V} V. O farol precisa de 12.
    {:else}Uma célula de chumbo e ácido dá só 2 V. Encaixe quantas precisar para acender um farol de 12 V.{/if}
  </p>
  {#if c.length}<button type="button" class="recomecar" onclick={() => { c = []; }}>Recomeçar</button>{/if}
</section>

<style>
  .cx { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .ruim .cx { stroke: var(--erro); } .pb { fill: var(--texto-secundario); } .pb2 { fill: var(--solidos); } .sinal { font-size: 15px; font-weight: 800; fill: var(--texto); } .fio { fill: none; stroke: var(--texto-secundario); stroke-width: 3; } .farol { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.6; } .luz { fill: var(--aviso); } .v { font-size: 32px; font-weight: 800; fill: var(--texto); }
</style>
