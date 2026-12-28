<script lang="ts">
  // Cena 2: Boyle (p × V a T fixa) e Charles (V × T a p fixa, extrapolando a 0 K). 1,00 mol.
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { leiGasIdeal, ZERO_C } from '../../lib/quimica-geral-04-gases-e-tcm';

  let { descricao }: { descricao: string } = $props();
  let lei = $state<'boyle' | 'charles'>('boyle');
  let i = $state(3);
  const VOLS = [5, 7.5, 10, 15, 20, 30, 40, 50];
  const TS = [-100, -50, 0, 25, 50, 100, 150, 200];
  const W = 300, H = 180, ml = 36, mb = 24, TOPO = 40; // gráfico deslocado para baixo das fichas
  const fmt = (x: number, c = 1) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const pB = (v: number) => leiGasIdeal({ v_L: v, n_mol: 1, t_K: 300 }).p_atm;
  // a reta de Charles é extrapolada até V = 0 em 0 K, onde pV = nRT não se resolve
  const vC = (tc: number) => tc <= -ZERO_C ? 0 : leiGasIdeal({ p_atm: 1, n_mol: 1, t_K: tc + ZERO_C }).v_L;
  const eixo = $derived(lei === 'boyle'
    ? { x0: 0, x1: 55, y1: 5, xr: 'V (L)', yr: 'p (atm)' }
    : { x0: -280, x1: 210, y1: 45, xr: 't (°C)', yr: 'V (L)' });
  const px = (x: number) => ml + ((x - eixo.x0) / (eixo.x1 - eixo.x0)) * (W - ml - 8);
  const py = (y: number) => H - mb - (y / eixo.y1) * (H - mb - 8);
  const curva = $derived(lei === 'boyle'
    ? Array.from({ length: 60 }, (_, k) => 5 + k * 0.85).map((x) => `${px(x)},${py(pB(x))}`).join(' ')
    : [-ZERO_C, 210].map((x) => `${px(x)},${py(vC(x))}`).join(' '));
  const ponto = $derived(lei === 'boyle' ? { x: VOLS[i], y: pB(VOLS[i]) } : { x: TS[i], y: vC(TS[i]) });
  const mover = (d: number) => (i = Math.max(0, Math.min(7, i + d)));
  const XS = $derived(lei === 'boyle' ? VOLS : TS);
  let svgN: SVGSVGElement;
  let preso = false;
  function arrastar(e: PointerEvent) {
    if (!preso) return;
    const m = svgN.getScreenCTM(); if (!m) return;
    const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x;
    let melhor = 0;
    XS.forEach((v, k) => { if (Math.abs(px(v) - x) < Math.abs(px(XS[melhor]) - x)) melhor = k; });
    i = melhor;
  }
  const setas = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (d) { e.preventDefault(); mover(d); }
  };
  // pistão: altura do gás proporcional ao volume (Boyle: V; Charles: V)
  const vAtual = $derived(lei === 'boyle' ? ponto.x : ponto.y);
  const altGas = $derived(10 + (vAtual / 50) * 110);
</script>

