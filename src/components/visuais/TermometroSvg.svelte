<svelte:options namespace="svg" />

<script lang="ts">
  // Termômetro desenhado com marcas tocáveis (molde: o controle é o próprio instrumento).
  // A coluna sobe até a marca escolhida; Enter/Espaço numa marca, ou setas ↑↓ em qualquer marca.
  let {
    x, y, h = 120, valores, atual, rotulo = (v: number) => `${v} K`, aria = 'Temperatura', onescolher,
  }: { x: number; y: number; h?: number; valores: number[]; atual: number; rotulo?: (v: number) => string; aria?: string; onescolher: (v: number) => void } = $props();
  const n = $derived(valores.length);
  const yM = (k: number) => y + h - ((h - 10) * (k + 1)) / n;
  const passo = $derived(Math.max(24, (h - 10) / n)); // área de toque ocupa o vão entre marcas
  const iA = $derived(Math.max(0, valores.indexOf(atual)));
  function tecla(e: KeyboardEvent, v: number) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onescolher(v); return; }
    const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
    if (d) { e.preventDefault(); onescolher(valores[Math.max(0, Math.min(n - 1, iA + d))]); }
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
  {#each valores as v, k (v)}
    <rect x={x - 12} y={yM(k) - passo / 2} width="82" height={passo} class="toque" role="button" tabindex="0" aria-label={`${aria}: ${rotulo(v)}`} aria-pressed={atual === v} onclick={() => onescolher(v)} onkeydown={(e) => tecla(e, v)} />
  {/each}
</g>

<style>
  .vidro { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .bulbo, .coluna { fill: var(--area); }
  .marca { stroke: var(--texto); stroke-width: 1; }
  .on { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .off { fill: transparent; stroke: var(--texto-secundario); stroke-width: 1; }
  .rot { font-size: 9.5px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
</style>
