<svelte:options namespace="svg" />

<script lang="ts">
  // Ficha tocável dentro de um <svg> (molde: escolhas ficam no desenho, não numa linha de botões).
  // Enter/Espaço ativam; a área de toque vem depois do desenho para não ser coberta.
  let {
    x, y, w, h = 28, rotulo, sub = '', ativa = false, aria = '', fonte = 10, onescolher,
  }: { x: number; y: number; w: number; h?: number; rotulo: string; sub?: string; ativa?: boolean; aria?: string; fonte?: number; onescolher: () => void } = $props();
  const tecla = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onescolher(); } };
</script>

<g class="ficha-svg" class:ativa>
  <rect {x} {y} width={w} height={h} rx="6" class="fundo" />
  <text x={x + w / 2} y={y + (sub ? h / 2 - 1 : h / 2 + fonte * 0.36)} text-anchor="middle" class="rot" style={`font-size:${fonte}px`}>{rotulo}</text>
  {#if sub}<text x={x + w / 2} y={y + h / 2 + fonte} text-anchor="middle" class="sub" style={`font-size:${fonte - 1}px`}>{sub}</text>{/if}
  <rect x={x - 2} y={y - Math.max(0, (36 - h) / 2)} width={w + 4} height={Math.max(h, 36)} class="toque" role="button" tabindex="0" aria-label={aria || rotulo} aria-pressed={ativa} onclick={onescolher} onkeydown={tecla} />
</g>

<style>
  .fundo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .ativa .fundo { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .rot { font-weight: 600; fill: var(--texto); pointer-events: none; }
  .sub { fill: var(--texto-secundario); pointer-events: none; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
</style>
