<script lang="ts">
  // ============================================================
  // CurvaCondutividade.svelte — κ (corrigida da diluição) contra o volume de H2SO4. Depois de 14 mL aparecem as
  // duas retas, e o marcador da equivalência se ARRASTA (ou anda com as setas) até o cruzamento.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { SIM, type BancadaCondutividade } from '../../../lab/motor/precipitacao-condutividade.svelte';
  import type { Reta } from '../../../lab/modelos/condutividade-precipitacao';

  let { b }: { b: BancadaCondutividade } = $props();
  const G = { L: 320, H: 200, e: 28, d: 10, t: 12, b: 32, vMax: SIM.volume_limite_mL, kMax: 5.6 };
  const x = (v: number) => G.e + (v / G.vMax) * (G.L - G.e - G.d);
  const y = (k: number) => G.H - G.b - (Math.max(0, k) / G.kMax) * (G.H - G.t - G.b);
  const caminho = $derived(b.pontos.map((p, i) => `${i ? 'L' : 'M'}${x(p.v).toFixed(1)},${y(p.kc).toFixed(1)}`).join(' '));
  const ult = $derived(b.pontos[b.pontos.length - 1]);
  const r = $derived(b.retas);
  const ativo = $derived(!!r && !b.resultado);
  const val = (q: Reta, v: number) => q.a + q.b * v;
  const seg = (q: Reta, v1: number, v2: number) => `M${x(v1)},${y(val(q, v1))} L${x(v2)},${y(val(q, v2))}`;
  const resumo = $derived(ult ? `Curva com ${b.pontos.length} pontos: agora ${fmt(ult.v, 2)} mL e ${fmt(ult.kc, 2)} mS/cm` : 'Curva de condutividade ainda sem pontos');

  let svg: SVGSVGElement;
  let arrastando = $state(false);
  const mover = (e: PointerEvent) => {
    const q = svg.getBoundingClientRect();
    const v = ((((e.clientX - q.left) / q.width) * G.L - G.e) / (G.L - G.e - G.d)) * G.vMax;
    b.moverMarca(Math.round(v / 0.05) * 0.05);
  };
  function tecla(e: KeyboardEvent) {
    const d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05, PageUp: 1, PageDown: -1 }[e.key];
    if (e.key === 'Enter') { e.preventDefault(); b.marcarEquivalencia(); }
    if (!d) return;
    e.preventDefault();
    b.moverMarca(b.marca + d);
  }
</script>

<div class="curva-k">
  <svg bind:this={svg} viewBox={`0 0 ${G.L} ${G.H}`} class:ativo role="group" aria-label={resumo}
    onpointerdown={(e) => { if (!ativo) return; svg.setPointerCapture(e.pointerId); arrastando = true; mover(e); }}
    onpointermove={(e) => arrastando && mover(e)}
    onpointerup={() => (arrastando = false)}
    onpointercancel={() => (arrastando = false)}>
    <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
    <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
    {#each [0, 2, 4, 6, 8, 10, 12, 14, 16] as v}<text class="marca" x={x(v)} y={G.H - G.b + 13} text-anchor="middle">{v}</text>{/each}
    {#each [0, 1, 2, 3, 4, 5] as k}<text class="marca" x={G.e - 6} y={y(k) + 4} text-anchor="end">{k}</text>{/each}
    <text class="marca" x={(G.e + G.L - G.d) / 2} y={G.H - 5} text-anchor="middle">H₂SO₄ (mL)</text>
    <text class="marca" x={G.e + 6} y={G.t + 1}>κ (mS/cm)</text>
    {#if r}
      <path class="reta" d={seg(r.antes, 0, Math.min(G.vMax, -r.antes.a / r.antes.b))} />
      <path class="reta" d={seg(r.depois, Math.max(0, -r.depois.a / r.depois.b), 14.5)} />
    {/if}
    <path class="linha" d={caminho} />
    {#if ult && !r}<circle class="agora" cx={x(ult.v)} cy={y(ult.kc)} r="4" />{/if}
    {#if r}
      <g class="marcador" role="slider" tabindex={ativo ? 0 : -1} aria-label="Marcador da equivalência" aria-valuemin="0" aria-valuemax={G.vMax} aria-valuenow={b.marca} aria-valuetext={`${fmt(b.marca, 2)} mililitros`} aria-disabled={!ativo} onkeydown={tecla}>
        <line x1={x(b.marca)} y1={G.t + 22} x2={x(b.marca)} y2={G.H - G.b} />
        <circle cx={x(b.marca)} cy={G.t + 22} r="8" />
        <text class="nome" x={x(b.marca)} y={G.t + 9} text-anchor="middle">{fmt(b.marca, 2)} mL</text>
      </g>
    {/if}
  </svg>
  {#if ativo}<button type="button" class="botao botao-principal" onclick={() => b.marcarEquivalencia()}>Marcar a equivalência aqui</button>{/if}
</div>

<style>
  .curva-k { display: grid; gap: var(--espaco-1); justify-items: start; }
  svg { display: block; width: 100%; height: auto; }
  svg.ativo { touch-action: none; cursor: ew-resize; user-select: none; -webkit-user-select: none; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 11px; }
  .nome { fill: var(--texto); font-family: var(--fonte-mono); font-size: 12px; font-weight: 600; }
  .linha { fill: none; stroke: var(--destaque); stroke-width: 2.4; stroke-linejoin: round; }
  .reta { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 5 4; }
  .agora { fill: var(--destaque); }
  .marcador line { stroke: var(--texto); stroke-width: 1.6; }
  .marcador circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .marcador:focus-visible { outline: none; }
  .marcador:focus-visible circle { stroke: var(--destaque); stroke-width: 4; }
</style>
