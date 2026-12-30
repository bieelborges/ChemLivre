<script lang="ts">
  // Cena 4: à esquerda pingue NH₃; à direita acenda a chama sob a ureia. Mesmo Al³⁺, dois sólidos.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import ContaGotas from '../figura-viva/ContaGotas.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  let { descricao }: { descricao: string } = $props();
  let g = $state(0), dif = $state(1), ch = $state(0), t = $state(0);
  $effect(() => { if (dif < 1) return correr((dt) => (dif = Math.min(1, dif + dt * 0.7))); });
  $effect(() => { if (ch > 0.75 && t < 1) return correr((dt) => (t = Math.min(1, t + dt * 0.22))); });
</script>

{#snippet bequer(x: number)}<path d={`M ${x - 70} 66 V 208 Q ${x - 70} 218 ${x - 60} 218 H ${x + 60} Q ${x + 70} 218 ${x + 70} 208 V 66`} class="vidro-c" />{/snippet}

<section role="group" class="bloco fv" data-area="solidos" aria-label="O reagente que nasce por dentro">
  <svg viewBox="0 0 400 340" class="cena-svg" role="group" aria-label={descricao}>
    <text x="96" y="20" text-anchor="middle" class="rot-b">NH₃ pingada</text><text x="304" y="20" text-anchor="middle" class="rot-b">ureia aquecida</text>
    <rect x="27" y="86" width="138" height="131" class="liq" /><rect x="235" y="86" width="138" height="131" class="liq" />
    {#if g}<ellipse cx="96" cy={92 + dif * 24} rx={12 + dif * 26} ry={8 + dif * 20} class="oh" style={`opacity:${0.75 * (1 - dif)}`} />{#each Array(g) as _, j (j)}{@const f = j === g - 1 ? dif : 1}<path d={`M ${58 + j * 26} ${100 + f * 92} q 6 -16 20 -10 q 14 -10 20 4 q 14 4 6 16 q -10 12 -24 6 q -16 6 -22 -4 Z`} class="gel" />{/each}{/if}
    {#each Array(12) as _, i (i)}{@const x = 244 + (i % 4) * 29 + sorte(i, 2) * 6}{@const y = 108 + Math.floor(i / 4) * 30}<circle cx={x} cy={y} r="5" class="ur" style={`opacity:${1 - t}`} />{#if t > 0.05 && t < 0.95}<text x={x + 9} y={y - 4} class="mo">OH⁻</text>{/if}{/each}
    {#each Array(9) as _, i (i)}{@const r = 9 * t}{@const x = 254 + (i % 5) * 25 + Math.floor(i / 5) * 12}{@const y = 208 - Math.floor(i / 5) * 15 - (1 - t) * (30 + sorte(i, 5) * 60)}<path d={`M ${x} ${y - r} L ${x + r} ${y} L ${x} ${y + r} L ${x - r} ${y} Z`} class="cr" />{/each}
    {@render bequer(96)}{@render bequer(304)}<path d="M 244 226 H 364" class="tela" />
    <!-- bico -->
    <path d="M 296 300 V 268 H 312 V 300 M 284 304 H 324" class="bico" />{#if ch > 0.05}<path d={`M 294 266 Q ${288 - ch * 4} ${262 - ch * 16} 304 ${262 - ch * 34} Q ${320 + ch * 4} ${262 - ch * 16} 314 266 Z`} class="fogo" />{/if}
    <path d="M 330 292 H 386" class="trilho" /><circle cx={332 + ch * 52} cy="292" r="10" class="alca" /><Alca x={332 + ch * 52} y={292} h={44} rotulo="Abrir o gás do bico" min={0} max={100} valor={Math.round(ch * 100)} texto={ch > 0.75 ? 'chama alta' : ch > 0.05 ? 'chama baixa' : 'apagado'} cursor="ew-resize" aomover={(q) => (ch = lim((q.x - 332) / 52, 0, 1))} aoseta={(d) => (ch = lim(ch + d * 0.2, 0, 1))} /><text x="358" y="324" text-anchor="middle" class="rot">gás</text>
    {#if g < 3}<text x="96" y="332" text-anchor="middle" class="rot">NH₃</text><Peca casa={{ x: 96, y: 278 }} alvos={[{ id: 'a', x: 96, y: 130, nome: 'béquer da esquerda' }]} raio={86} rotulo="Conta-gotas com NH₃" mostrarLugares={false} aoencaixar={() => { g++; dif = 0; }}>{#snippet children()}<ContaGotas cor="var(--destaque-suave)" />{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if t >= 1}Sólido denso e compacto: o OH⁻ nasceu aos poucos e por igual, da ureia que reagiu com a água. {g ? '' : 'Compare com a NH₃ pingada.'}
    {:else if ch > 0.75}Perto de 100 °C a ureia solta OH⁻ em todo o volume.
    {:else if g && dif < 1}Onde a gota cai sobra OH⁻, e o sólido se forma ali mesmo.
    {:else if g}Massa gelatinosa, que ocupa muito volume e prende impurezas. {ch > 0.05 ? 'Do outro lado, falta calor.' : 'Agora abra o gás do outro lado.'}
    {:else}Dois béqueres com o mesmo Al³⁺. Pingue NH₃ no primeiro; no segundo, abra o gás.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { g = 0; dif = 1; ch = 0; t = 0; }}>Recomeçar</button>
</section>

<style>.liq { fill: var(--destaque-suave); opacity: 0.6; } .oh { fill: var(--redox); } .gel { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; opacity: 0.9; } .ur { fill: var(--acidos); } .mo { font-size: 11px; font-weight: 700; fill: var(--redox); } .cr { fill: var(--solidos); stroke: var(--superficie); stroke-width: 0.8; } .tela { stroke: var(--texto-secundario); stroke-width: 4; stroke-dasharray: 5 2; } .bico { fill: none; stroke: var(--texto-secundario); stroke-width: 4; } .fogo { fill: var(--aviso); opacity: 0.85; } .trilho { stroke: var(--borda); stroke-width: 7; stroke-linecap: round; }</style>
