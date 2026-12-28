<script lang="ts">
  // Cena 1 (âncora): câmara de partículas. Velocidade desenhada ∝ √(T/M); pressão pelo modelo puro (n = 1,00 mol).
  import { onMount } from 'svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { gas, massaMolar, leiGasIdeal, velocidadeRms, energiaCineticaMolar, velocidadeRelativa } from '../../lib/quimica-geral-04-gases-e-tcm';

  let { descricao }: { descricao: string } = $props();
  const GASES = ['He', 'N2', 'Xe'];
  const TEMPS = [200, 300, 600];
  const VOLS = [10, 20, 40];
  let g = $state('He');
  let t = $state(300);
  let v = $state(20);
  const M = $derived(massaMolar(gas(g).formula));
  const pressao = $derived(leiGasIdeal({ v_L: v, n_mol: 1, t_K: t }).p_atm);
  const urms = $derived(velocidadeRms(M / 1000, t));
  const ec = $derived(energiaCineticaMolar(t));
  const fmt = (x: number, c = 1) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const W = 300, H = 160, N = 22;
  const larguraCaixa = $derived((v / 40) * (W - 20));
  const parts = $state(Array.from({ length: N }, (_, i) => ({ x: 20 + ((i * 37) % 120), y: 15 + ((i * 53) % 130), ang: (i * 2.399) % (2 * Math.PI) })));
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const setT = (x: number) => (t = x);
  let svgN: SVGSVGElement;
  let preso = false;
  function arrastar(e: PointerEvent) {
    if (!preso) return;
    const m = svgN.getScreenCTM(); if (!m) return;
    const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x - 10;
    v = VOLS.reduce((a, b) => (Math.abs((b / 40) * (W - 20) - x) < Math.abs((a / 40) * (W - 20) - x) ? b : a));
  }
  const setas = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (d) { e.preventDefault(); v = VOLS[Math.max(0, Math.min(VOLS.length - 1, VOLS.indexOf(v) + d))]; }
  };
  let reduzido = $state(false);

  onMount(() => {
    reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzido) return;
    let raf = 0;
    const passo = () => {
      const vel = 1.1 * velocidadeRelativa(M, t) * 2.2; // px por quadro; He a 300 K ≈ 2,4
      for (const p of parts) {
        p.x += Math.cos(p.ang) * vel; p.y += Math.sin(p.ang) * vel;
        const lim = 10 + larguraCaixa;
        if (p.x < 10) { p.x = 10; p.ang = Math.PI - p.ang; }
        if (p.x > lim) { p.x = lim; p.ang = Math.PI - p.ang; }
        if (p.y < 8) { p.y = 8; p.ang = -p.ang; }
        if (p.y > H - 8) { p.y = H - 8; p.ang = -p.ang; }
      }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  });
</script>

<section role="group" class="cam" data-area="solidos" aria-label="Câmara cinética de um gás">
  <svg bind:this={svgN} viewBox="0 0 400 232" width="100%" role="group" aria-label={descricao} class="fig" onpointermove={arrastar} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
    {#each GASES as x, k (x)}
      <FichaSvg x={10 + k * 66} y={4} w={60} h={28} rotulo={gas(x).texto} ativa={g === x} onescolher={() => (g = x)} />
    {/each}
    <g transform="translate(0 40)">
      <rect x="10" y="4" width={larguraCaixa} height={H - 8} class="parede" />
      {#each parts as q, i (i)}
        <circle cx={Math.min(q.x, 10 + larguraCaixa)} cy={q.y} r={g === 'Xe' ? 6 : g === 'N2' ? 4.5 : 3.2} class="particula" />
      {/each}
      <rect x={10 + larguraCaixa} y="4" width="8" height={H - 8} class="pistao" />
      <line x1={18 + larguraCaixa} y1={H / 2} x2="296" y2={H / 2} class="haste" />
      {#each VOLS as x (x)}<text x={10 + (x / 40) * (W - 20)} y={H + 8} text-anchor="middle" class="rot">{x} L</text>{/each}
      <rect x={Math.min(larguraCaixa - 18, 250)} y="4" width="56" height={H - 8} class="toque" role="slider" tabindex="0" aria-label="Pistão: volume da câmara com 1,00 mol de gás" aria-valuemin={10} aria-valuemax={40} aria-valuenow={v} aria-valuetext={`${v} L`} onpointerdown={(e) => { preso = true; svgN.setPointerCapture(e.pointerId); }} onkeydown={setas} />
    </g>
    <g>
      <rect x={316 - 5} y={40} width="10" height={130} rx="5" class="vidro" />
      <circle cx={316} cy={40 + 130 + 8} r="10" class="bulbo" />
      <rect x={316 - 2.5} y={40 + 130 - (130 - 8) * ((TEMPS).indexOf(t) + 1) / (TEMPS).length} width="5" height={(130 - 8) * ((TEMPS).indexOf(t) + 1) / (TEMPS).length + 6} class="coluna" />
      {#each TEMPS as m, k (m)}
        {@const ym = 40 + 130 - (130 - 8) * (k + 1) / (TEMPS).length}
        <line x1={316 + 5} y1={ym} x2={316 + 12} y2={ym} class="marca" />
        <rect x={316 + 14} y={ym - 10} width="48" height="20" rx="5" class={t === m ? 'marca-on' : 'marca-off'} />
        <text x={316 + 38} y={ym + 4} text-anchor="middle" class="rot forte">{m} K</text>
        <!-- toque: vão entre marcas; as pontas crescem para fora -->
        {@const meio = (130 - 8) / TEMPS.length / 2}
        {@const cima = k === TEMPS.length - 1 ? 34 : meio}
        <rect x={316 - 10} y={ym - cima} width="76" height={cima + (k === 0 ? 34 : meio)} class="toque" role="button" tabindex="0" aria-label={`Temperatura ${m} K`} aria-pressed={t === m} onclick={() => (setT(m))} onkeydown={(ev) => ativar(ev, () => setT(m))} />
      {/each}
    </g>
    <text x="10" y="228" class="rot">arraste o pistão ↔ · toque no termômetro</text>
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    <strong>p = {fmt(pressao, 2)} atm · u<sub>rms</sub> = {fmt(urms, 0)} m s⁻¹ · energia cinética média = {fmt(ec / 1000, 2)} kJ mol⁻¹</strong>
    <span>{gas(g).texto} (M = {fmt(M, 2)} g mol⁻¹). Mais calor, mais rápido; menor volume, mais batidas na parede e mais pressão. A energia cinética média só depende de T, então muda com a temperatura e não com o gás.{reduzido ? ' (Animação desligada pelo seu sistema; as posições são fixas.)' : ''}</span>
  </div>
</section>

<style>
  .cam { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { width: 100%; max-width: 38rem; height: auto; touch-action: none; user-select: none; }
  .vidro { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .bulbo { fill: var(--area); }
  .coluna { fill: var(--area); }
  .marca { stroke: var(--texto); stroke-width: 1; }
  .marca-on { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .marca-off { fill: transparent; stroke: var(--texto-secundario); stroke-width: 1; }
  .rot { font-size: 9.5px; fill: var(--texto-secundario); }
  .forte { font-weight: 600; fill: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque[role='slider'] { cursor: ew-resize; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .parede { fill: none; stroke: var(--area); stroke-width: 3; }
  .particula { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .pistao { fill: var(--area); }
  .haste { stroke: var(--texto-secundario); stroke-width: 4; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
