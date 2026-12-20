<script lang="ts">
  // Cenas 3 e 5: modo "densidade" (pV = nRT, d e M) e modo "volumes" (Gay-Lussac).
  import dados from '../../data/quimica-geral-04-gases-e-tcm.json';
  import { gas, massaMolar, leiGasIdeal, massaMolarPorDensidade, volumesGasosos, celsiusParaK, volumeMolar, R_ATM } from '../../lib/quimica-geral-04-gases-e-tcm';

  let { descricao, modo }: { descricao: string; modo: 'densidade' | 'volumes' } = $props();
  const fmt = (x: number, c = 2) => x.toFixed(c).replace('.', ',');
  // densidade
  const GASES = ['He', 'N2', 'CO2', 'Xe'];
  let g = $state('N2');
  let tc = $state(0);
  let p = $state(1);
  const M = $derived(massaMolar(gas(g).formula));
  const vm = $derived(volumeMolar(celsiusParaK(tc), p));
  const d = $derived((p * M) / (R_ATM * celsiusParaK(tc)));
  const Mvolta = $derived(massaMolarPorDensidade(d, p, celsiusParaK(tc)));
  // volumes
  let rid = $state('amonia');
  let base = $state(10);
  const reacao = $derived(dados.reacoes_gasosas.find((x) => x.id === rid)!);
  const vols = $derived(volumesGasosos(reacao, { id: reacao.reagentes[0].id, volume_L: base }));
</script>

<section class="gi" data-area="solidos" aria-label={modo === 'densidade' ? 'Gás ideal e massa molar pela densidade' : 'Volumes de gases em reação'}>
  {#if modo === 'densidade'}
    <div class="grupo" role="group" aria-label="Gás">
      {#each GASES as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={g === x} onclick={() => (g = x)}>{gas(x).texto}</button>{/each}
    </div>
    <div class="grupo" role="group" aria-label="Temperatura">
      {#each [0, 25, 100] as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={tc === x} onclick={() => (tc = x)}>{x} °C</button>{/each}
    </div>
    <div class="grupo" role="group" aria-label="Pressão">
      {#each [0.5, 1, 2] as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={p === x} onclick={() => (p = x)}>{fmt(x, 1)} atm</button>{/each}
    </div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>1 mol de {gas(g).texto} ocupa {fmt(vm, 2)} L e a densidade é {fmt(d, 3)} g L⁻¹</strong>
      <span>Volume molar: V = RT/p. Densidade: d = pM/RT. Do caminho inverso, M = dRT/p = {fmt(Mvolta, 2)} g mol⁻¹. Referência: 0 °C e 1 atm dão 22,41 L mol⁻¹ (CNTP clássica); com 1 bar seriam 22,71 L mol⁻¹.</span>
    </div>
  {:else}
    <div class="grupo" role="group" aria-label="Reação">
      {#each dados.reacoes_gasosas as x (x.id)}<button type="button" class="botao botao-secundario" aria-pressed={rid === x.id} onclick={() => (rid = x.id)}>{x.texto}</button>{/each}
    </div>
    <div class="grupo" role="group" aria-label={`Volume de ${reacao.reagentes[0].id}`}>
      {#each [5, 10, 20] as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={base === x} onclick={() => (base = x)}>{x} L de {reacao.reagentes[0].id}</button>{/each}
    </div>
    <div class="barras" role="img" aria-label={`Volumes: ${Object.entries(vols).map(([k, x]) => `${fmt(x, 1)} litros de ${k}`).join(', ')}`}>
      {#each Object.entries(vols) as [k, x] (k)}
        <div class="linha"><span class="nome">{k}</span><div class="barra"><div class="cheio" style={`width:${(x / (base * 5)) * 100}%`}></div></div><span>{fmt(x, 1)} L</span></div>
      {/each}
    </div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{reacao.texto}</strong>
      <span>À mesma T e p, volumes de gases reagem na razão dos coeficientes (mesmo número de mols por litro). Água só conta como gás acima de 100 °C.</span>
    </div>
  {/if}
</section>

<style>
  .gi { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .barras { display: grid; gap: var(--espaco-2); }
  .linha { display: grid; grid-template-columns: 5rem 1fr 4.5rem; gap: var(--espaco-2); align-items: center; font-size: var(--tamanho-rotulo); }
  .barra { height: 1.1rem; border: 2px solid var(--area); border-radius: var(--raio-md); overflow: hidden; }
  .cheio { height: 100%; background: var(--area); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
