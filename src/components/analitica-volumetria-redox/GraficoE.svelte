<script lang="ts">
  // GraficoE.svelte — gráfico E (V vs EPH) × volume do módulo 9: só desenha o que recebe. Séries se distinguem por traço E por rótulo (cor nunca é a única pista).
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { fmt } from '../../lib/analitica-volumetria-redox';

  export interface SerieE {
    id: string;
    rotulo: string;
    pontos: { x: number; y: number }[];
    traco?: 'cheio' | 'tracejado' | 'pontilhado';
    marca?: { x: number; y: number } | null;
  }
  interface Props {
    series: SerieE[];
    xMax: number;
    xRotuloEixo?: string;
    /** volumes de equivalência (linha vertical rotulada "PE") */
    veqs?: number[];
    yMin: number;
    yMax: number;
    /** faixas horizontais sombreadas (ex.: viragem do indicador), com rótulo */
    faixas?: { de: number; ate: number; rotulo: string }[];
    /** linhas horizontais finas (ex.: média simples dos dois E°′) */
    linhas?: { y: number; rotulo: string }[];
    /** ponto do ponto de equivalência (quadrado) */
    pe?: { x: number; y: number } | null;
    descricao: string;
    altura?: number;
  }
  let { series, xMax, xRotuloEixo = 'volume de titulante (mL)', veqs = [], yMin, yMax, faixas = [], linhas = [], pe = null, descricao, altura = 270 }: Props = $props();

  let larg = $state(560);
  const W = $derived(Math.max(280, larg));
  const ML = 44, MR = 14, MT = 16, MB = 40;
  const H = $derived(altura);
  const X = $derived(escala(0, xMax, ML, W - MR));
  const Y = $derived(escala(yMin, yMax, H - MB, MT));
  const tx = $derived(marcas(0, xMax, 6));
  const ty = $derived(marcas(yMin, yMax, 6));
  const clip = (v: number) => Math.min(yMax, Math.max(yMin, v));
  const linha = (s: SerieE) => s.pontos.filter((p) => Number.isFinite(p.y)).map((p) => `${X(p.x).toFixed(1)},${Y(clip(p.y)).toFixed(1)}`).join(' ');
</script>

<div class="fig" bind:clientWidth={larg}>
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricao}>
    {#each faixas as f, i (i)}
      <rect x={ML} width={W - MR - ML} y={Y(clip(f.ate))} height={Math.max(0, Y(clip(f.de)) - Y(clip(f.ate)))} class="faixa" />
      <text x={W - MR - 4} y={Y(clip(f.ate)) - 3} text-anchor="end" class="rot">{f.rotulo}</text>
    {/each}
    {#each ty as t (t)}
      <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
      <text x={ML - 6} y={Y(t) + 4} text-anchor="end" class="eixo">{fmt(t, 1)}</text>
    {/each}
    {#each tx as t (t)}
      <line x1={X(t)} x2={X(t)} y1={H - MB} y2={H - MB + 4} class="eixo-linha" />
      <text x={X(t)} y={H - MB + 17} text-anchor="middle" class="eixo">{fmt(t, 0)}</text>
    {/each}
    <line x1={ML} x2={W - MR} y1={H - MB} y2={H - MB} class="eixo-linha" />
    <line x1={ML} x2={ML} y1={H - MB} y2={MT} class="eixo-linha" />
    {#each linhas as l (l.rotulo)}
      <line x1={ML} x2={W - MR} y1={Y(clip(l.y))} y2={Y(clip(l.y))} class="ref" />
      <text x={ML + 4} y={Y(clip(l.y)) - 4} class="rot">{l.rotulo}</text>
    {/each}
    {#each veqs as ve (ve)}
      <line x1={X(ve)} x2={X(ve)} y1={H - MB} y2={MT} class="veq" />
      <text x={X(ve) + 4} y={H - MB - 6} class="rot"><tspan font-weight="700">PE</tspan></text>
    {/each}
    {#each series as s (s.id)}
      <polyline points={linha(s)} class={`curva ${s.traco ?? 'cheio'}`} />
      {#if s.marca && Number.isFinite(s.marca.y)}
        <circle cx={X(s.marca.x)} cy={Y(clip(s.marca.y))} r="6" class="marca" />
      {/if}
    {/each}
    {#if pe}
      <rect x={X(pe.x) - 5} y={Y(clip(pe.y)) - 5} width="10" height="10" class="pe" />
    {/if}
    <text x={W - MR} y={H - 6} text-anchor="end" class="rotulo-eixo">{xRotuloEixo}</text>
    <text x="4" y="11" class="rotulo-eixo">E (V vs EPH)</text>
  </svg>
  {#if series.length > 1}
    <ul class="chave">
      {#each series as s (s.id)}
        <li><svg width="30" height="8" aria-hidden="true"><line x1="0" x2="30" y1="4" y2="4" class={`curva ${s.traco ?? 'cheio'}`} /></svg> {s.rotulo}</li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .fig { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); min-width: 0; }
  svg { display: block; overflow: visible; max-width: 100%; }
  .grade { stroke: var(--borda); stroke-width: 1; stroke-dasharray: 2 4; }
  .eixo-linha { stroke: var(--texto-secundario); stroke-width: 1; }
  .eixo, .rotulo-eixo, .rot { font-size: 12px; fill: var(--texto); }
  .eixo { font-family: var(--fonte-mono); }
  .rotulo-eixo { fill: var(--texto-secundario); }
  .veq { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 3; }
  .ref { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 5 3; }
  .faixa { fill: var(--area-suave); stroke: var(--area); stroke-width: 1; stroke-dasharray: 4 3; }
  .curva { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .curva.tracejado { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 7 4; }
  .curva.pontilhado { stroke: var(--texto-secundario); stroke-width: 2.5; stroke-dasharray: 2 4; }
  .marca { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .pe { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .chave { display: flex; flex-wrap: wrap; gap: var(--espaco-3); margin: 0; padding: 0; list-style: none; font-size: var(--tamanho-rotulo); }
  .chave li { display: flex; align-items: center; gap: var(--espaco-2); }
</style>
