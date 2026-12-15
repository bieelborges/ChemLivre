<script lang="ts">
  // CurvaPH.svelte — gráfico de linhas do módulo 7 (pH, derivadas, β, log C), só desenha o que recebe.
  // Séries se diferenciam por traço e por rótulo no próprio traçado (a cor nunca é a única pista). Faixas horizontais (indicador, salto),
  // linhas verticais e horizontais de referência. Sem movimento.
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { fmt } from '../../lib/analitica-volumetria-acido-base';

  export interface SerieCurva {
    id: string;
    rotulo: string;
    pontos: { x: number; y: number }[];
    traco?: 'cheio' | 'tracejado' | 'pontilhado' | 'misto';
    marca?: { x: number; y: number } | null;
    /** escreve o rótulo da série perto deste x (opcional) */
    rotuloEm?: number;
  }
  export interface FaixaY { lo: number; hi: number; hex?: string | null; opacidade?: number; rotulo?: string; tipo?: 'indicador' | 'salto' }
  export interface Referencia { v: number; rotulo: string }
  interface Props {
    series: SerieCurva[];
    xMax: number;
    xMin?: number;
    yRotuloEixo: string;
    xRotuloEixo?: string;
    verticais?: Referencia[];
    horizontais?: Referencia[];
    faixas?: FaixaY[];
    yMin?: number;
    yMax?: number;
    linhaZero?: boolean;
    descricao: string;
    altura?: number;
    casasY?: number;
    casasX?: number;
    chave?: boolean;
  }
  let { series, xMax, xMin = 0, yRotuloEixo, xRotuloEixo = 'volume de titulante (mL)', verticais = [], horizontais = [], faixas = [], yMin: yMinP, yMax: yMaxP, linhaZero = false, descricao, altura = 260, casasY = 0, casasX = 0, chave = true }: Props = $props();

  let larg = $state(560);
  const W = $derived(Math.max(280, larg));
  const ML = 52;
  const MR = 16;
  const MT = 16;
  const MB = 42;
  const H = $derived(altura);
  const todos = $derived(series.flatMap((s) => s.pontos.filter((p) => Number.isFinite(p.y) && p.x >= xMin && p.x <= xMax)));
  const yLo = $derived(yMinP ?? Math.min(...todos.map((p) => p.y), 0));
  const yHi = $derived(yMaxP ?? Math.max(...todos.map((p) => p.y), 1));
  const pad = $derived((yHi - yLo) * 0.05 || 1);
  const y0 = $derived(yLo - (yMinP === undefined ? pad : 0));
  const y1 = $derived(yHi + (yMaxP === undefined ? pad : 0));
  const X = $derived(escala(xMin, xMax, ML, W - MR));
  const Y = $derived(escala(y0, y1, H - MB, MT));
  const tx = $derived(marcas(xMin, xMax, 6));
  const ty = $derived(marcas(y0, y1, 5));
  const clip = (v: number) => Math.min(y1, Math.max(y0, v));
  const linha = (s: SerieCurva) => s.pontos.filter((p) => Number.isFinite(p.y) && p.x >= xMin && p.x <= xMax).map((p) => `${X(p.x).toFixed(1)},${Y(clip(p.y)).toFixed(1)}`).join(' ');
  const tracoDe = (t?: string) => (t === 'tracejado' ? 'tracejado' : t === 'pontilhado' ? 'pontilhado' : t === 'misto' ? 'misto' : '');
  function rotuloPos(s: SerieCurva) {
    if (s.rotuloEm === undefined) return null;
    const ps = s.pontos.filter((p) => Number.isFinite(p.y) && p.x >= xMin && p.x <= xMax);
    if (!ps.length) return null;
    const p = ps.reduce((m, q) => (Math.abs(q.x - s.rotuloEm!) < Math.abs(m.x - s.rotuloEm!) ? q : m));
    return { x: X(p.x), y: Y(clip(p.y)) - 6 };
  }
</script>

