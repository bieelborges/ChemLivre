<script lang="ts">
  // LupaCaseina.svelte — três micelas: a carga de fora muda com o pH, e com ela a distância entre as três.
  import { fmt } from '../../../lab/formato';
  import { PI } from '../../../lab/modelos/caseina';
  import type { BancadaCaseina } from '../../../lab/motor/caseina-do-leite.svelte';
  let { b }: { b: BancadaCaseina } = $props();
  /** cargas desenhadas em cada micela: 8 no leite, 0 no pI, positivas abaixo dele */
  const q = $derived(Math.max(-8, Math.min(8, Math.round((PI - b.pH) * 4))));
  const longe = $derived(Math.min(1, Math.abs(q) / 7));
  const C = $derived([[152 - 46 - 52 * longe, 84 + 14 * longe], [152, 62 - 26 * longe + 8], [152 + 46 + 52 * longe, 84 + 14 * longe]]);
  const sinais = $derived(Array.from({ length: Math.abs(q) }, (_, i) => (i / Math.abs(q)) * 2 * Math.PI + 0.3));
  const pelos = Array.from({ length: 22 }, (_, i) => (i / 22) * 2 * Math.PI);
  const pontos = Array.from({ length: 16 }, (_, i) => [Math.sqrt((i + 0.5) / 16) * 21, i * 2.39996]);
</script>

<div class="lupa-cas">
  <p><strong>Lupa: as micelas</strong> · pH {fmt(b.pH, 1)}</p>
  <svg viewBox="0 0 304 156" role="img" aria-label={q === 0 ? 'Sem carga, as três micelas se tocam e formam um floco.' : `Cada micela tem carga ${q < 0 ? 'negativa' : 'positiva'}, e elas se mantêm afastadas.`}>
    <rect class="meio" x="2" y="2" width="300" height="152" rx="8" />
    {#each C as c}
      <g style:transform={`translate(${c[0]}px, ${c[1]}px)`}>
        {#each pelos as a}<line class="pelo" x1={Math.cos(a) * 25} y1={Math.sin(a) * 25} x2={Math.cos(a) * 31} y2={Math.sin(a) * 31} />{/each}
        <circle class="mic" r="26" />
        {#each pontos as p}<circle class="cap" cx={Math.cos(p[1]) * p[0]} cy={Math.sin(p[1]) * p[0]} r="2" />{/each}
        {#each sinais as a}
          <circle class={q < 0 ? 'neg' : 'pos'} cx={Math.cos(a) * 32} cy={Math.sin(a) * 32} r="6" />
          <text class="s" x={Math.cos(a) * 32} y={Math.sin(a) * 32 + 4} text-anchor="middle">{q < 0 ? '−' : '+'}</text>
        {/each}
      </g>
    {/each}
  </svg>
  <p class="legenda">{q < -1 ? 'Todas negativas: uma empurra a outra, e o leite fica estável.' : q > 1 ? 'Agora positivas: voltam a se empurrar.' : 'Quase sem carga: nada as separa, e elas viram floco.'} Cada bola reúne milhares de moléculas: não é escala molecular. Aqui, sem mostrar que o fosfato de cálcio se dissolve com o ácido.</p>
</div>

<style>
  .lupa-cas { display: grid; gap: var(--espaco-1); }
  .lupa-cas p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .meio { fill: var(--fundo); stroke: var(--borda); }
  g { transition: transform 0.8s ease; }
  .mic { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; }
  .cap { fill: var(--texto-secundario); }
  .pelo { stroke: var(--texto); stroke-width: 1.4; }
  .neg { fill: var(--destaque); }
  .pos { fill: var(--erro); }
  .s { fill: var(--superficie); font-family: var(--fonte-texto); font-size: 12px; font-weight: 700; }
  @media (prefers-reduced-motion: reduce) { g { transition: none; } }
</style>
