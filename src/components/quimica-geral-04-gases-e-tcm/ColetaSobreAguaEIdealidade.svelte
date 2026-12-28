<script lang="ts">
  // Cenas 4 e 6: coleta sobre água (Dalton) e desvio do gás ideal (Z, van der Waals).
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { leiGasIdeal, pressaoVaporAgua_mmHg, corrigirColetaSobreAgua, mmHgParaAtm, celsiusParaK, zDoGasReal, gas } from '../../lib/quimica-geral-04-gases-e-tcm';

  let { descricao, modo }: { descricao: string; modo: 'coleta' | 'real' } = $props();
  const fmt = (x: number, c = 2) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  // coleta: 240 mL de gás úmido, pressão atmosférica 752,0 mmHg (exemplo nosso)
  const PTOTAL = 752;
  let tc = $state(25);
  const pv = $derived(pressaoVaporAgua_mmHg(tc));
  const pseco = $derived(corrigirColetaSobreAgua(PTOTAL, pv));
  const n = $derived(leiGasIdeal({ p_atm: mmHgParaAtm(pseco), v_L: 0.24, t_K: celsiusParaK(tc) }).n_mol);
  // real: 1 mol a 300 K
  const GASES = ['He', 'N2', 'CO2', 'Xe'];
  let g = $state('CO2');
  let v = $state(0.2);
  const real = $derived(zDoGasReal(g, v, 300));
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const TCS = [15, 20, 25, 30, 35];
  const setTc = (x: number) => (tc = x);
  const VS = [2, 0.5, 0.2, 0.1];
  const altVapor = $derived((pv / PTOTAL) * 66);
  let svgN: SVGSVGElement | undefined = $state();
  let preso = false;
  const PX = (vol: number) => 30 + (Math.log10(vol / 0.1) / Math.log10(20)) * 230; // posição do pistão (escala log)
  function arrastar(e: PointerEvent) {
    if (!preso || !svgN) return;
    const m = svgN.getScreenCTM(); if (!m) return;
    const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x;
    v = VS.reduce((a, b) => (Math.abs(PX(b) - x) < Math.abs(PX(a) - x) ? b : a));
  }
  const setas = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? 1 : 0;
    if (d) { e.preventDefault(); v = VS[Math.max(0, Math.min(VS.length - 1, VS.indexOf(v) + d))]; }
  };
  const largura = $derived(Math.max(4, Math.min(100, (real.z / 1.6) * 100)));
</script>

