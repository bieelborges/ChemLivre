<script lang="ts">
  // Cenas 3 e 5: modo "densidade" (pV = nRT, d e M) e modo "volumes" (Gay-Lussac).
  import dados from '../../data/quimica-geral-04-gases-e-tcm.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { gas, massaMolar, leiGasIdeal, massaMolarPorDensidade, volumesGasosos, celsiusParaK, volumeMolar, R_ATM } from '../../lib/quimica-geral-04-gases-e-tcm';

  let { descricao, modo }: { descricao: string; modo: 'densidade' | 'volumes' } = $props();
  const fmt = (x: number, c = 2) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  // densidade
  const GASES = ['He', 'N2', 'CO2', 'Xe'];
  let g = $state('N2');
  let tc = $state(0);
  let p = $state(1);
  const M = $derived(massaMolar(gas(g).formula));
  const vm = $derived(volumeMolar(celsiusParaK(tc), p));
  const d = $derived((p * M) / (R_ATM * celsiusParaK(tc)));
  const Mvolta = $derived(massaMolarPorDensidade(d, p, celsiusParaK(tc)));
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const TS = [0, 25, 100], PS = [0.5, 1, 2];
  const setTc = (x: number) => (tc = x);
  const setP = (x: number) => (p = x);
  const lado = $derived(Math.sqrt(vm / 112) * 110); // área do recipiente ∝ volume molar (máx. ≈ 61 L)
  // volumes
  let rid = $state('amonia');
  let base = $state(10);
  const reacao = $derived(dados.reacoes_gasosas.find((x) => x.id === rid)!);
  const BASES = [5, 10, 20];
  let svgN: SVGSVGElement | undefined = $state();
  let preso = false;
  const YB = (vol: number) => 190 - (vol / 100) * 150; // seringa: 100 L no topo
  function arrastar(e: PointerEvent) {
    if (!preso || !svgN) return;
    const m = svgN.getScreenCTM(); if (!m) return;
    const y = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).y;
    base = BASES.reduce((a, b) => (Math.abs(YB(b) - y) < Math.abs(YB(a) - y) ? b : a));
  }
  const setas = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); base = BASES[Math.max(0, Math.min(2, BASES.indexOf(base) + d))]; }
  };
  const vols = $derived(volumesGasosos(reacao, { id: reacao.reagentes[0].id, volume_L: base }));
</script>

