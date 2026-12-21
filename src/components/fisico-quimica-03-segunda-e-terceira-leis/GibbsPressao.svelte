<script lang="ts">
  // Cena 6: dG = V dp − S dT; G(p) de gás perfeito (RT ln) e de fase condensada (Vm Δp).
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { dGmGasPerfeito, dGmCondensada } from '../../lib/fisico-quimica-03-segunda-e-terceira-leis';
  import dados from '../../data/fisico-quimica-03-segunda-e-terceira-leis.json';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const PF = [2, 10, 100];
  let pi = $state(1); let palpite = $state<string | null>(null);
  const pf = $derived(PF[pi]);
  const gas = $derived(dGmGasPerfeito(298, 1e5, pf * 1e5) / 1000);
  const liq = $derived(dGmCondensada(dados.pressao_e_gibbs.Vm_agua_liquida_cm3 * 1e-6, 1e5, pf * 1e5) / 1000);
  const W = 320, ML = 140, MR = 50;
  const x = (v: number) => ML + (v / 12) * (W - ML - MR);
  const razao = $derived(gas / liq);
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="bloco fq3" data-area="redox" aria-label="Energia de Gibbs e pressão">
  <svg viewBox="0 0 400 {palpite === null ? 150 : 90}" width="100%" role="group" aria-label="Pistão: comprimir de 1 bar a 298 K" class="palco">
    <text x="4" y="14" class="rot">comprima de 1 bar (298 K): arraste o pistão ↔</text>
    <PistaoSvg x={4} y={24} w={260} h={40} valores={[2, 1, 0]} atual={pi} rotulo={(i) => `${PF[i]} bar`} aria="Pistão: pressão final" onescolher={(i) => mudar(() => (pi = i))} />
    {#if palpite === null}
      <text x="4" y="102" class="rot">O G<tspan baseline-shift="sub" font-size="8">m</tspan> do gás sobe quantas vezes mais que o da água líquida?</text>
      <FichaSvg x={4} y={112} w={120} h={30} rotulo="cerca de 2 vezes" onescolher={() => (palpite = 'poucas')} />
      <FichaSvg x={130} y={112} w={170} h={30} rotulo="dezenas de vezes ou mais" onescolher={() => (palpite = 'muitas')} />
      <FichaSvg x={306} y={112} w={80} h={30} rotulo="igual" onescolher={() => (palpite = 'igual')} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 {W} 70" role="img" aria-label={descricao}>
      <text x={ML - 6} y="24" text-anchor="end" class="rot">Gás perfeito</text><rect x={ML} y="10" width={Math.max(1, x(gas) - ML)} height="18" class="barra forte" /><text x={x(gas) + 3} y="24" class="rot">{fmt(gas, 2)}</text>
      <text x={ML - 6} y="54" text-anchor="end" class="rot">Água líquida</text><rect x={ML} y="40" width={Math.max(1, x(liq) - ML)} height="18" class="barra" /><text x={x(liq) + 3} y="54" class="rot">{fmt(liq, 2)}</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'muitas' ? 'Acertou. ' : 'Não era isso. '}ΔG<sub>m</sub> (kJ/mol): gás {fmt(gas, 2)} · líquido {fmt(liq, 2)}. Razão ≈ {fmt(razao, 0)}.</strong>
      <span>(∂G/∂p)<sub>T</sub> = V &gt; 0 sempre, mas V<sub>m</sub> do gás é ≈ 1000 vezes maior. Gás perfeito: ΔG<sub>m</sub> = RT ln(p<sub>f</sub>/p<sub>i</sub>); condensada: ≈ V<sub>m</sub>Δp, com V<sub>m</sub> = 18 cm³/mol. Livro: vapor de água de 1 a 2 bar, +1,7 kJ/mol. Fugacidade: pressão efetiva f = φp que mantém essa forma para gases reais.</span>
    </div>
  {/if}
</section>

<style>
  .palco { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .palco .rot { font-size: 9.5px; fill: var(--texto-secundario); }
  .palco .forte { font-weight: 600; fill: var(--texto); }
  .barra { fill: var(--texto-secundario); opacity: 0.5; }
  .barra.forte { fill: var(--area); opacity: 1; }
</style>
