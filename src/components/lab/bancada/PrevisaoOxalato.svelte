<script lang="ts">
  // ============================================================
  // PrevisaoOxalato.svelte — "prever antes de ver": o aluno arrasta o marcador
  // até o volume de KMnO4 que ele espera gastar com ≈ 0,200 g do produto
  // (hipótese: K3[Al(C2O4)3]·3H2O). Só depois de confirmar a curva E × V aparece.
  // Teclado: o marcador é um slider (setas, 0,5 mL por passo).
  // ============================================================
  import { curva as curvaEV, volumeEquivalente } from '../../../lab/modelos/permanganometria';
  import type { BancadaOxalato } from '../../../lab/motor/oxalato.svelte';

  let { b }: { b: BancadaOxalato } = $props();
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const W = 320, H = 170, E = 40, Dr = 10, T = 10, B = 30, VMAX = 40, EMIN = 0.3, EMAX = 1.7;
  const fx = (v: number) => E + (v / VMAX) * (W - E - Dr);
  const fy = (e: number) => H - B - ((e - EMIN) / (EMAX - EMIN)) * (H - T - B);
  let v = $state(10);
  const pontos = $derived(curvaEV(b.curvaHipotese(), VMAX).map((p, k) => `${k ? 'L' : 'M'}${fx(p.v).toFixed(1)},${fy(Math.min(EMAX, p.E)).toFixed(1)}`).join(' '));
  const veq = $derived(volumeEquivalente(b.curvaHipotese()));
  function arrastar(e: PointerEvent) {
    const svg = (e.currentTarget as Element).closest('svg') as SVGSVGElement;
    const mover = (ev: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const x = ((ev.clientX - r.left) / r.width) * W;
      v = Math.min(VMAX, Math.max(0, Math.round(((x - E) / (W - E - Dr)) * VMAX * 2) / 2));
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    mover(e);
    const up = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', up);
  }
  function teclas(e: KeyboardEvent) {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.5 : 0;
    if (!d) return;
    v = Math.min(VMAX, Math.max(0, v + d));
    e.preventDefault();
  }
</script>

<div class="prev">
  <p class="legenda">Hipótese: o produto é K₃[Al(C₂O₄)₃]·3H₂O. Com 0,200 g, 3 mol de oxalato por mol de sal e 5 C₂O₄²⁻ : 2 MnO₄⁻, onde o potencial dispara? Arraste o marcador.</p>
  <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico do potencial em função do volume de KMnO4, com um marcador de volume previsto">
    <line class="eixo" x1={E} y1={H - B} x2={W - Dr} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
    <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">V (KMnO₄) / mL</text>
    <text class="marca" x={4} y={T + 8}>E / V</text>
    {#each [0, 10, 20, 30, 40] as t}<text class="marca" x={fx(t)} y={H - B + 12} text-anchor="middle">{t}</text>{/each}
    {#if b.previsao !== null}
      <path class="curva" d={pontos} />
      <line class="guia" x1={fx(veq)} y1={H - B} x2={fx(veq)} y2={T} />
      <text class="marca" x={fx(veq) + 4} y={T + 10}>salto: {fmt(veq, 1)} mL</text>
    {/if}
    <line class="vertical" x1={fx(v)} y1={H - B} x2={fx(v)} y2={T + 4} />
    <circle
      class="alca" cx={fx(v)} cy={H - B} r="10" tabindex="0" role="slider" aria-label={`Volume previsto: ${fmt(v, 1)} mL (setas mudam 0,5 mL)`}
      aria-valuenow={v} aria-valuemin={0} aria-valuemax={VMAX} onpointerdown={arrastar} onkeydown={teclas}
    />
  </svg>
  <p class="mono">previsão: {fmt(v, 1)} mL</p>
  <button type="button" class="botao botao-principal" disabled={b.previsaoOk} onclick={() => b.registrarPrevisao(v)}>{b.previsaoOk ? 'Previsão confirmada ✓' : 'Confirmar a previsão'}</button>
</div>

<style>
  .prev { display: grid; gap: var(--espaco-2); justify-items: start; }
  .prev p { margin: 0; }
  svg { width: 100%; max-width: 420px; height: auto; touch-action: none; background: var(--fundo); border-radius: var(--raio-sm); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 10px; }
  .curva { fill: none; stroke: var(--destaque); stroke-width: 2; }
  .guia { stroke: var(--aviso); stroke-dasharray: 4 4; }
  .vertical { stroke: var(--texto); stroke-dasharray: 3 3; }
  .alca { fill: var(--destaque); stroke: var(--superficie); stroke-width: 3; cursor: grab; }
  .alca:focus-visible { outline: none; stroke: var(--texto); }
</style>
