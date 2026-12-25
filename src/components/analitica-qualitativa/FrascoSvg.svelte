<svelte:options namespace="svg" />

<script lang="ts">
  // Frasco conta-gotas arrastável. (x, y) = centro do topo; Enter ou Espaço fazem o mesmo que soltar no lugar certo.
  import { ativa, type Arrasto } from './arrasto.svelte';
  import { cor } from './visual';
  let { id, x, y, rotulo, sub = '', liquido = 'agua', tipo = 'gotas', larguraToque = 60, aria, arrasto, onsoltar, onativar, usado = false }: {
    id: string; x: number; y: number; rotulo: string; sub?: string; liquido?: string; tipo?: 'gotas' | 'amostra'; larguraToque?: number;
    aria: string; arrasto: Arrasto; onsoltar: (x: number, y: number) => void; onativar: () => void; usado?: boolean;
  } = $props();
  const preso = $derived(arrasto.id === id);
  function soltar() {
    const s = arrasto.soltar();
    if (!s) return;
    // um toque sem arrastar vale como ativar
    if (Math.hypot(s.dx, s.dy) < 4) onativar(); else onsoltar(x + s.dx, y + 22 + s.dy);
  }
</script>

<g class:volta={!preso} style:transform={arrasto.de(id)}>
  {#if tipo === 'gotas'}
    <path d={`M ${x - 5} ${y + 12} V ${y + 3} Q ${x} ${y - 5} ${x + 5} ${y + 3} V ${y + 12} Z`} style="fill: var(--texto-secundario)" />
    <path d={`M ${x - 6} ${y + 12} H ${x + 6} V ${y + 17} Q ${x + 14} ${y + 19} ${x + 14} ${y + 26} V ${y + 46} H ${x - 14} V ${y + 26} Q ${x - 14} ${y + 19} ${x - 6} ${y + 17} Z`} class="vidro" />
    <rect x={x - 12.5} y={y + 28} width="25" height="16.6" style={`fill:${cor(liquido)}`} />
  {:else}
    <path d={`M ${x - 6} ${y} V ${y + 16} L ${x - 18} ${y + 44} Q ${x - 18} ${y + 47} ${x - 15} ${y + 47} H ${x + 15} Q ${x + 18} ${y + 47} ${x + 18} ${y + 44} L ${x + 6} ${y + 16} V ${y}`} class="vidro" />
    <path d={`M ${x - 11.5} ${y + 30} H ${x + 11.5} L ${x + 17} ${y + 44} Q ${x + 17} ${y + 46} ${x + 15} ${y + 46} H ${x - 15} Q ${x - 17} ${y + 46} ${x - 17} ${y + 44} Z`} style={`fill:${cor(liquido)}`} />
  {/if}
</g>
<text {x} y={y + 61} text-anchor="middle" class="rb" style:opacity={usado ? 0.6 : 1}>{rotulo}</text>
{#if sub}<text {x} y={y + 74} text-anchor="middle" class="r">{sub}</text>{/if}
<rect x={x - larguraToque / 2} y={y - 6} width={larguraToque} height="54" class="toque" class:preso role="button" tabindex="0" aria-label={aria}
  onpointerdown={(e) => arrasto.pegar(id, e)} onpointermove={(e) => arrasto.mover(e)} onpointerup={soltar} onpointercancel={() => arrasto.soltar()}
  onkeydown={(e) => ativa(e, onativar)} />
