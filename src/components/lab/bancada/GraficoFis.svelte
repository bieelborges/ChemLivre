<script lang="ts">
  // GraficoFis.svelte — no refluxo, a conversão do álcool contra o tempo, com o palpite e o teto; na destilação, a temperatura contra o volume.
  import { fmt } from '../../../lab/formato';
  import { avanco, temperatura } from '../../../lab/modelos/esterificacao-fischer';
  import { SIM, type BancadaFischer } from '../../../lab/motor/acetato-de-isoamila.svelte';
  let { b, tipo }: { b: BancadaFischer; tipo: 'refluxo' | 'destilacao' } = $props();
  const X = 34, W = 236, Y = 118, H = 100;
  const px = (t: number) => X + (t / 60) * W, py = (c: number) => Y - c * H;
  const curva = $derived(Array.from({ length: 41 }, (_, i) => (b.t * i) / 40).map((t) => `${px(t).toFixed(1)},${py(avanco(b.acido_mL, t)).toFixed(1)}`).join(' '));
  const total = $derived(Math.max(1, b.bruto.total)), vx = (v: number) => X + (v / total) * W, ty = (T: number) => Y - ((T - 114) / 32) * H;
  const curvaT = $derived(Array.from({ length: 61 }, (_, i) => (b.v * i) / 60).map((v) => `${vx(v).toFixed(1)},${ty(temperatura(b.bruto, v)).toFixed(1)}`).join(' '));
</script>

{#if tipo === 'refluxo'}
  <svg viewBox="0 0 300 142" role="img" aria-label={`Conversão do álcool: ${fmt(b.conv * 100, 0)}% em ${fmt(b.t, 0)} minutos`}>
    {#each [0, 0.5, 1] as g}<line class="grade" x1={X} x2={X + W} y1={py(g)} y2={py(g)} /><text class="num" x={X - 4} y={py(g) + 4} text-anchor="end">{g * 100}%</text>{/each}
    <text class="num" x={X + W} y={Y + 14} text-anchor="end">60 min</text><text class="num" x={X} y={Y + 14}>álcool que virou éster</text>
    <line class="palpite" x1={X} x2={X + W} y1={py(b.palpite / 100)} y2={py(b.palpite / 100)} /><text class="rot p" x={X + 4} y={py(b.palpite / 100) - 4}>seu palpite: {b.palpite}%</text>
    {#if b.refluxado}<line class="teto" x1={X} x2={X + W} y1={py(b.teto)} y2={py(b.teto)} /><text class="rot" x={X + W} y={py(b.teto) - 4} text-anchor="end">equilíbrio: {fmt(b.teto * 100, 0)}%</text>{/if}
    {#if b.t > 0}<polyline class="curva" points={curva} /><circle class="ponto" cx={px(b.t)} cy={py(b.conv)} r="5" />{/if}
  </svg>
{:else}
  <svg viewBox="0 0 300 142" role="img" aria-label={`Destilação: ${fmt(b.T, 1)} graus com ${fmt(b.v, 1)} mililitros`}>
    <rect class="faixa" x={X} width={W} y={ty(143)} height={ty(134) - ty(143)} /><text class="num" x={X + W} y={ty(143) + 10} text-anchor="end">éster: 134 a 143 °C</text>
    {#each [120, 134, 143] as g}<text class="num" x={X - 4} y={ty(g) + 4} text-anchor="end">{g}</text>{/each}
    <line class="grade" x1={X} x2={X + W} y1={Y} y2={Y} /><text class="num" x={X} y={Y + 14}>°C contra volume destilado</text>
    {#if b.v > 0}<polyline class="curva" points={curvaT} /><circle class="ponto" cx={vx(b.v)} cy={ty(b.T)} r="5" />{/if}
    {#if b.troca !== null}<line class="palpite" x1={vx(b.troca)} x2={vx(b.troca)} y1={ty(145)} y2={Y} /><text class="rot p" x={vx(b.troca) + 4} y={Y - 5}>troca</text>{/if}
    <line class="seco" x1={vx(total - SIM.resto_mL)} x2={vx(total - SIM.resto_mL)} y1={ty(145)} y2={Y} />
  </svg>
{/if}

<style>
  svg { display: block; width: 100%; max-width: 30rem; height: auto; }
  .grade { stroke: var(--borda); }
  .curva { fill: none; stroke: var(--destaque); stroke-width: 3; }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
  .palpite { stroke: #a05bc0; stroke-width: 1.6; stroke-dasharray: 5 3; }
  .teto { stroke: var(--texto); stroke-width: 1.4; stroke-dasharray: 2 3; }
  .seco { stroke: var(--erro); stroke-width: 1.4; stroke-dasharray: 3 3; }
  .faixa { fill: #e3a51c; fill-opacity: 0.22; }
  text { font-family: var(--fonte-texto); font-size: 11px; fill: var(--texto); }
  .num { font-size: 10px; fill: var(--texto-secundario); }
  .rot { font-weight: 600; paint-order: stroke; stroke: var(--superficie); stroke-width: 3px; }
</style>
