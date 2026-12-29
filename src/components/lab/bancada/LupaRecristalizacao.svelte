<script lang="ts">
  // LupaRecristalizacao.svelte — acetanilida em solução e no cristal: cada N–H aponta para o C=O da vizinha.
  // Devagar, a fila cresce e a impureza fica na água; de repente, a impureza fica presa entre cristais pequenos.
  import type { BancadaRecristalizacao } from '../../../lab/motor/recristalizacao.svelte';
  let { b }: { b: BancadaRecristalizacao } = $props();
  const fase = $derived(!b.filtrado ? (b.dissolvidoTudo ? 'solucao' : 'bruto') : b.cristais <= 0 && !b.torta ? 'solucao' : b.frio === 'rapido' ? 'rapido' : 'lento');
  // x, y, giro de cada molécula em cada fase
  type M = [number, number, number];
  const fila = (x0: number, y0: number, n: number, giro = 0): M[] => Array.from({ length: n }, (_, i) => [x0 + i * 36 * Math.cos((giro * Math.PI) / 180), y0 + i * 36 * Math.sin((giro * Math.PI) / 180), giro]);
  const MOL: Record<string, M[]> = {
    solucao: [[40, 36, 20], [104, 30, 140], [176, 44, 250], [246, 34, 60], [36, 96, 200], [98, 88, 310], [160, 106, 80], [222, 92, 170], [268, 112, 20], [70, 130, 100], [130, 60, 15], [206, 130, 300]],
    lento: [...fila(64, 38, 5), ...fila(64, 82, 5), ...fila(64, 126, 5)].slice(0, 12),
    rapido: [...fila(34, 34, 3, 12), ...fila(186, 40, 3, -10), ...fila(40, 116, 3, -8), ...fila(196, 108, 3, 14)],
  };
  const IMP: Record<string, [number, number][]> = { solucao: [[72, 62], [196, 72], [130, 124]], lento: [[22, 60], [286, 104], [276, 30]], rapido: [[146, 34], [150, 82], [92, 76]] };
  const chave = $derived(fase === 'bruto' ? 'rapido' : fase);
  const mols = $derived(MOL[chave]), imps = $derived(IMP[chave]);
  const TXT: Record<string, string> = {
    bruto: 'No sólido bruto, a impureza está presa entre os cristais. Moer ou lavar não a alcança: é preciso dissolver.',
    solucao: 'Dissolvidas, as moléculas se soltam umas das outras, e a impureza fica livre.',
    lento: 'Cada N–H aponta para o C=O da vizinha, em fila. A impureza não encaixa e fica na água.',
    rapido: 'Muitas filas curtas, em todas as direções. A impureza ficou presa entre elas.',
  };
</script>

<div class="lupa-r">
  <p><strong>Lupa: {fase === 'solucao' ? 'na solução' : fase === 'bruto' ? 'no sólido bruto' : 'no cristal'}</strong></p>
  <svg viewBox="0 0 304 156" role="img" aria-label={TXT[fase]}>
    <rect class="meio" x="2" y="2" width="300" height="152" rx="8" />
    {#each mols as m}
      <g style:transform={`translate(${m[0]}px, ${m[1]}px) rotate(${m[2]}deg)`}>
        {#if fase !== 'solucao'}<line class="ponte" x1="14" x2="22" y1="0" y2="0" />{/if}
        <polygon class="anel" points="0,-24 7,-20 7,-12 0,-8 -7,-12 -7,-20" />
        <line class="lig" x1="0" x2="0" y1="-8" y2="0" /><line class="lig" x1="-10" x2="10" y1="0" y2="0" />
        <circle class="n" cx="-10" r="3.6" /><circle class="o" cx="10" r="4.4" />
      </g>
    {/each}
    {#each imps as p}<rect class="imp" x={p[0] - 8} y={p[1] - 8} width="16" height="16" rx="3" />{/each}
  </svg>
  <p class="chave"><span><i class="n"></i>N–H</span><span><i class="o"></i>C=O</span><span><i class="imp"></i>impureza</span></p>
  <p class="legenda">{TXT[fase]} Desenho esquemático.</p>
</div>

<style>
  .lupa-r { display: grid; gap: var(--espaco-1); }
  .lupa-r p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .meio { fill: var(--fundo); stroke: var(--borda); }
  g { transition: transform 1.2s ease; }
  .anel { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; }
  .lig { stroke: var(--texto); stroke-width: 1.8; }
  .ponte { stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 2.5 2; }
  svg .n { fill: var(--destaque); }
  svg .o { fill: var(--erro); }
  svg .imp { fill: var(--aviso); stroke: var(--texto); }
  .chave { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .chave span { display: inline-flex; align-items: center; gap: 4px; }
  .chave i { width: 0.75rem; height: 0.75rem; border-radius: 50%; }
  i.n { background: var(--destaque); }
  i.o { background: var(--erro); }
  i.imp { background: var(--aviso); border-radius: 2px; }
  @media (prefers-reduced-motion: reduce) { g { transition: none; } }
</style>
