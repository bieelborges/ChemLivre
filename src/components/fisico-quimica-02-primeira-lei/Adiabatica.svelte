<script lang="ts">
  // Cena 4: adiabática reversível (p·V^γ = cte) contra isoterma; Cp − CV = nR.
  import { trabalhoExpansao, R } from '../../lib/fisico-quimica-02-primeira-lei';
  import { polilinha, linear, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const GAMAS = [{ g: 5 / 3, rot: 'Monoatômico (γ = 5/3)' }, { g: 7 / 5, rot: 'Diatômico (γ = 7/5)' }];
  const RAZOES = [2, 4];
  let gi = $state(0); let razao = $state(2); let palpite = $state<string | null>(null);
  const gamma = $derived(GAMAS[gi].g);
  const Ti = 300, Vi = 0.010;
  const ad = $derived(trabalhoExpansao({ modo: 'adiabatica_rev', n: 1, Ti, Vi, Vf: Vi * razao, gamma }));
  const iso = $derived(trabalhoExpansao({ modo: 'isotermica_rev', n: 1, Ti, Vi, Vf: Vi * razao }));
  const W = 320, H = 180, ML = 40, MR = 8, MT = 10, MB = 28;
  const fx = $derived(linear(0, Vi * razao * 1e3 * 1.05, ML, W - MR)), fy = linear(0, 270, H - MB, MT);
  const pts = (c: { V: number; p: number }[]) => c.map((q) => ({ x: q.V * 1e3, y: q.p / 1e3 }));
  const real = $derived(ad.Tf_K < Ti - 0.5 ? 'menor' : ad.Tf_K > Ti + 0.5 ? 'maior' : 'igual');
  const CV = $derived(R / (gamma - 1));
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section class="ad" data-area="redox" aria-label="Expansão adiabática reversível">
  <div class="grupo" role="group" aria-label="Tipo de gás">{#each GAMAS as x, i}<button type="button" class="botao botao-secundario" aria-pressed={gi === i} onclick={() => mudar(() => (gi = i))}>{x.rot}</button>{/each}</div>
  <div class="grupo" role="group" aria-label="Expansão"><span class="et">V final =</span>{#each RAZOES as q}<button type="button" class="botao botao-secundario" aria-pressed={razao === q} onclick={() => mudar(() => (razao = q))}>{q} × V inicial</button>{/each}</div>
  <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
    <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
    <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">V / dm³</text><text x="4" y={MT + 8} class="rot">p / kPa</text>
    <polyline points={polilinha(pts(iso.curvaPV), fx, fy)} class="iso" fill="none" /><text x={fx(Vi * razao * 1e3) - 4} y={fy(iso.curvaPV[iso.curvaPV.length - 1].p / 1e3) - 6} text-anchor="end" class="rot">isoterma</text>
    {#if palpite !== null}<polyline points={polilinha(pts(ad.curvaPV), fx, fy)} class="curva" fill="none" /><text x={fx(Vi * razao * 1e3) - 4} y={fy(ad.curvaPV[ad.curvaPV.length - 1].p / 1e3) + 14} text-anchor="end" class="rot">adiabática</text>{/if}
  </svg>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever a temperatura final"><span class="et">Antes de ver: sem trocar calor, a temperatura final é…</span>
      {#each ['menor', 'igual', 'maior'] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o} que 300 K</button>{/each}</div>
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}T<sub>f</sub> = {fmt(ad.Tf_K, 1)} K · w = ΔU = {fmt(ad.w_J / 1000, 2)} kJ · |w| isotérmico = {fmt(Math.abs(iso.w_J) / 1000, 2)} kJ</strong>
      <span>T<sub>f</sub> = T<sub>i</sub>(V<sub>i</sub>/V<sub>f</sub>)<sup>γ−1</sup>. Aqui C<sub>V,m</sub> = R/(γ−1) = {fmt(CV, 2)} J K⁻¹ mol⁻¹ e C<sub>p,m</sub> − C<sub>V,m</sub> = R. A adiabática cai mais que a isoterma porque o gás esfria.</span>
    </div>
  {/if}
</section>

<style>
  .ad { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .rot { font-size: 10px; fill: var(--texto); }
  .iso { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .curva { stroke: var(--area); stroke-width: 2.5; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
