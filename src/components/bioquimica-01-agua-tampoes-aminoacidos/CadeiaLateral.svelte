<svelte:options namespace="svg" />

<script lang="ts" module>
  /** Onde fica o grupo que perde H⁺ (a partir do Cα) e o rótulo de cada forma. */
  export const PONTA: Record<string, { x: number; y: number; com: string; sem: string }> = {
    Asp: { x: 34, y: 80, com: 'COOH', sem: 'COO⁻' }, Cys: { x: 36, y: 58, com: 'SH', sem: 'S⁻' }, Tyr: { x: 0, y: 112, com: 'OH', sem: 'O⁻' },
    His: { x: 31, y: 48, com: 'NH⁺', sem: 'N' }, Lys: { x: 34, y: 116, com: 'NH₃⁺', sem: 'NH₂' }, Arg: { x: 36, y: 118, com: 'NH₂⁺', sem: 'NH' },
  };
  const DES: Record<string, string> = {
    Gly: 'M0 0V24', Ala: 'M0 0V28', Asp: 'M0 0V30L22 44V66', Cys: 'M0 0V30L22 46', Lys: 'M0 0V24L20 36V58L0 70V92L20 104',
    Tyr: 'M0 0V32M0 32L19 43V65L0 76L-19 65V43ZM0 38L14 46M14 62L0 70M-14 62V46M0 76V98',
    His: 'M0 0V30L24 48L15 76H-15L-24 48L0 30M-3 38L-17 49M10 71L17 50', Arg: 'M0 0V20L18 30V50L0 60V72M0 88L-2 98M-5 98L-22 106M2 98L18 108M4 94L22 104',
  };
</script>
<script lang="ts">
  // Cadeias laterais desenhadas a partir do Cα em (0, 0), para baixo.
  let { r, carga = 0, protonado = true, rotulo = true }: { r: string; carga?: number; protonado?: boolean; rotulo?: boolean } = $props();
  const p = $derived(PONTA[r]);
</script>

{#if p && rotulo}<circle cx={p.x} cy={p.y} r="19" class="halo-q" class:pos={carga > 0} style={`opacity:${Math.abs(carga)}`} />{/if}
<path d={DES[r]} class="lig" />
{#if rotulo}
  {#if r === 'Gly'}<text y="38" text-anchor="middle" class="simb">H</text>{:else if r === 'Ala'}<text y="43" text-anchor="middle" class="simb">CH₃</text>{/if}
  {#if r === 'Arg'}<text y="85" text-anchor="middle" class="simb">NH</text><text x="-24" y="121" text-anchor="end" class="simb">H₂N</text>{/if}
  {#if r === 'His'}<text x="-9" y="82" text-anchor="end" class="simb">HN</text>{/if}
  {#if p}<text x={r === 'Tyr' ? 0 : p.x - (r === 'Arg' ? 10 : 12)} y={p.y + 5} text-anchor={r === 'Tyr' ? 'middle' : 'start'} class="simb">{protonado ? p.com : p.sem}</text>{/if}
{/if}

<style>
  .halo-q { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.4; transition: opacity 0.2s; } .halo-q.pos { fill: var(--quimiometria-suave); stroke: var(--quimiometria); }
  .simb { paint-order: stroke; stroke: var(--superficie); stroke-width: 5px; stroke-linejoin: round; }
</style>
