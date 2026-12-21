<script lang="ts">
  // Cena 2: volume molar do gás ideal contra o de van der Waals (a cúbica do Exemplo 1.4, p. 19 do Atkins).
  import { gasPorId, volumeMolarVanDerWaals, fatorCompressibilidade, ATM, R } from '../../lib/fisico-quimica-01-gases-reais';
  import { fmt } from './grafico';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  let { descricao }: { descricao: string } = $props();
  const IDS = ['CO2', 'Ar', 'N2', 'CH4'];
  const TS = [300, 500, 800];
  const PS = [1, 10, 100, 500];
  const PS_PISTAO = [500, 100, 10, 1]; // pistão comprimido à esquerda = pressão alta
  let id = $state('CO2'); let T = $state(500); let pAtm = $state(100);
  let palpite = $state<string | null>(null);
  const g = $derived(gasPorId(id));
  const p = $derived(pAtm * ATM);
  const ideal = $derived(((R * T) / p) * 1e3);                       // dm³/mol
  const sol = $derived(volumeMolarVanDerWaals(p, T, g.a, g.b));
  const vdw = $derived(sol.faseVapor * 1e3);
  const Z = $derived(fatorCompressibilidade(p, sol.faseVapor, T));
  const real = $derived(vdw < ideal * 0.995 ? 'menor' : vdw > ideal * 1.005 ? 'maior' : 'igual');
  const maxV = $derived(Math.max(ideal, vdw));
  // coeficientes da cúbica, em dm³/mol, como no livro
  const c2 = $derived(g.b * 1e3 + ideal);
  const coefA = $derived(((g.a / p) * 1e6)), coefAB = $derived(((g.a * g.b) / p) * 1e9);
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="cv" data-area="redox" aria-label="Volume molar: gás ideal contra van der Waals">
  <svg viewBox="0 0 340 250" width="100%" role="group" aria-label={descricao} class="fig">
    {#each IDS as i, k (i)}
      <FichaSvg x={6 + k * 64} y={4} w={58} h={28} rotulo={gasPorId(i).formula} ativa={id === i} onescolher={() => mudar(() => (id = i))} />
    {/each}
    <text x="6" y="50" class="rot">pressão: arraste o pistão ↔ (comprimir = mais pressão)</text>
    <PistaoSvg x={6} y={58} w={236} h={44} valores={PS_PISTAO} atual={pAtm} rotulo={(q) => `${q} atm`} aria="Pistão: pressão do gás" onescolher={(q) => mudar(() => (pAtm = q))} />
    <TermometroSvg x={282} y={30} h={110} valores={TS} atual={T} onescolher={(v) => mudar(() => (T = v))} />
    <g transform="translate(0 140)">
      <text x="4" y="24" class="rot">ideal</text>
      <rect x="50" y="10" width={(ideal / maxV) * 220} height="20" class="barra-ideal" />
      <text x="4" y="64" class="rot">vdW</text>
      {#if palpite !== null}<rect x="50" y="50" width={(vdw / maxV) * 220} height="20" class="barra" />{:else}<rect x="50" y="50" width="220" height="20" class="oculta" /><text x="160" y="64" text-anchor="middle" class="rot">?</text>{/if}
    </g>
    {#if palpite === null}
      <text x="6" y="226" class="rot">O volume de van der Waals é…</text>
      {#each ['menor', 'igual', 'maior'] as o, k (o)}
        <FichaSvg x={168 + k * 58} y={212} w={54} h={30} rotulo={o} aria={`Prever: ${o} que o ideal`} onescolher={() => (palpite = o)} />
      {/each}
    {/if}
  </svg>
  <p class="eq">Ideal: V<sub>m</sub> = RT/p = <strong>{fmt(ideal, 3)}</strong> dm³/mol</p>

  {#if palpite !== null}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}V<sub>m</sub>(vdW) = {fmt(vdw, 3)} dm³/mol, Z = {fmt(Z, 3)}.</strong>
      <span>{Z < 0.995 ? 'Z < 1: a atração entre moléculas domina e o gás ocupa menos volume que o ideal.' : Z > 1.005 ? 'Z > 1: o volume excluído (b) domina e o gás ocupa mais volume que o ideal.' : 'Z ≈ 1: nessa pressão o gás se comporta quase como ideal.'}</span>
      <span>Cúbica: x³ − {fmt(c2, 3)}x² + {fmt(coefA, 4)}x − {coefAB.toLocaleString('pt-BR', { maximumSignificantDigits: 3 })} = 0 (x em dm³/mol){sol.raizesReais.length === 3 ? ' · três raízes reais: região de condensação (cena 6)' : ''}.</span>
    </div>
  {/if}
</section>

<style>
  .cv { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .rot { font-size: 9.5px; fill: var(--texto); }
  .barra-ideal { fill: var(--texto-secundario); }
  .barra { fill: var(--area); }
  .oculta { fill: var(--area-suave); stroke: var(--area); stroke-dasharray: 4 3; }
  .eq { margin: 0; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
