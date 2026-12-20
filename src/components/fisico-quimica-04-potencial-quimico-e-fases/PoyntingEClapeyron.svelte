<script lang="ts">
  // Cena 4: pressão aplicada sobre o líquido (Poynting) e inclinação de Clapeyron pela regra de Trouton.
  import './estilo.css';
  import { SUBSTANCIAS, efeitoPoynting, inclinacaoClapeyron } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  import dados from '../../data/fisico-quimica-04-potencial-quimico-e-fases.json';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const LIQ = [{ id: 'agua', n: 'Água, 25 °C', Vm: 1.81e-5 }, { id: 'benzeno', n: 'Benzeno, 25 °C', Vm: SUBSTANCIAS.benzeno.M_kg_mol / SUBSTANCIAS.benzeno.rho_liquido_kg_m3 }];
  const DP = [10, 100];
  let li = $state(0); let di = $state(0); let palpite = $state<string | null>(null);
  const fator = $derived(efeitoPoynting(1, LIQ[li].Vm, DP[di] * 1e5, 298));
  const aumento = $derived((fator - 1) * 100);
  const trouton = dados.constantes.trouton_J_K_mol;
  const inc = inclinacaoClapeyron(trouton * 373.15, 373.15, dados.constantes.Vm_gas_perfeito_m3_mol); // Pa/K
  const W = 320, ML = 60;
  const larg = $derived(Math.min(1, aumento / 50) * (W - ML - 80));
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section class="bloco fq4" data-area="redox" aria-label="Pressão aplicada e Clapeyron">
  <div class="grupo" role="group" aria-label="Líquido">{#each LIQ as o, i}<button type="button" class="botao botao-secundario" aria-pressed={li === i} onclick={() => mudar(() => (li = i))}>{o.n}</button>{/each}</div>
  <div class="grupo" role="group" aria-label="Pressão aplicada"><span class="et">Pressão extra sobre o líquido</span>{#each DP as d, i}<button type="button" class="botao botao-secundario" aria-pressed={di === i} onclick={() => mudar(() => (di = i))}>+{d} bar</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: a pressão de vapor de um líquido espremido…</span>
      {#each [['sobe', 'sobe'], ['desce', 'desce'], ['igual', 'não muda']] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o[0])}>{o[1]}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 {W} 40" role="img" aria-label={descricao}>
      <text x={ML - 6} y="24" text-anchor="end" class="rot">p/p*</text>
      <rect x={ML} y="10" width={Math.max(2, larg)} height="18" class="barra" /><text x={ML + Math.max(2, larg) + 4} y="24" class="rot">{fmt(fator, 4)}</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'sobe' ? 'Acertou. ' : 'Não era isso. '}{LIQ[li].n.split(',')[0]}, +{DP[di]} bar: p = {fmt(fator, 4)} p* (+{fmt(aumento, 2)} %).</strong>
      <span>p = p* exp(V<sub>m</sub>Δp/RT): comprimir o líquido “espreme” moléculas para o vapor. Livro: água +10 bar → 1,0073 p* (Ilustração 4.1); benzeno +100 bar → +43 % (Self-test 4.2). Clapeyron: dp/dT = ΔH/(TΔV). No ponto de ebulição, com Trouton (85 J K⁻¹ mol⁻¹) e V<sub>m</sub>(g) ≈ 2,5·10⁻² m³/mol, dp/dT ≈ {fmt(inc / 1000, 1)} kPa/K, ou seja, ≈ 29 K por atm (Exemplo 4.2).</span>
    </div>
  {/if}
</section>
<style>
  .barra { fill: var(--area); }
</style>