<section role="group" class="gi" data-area="solidos" aria-label={modo === 'densidade' ? 'Gás ideal e massa molar pela densidade' : 'Volumes de gases em reação'}>
  {#if modo === 'densidade'}
    <svg viewBox="0 0 400 210" width="100%" role="group" aria-label={descricao} class="fig">
      {#each GASES as x, k (x)}
        <FichaSvg x={10 + k * 62} y={4} w={56} h={28} rotulo={gas(x).texto} ativa={g === x} onescolher={() => (g = x)} />
      {/each}
      <!-- recipiente com 1 mol: área proporcional ao volume molar -->
      <rect x={70 - lado / 2} y={150 - lado} width={lado} height={lado} class="caixa" />
      <text x="70" y={146 - lado / 2} text-anchor="middle" class="rot forte">{fmt(vm, 1)} L</text>
      <text x="70" y="166" text-anchor="middle" class="rot">1 mol de {gas(g).texto}</text>
      <text x="70" y="180" text-anchor="middle" class="rot">d = {fmt(d, 3)} g L⁻¹</text>
      <g>
      <rect x={160 - 5} y={48} width="10" height={120} rx="5" class="vidro" />
      <circle cx={160} cy={48 + 120 + 8} r="10" class="bulbo" />
      <rect x={160 - 2.5} y={48 + 120 - (120 - 8) * ((TS).indexOf(tc) + 1) / (TS).length} width="5" height={(120 - 8) * ((TS).indexOf(tc) + 1) / (TS).length + 6} class="coluna" />
      {#each TS as m, k (m)}
        {@const ym = 48 + 120 - (120 - 8) * (k + 1) / (TS).length}
        <line x1={160 + 5} y1={ym} x2={160 + 12} y2={ym} class="marca" />
        <rect x={160 + 14} y={ym - 10} width="48" height="20" rx="5" class={tc === m ? 'marca-on' : 'marca-off'} />
        <text x={160 + 38} y={ym + 4} text-anchor="middle" class="rot forte">{m} °C</text>
        <!-- toque: vão entre marcas; as pontas crescem para fora -->
        {@const meio = (120 - 8) / TS.length / 2}
        {@const cima = k === TS.length - 1 ? 22 : meio}
        <rect x={160 - 10} y={ym - cima} width="76" height={cima + (k === 0 ? 31 : meio)} class="toque" role="button" tabindex="0" aria-label={`Temperatura ${m} °C`} aria-pressed={tc === m} onclick={() => (setTc(m))} onkeydown={(ev) => ativar(ev, () => setTc(m))} />
      {/each}
    </g>
      <!-- manômetro: toque numa pressão -->
      <circle cx="320" cy="124" r="62" class="vidro" />
      {#each PS as x, k (x)}
        {@const ang = Math.PI * (1 - (k + 0.5) / 3)}
        {@const mx = 320 + Math.cos(ang) * 46}
        {@const my = 124 - Math.sin(ang) * 46}
        <rect x={mx - 22} y={my - 10} width="44" height="20" rx="5" class={p === x ? 'marca-on' : 'marca-off'} />
        <text x={mx} y={my + 4} text-anchor="middle" class="rot forte">{fmt(x, 1)} atm</text>
        <rect x={mx - 25} y={k === 1 ? 40 : 89.5} width="50" height={k === 1 ? 49.5 : 50} class="toque" role="button" tabindex="0" aria-label={`Pressão ${fmt(x, 1)} atm`} aria-pressed={p === x} onclick={() => setP(x)} onkeydown={(ev) => ativar(ev, () => setP(x))} />
      {/each}
      <line x1="320" y1="124" x2={320 + Math.cos(Math.PI * (1 - (PS.indexOf(p) + 0.5) / 3)) * 20} y2={124 - Math.sin(Math.PI * (1 - (PS.indexOf(p) + 0.5) / 3)) * 20} class="ponteiro" />
      <circle cx="320" cy="124" r="4" class="bulbo" />
      <text x="320" y="196" text-anchor="middle" class="rot">manômetro</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>1 mol de {gas(g).texto} ocupa {fmt(vm, 2)} L e a densidade é {fmt(d, 3)} g L⁻¹</strong>
      <span>Volume molar: V = RT/p. Densidade: d = pM/RT. Do caminho inverso, M = dRT/p = {fmt(Mvolta, 2)} g mol⁻¹. Referência: 0 °C e 1 atm dão 22,41 L mol⁻¹ (CNTP clássica); com 1 bar seriam 22,71 L mol⁻¹.</span>
    </div>
  {:else}
    <svg bind:this={svgN} viewBox="0 0 400 242" width="100%" role="group" aria-label={descricao} class="fig" onpointermove={arrastar} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
      {#each dados.reacoes_gasosas as x, k (x.id)}
        <FichaSvg x={4 + k * 132} y={4} w={128} h={28} rotulo={x.texto.replace(' (vapor)', '')} fonte={9} aria={x.texto} ativa={rid === x.id} onescolher={() => (rid = x.id)} />
      {/each}
      <!-- seringas graduadas: a primeira tem o êmbolo arrastável -->
      {#each Object.entries(vols) as [k, x], j (k)}
        {@const sx = 30 + j * 82}
        <rect x={sx} y="40" width="40" height="150" class="vidro" />
        <rect x={sx + 1} y={YB(x)} width="38" height={190 - YB(x)} class="gasv" />
        <rect x={sx - 4} y={YB(x) - 5} width="48" height="6" class="embolo" />
        {#each [0, 25, 50, 75, 100] as gr (gr)}<line x1={sx} y1={YB(gr)} x2={sx + 7} y2={YB(gr)} class="marca" />{/each}
        <text x={sx + 20} y="204" text-anchor="middle" class="rot forte">{k}</text>
        <text x={sx + 20} y="218" text-anchor="middle" class="rot">{fmt(x, 1)} L</text>
      {/each}
      <rect x="22" y={YB(base) - 25} width="56" height="50" class="toque" role="slider" tabindex="0" aria-label={`Êmbolo: volume de ${reacao.reagentes[0].id}`} aria-valuemin={5} aria-valuemax={20} aria-valuenow={base} aria-valuetext={`${base} L`} onpointerdown={(e) => { preso = true; svgN?.setPointerCapture(e.pointerId); }} onkeydown={setas} />
      <text x="4" y="52" class="rot">100 L</text>
      <text x="4" y="236" class="rot">arraste o êmbolo da 1ª seringa ↕ (5, 10 ou 20 L); as outras seguem os coeficientes</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{reacao.texto}</strong>
      <span>À mesma T e p, volumes de gases reagem na razão dos coeficientes (mesmo número de mols por litro). Água só conta como gás acima de 100 °C.</span>
    </div>
  {/if}
</section>

<style>
  .gi { display: grid; gap: var(--espaco-3); min-width: 0; }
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
  .caixa { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .ponteiro { stroke: var(--texto); stroke-width: 3; }
  .gasv { fill: var(--area-suave); }
  .embolo { fill: var(--texto-secundario); stroke: var(--texto); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
