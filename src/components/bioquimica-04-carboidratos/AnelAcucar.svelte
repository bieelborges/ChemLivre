<svelte:options namespace="svg" />

<script lang="ts">
  // Glicose (piranose) ou frutose (furanose) em Haworth. `anomero`: OH do carbono anomérico para baixo (a), para cima (b), preso na ligação (null) ou cadeia aberta (aberto).
  import { FURANOSE as F, PIRANOSE as G, VARA } from './anel';
  let { x, y, k = 1, tipo = 'glicose', anomero = null, oh4 = true, letras = true, brilho = false }: {
    x: number; y: number; k?: number; tipo?: 'glicose' | 'frutose'; anomero?: 'a' | 'b' | 'aberto' | null; oh4?: boolean; letras?: boolean; brilho?: boolean;
  } = $props();
  const s = $derived(anomero === 'b' ? -1 : 1);
</script>

<g transform={`translate(${x} ${y}) scale(${k})`}>
  {#if tipo === 'glicose'}
    <!-- substituintes: C2 e C4 para baixo, C3 e C5 para cima -->
    <path d={`M ${G.C2} v ${VARA} M ${G.C3} v ${-VARA} M ${G.C5} v ${-VARA}${oh4 ? ` M ${G.C4} v ${VARA}` : ''}`} class="v" />
    <path d={anomero === 'aberto' ? `M ${G.O} L ${G.C5} L ${G.C4} L ${G.C3} L ${G.C2} L ${G.C1}` : `M ${G.C1} L ${G.O} L ${G.C5} L ${G.C4} L ${G.C3} L ${G.C2} Z`} class="an" class:brilho />
    <path d={`M ${G.C4} L ${G.C3} L ${G.C2} L ${G.C1}`} class="frente" />
    <circle cx={G.O[0]} cy={G.O[1]} r="7" class="fundo" /><text x={G.O[0]} y={G.O[1] + 4} text-anchor="middle" class="o">O</text>
    {#if anomero === 'aberto'}<path d={`M ${G.C1[0]} ${G.C1[1]} l 14 -12 M ${G.C1[0] + 3} ${G.C1[1] + 3} l 14 -12`} class="v forte" /><text x={G.C1[0] + 21} y={G.C1[1] - 11} text-anchor="middle" class="o">O</text>
    {:else if anomero}<line x1={G.C1[0]} y1="0" x2={G.C1[0]} y2={s * VARA} class="v forte" class:beta={s < 0} /><text x={G.C1[0]} y={s * (VARA + 6) + 4} text-anchor="middle" class="oh" class:beta={s < 0}>OH</text>{/if}
    {#if letras}{#if oh4}<text x={G.C4[0]} y={VARA + 11} text-anchor="middle" class="o">OH</text>{/if}<text x={G.C5[0]} y={G.C5[1] - VARA - 3} text-anchor="middle" class="t">CH₂OH</text>{/if}
    <circle cx={G.C1[0]} cy="0" r="3.4" class="anom" />
  {:else}
    <path d={`M ${F.C2} v ${-VARA} M ${F.C5} v ${VARA} M ${F.C3} v ${VARA - 4} M ${F.C4} v ${-VARA + 4}`} class="v" />
    <path d={`M ${F.C2} L ${F.O} L ${F.C5} L ${F.C4} L ${F.C3} Z`} class="an" class:brilho /><path d={`M ${F.C2} L ${F.C3} L ${F.C4} L ${F.C5}`} class="frente" />
    <circle cx={F.O[0]} cy={F.O[1]} r="7" class="fundo" /><text x={F.O[0]} y={F.O[1] + 4} text-anchor="middle" class="o">O</text>
    {#if anomero}<line x1={F.C2[0]} y1={F.C2[1]} x2={F.C2[0]} y2={F.C2[1] + VARA} class="v forte beta" /><text x={F.C2[0]} y={F.C2[1] + VARA + 10} text-anchor="middle" class="oh beta">OH</text>{/if}
    {#if letras}<text x={F.C5[0] + 4} y={F.C5[1] + VARA + 9} text-anchor="middle" class="t">CH₂OH</text><text x={F.C2[0]} y={F.C2[1] - VARA - 3} text-anchor="middle" class="t">CH₂OH</text>{/if}
    <circle cx={F.C2[0]} cy={F.C2[1]} r="3.4" class="anom" />
  {/if}
</g>

<style>
  .an { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; stroke-linejoin: round; } .an.brilho { fill: var(--erro-suave, var(--borda)); }
  .frente { fill: none; stroke: var(--texto); stroke-width: 4; stroke-linejoin: round; stroke-linecap: round; }
  .v { fill: none; stroke: var(--texto); stroke-width: 1.8; } .forte { stroke: var(--redox); stroke-width: 2.6; } .forte.beta { stroke: var(--quimiometria); }
  .fundo { fill: var(--superficie); } .o { font-size: 11px; font-weight: 700; fill: var(--erro); } .t { font-size: 9px; fill: var(--texto-secundario); }
  .oh { font-size: 11px; font-weight: 700; fill: var(--redox); } .oh.beta { fill: var(--quimiometria); }
  .anom { fill: var(--destaque); }
</style>
