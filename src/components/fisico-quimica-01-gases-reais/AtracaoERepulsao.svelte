<script lang="ts">
  // Cena 5: p = RT/(Vm − b) − a/Vm². Barras com a pressão ideal, o termo repulsivo e o atrativo, mais as duas esferas do volume excluído.
  import { gasPorId, pressaoVanDerWaals, raioDeB, ATM, R } from '../../lib/fisico-quimica-01-gases-reais';
  import { fmt } from './grafico';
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

<section class="ar" data-area="redox" aria-label="Volume excluído e atração em van der Waals">
  <div class="grupo" role="group" aria-label="Gás">{#each IDS as i}<button type="button" class="botao botao-secundario" aria-pressed={id === i} onclick={() => mudar(() => (id = i))}>{gasPorId(i).formula}</button>{/each}</div>
  <div class="grupo" role="group" aria-label="Volume molar em múltiplos de b"><span class="et">V<sub>m</sub> =</span>{#each RAZOES as q}<button type="button" class="botao botao-secundario" aria-pressed={razao === q} onclick={() => mudar(() => (razao = q))}>{fmt(q, 1)} b</button>{/each}</div>
  <div class="grupo" role="group" aria-label="Temperatura"><span class="et">T =</span>{#each TS as t}<button type="button" class="botao botao-secundario" aria-pressed={T === t} onclick={() => mudar(() => (T = t))}>{t} K</button>{/each}</div>

  <svg viewBox="0 0 320 100" role="img" aria-label={descricao}>
    <circle cx="60" cy="48" r={rp} class="mol" /><circle cx={60 + 2 * rp} cy="48" r={rp} class="mol" />
    <circle cx="60" cy="48" r={2 * rp} class="excl" />
    <text x="160" y="40" class="rot">raio efetivo ≈ {fmt(r, 0)} pm</text>
    <text x="160" y="58" class="rot">(de b ≈ 4·V<tspan baseline-shift="sub" font-size="8">molécula</tspan>·N<tspan baseline-shift="sub" font-size="8">A</tspan>)</text>
    <text x="160" y="76" class="rot">círculo tracejado: volume vetado ao centro da outra</text>
  </svg>

  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever a pressão de van der Waals">
      <span class="et">Antes de ver: com os dois efeitos, a pressão fica… da ideal</span>
      {#each ['abaixo', 'igual', 'acima'] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o}</button>{/each}
    </div>
  {:else}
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
  svg { width: 100%; height: auto; max-height: 130px; }
  .mol { fill: var(--area); opacity: 0.85; }
  .excl { fill: none; stroke: var(--texto-secundario); stroke-dasharray: 4 3; stroke-width: 1.5; }
  .rot { font-size: 10.5px; fill: var(--texto); }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .barras { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .barras li { display: grid; grid-template-columns: minmax(7rem, 12rem) 1fr 6rem; gap: var(--espaco-2); align-items: center; font-size: var(--tamanho-rotulo); }
  .trilho { display: block; background: var(--area-suave); border-radius: 4px; height: 14px; }
  .preench { display: block; height: 100%; border-radius: 4px; }
  .b-ideal { background: var(--texto-secundario); } .b-rep { background: var(--destaque); } .b-atr { background: var(--texto); opacity: 0.6; } .b-vdw { background: var(--area); }
  .val { text-align: right; color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  @media (max-width: 480px) { .barras li { grid-template-columns: 1fr; } }
</style>