<section role="group" class="cs" data-area="solidos" aria-label={modo === 'coleta' ? 'Gás coletado sobre água' : 'Gás real e fator de compressibilidade'}>
  {#if modo === 'coleta'}
    <svg viewBox="0 0 340 170" width="100%" role="group" aria-label={descricao} class="fig">
      <rect x="10" y="105" width="220" height="50" class="agua" />
      <rect x="80" y="20" width="70" height="116" class="frasco" />
      <rect x="81.5" y="21.5" width="67" height={66 - altVapor} class="seco" />
      <rect x="81.5" y={87.5 - altVapor} width="67" height={altVapor} class="vapor" />
      <text x="115" y="56" text-anchor="middle" class="rot forte">gás seco</text>
      <text x="156" y={86 - altVapor / 2} class="rot">vapor de água {fmt((pv / PTOTAL) * 100, 1)} %</text>
      <text x="20" y="150" class="rot">cuba com água · níveis igualados</text>
      <g>
      <rect x={262 - 5} y={20} width="10" height={120} rx="5" class="vidro" />
      <circle cx={262} cy={20 + 120 + 8} r="10" class="bulbo" />
      <rect x={262 - 2.5} y={20 + 120 - (120 - 8) * ((TCS).indexOf(tc) + 1) / (TCS).length} width="5" height={(120 - 8) * ((TCS).indexOf(tc) + 1) / (TCS).length + 6} class="coluna" />
      {#each TCS as m, k (m)}
        {@const ym = 20 + 120 - (120 - 8) * (k + 1) / (TCS).length}
        <line x1={262 + 5} y1={ym} x2={262 + 12} y2={ym} class="marca" />
        <rect x={262 + 14} y={ym - 10} width="48" height="20" rx="5" class={tc === m ? 'marca-on' : 'marca-off'} />
        <text x={262 + 38} y={ym + 4} text-anchor="middle" class="rot forte">{m} °C</text>
        <!-- toque: vão entre marcas; as pontas crescem para fora -->
        {@const meio = (120 - 8) / TCS.length / 2}
        {@const cima = k === TCS.length - 1 ? 31 : meio}
        <rect x={262 - 10} y={ym - cima} width="76" height={cima + (k === 0 ? 31 : meio)} class="toque" role="button" tabindex="0" aria-label={`Temperatura da água ${m} °C`} aria-pressed={tc === m} onclick={() => (setTc(m))} onkeydown={(ev) => ativar(ev, () => setTc(m))} />
      {/each}
    </g>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>p<sub>total</sub> {fmt(PTOTAL, 1)} mmHg − p(H₂O) {fmt(pv, 2)} mmHg = {fmt(pseco, 1)} mmHg de gás seco</strong>
      <span>Em 240 mL a {tc} °C há {fmt(n * 1000, 2)} mmol de gás seco. Quanto mais quente a água, mais vapor e menos gás seco no mesmo volume (níveis de água igualados dentro e fora; exemplo nosso).</span>
    </div>
  {:else}
    <svg bind:this={svgN} viewBox="0 0 340 200" width="100%" role="group" aria-label={descricao} class="fig" onpointermove={arrastar} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
      {#each GASES as x, k (x)}
        <FichaSvg x={10 + k * 66} y={4} w={60} h={28} rotulo={gas(x).texto} ativa={g === x} onescolher={() => (g = x)} />
      {/each}
      <!-- cilindro com 1 mol a 300 K: o pistão comprime -->
      <rect x="20" y="46" width="250" height="56" class="cil" />
      <rect x="21" y="47" width={PX(v) - 21} height="54" class="gasr" />
      <rect x={PX(v)} y="44" width="8" height="60" class="pist" />
      <line x1={PX(v) + 8} y1="74" x2="300" y2="74" class="hst" />
      {#each VS as x (x)}<text x={PX(x)} y="116" text-anchor="middle" class="rot">{fmt(x, 1)} L</text>{/each}
      <rect x={PX(v) - 17} y="40" width="43" height="68" class="toque" role="slider" tabindex="0" aria-label="Pistão: volume de 1 mol a 300 K" aria-valuemin={0.1} aria-valuemax={2} aria-valuenow={v} aria-valuetext={`${fmt(v, 1)} L`} onpointerdown={(e) => { preso = true; svgN?.setPointerCapture(e.pointerId); }} onkeydown={setas} />
      <!-- régua de Z -->
      <line x1="20" y1="160" x2="320" y2="160" class="regua" />
      <rect x="20" y="150" width={(largura / 100) * 300} height="20" class="zbar" />
      <line x1={20 + (1 / 1.6) * 300} y1="142" x2={20 + (1 / 1.6) * 300} y2="178" class="ideal" />
      <text x={20 + (1 / 1.6) * 300} y="190" text-anchor="middle" class="rot forte">Z = 1 (ideal)</text>
      <text x="20" y="140" class="rot">Z = {fmt(real.z, 3)} · arraste o pistão ↔</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>Z = {fmt(real.z, 3)} · p real = {fmt(real.p_real_atm, 1)} atm · p ideal = {fmt(real.p_ideal_atm, 1)} atm</strong>
      <span>Z = pV/nRT vale 1 para gás ideal (traço). Z &lt; 1: as atrações (a) dominam. Z &gt; 1: o volume das moléculas (b) domina. 1 mol de {gas(g).texto} a 300 K em {fmt(v, 1)} L.</span>
    </div>
  {/if}
</section>

<style>
  .cs { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { overflow: visible; width: 100%; max-width: 38rem; height: auto; touch-action: none; user-select: none; }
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
  .agua { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .frasco { fill: none; stroke: var(--area); stroke-width: 3; }
  .seco { fill: var(--superficie); }
  .vapor { fill: var(--area); fill-opacity: 0.45; }
  .cil { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .gasr { fill: var(--area-suave); }
  .pist { fill: var(--area); }
  .hst { stroke: var(--texto-secundario); stroke-width: 4; }
  .regua { stroke: var(--texto-secundario); }
  .zbar { fill: var(--area); fill-opacity: 0.6; }
  .ideal { stroke: var(--texto); stroke-width: 3; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
