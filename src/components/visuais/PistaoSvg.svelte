<svelte:options namespace="svg" />

<script lang="ts">
  // Cilindro horizontal com pistão arrastável que encaixa em posições fixas (valores).
  // pos(k) dá a posição de cada valor, da esquerda (gás comprimido) para a direita. Setas ←→ também movem.
  let {
    x, y, w = 240, h = 50, valores, atual, rotulo, aria = 'Pistão', onescolher,
  }: { x: number; y: number; w?: number; h?: number; valores: number[]; atual: number; rotulo: (v: number) => string; aria?: string; onescolher: (v: number) => void } = $props();
  const n = $derived(valores.length);
  const px = (k: number) => x + 24 + ((w - 40) * k) / Math.max(1, n - 1);
  const iA = $derived(Math.max(0, valores.indexOf(atual)));
  let preso = false;
  function mover(e: PointerEvent) {
    if (!preso) return;
    const svg = (e.currentTarget as SVGElement).ownerSVGElement;
    const m = svg?.getScreenCTM(); if (!m) return;
    const xx = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x;
    let k = 0;
    for (let j = 1; j < n; j++) if (Math.abs(px(j) - xx) < Math.abs(px(k) - xx)) k = j;
    if (valores[k] !== atual) onescolher(valores[k]);
  }
  function tecla(e: KeyboardEvent) {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (d) { e.preventDefault(); onescolher(valores[Math.max(0, Math.min(n - 1, iA + d))]); }
  }
</script>

<g class="pistao-svg">
  <rect {x} {y} width={w} height={h} class="cil" />
  <rect x={x + 1} y={y + 1} width={px(iA) - x - 1} height={h - 2} class="gas" />
  <rect x={px(iA)} y={y - 3} width="8" height={h + 6} class="embolo" />
  <line x1={px(iA) + 8} y1={y + h / 2} x2={x + w + 24} y2={y + h / 2} class="haste" />
  {#each valores as v, k (v)}<text x={px(k) + 4} y={y + h + 14} text-anchor="middle" class="rot" class:on={k === iA}>{rotulo(v)}</text>{/each}
  <rect x={px(iA) - 24} y={y + h / 2 - Math.max(56, h + 12) / 2} width="56" height={Math.max(56, h + 12)} class="toque" role="slider" tabindex="0" aria-label={aria} aria-valuemin={0} aria-valuemax={n - 1} aria-valuenow={iA} aria-valuetext={rotulo(atual)} onpointerdown={(e) => { preso = true; (e.currentTarget as Element).setPointerCapture(e.pointerId); }} onpointermove={mover} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)} onkeydown={tecla} />
</g>

<style>
  .cil { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .gas { fill: var(--area-suave); }
  .embolo { fill: var(--area); }
  .haste { stroke: var(--texto-secundario); stroke-width: 4; }
  .rot { font-size: 9px; fill: var(--texto-secundario); }
  .rot.on { font-weight: 700; fill: var(--texto); }
  .toque { fill: transparent; cursor: ew-resize; touch-action: none; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
</style>
