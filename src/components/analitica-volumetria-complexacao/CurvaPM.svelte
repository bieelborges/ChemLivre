<script lang="ts">
  // CurvaPM.svelte — gráfico pM × volume do módulo 8: só desenha o que recebe. Séries se distinguem por traço E por rótulo (a cor nunca é a única pista).
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { fmt } from '../../lib/analitica-volumetria-complexacao';

  export interface SerieCurva {
    id: string;
    rotulo: string;
    pontos: { x: number; y: number }[];
    traco?: 'cheio' | 'tracejado' | 'pontilhado';
    marca?: { x: number; y: number } | null;
  }
  interface Props {
    series: SerieCurva[];
    xMax: number;
    yRotuloEixo?: string;
    xRotuloEixo?: string;
    veqs?: number[];
    yMin?: number;
    yMax?: number;
    /** faixa horizontal sombreada (ex.: transição do indicador), com rótulo */
    faixa?: { de: number; ate: number; rotulo: string } | null;
    /** linha vertical de "ponto final" */
    vFinal?: number | null;
    descricao: string;
    altura?: number;
  }
  let { series, xMax, yRotuloEixo = 'pM', xRotuloEixo = 'volume de titulante (mL)', veqs = [], yMin: yMinP, yMax: yMaxP, faixa = null, vFinal = null, descricao, altura = 250 }: Props = $props();

  let larg = $state(560);
  const W = $derived(Math.max(280, larg));
  const ML = 40, MR = 14, MT = 14, MB = 38;
  const H = $derived(altura);
  const todos = $derived(series.flatMap((s) => s.pontos.filter((p) => Number.isFinite(p.y))));
  const y0 = $derived(yMinP ?? Math.floor(Math.min(...todos.map((p) => p.y))));
  const y1 = $derived(yMaxP ?? Math.ceil(Math.max(...todos.map((p) => p.y))));
  const X = $derived(escala(0, xMax, ML, W - MR));
  const Y = $derived(escala(y0, y1, H - MB, MT));
  const tx = $derived(marcas(0, xMax, 6));
  const ty = $derived(marcas(y0, y1, 5));
  const clip = (v: number) => Math.min(y1, Math.max(y0, v));
  const linha = (s: SerieCurva) => s.pontos.filter((p) => Number.isFinite(p.y)).map((p) => `${X(p.x).toFixed(1)},${Y(clip(p.y)).toFixed(1)}`).join(' ');
</script>

<div class="fig" bind:clientWidth={larg}>
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricao}>
    {#if faixa}
      <rect x={ML} width={W - MR - ML} y={Y(clip(faixa.ate))} height={Math.max(0, Y(clip(faixa.de)) - Y(clip(faixa.ate)))} class="faixa" />
      <text x={W - MR - 4} y={Y(clip(faixa.ate)) + 12} text-anchor="end" class="rot">{faixa.rotulo}</text>
    {/if}
    {#each ty as t (t)}
      <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
      <text x={ML - 6} y={Y(t) + 4} text-anchor="end" class="eixo">{fmt(t, 0)}</text>
    {/each}
    {#each tx as t (t)}
      <line x1={X(t)} x2={X(t)} y1={H - MB} y2={H - MB + 4} class="eixo-linha" />
      <text x={X(t)} y={H - MB + 17} text-anchor="middle" class="eixo">{fmt(t, 0)}</text>
    {/each}
    <line x1={ML} x2={W - MR} y1={H - MB} y2={H - MB} class="eixo-linha" />
    <line x1={ML} x2={ML} y1={H - MB} y2={MT} class="eixo-linha" />
    {#each veqs as ve (ve)}
      <line x1={X(ve)} x2={X(ve)} y1={H - MB} y2={MT} class="veq" />
      <text x={X(ve) + 4} y={MT + 11} class="rot"><tspan font-weight="700">PE</tspan></text>
    {/each}
    {#if vFinal !== null && vFinal !== undefined}
      <line x1={X(vFinal)} x2={X(vFinal)} y1={H - MB} y2={MT} class="vfim" />
      <text x={X(vFinal) - 4} y={H - MB - 6} text-anchor="end" class="rot">fim</text>
    {/if}
    {#each series as s (s.id)}
      <polyline points={linha(s)} class={`curva ${s.traco ?? 'cheio'}`} />
      {#if s.marca && Number.isFinite(s.marca.y)}
        <circle cx={X(s.marca.x)} cy={Y(clip(s.marca.y))} r="6" class="marca" />
      {/if}
    {/each}
    <text x={W - MR} y={H - 6} text-anchor="end" class="rotulo-eixo">{xRotuloEixo}</text>
    <text x="4" y="11" class="rotulo-eixo">{yRotuloEixo}</text>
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
  .fig { display: grid; gap: var(--espaco-2); min-width: 0; }
  svg { display: block; overflow: visible; max-width: 100%; }
  .grade { stroke: var(--borda); stroke-width: 1; stroke-dasharray: 2 4; }
  .eixo-linha { stroke: var(--texto-secundario); stroke-width: 1; }
  .eixo, .rotulo-eixo, .rot { font-size: 12px; fill: var(--texto); }
  .eixo { font-family: var(--fonte-mono); }
  .rotulo-eixo { fill: var(--texto-secundario); }
  .veq { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 3; }
  .vfim { stroke: var(--texto); stroke-width: 1.5; }
  .faixa { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 1; stroke-dasharray: 4 3; }
  .curva { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .curva.tracejado { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 7 4; }
  .curva.pontilhado { stroke: var(--texto-secundario); stroke-width: 2.5; stroke-dasharray: 2 4; }
  .marca { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .chave { display: flex; flex-wrap: wrap; gap: var(--espaco-3); margin: 0; padding: 0; list-style: none; font-size: var(--tamanho-rotulo); }
  .chave li { display: flex; align-items: center; gap: var(--espaco-2); }
</style>
