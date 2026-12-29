<script lang="ts">
  // Cena 5: levar penicilinas às enzimas que costuram a parede da bactéria. O anel de quatro pontas abre e tranca a enzima.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { semMovimento } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  const EX = [66, 180, 294];
  let pre = $state<number[]>([]), t = $state(0), b = $state(0);
  $effect(() => { if (semMovimento() && pre.length === 3) b = 1; });
  $effect(() => animar((dt) => { t += dt; if (pre.length === 3 && b < 1) b = Math.min(1, b + dt * 0.5); }));
  const abre = (i: number) => pre.includes(i);
</script>

{#snippet pen(aberto: boolean)}{#if aberto}<path d="M -13 -13 V 13 H 13 V -13 L 28 -17 L 42 -2 L 34 17 L 13 13" class="lig" /><path d="M -13 -11 L -26 -15 M -13 -15 L -26 -19" class="lig" /><text x="-34" y="-12" text-anchor="middle" class="mini">O</text><text x="10" y="-18" text-anchor="middle" class="mini">N</text><text x="40" y="30" text-anchor="middle" class="mini">S</text>{:else}<rect x="-13" y="-13" width="26" height="26" class="quad" /><path d="M 13 -13 L 34 -18 L 42 2 L 28 16 L 13 13" class="lig" /><path d="M -13 11 L -22 16 M -13 15 L -22 20" class="lig" /><text x="-30" y="24" text-anchor="middle" class="mini">O</text><text x="14" y="28" text-anchor="middle" class="mini">N</text><text x="38" y="-20" text-anchor="middle" class="mini">S</text>{/if}{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="O anel apertado">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <!-- parede com três emendas -->
    {#each [0, 1] as l (l)}{#each Array.from({ length: 9 }) as _, i (i)}{@const lado = b * (i < 4.5 ? -1 : 1) * 14}<rect x={4 + i * 39.5 + lado} y={18 + l * 34} width="36" height="16" rx="4" class="tij" transform={`rotate(${b * (i - 4) * 4} ${22 + i * 39.5} ${26 + l * 34})`} />{/each}{/each}
    {#each EX as x, i (i)}<path d={`M ${x} 34 V 52`} class={abre(i) ? 'fenda' : 'ponto-c'} style={abre(i) ? '' : `opacity:${0.5 + 0.5 * Math.sin(t * 5 + i)}`} />
      <path d={`M ${x - 48} 96 Q ${x} 70 ${x + 48} 96 V 136 Q ${x + 44} 160 ${x + 20} 156 L ${x + 12} 134 H ${x - 12} L ${x - 20} 156 Q ${x - 44} 160 ${x - 48} 136 Z`} class="enz" class:presa={abre(i)} transform={abre(i) ? '' : `translate(0 ${Math.sin(t * 5 + i) * 3})`} /><text {x} y="108" text-anchor="middle" class="rot">enzima</text>{#if !abre(i)}<text {x} y="128" text-anchor="middle" class="bola-t">OH</text>{:else}<g transform={`translate(${x + 4} 184)`}>{@render pen(true)}</g><text {x} y="128" text-anchor="middle" class="bola-t">O</text><path d={`M ${x - 2} 132 L ${x - 9} 170`} class="lig nova" />{/if}{/each}
    {#each EX as x, i (i)}{#if pre.length <= i}<g><Peca casa={{ x, y: 262 }} w={76} h={64} raio={40} alvos={EX.map((q, k) => ({ id: String(k), x: q, y: 156, nome: `enzima ${k + 1}` })).filter((a) => !abre(+a.id))} rotulo={`Penicilina ${i + 1}`} aoencaixar={(k) => (pre = [...pre, +k])}><g transform="translate(-10 0)">{@render pen(false)}</g></Peca></g>{/if}{/each}{#if pre.length < 3}<text x="180" y="308" text-anchor="middle" class="rot">penicilina: repare no quadrado</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if pre.length === 3}Sem costura, a parede cede e a bactéria estoura. Uma amida comum não faria isso: só o anel apertado reage.
    {:else if pre.length}O OH da enzima atacou o C=O, o quadrado abriu e o pedaço ficou preso. {pre.length === 1 ? 'Uma enzima parada.' : 'Duas paradas.'} {3 - pre.length === 1 ? 'Falta uma.' : 'Faltam duas.'}
    {:else}Três enzimas costuram a parede de uma bactéria. A penicilina tem uma amida dentro de um anel de quatro pontas. Leve-a até o OH da enzima.{/if}
  </p>
  {#if pre.length}<button type="button" class="recomecar" onclick={() => { pre = []; b = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .tij { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.6; } .ponto-c { stroke: var(--acidos); stroke-width: 5; } .fenda { stroke: var(--erro); stroke-width: 3; stroke-dasharray: 3 4; } .enz { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.2; } .enz.presa { fill: var(--superficie); stroke: var(--texto-secundario); } .quad { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 3; } .nova { stroke: var(--erro); stroke-width: 3; } .mini { font-size: 11px; font-weight: 700; fill: var(--texto); }
</style>
