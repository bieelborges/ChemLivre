<script lang="ts">
  // CurvaPAg.svelte — gráfico de linhas do módulo 6 (pAg, 1ª ou 2ª derivada × volume de titulante), só desenha o que recebe.
  // Séries são diferenciadas por traço e por rótulo no fim da linha (a cor nunca é a única pista). Sem movimento.
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { fmt } from '../../lib/analitica-volumetria-precipitacao';

  export interface SerieCurva {
    id: string;
    rotulo: string;
    pontos: { x: number; y: number }[];
    traco?: 'cheio' | 'tracejado';
    /** ponto marcado (cursor) desta série */
    marca?: { x: number; y: number } | null;
  }
  interface Props {
    series: SerieCurva[];
    xMax: number;
    yRotuloEixo: string;
    xRotuloEixo?: string;
    /** volumes de equivalência: linhas verticais finas com o rótulo "PE" */
    veqs?: number[];
    /** corta o eixo y nestes limites (opcional) */
    yMin?: number;
    yMax?: number;
    /** linha horizontal de referência (ex.: zero da 2ª derivada) */
    linhaZero?: boolean;
    descricao: string;
    altura?: number;
    casasY?: number;
  }
  let { series, xMax, yRotuloEixo, xRotuloEixo = 'volume de titulante (mL)', veqs = [], yMin: yMinP, yMax: yMaxP, linhaZero = false, descricao, altura = 260, casasY = 0 }: Props = $props();

  let larg = $state(560);
  const W = $derived(Math.max(280, larg));
  const ML = 48;
  const MR = 16;
  const MT = 14;
  const MB = 40;
  const H = $derived(altura);
  const todos = $derived(series.flatMap((s) => s.pontos.filter((p) => Number.isFinite(p.y))));
  const yLo = $derived(yMinP ?? Math.min(...todos.map((p) => p.y)));
  const yHi = $derived(yMaxP ?? Math.max(...todos.map((p) => p.y)));
  const pad = $derived((yHi - yLo) * 0.05 || 1);
  const y0 = $derived(yLo - (yMinP === undefined ? pad : 0));
  const y1 = $derived(yHi + (yMaxP === undefined ? pad : 0));
  const X = $derived(escala(0, xMax, ML, W - MR));
  const Y = $derived(escala(y0, y1, H - MB, MT));
  const tx = $derived(marcas(0, xMax, 6));
  const ty = $derived(marcas(y0, y1, 5));
  const clip = (v: number) => Math.min(y1, Math.max(y0, v));
  const linha = (s: SerieCurva) => s.pontos.filter((p) => Number.isFinite(p.y)).map((p) => `${X(p.x).toFixed(1)},${Y(clip(p.y)).toFixed(1)}`).join(' ');
</script>

<div class="fig" bind:clientWidth={larg}>
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricao}>
    {#each ty as t (t)}
      <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
      <text x={ML - 6} y={Y(t) + 4} text-anchor="end" class="eixo">{fmt(t, casasY)}</text>
    {/each}
    {#each tx as t (t)}
      <line x1={X(t)} x2={X(t)} y1={H - MB} y2={H - MB + 4} class="eixo-linha" />
      <text x={X(t)} y={H - MB + 17} text-anchor="middle" class="eixo">{fmt(t, 0)}</text>
    {/each}
    <line x1={ML} x2={W - MR} y1={H - MB} y2={H - MB} class="eixo-linha" />
    <line x1={ML} x2={ML} y1={H - MB} y2={MT} class="eixo-linha" />
    {#if linhaZero && y0 < 0 && y1 > 0}
      <line x1={ML} x2={W - MR} y1={Y(0)} y2={Y(0)} class="zero" />
    {/if}
    {#each veqs as ve, i (i)}
      <line x1={X(ve)} x2={X(ve)} y1={H - MB} y2={MT} class="veq" />
      <text x={X(ve) + 4} y={MT + 11} class="rotulo-pe">PE{veqs.length > 1 ? i + 1 : ''}</text>
    {/each}
    {#each series as s (s.id)}
      <polyline points={linha(s)} class={`curva ${s.traco === 'tracejado' ? 'tracejado' : ''}`} />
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
        <li><svg width="30" height="8" aria-hidden="true"><line x1="0" x2="30" y1="4" y2="4" class={`curva ${s.traco === 'tracejado' ? 'tracejado' : ''}`} /></svg> {s.rotulo}</li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .fig { display: grid; gap: var(--espaco-2); min-width: 0; }
  svg { display: block; overflow: visible; max-width: 100%; }
  .grade { stroke: var(--borda); stroke-width: 1; stroke-dasharray: 2 4; }
  .eixo-linha { stroke: var(--texto-secundario); stroke-width: 1; }
  .eixo, .rotulo-eixo, .rotulo-pe { font-size: 12px; fill: var(--texto); }
  .eixo { font-family: var(--fonte-mono); }
  .rotulo-eixo { fill: var(--texto-secundario); }
  .rotulo-pe { font-weight: 700; }
  .zero { stroke: var(--texto-secundario); stroke-width: 1; }
  .veq { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 3; }
  .curva { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .curva.tracejado { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 7 4; }
  .marca { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .chave { display: flex; flex-wrap: wrap; gap: var(--espaco-3); margin: 0; padding: 0; list-style: none; font-size: var(--tamanho-rotulo); }
  .chave li { display: flex; align-items: center; gap: var(--espaco-2); }
</style>
