<script lang="ts">
  // LenteMenisco.svelte — o que o olho vê: fora do nível, as voltas da escala viram elipses e o menisco muda de lugar.
  import { SIM, type BancadaMedidas } from '../../../lab/motor/medidas-e-densidade.svelte';
  import { AREA, paralaxe_mL } from '../../../lab/modelos/medidas-densidade';
  let { b }: { b: BancadaMedidas } = $props();
  const E = 22, CX = 150, CY = 76; // px por mL
  const visto = $derived(b.nivel + paralaxe_mL(b.olho)), base = $derived(Math.round(visto));
  const y = (v: number) => CY - (v - visto) * E;
  const R = SIM.raio_proveta_cm * AREA * E * 0.72;
  const ry = $derived((R * Math.abs(b.olho)) / SIM.distancia_olho_cm);
  const alto = $derived(b.olho > 0);
</script>

<svg viewBox="0 0 300 152" role="img" aria-label={`Menisco visto ${Math.abs(b.olho) < 0.3 ? 'no nível' : alto ? 'de cima' : 'de baixo'}, perto de ${base} mililitros`}>
  <rect class="tubo" x={CX - R} y="0" width={2 * R} height="152" />
  <path class="agua" d={`M${CX - R},${CY - 9} Q${CX},${CY + 9} ${CX + R},${CY - 9} V152 H${CX - R}Z`} />
  {#if ry > 0.6}<ellipse class="superficie" cx={CX} cy={CY - 5} rx={R} ry={ry} />{/if}
  {#each [-4, -3, -2, -1, 0, 1, 2, 3, 4] as k}
    {@const v = base + k}{@const L = v % 5 === 0 ? R : R * 0.55}
    <!-- a metade da frente da volta: curva para baixo quando se olha de cima -->
    <path class="traco" class:forte={v % 5 === 0} d={`M${CX + R - L},${y(v) + (alto ? 1 : -1) * ry * (1 - (L / R - 0.0) * 0.5)} Q${CX + R - L / 2},${y(v) + (alto ? 1 : -1) * ry * 1.1} ${CX + R},${y(v)}`} />
    {#if v % 5 === 0 || k === 0}<text x={CX + R + 6} y={y(v) + 4}>{v}</text>{/if}
  {/each}
  <line class="olhar" x1="4" x2={CX + R} y1={CY} y2={CY} />
  <g transform={`translate(20 ${CY - b.olho * 10})`}><ellipse rx="13" ry="8" /><circle r="4.5" /></g>
</svg>

<style>
  svg { display: block; width: 100%; max-width: 30rem; height: auto; background: var(--fundo); border-radius: 8px; }
  .tubo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; }
  .agua { fill: #6fb2e6; fill-opacity: 0.55; stroke: #2f7bc4; stroke-width: 2; }
  .superficie { fill: #6fb2e6; fill-opacity: 0.4; stroke: #2f7bc4; stroke-width: 1; }
  .traco { fill: none; stroke: var(--texto); stroke-width: 1.4; } .forte { stroke-width: 2.4; }
  text { font-family: var(--fonte-texto); font-size: 12px; font-weight: 600; fill: var(--texto); }
  .olhar { stroke: var(--destaque); stroke-width: 1.2; stroke-dasharray: 5 4; }
  g ellipse { fill: #fff; stroke: var(--destaque); stroke-width: 2; } g circle { fill: var(--destaque); }
</style>
