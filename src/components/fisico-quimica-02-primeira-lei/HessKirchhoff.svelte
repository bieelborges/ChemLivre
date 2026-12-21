<script lang="ts">
  // Cena 5: monta a combustão do propeno com três etapas (Exemplo 2.5, p. 54) e corrige ΔrH° com a temperatura (Kirchhoff).
  import { HF, somaHess, deltaCpDaReacao, leiDeKirchhoff } from '../../lib/fisico-quimica-02-primeira-lei';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const ETAPAS = [
    { eq: 'C₃H₆ + H₂ → C₃H₈', dH: -124 },
    { eq: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(l)', dH: -2220 },
    { eq: 'H₂ + ½ O₂ → H₂O(l)', dH: HF.H2O_l.fH },
  ];
  const ALVO = 'C₃H₆ + 9/2 O₂ → 3 CO₂ + 3 H₂O(l)';
  const CERTO = [1, 1, -1];
  let fator = $state<number[]>([0, 0, 0]);
  const soma = $derived(somaHess(ETAPAS.map((e, i) => ({ dH: e.dH, fator: fator[i] }))));
  const fecha = $derived(fator.every((f, i) => f === CERTO[i]));
  const estado = (f: number) => (f === 1 ? 'como está' : f === -1 ? 'invertida' : 'fora');
  function girar(i: number) { fator = fator.map((f, k) => (k === i ? (f === 0 ? 1 : f === 1 ? -1 : 0) : f)); }
  // Kirchhoff: C(grafite) + O₂ → CO₂
  const TS = [298.15, 500, 750, 1000];
  let T = $state(298.15);
  const dcp = deltaCpDaReacao([{ especie: 'CO2', nu: 1 }, { especie: 'C_grafite', nu: -1 }, { especie: 'O2', nu: -1 }]);
  const dHT = $derived(leiDeKirchhoff(HF.CO2_g.fH * 1000, dcp, 298.15, T) / 1000);
</script>

<section role="group" class="hk" data-area="redox" aria-label="Lei de Hess e Lei de Kirchhoff">
  <p class="eq">Alvo: <strong>{ALVO}</strong>. Toque em cada etapa para usá-la como escrita, invertê-la (o sinal de ΔH troca) ou deixá-la de fora.</p>
  <ul class="etapas" aria-label={descricao}>
    {#each ETAPAS as e, i}
      <li><button type="button" class="botao botao-secundario" aria-pressed={fator[i] !== 0} onclick={() => girar(i)}>{e.eq} · ΔH = {fmt(e.dH, 2)} kJ · <em>{estado(fator[i])}</em></button></li>
    {/each}
  </ul>
  <div class="resultado" role="status" aria-live="polite">
    <strong>Soma = {fmt(soma, 2)} kJ/mol {fecha ? '· a soma das equações dá o alvo: Δ' + 'c' + 'H° ≈ −2058 kJ/mol' : ''}</strong>
    <span>{fecha ? 'Os H₂, os O₂ e os H₂O intermediários se cancelam: o ΔH depende só do estado inicial e do final (H é função de estado).' : 'Ainda não fecha: confira se H₂ e H₂O(l) do meio se cancelam e se sobram só C₃H₆, O₂, CO₂ e H₂O(l).'}</span>
  </div>
  <svg viewBox="0 0 400 150" width="100%" role="group" aria-label="Termômetro: temperatura da reação C(grafite) + O₂ → CO₂" class="fig">
    <text x="4" y="20" class="rot">C(grafite) + O₂ → CO₂</text>
    <text x="4" y="36" class="rot">toque numa marca do termômetro</text>
    <text x="4" y="80" class="num">{fmt(dHT, 2)} kJ/mol</text>
    <text x="4" y="98" class="rot">Δ<tspan baseline-shift="sub" font-size="8">r</tspan>H° a {fmt(T, T === 298.15 ? 2 : 0)} K</text>
    <TermometroSvg x={250} y={6} h={120} valores={TS} atual={T} rotulo={(v) => `${fmt(v, v === 298.15 ? 2 : 0)} K`} aria="Temperatura" onescolher={(v) => (T = v)} />
  </svg>
  <p class="eq">Kirchhoff: Δ<sub>r</sub>H°({fmt(T, T === 298.15 ? 2 : 0)} K) = <strong>{fmt(dHT, 2)}</strong> kJ/mol, com Δ<sub>r</sub>C<sub>p</sub> = {fmt(dcp.da, 2)} {dcp.db < 0 ? '−' : '+'} {fmt(Math.abs(dcp.db) * 1e3, 2)}×10⁻³T {dcp.dc < 0 ? '−' : '+'} {fmt(Math.abs(dcp.dc) / 1e5, 2)}×10⁵/T² (J K⁻¹ mol⁻¹): pequeno, a entalpia quase não muda.</p>
</section>

<style>
  .fig { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .fig .rot { font-size: 10px; fill: var(--texto-secundario); }
  .num { font-size: 22px; font-weight: 700; fill: var(--texto); }
  .hk { display: grid; gap: var(--espaco-3); min-width: 0; }
  .etapas { list-style: none; padding: 0; margin: 0; display: grid; gap: var(--espaco-2); }
  .etapas .botao { width: 100%; text-align: left; }
  .eq { margin: 0; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
