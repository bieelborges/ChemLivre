<script lang="ts">
  // GraficoGas.svelte — 'nivel': corte do tubo na proveta e as parcelas da pressão da sala; 'reta': volume contra mol de H₂.
  import { fmt } from '../../../lab/formato';
  import { SIM, type BancadaGas } from '../../../lab/motor/volume-molar-gas.svelte';
  import { molMg, vapor, volumeUmido } from '../../../lab/modelos/volume-molar';
  let { b, tipo }: { b: BancadaGas; tipo: 'nivel' | 'reta' } = $props();
  // corte: 1 cm = 4,2 px; o nível de fora fica em y = 78
  const E = 4.2, F = 78;
  const topoY = $derived(F - b.topo * E), dentroY = $derived(F - b.gas.h * E);
  const igual = $derived(Math.abs(b.gas.h) <= SIM.nivel_ok_cm);
  // parcelas da pressão da sala, com a coluna ampliada
  const col = $derived(b.amb.P_kPa - b.gas.Pgas), Pv = $derived(vapor(b.T));
  const X = 34, W = 250, Y = 116, H = 104, N = 1.8, VM = 50;
  const px = (n: number) => X + ((n * 1000) / N) * W, py = (V: number) => Y - (V / VM) * H;
  const reta = $derived(volumeUmido(N / 1000, b.amb.T_C, b.amb.P_kPa));
</script>

{#if tipo === 'nivel'}
  <svg viewBox="0 0 300 168" role="img" aria-label={`Água de dentro ${igual ? 'na mesma altura da de fora' : `${fmt(Math.abs(b.gas.h), 1)} centímetros ${b.gas.h > 0 ? 'acima' : 'abaixo'} da de fora`}`}>
    <clipPath id="corte-gas"><rect x="0" y="0" width="140" height="168" /></clipPath>
    <g clip-path="url(#corte-gas)">
      <rect class="fora" x="30" y={F} width="74" height="100" /><path class="vidro" d="M30 40 V168 M104 40 V168" />
      <rect class="tubo" x="56" y={topoY} width="22" height="220" rx="5" /><rect class="dentro" x="57.5" y={dentroY} width="19" height="220" />
      <line class="linha" x1="20" x2="116" y1={F} y2={F} /><line class="linha interna" class:igual x1="50" x2="84" y1={dentroY} y2={dentroY} />
    </g>
    <text x="120" y={F + 4} class="num">fora</text>
    <text x="150" y="16" class="t">Pressão da sala</text><text x="150" y="32" class="num">{fmt(b.amb.P_kPa, 1)} kPa =</text>
    <rect class="h2" x="150" y="42" width="24" height="112" />
    <rect class="vap" x="150" y={154 - Pv * 6} width="24" height={Pv * 6} />
    {#if Math.abs(col) > 0.02}<rect class="col" x="150" y="42" width="24" height={Math.max(1.5, Math.abs(col) * 14)} />{/if}
    <text x="182" y="54" class="num">coluna de água</text><text x="182" y="68">{fmt(col, 2)} kPa</text>
    <text x="182" y="98" class="num">hidrogênio</text><text x="182" y="112">{fmt(b.gas.Pgas - Pv, 1)} kPa</text>
    <text x="182" y="138" class="num">vapor de água</text><text x="182" y="152">{fmt(Pv, 1)} kPa</text>
  </svg>
{:else}
  <svg viewBox="0 0 300 146" role="img" aria-label="Volume de gás contra mols de hidrogênio">
    {#each [0, 25, 50] as g}<line class="grade" x1={X} x2={X + W} y1={py(g)} y2={py(g)} /><text class="num" x={X - 4} y={py(g) + 4} text-anchor="end">{g}</text>{/each}
    <line class="ideal" x1={px(0)} y1={py(0)} x2={px(N / 1000)} y2={py(reta)} /><text class="num" x={X + W} y={py(44)} text-anchor="end">gás ideal úmido</text>
    {#each [0, 0.6, 1.2, 1.8] as g}<text class="num" x={px(g / 1000)} y={Y + 13} text-anchor="middle">{fmt(g, 1)}</text>{/each}
    <text class="num" x={X + W / 2} y={Y + 26} text-anchor="middle">mmol de Mg (e de H₂)</text><text class="num" x={X + 4} y="10">mL</text>
    {#each b.medidas as m}<circle cx={px(molMg(m.g))} cy={py(m.V)} r="5.5" />{/each}
  </svg>
{/if}

<style>
  svg { display: block; width: 100%; max-width: 30rem; height: auto; }
  text { font-family: var(--fonte-texto); font-size: 12px; font-weight: 600; fill: var(--texto); } .num { font-size: 10.5px; font-weight: 400; fill: var(--texto-secundario); }
  .fora { fill: #6fb2e6; fill-opacity: 0.35; } .dentro { fill: #2f7bc4; fill-opacity: 0.55; }
  .vidro, .tubo { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .tubo { fill: var(--superficie); fill-opacity: 0.85; }
  .linha { stroke: #2f7bc4; stroke-width: 1.6; stroke-dasharray: 5 3; } .interna { stroke: var(--erro); stroke-dasharray: none; stroke-width: 2.4; } .igual { stroke: var(--destaque); }
  .h2 { fill: #e9a13b; } .vap { fill: #6fb2e6; } .col { fill: var(--erro); }
  .grade { stroke: var(--borda); } .ideal { stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 5 3; }
  circle { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
</style>
