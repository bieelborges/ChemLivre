<script lang="ts">
  // Cena 3: bomba calorimétrica (V constante, q = ΔU) contra pressão constante (q = ΔH): ΔU = ΔH − Δν·RT.
  import { HF, diferencaEntalpiaEnergiaInterna } from '../../lib/fisico-quimica-02-primeira-lei';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  // Δν_gás da combustão completa com H₂O(l): produtos gasosos − reagentes gasosos
  const REAC = [
    { id: 'C_grafite', rot: 'C(grafite)', eq: 'C + O₂ → CO₂', dnu: 0, cH: HF.CO2_g.fH },
    { id: 'CH4_g', rot: 'CH₄', eq: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O(l)', dnu: -2, cH: HF.CH4_g.cH! },
    { id: 'C3H8_g', rot: 'C₃H₈', eq: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(l)', dnu: -3, cH: HF.C3H8_g.cH! },
    { id: 'C3H6_g', rot: 'C₃H₆', eq: 'C₃H₆ + 9/2 O₂ → 3 CO₂ + 3 H₂O(l)', dnu: -1.5, cH: HF.C3H6_g.cH! },
    { id: 'C6H6_l', rot: 'C₆H₆(l)', eq: 'C₆H₆ + 15/2 O₂ → 6 CO₂ + 3 H₂O(l)', dnu: -1.5, cH: HF.C6H6_l.cH! },
  ];
  const T = 298.15;
  let id = $state('C6H6_l'); let palpite = $state<string | null>(null);
  const r = $derived(REAC.find((x) => x.id === id) ?? REAC[4]);
  const dU = $derived(diferencaEntalpiaEnergiaInterna(r.cH * 1000, r.dnu, T) / 1000);
  const real = $derived(Math.abs(dU - r.cH) < 0.05 ? 'igual' : dU < r.cH ? 'mais negativo' : 'menos negativo');
  const esc = $derived(Math.abs(r.cH));
  const larg = (v: number) => (Math.abs(v) / 3300) * 220;
  function mudar(i: string) { id = i; palpite = null; }
</script>

<section role="group" class="cal" data-area="redox" aria-label="Calorimetria: volume constante contra pressão constante">
  <p class="eq">{r.eq} · Δ<sub>c</sub>H° = <strong>{fmt(r.cH, 1)}</strong> kJ/mol (pressão constante) · Δν<sub>gás</sub> = {fmt(r.dnu, 1)}</p>
  <svg viewBox="0 0 400 180" role="group" aria-label={descricao} class="fig">
    {#each REAC as x, k (x.id)}
      <FichaSvg x={4 + k * 78} y={4} w={74} h={28} rotulo={x.rot} fonte={9.5} ativa={id === x.id} onescolher={() => mudar(x.id)} />
    {/each}
    {#if palpite === null}
      <text x="4" y="132" class="rot">Na bomba (V constante), Δ<tspan baseline-shift="sub" font-size="8">c</tspan>U é… que Δ<tspan baseline-shift="sub" font-size="8">c</tspan>H</text>
      {#each ['mais negativo', 'igual', 'menos negativo'] as o, k (o)}
        <FichaSvg x={4 + k * 118} y={140} w={112} h={28} rotulo={o} fonte={9.5} aria={`Prever: ${o} que a entalpia`} onescolher={() => (palpite = o)} />
      {/each}
    {/if}
    <g transform="translate(0 44)">
    <text x="4" y="22" class="rot">ΔH (p cte)</text><rect x="86" y="10" width={larg(r.cH)} height="18" class="bh" />
    <text x="4" y="58" class="rot">ΔU (V cte)</text>
    {#if palpite !== null}<rect x="86" y="46" width={larg(dU)} height="18" class="bu" />{:else}<rect x="86" y="46" width={larg(r.cH)} height="18" class="oculta" /><text x="190" y="59" text-anchor="middle" class="rot">?</text>{/if}
    </g>
  </svg>
  {#if palpite !== null}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}Δ<sub>c</sub>U = {fmt(dU, 1)} kJ/mol (diferença de {fmt(dU - r.cH, 1)} kJ).</strong>
      <span>{r.dnu < 0 ? 'Os mols de gás diminuem: a atmosfera comprime o sistema a p constante e entrega trabalho; a volume constante isso não existe.' : 'Δν = 0: não muda o número de mols de gás, então ΔU = ΔH.'} Δν conta só gases; sólidos e líquidos têm volume desprezível.</span>
    </div>
  {/if}
</section>

<style>
  .fig { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .cal { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto;  }
  .rot { font-size: 11px; fill: var(--texto); }
  .bh { fill: var(--texto-secundario); } .bu { fill: var(--area); }
  .oculta { fill: var(--area-suave); stroke: var(--area); stroke-dasharray: 4 3; }
  .eq { margin: 0; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