<section role="group" class="lei" data-area="solidos" aria-label="Leis empíricas dos gases">
  <svg bind:this={svgN} viewBox="0 0 400 230" width="100%" role="group" aria-label={descricao} class="fig" onpointermove={arrastar} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
    <FichaSvg x={4} y={4} w={140} h={28} rotulo="Boyle (T fixa, 300 K)" fonte={9.5} ativa={lei === 'boyle'} onescolher={() => (lei = 'boyle')} />
    <FichaSvg x={150} y={4} w={150} h={28} rotulo="Charles (p fixa, 1 atm)" fonte={9.5} ativa={lei === 'charles'} onescolher={() => (lei = 'charles')} />
    <g transform={`translate(0 ${TOPO})`}>
      <line x1={ml} y1={H - mb} x2={W - 8} y2={H - mb} class="eixo" />
      <line x1={ml} y1={8} x2={ml} y2={H - mb} class="eixo" />
      {#if lei === 'charles'}<line x1={px(-ZERO_C)} y1={8} x2={px(-ZERO_C)} y2={H - mb} class="zero" /><text x={px(-ZERO_C) + 3} y="20" class="rot">−273,15 °C = 0 K</text>{/if}
      <polyline points={curva} class="curva" stroke-dasharray={lei === 'charles' ? '5 3' : 'none'} />
      {#each XS as v, k (k)}<circle cx={px(v)} cy={H - mb} r="2" class="marca" />{/each}
      <circle cx={px(ponto.x)} cy={py(ponto.y)} r="7" class="ponto" />
      <text x={W - 8} y={H - 6} text-anchor="end" class="rot forte">{eixo.xr}</text>
      <text x="4" y="12" class="rot forte">{eixo.yr}</text>
      <text x={ml + 4} y={H - mb - 6} class="rot">arraste o ponto ↔</text>
      <circle cx={px(ponto.x)} cy={py(ponto.y)} r="25" class="toque" role="slider" tabindex="0" aria-label={lei === 'boyle' ? 'Volume do gás' : 'Temperatura do gás'} aria-valuemin={0} aria-valuemax={7} aria-valuenow={i} aria-valuetext={lei === 'boyle' ? `${fmt(ponto.x)} L` : `${ponto.x} °C`} onpointerdown={(e) => { preso = true; svgN.setPointerCapture(e.pointerId); }} onkeydown={setas} />
    </g>
    <!-- cilindro com pistão: o gás ocupa o volume do ponto -->
    <g transform="translate(318 50)">
      <rect x="0" y="0" width="64" height="130" class="cilindro" />
      <rect x="2" y={130 - altGas} width="60" height={altGas} class="gas" />
      <rect x="0" y={124 - altGas} width="64" height="8" class="pistao" />
      <line x1="32" y1={124 - altGas} x2="32" y2="-8" class="haste" />
      <text x="32" y="148" text-anchor="middle" class="rot forte">{fmt(vAtual, 1)} L</text>
      <text x="32" y="160" text-anchor="middle" class="rot">{lei === 'boyle' ? `${fmt(ponto.y, 2)} atm` : `${fmt(ponto.x + ZERO_C, 0)} K`}</text>
    </g>
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    {#if lei === 'boyle'}
      <strong>V = {fmt(ponto.x)} L → p = {fmt(ponto.y, 2)} atm · pV = {fmt(ponto.x * ponto.y, 1)} atm L</strong>
      <span>O produto pV não muda: dobrar o volume reduz a pressão à metade (1 mol, 300 K).</span>
    {:else}
      <strong>t = {ponto.x} °C ({fmt(ponto.x + ZERO_C, 2)} K) → V = {fmt(ponto.y, 1)} L · V/T = {fmt(ponto.y / (ponto.x + ZERO_C), 4)} L K⁻¹</strong>
      <span>V é proporcional a T em kelvin. A linha tracejada é extrapolação: o gás real liquefaz antes de chegar a 0 K.</span>
    {/if}
  </div>
</section>

<style>
  .lei { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { width: 100%; max-width: 38rem; height: auto; touch-action: none; user-select: none; }
  .eixo { stroke: var(--texto-secundario); }
  .zero { stroke: var(--area); stroke-dasharray: 4 3; }
  .curva { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .marca { fill: var(--texto-secundario); }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 1.5; }
  .cilindro { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .gas { fill: var(--area-suave); }
  .pistao { fill: var(--texto-secundario); stroke: var(--texto); }
  .haste { stroke: var(--texto-secundario); stroke-width: 3; }
  .rot { font-size: 9.5px; fill: var(--texto-secundario); }
  .forte { font-weight: 600; fill: var(--texto); }
  .toque { fill: transparent; cursor: ew-resize; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