<div class="fig" bind:clientWidth={larg}>
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricao}>
    {#each faixas as f, i (i)}
      {@const topo = Y(clip(f.hi))}
      {@const base = Y(clip(f.lo))}
      {#if f.hex}
        <rect x={ML} y={topo} width={W - MR - ML} height={Math.max(1, base - topo)} fill={f.hex} fill-opacity={f.opacidade ?? 0.3} />
      {:else}
        <rect x={ML} y={topo} width={W - MR - ML} height={Math.max(1, base - topo)} class={f.tipo === 'salto' ? 'salto' : 'incolor'} />
      {/if}
      <line x1={ML} x2={W - MR} y1={topo} y2={topo} class="borda-faixa" />
      <line x1={ML} x2={W - MR} y1={base} y2={base} class="borda-faixa" />
      {#if f.rotulo}<text x={W - MR - 4} y={topo + 13} text-anchor="end" class="rotulo-faixa">{f.rotulo}</text>{/if}
    {/each}
    {#each ty as t (t)}
      <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
      <text x={ML - 6} y={Y(t) + 4} text-anchor="end" class="eixo">{fmt(t, casasY)}</text>
    {/each}
    {#each tx as t (t)}
      <line x1={X(t)} x2={X(t)} y1={H - MB} y2={H - MB + 4} class="eixo-linha" />
      <text x={X(t)} y={H - MB + 17} text-anchor="middle" class="eixo">{fmt(t, casasX)}</text>
    {/each}
    <line x1={ML} x2={W - MR} y1={H - MB} y2={H - MB} class="eixo-linha" />
    <line x1={ML} x2={ML} y1={H - MB} y2={MT} class="eixo-linha" />
    {#if linhaZero && y0 < 0 && y1 > 0}
      <line x1={ML} x2={W - MR} y1={Y(0)} y2={Y(0)} class="zero" />
    {/if}
    {#each verticais as r, i (i)}
      <line x1={X(r.v)} x2={X(r.v)} y1={H - MB} y2={MT} class="ref" />
      <text x={X(r.v) + 4} y={MT + 11 + (i % 2) * 13} class="rotulo-ref">{r.rotulo}</text>
    {/each}
    {#each horizontais as r, i (i)}
      <line x1={ML} x2={W - MR} y1={Y(r.v)} y2={Y(r.v)} class="ref" />
      <text x={ML + 4} y={Y(r.v) - 4} class="rotulo-ref">{r.rotulo}</text>
    {/each}
    {#each series as s (s.id)}
      <polyline points={linha(s)} class={`curva ${tracoDe(s.traco)}`} />
      {#if s.marca && Number.isFinite(s.marca.y)}
        <circle cx={X(s.marca.x)} cy={Y(clip(s.marca.y))} r="6" class="marca" />
      {/if}
      {@const rp = rotuloPos(s)}
      {#if rp}<text x={rp.x} y={rp.y} text-anchor="middle" class="rotulo-serie">{s.rotulo}</text>{/if}
    {/each}
    <text x={W - MR} y={H - 6} text-anchor="end" class="rotulo-eixo">{xRotuloEixo}</text>
    <text x="4" y="11" class="rotulo-eixo">{yRotuloEixo}</text>
  </svg>
  {#if chave && series.length > 1 && series.every((s) => s.rotuloEm === undefined)}
    <ul class="chave">
      {#each series as s (s.id)}
        <li><svg width="30" height="8" aria-hidden="true"><line x1="0" x2="30" y1="4" y2="4" class={`curva ${tracoDe(s.traco)}`} /></svg> {s.rotulo}</li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .fig { display: grid; gap: var(--espaco-2); min-width: 0; }
  svg { display: block; overflow: visible; max-width: 100%; }
  .grade { stroke: var(--borda); stroke-width: 1; stroke-dasharray: 2 4; }
  .eixo-linha { stroke: var(--texto-secundario); stroke-width: 1; }
  .eixo, .rotulo-eixo, .rotulo-ref, .rotulo-serie, .rotulo-faixa { font-size: 12px; fill: var(--texto); }
  .eixo { font-family: var(--fonte-mono); }
  .rotulo-eixo { fill: var(--texto-secundario); }
  .rotulo-ref, .rotulo-serie { font-weight: 700; }
  .rotulo-faixa { fill: var(--texto-secundario); }
  .zero { stroke: var(--texto-secundario); stroke-width: 1; }
  .ref { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 3; }
  .salto { fill: var(--area-suave); fill-opacity: 0.7; }
  .incolor { fill: var(--superficie); fill-opacity: 0.6; }
  .borda-faixa { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 6 3; }
  .curva { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .curva.tracejado { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 7 4; }
  .curva.pontilhado { stroke: var(--texto-secundario); stroke-width: 2.5; stroke-dasharray: 2 4; }
  .curva.misto { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 10 3 2 3; }
  .marca { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .chave { display: flex; flex-wrap: wrap; gap: var(--espaco-3); margin: 0; padding: 0; list-style: none; font-size: var(--tamanho-rotulo); }
  .chave li { display: flex; align-items: center; gap: var(--espaco-2); }
</style>
