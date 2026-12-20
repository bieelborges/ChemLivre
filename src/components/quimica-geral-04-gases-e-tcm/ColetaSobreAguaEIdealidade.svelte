<script lang="ts">
  // Cenas 4 e 6: coleta sobre água (Dalton) e desvio do gás ideal (Z, van der Waals).
  import { leiGasIdeal, pressaoVaporAgua_mmHg, corrigirColetaSobreAgua, mmHgParaAtm, celsiusParaK, zDoGasReal, gas } from '../../lib/quimica-geral-04-gases-e-tcm';

  let { descricao, modo }: { descricao: string; modo: 'coleta' | 'real' } = $props();
  const fmt = (x: number, c = 2) => x.toFixed(c).replace('.', ',');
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
  const largura = $derived(Math.max(4, Math.min(100, (real.z / 1.6) * 100)));
</script>

<section class="cs" data-area="solidos" aria-label={modo === 'coleta' ? 'Gás coletado sobre água' : 'Gás real e fator de compressibilidade'}>
  {#if modo === 'coleta'}
    <div class="grupo" role="group" aria-label="Temperatura da água">
      {#each [15, 20, 25, 30, 35] as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={tc === x} onclick={() => (tc = x)}>{x} °C</button>{/each}
    </div>
    <svg viewBox="0 0 200 130" role="img" aria-label="Frasco invertido com gás sobre a água de uma cuba">
      <rect x="10" y="85" width="180" height="40" fill="var(--area-suave)" stroke="var(--area)" stroke-width="2" />
      <rect x="70" y="15" width="60" height="100" fill="none" stroke="var(--area)" stroke-width="3" />
      <rect x="71.5" y="16.5" width="57" height="68" fill="var(--area-suave)" opacity="0.5" />
      <text x="100" y="48" text-anchor="middle" font-size="10" fill="var(--texto)">gás + vapor</text>
      <text x="100" y="62" text-anchor="middle" font-size="10" fill="var(--texto)">de água</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>p<sub>total</sub> {fmt(PTOTAL, 1)} mmHg − p(H₂O) {fmt(pv, 2)} mmHg = {fmt(pseco, 1)} mmHg de gás seco</strong>
      <span>Em 240 mL a {tc} °C há {fmt(n * 1000, 2)} mmol de gás seco. Quanto mais quente a água, mais vapor e menos gás seco no mesmo volume (níveis de água igualados dentro e fora; exemplo nosso).</span>
    </div>
  {:else}
    <div class="grupo" role="group" aria-label="Gás">
      {#each GASES as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={g === x} onclick={() => (g = x)}>{gas(x).texto}</button>{/each}
    </div>
    <div class="grupo" role="group" aria-label="Volume de 1 mol a 300 K">
      {#each [2, 0.5, 0.2, 0.1] as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={v === x} onclick={() => (v = x)}>{fmt(x, 1)} L</button>{/each}
    </div>
    <div class="barra" role="img" aria-label={`Z igual a ${fmt(real.z, 2)}; a marca do gás ideal é Z igual a 1`}>
      <div class="cheio" style={`width:${largura}%`}></div>
      <div class="ideal" style={`left:${(1 / 1.6) * 100}%`}></div>
    </div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>Z = {fmt(real.z, 3)} · p real = {fmt(real.p_real_atm, 1)} atm · p ideal = {fmt(real.p_ideal_atm, 1)} atm</strong>
      <span>Z = pV/nRT vale 1 para gás ideal (traço). Z &lt; 1: as atrações (a) dominam. Z &gt; 1: o volume das moléculas (b) domina. 1 mol de {gas(g).texto} a 300 K em {fmt(v, 1)} L.</span>
    </div>
  {/if}
</section>

<style>
  .cs { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 100%; max-width: 22rem; height: auto; }
  .barra { position: relative; height: 1.25rem; border: 2px solid var(--area); border-radius: var(--raio-md); overflow: hidden; }
  .cheio { height: 100%; background: var(--area); opacity: 0.6; }
  .ideal { position: absolute; top: 0; bottom: 0; width: 3px; background: var(--texto); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
