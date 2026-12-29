<script lang="ts">
  // Cena 2: levar um H do carbono ao oxigênio. Na acetona volta logo; na 2,4-pentanodiona parte fica.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  let { descricao }: { descricao: string } = $props();
  let m = $state(0), enol = $state(false), t = $state(0), foi = $state([false, false]);
  $effect(() => { if (enol && m === 0) return correr((dt) => { t += dt; if (t > 1.3) { enol = false; t = 0; } }); });
  const poe = () => { enol = true; t = 0; foi[m] = true; };
  const C = $derived(m ? { x: 180, y: 118 } : { x: 236, y: 128 }), O = $derived(m ? { x: 118, y: 46 } : { x: 180, y: 40 });
</script>

{#snippet a(x: number, y: number, tx: string, k: string)}<circle cx={x} cy={y} r="16" class={'g ' + k} /><text {x} y={y + 5} text-anchor="middle" class="bola-t">{tx}</text>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="O H que pula">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    {#if m === 0}<path d="M 124 128 L 180 98 L 236 128" class="lig" /><path d={enol ? 'M 180 98 V 40 M 186 92 L 236 118' : 'M 176 98 V 40 M 184 98 V 40'} class="lig" />{@render a(124, 128, 'CH₃', '')}{@render a(180, 98, 'C', '')}{@render a(180, 40, 'O', 'o')}{@render a(236, 128, enol ? 'CH₂' : 'CH₂', '')}
    {:else}<path d="M 62 118 L 118 92 L 180 118 L 242 92 L 298 118" class="lig" /><path d={enol ? 'M 118 92 V 46 M 124 86 L 178 109 M 238 92 V 46 M 246 92 V 46' : 'M 114 92 V 46 M 122 92 V 46 M 238 92 V 46 M 246 92 V 46'} class="lig" />{@render a(62, 118, 'CH₃', '')}{@render a(118, 92, 'C', '')}{@render a(180, 118, 'CH', '')}{@render a(242, 92, 'C', '')}{@render a(298, 118, 'CH₃', '')}{@render a(118, 46, 'O', 'o')}{@render a(242, 46, 'O', 'o')}{#if enol}<path d="M 162 30 L 226 42" class="pte" />{/if}{/if}
    {#if enol}<path d={`M ${O.x + 14} ${O.y - 6} L ${O.x + 30} ${O.y - 14}`} class="lig" /><circle cx={O.x + 38} cy={O.y - 17} r="13" class="g h" /><text x={O.x + 38} y={O.y - 12} text-anchor="middle" class="bola-t">H</text>{/if}
    <!-- frasco com 100 moléculas -->
    {#each Array.from({ length: 100 }) as _, i (i)}<circle cx={22 + (i % 25) * 13.2} cy={216 + Math.floor(i / 25) * 15} r="5" class="mol" class:en={foi[m] && m === 1 && (i * 7) % 100 < 15} />{/each}<text x="16" y="196" class="rot">100 moléculas de {m ? '2,4-pentanodiona, em água' : 'acetona'}</text><circle cx="22" cy="292" r="5" class="mol" /><text x="34" y="296" class="rot">cetona</text><circle cx="110" cy="292" r="5" class="mol en" /><text x="122" y="296" class="rot">enol</text>
    {#if !enol}<path d={`M ${C.x} ${C.y + 16} V ${C.y + 34}`} class="lig" /><Peca casa={{ x: C.x, y: C.y + 44 }} w={50} h={50} raio={48} mostrarLugares={false} alvos={[{ id: 'O', x: O.x, y: O.y, nome: 'oxigênio' }]} rotulo="H vizinho da carbonila" aoencaixar={poe}><circle r="13" class="g h" /><text y="5" text-anchor="middle" class="bola-t">H</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if m === 0 && enol}Enol! A dupla mudou de lugar. Mas olhe…
    {:else if m === 0 && foi[0]}Voltou a ser cetona. Na acetona, só uma molécula em cada bilhão está como enol, longe de aparecer entre estas 100. Mesmo assim, é por ela que muita reação passa.
    {:else if m === 0}Esta é a acetona. Leve o H do carbono até o oxigênio.
    {:else if enol}Este fica bem mais: 15 em cada 100. O H se apoia nos dois oxigênios, e as duplas se conjugam.
    {:else}Agora há duas carbonilas, uma de cada lado do CH₂. Leve o H.{/if}
  </p>
  {#if foi[0] && !(m === 0 && enol)}<button type="button" class="recomecar" onclick={() => { m = 1 - m; enol = false; }}>{m ? 'Voltar à acetona' : 'Com duas carbonilas'}</button>{/if}
</section>

<style>
  .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.h { fill: var(--destaque-suave); stroke: var(--destaque); } .pte { stroke: var(--destaque); stroke-width: 2.4; stroke-dasharray: 4 4; } .mol { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; } .mol.en { fill: var(--acidos); stroke: var(--acidos); }
</style>
