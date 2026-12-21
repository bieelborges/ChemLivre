<script lang="ts">
  // Cena 5: p = RT/(Vm − b) − a/Vm². Barras com a pressão ideal, o termo repulsivo e o atrativo, mais as duas esferas do volume excluído.
  import { gasPorId, pressaoVanDerWaals, raioDeB, ATM, R } from '../../lib/fisico-quimica-01-gases-reais';
  import { fmt } from './grafico';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  let { descricao }: { descricao: string } = $props();
  const IDS = ['Ar', 'CO2', 'H2O'];
  const RAZOES = [1.5, 2, 3, 5, 10, 30];
  const TS = [200, 300, 600];
  let id = $state('Ar'); let razao = $state(3); let T = $state(300);
  let palpite = $state<string | null>(null);
  const g = $derived(gasPorId(id));
  const Vm = $derived(razao * g.b);
  const pIdeal = $derived((R * T) / Vm / ATM);
  const pRep = $derived((R * T) / (Vm - g.b) / ATM);
  const pAtr = $derived(g.a / (Vm * Vm) / ATM);
  const pVdw = $derived(pressaoVanDerWaals(Vm, T, g.a, g.b) / ATM);
  const topo = $derived(Math.max(pRep, pIdeal, 1e-9));
  const real = $derived(pVdw < pIdeal * 0.995 ? 'abaixo' : pVdw > pIdeal * 1.005 ? 'acima' : 'igual');
  const r = $derived(raioDeB(g.b) * 1e12);             // pm
  const rp = $derived(Math.min(34, r / 8));            // px do raio de uma molécula no desenho
  const barras = $derived([
    { nome: 'ideal RT/V', v: pIdeal, cls: 'b-ideal' },
    { nome: 'com volume excluído RT/(V − b)', v: pRep, cls: 'b-rep' },
    { nome: 'atração − a/V²', v: -pAtr, cls: 'b-atr' },
    { nome: 'van der Waals', v: pVdw, cls: 'b-vdw' },
  ]);
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="ar" data-area="redox" aria-label="Volume excluído e atração em van der Waals">
  <svg viewBox="0 0 340 280" width="100%" role="group" aria-label={descricao} class="fig">
    {#each IDS as i, k (i)}
      <FichaSvg x={6 + k * 64} y={4} w={58} h={28} rotulo={gasPorId(i).formula} ativa={id === i} onescolher={() => mudar(() => (id = i))} />
    {/each}
    <text x="6" y="50" class="rot">V<tspan baseline-shift="sub" font-size="8">m</tspan> em múltiplos de b: arraste o pistão ↔</text>
    <PistaoSvg x={6} y={58} w={236} h={44} valores={RAZOES} atual={razao} rotulo={(q) => `${fmt(q, 1)} b`} aria="Pistão: volume molar em múltiplos de b" onescolher={(q) => mudar(() => (razao = q))} />
    <TermometroSvg x={282} y={30} h={110} valores={TS} atual={T} onescolher={(v) => mudar(() => (T = v))} />
    <g transform="translate(0 132)">
      <circle cx="50" cy="44" r={rp * 0.6} class="mol" /><circle cx={50 + 1.2 * rp} cy="44" r={rp * 0.6} class="mol" />
      <circle cx="50" cy="44" r={1.2 * rp} class="excl" />
      <text x="130" y="30" class="rot">raio efetivo ≈ {fmt(r, 0)} pm</text>
      <text x="130" y="46" class="rot">(de b ≈ 4·V<tspan baseline-shift="sub" font-size="8">molécula</tspan>·N<tspan baseline-shift="sub" font-size="8">A</tspan>)</text>
      <text x="130" y="62" class="rot">tracejado: volume vetado ao centro da outra</text>
    </g>
    {#if palpite === null}
      <text x="6" y="222" class="rot forte">Antes de ver: com os dois efeitos, a pressão fica… da ideal</text>
      {#each ['abaixo', 'igual', 'acima'] as o, k (o)}
        <FichaSvg x={6 + k * 92} y={232} w={86} h={30} rotulo={o} aria={`Prever: ${o} da ideal`} onescolher={() => (palpite = o)} />
      {/each}
    {:else}
      <text x="6" y="236" class="rot forte">{palpite === real ? 'Acertou.' : 'Não era isso.'} A pressão ficou {real} da ideal.</text>
    {/if}
  </svg>

  {#if palpite !== null}
    <ul class="barras" role="list">
      {#each barras as b}
        <li><span class="nome">{b.nome}</span><span class="trilho"><span class={`preench ${b.cls}`} style={`width:${Math.min(100, (Math.abs(b.v) / topo) * 100)}%`}></span></span><span class="val">{b.v < 0 ? '−' : ''}{fmt(Math.abs(b.v), Math.abs(b.v) < 10 ? 2 : 0)} atm</span></li>
      {/each}
    </ul>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}p(vdW) = {fmt(pVdw, pVdw < 10 ? 2 : 0)} atm, {real} da ideal ({fmt(pIdeal, pIdeal < 10 ? 2 : 0)} atm).</strong>
      <span>{real === 'abaixo' ? 'A atração (−a/V²) vence o volume excluído.' : real === 'acima' ? 'O volume excluído vence: o espaço livre V − b é menor que V.' : 'Os dois efeitos quase se cancelam.'} Perto de V<sub>m</sub> = b o termo repulsivo explode; em volumes grandes os dois somem e sobra o gás ideal.</span>
    </div>
  {/if}
</section>

<style>
  .ar { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .forte { font-weight: 600; }
  .mol { fill: var(--area); opacity: 0.85; }
  .excl { fill: none; stroke: var(--texto-secundario); stroke-dasharray: 4 3; stroke-width: 1.5; }
  .rot { font-size: 9.5px; fill: var(--texto); }
  .barras { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .barras li { display: grid; grid-template-columns: minmax(7rem, 12rem) 1fr 6rem; gap: var(--espaco-2); align-items: center; font-size: var(--tamanho-rotulo); }
  .trilho { display: block; background: var(--area-suave); border-radius: 4px; height: 14px; }
  .preench { display: block; height: 100%; border-radius: 4px; }
  .b-ideal { background: var(--texto-secundario); } .b-rep { background: var(--destaque); } .b-atr { background: var(--texto); opacity: 0.6; } .b-vdw { background: var(--area); }
  .val { text-align: right; color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  @media (max-width: 480px) { .barras li { grid-template-columns: 1fr; } }
</style>
