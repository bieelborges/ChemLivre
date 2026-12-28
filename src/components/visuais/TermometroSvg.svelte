<svelte:options namespace="svg" />

<script lang="ts">
  // Termômetro desenhado: tocar ou arrastar no próprio instrumento leva a coluna à marca mais próxima.
  // É um alvo só, do tamanho do termômetro, para o dedo não errar a marca. Setas, Home e End no teclado.
  let {
    x, y, h = 120, valores, atual, rotulo = (v: number) => `${v} K`, aria = 'Temperatura', onescolher,
  }: { x: number; y: number; h?: number; valores: number[]; atual: number; rotulo?: (v: number) => string; aria?: string; onescolher: (v: number) => void } = $props();
  const n = $derived(valores.length);
  const yM = (k: number) => y + h - ((h - 10) * (k + 1)) / n;
  const iA = $derived(Math.max(0, valores.indexOf(atual)));
  let preso = false;
  function mover(e: PointerEvent) {
    if (!preso) return;
    const m = (e.currentTarget as SVGElement).ownerSVGElement?.getScreenCTM();
    if (!m) return;
    const yy = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).y;
    let k = 0;
    for (let j = 1; j < n; j++) if (Math.abs(yM(j) - yy) < Math.abs(yM(k) - yy)) k = j;
    if (valores[k] !== atual) onescolher(valores[k]);
  }
  function tecla(e: KeyboardEvent) {
    const alvo = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : e.key === 'ArrowUp' || e.key === 'ArrowRight' ? iA + 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? iA - 1 : null;
    if (alvo !== null) { e.preventDefault(); onescolher(valores[Math.max(0, Math.min(n - 1, alvo))]); }
  }
</script>

<g class="termo">
  <rect x={x - 5} {y} width="10" height={h} rx="5" class="vidro" />
  <circle cx={x} cy={y + h + 8} r="10" class="bulbo" />
  <rect x={x - 2.5} y={yM(iA)} width="5" height={y + h + 4 - yM(iA)} class="coluna" />
  {#each valores as v, k (v)}
    <line x1={x + 5} y1={yM(k)} x2={x + 12} y2={yM(k)} class="marca" />
    <rect x={x + 14} y={yM(k) - 10} width="50" height="20" rx="5" class={atual === v ? 'on' : 'off'} />
    <text x={x + 39} y={yM(k) + 4} text-anchor="middle" class="rot">{rotulo(v)}</text>
  {/each}
  <rect x={x - 14} y={y - 4} width="84" height={h + 24} class="toque" role="slider" tabindex="0" aria-label={aria} aria-orientation="vertical" aria-valuemin={0} aria-valuemax={n - 1} aria-valuenow={iA} aria-valuetext={rotulo(valores[iA])} onpointerdown={(e) => { preso = true; (e.currentTarget as Element).setPointerCapture(e.pointerId); mover(e); }} onpointermove={mover} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)} onkeydown={tecla} />
</g>

<style>
  .vidro { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .bulbo, .coluna { fill: var(--area); }
  .marca { stroke: var(--texto); stroke-width: 1; }
  .on { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .off { fill: transparent; stroke: var(--texto-secundario); stroke-width: 1; }
  .rot { font-size: 9.5px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .toque { fill: transparent; cursor: ns-resize; touch-action: none; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
</style>
