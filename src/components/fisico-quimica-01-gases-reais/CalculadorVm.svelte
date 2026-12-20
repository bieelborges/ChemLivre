<script lang="ts">
  // Cena 2: volume molar do gás ideal contra o de van der Waals (a cúbica do Exemplo 1.4, p. 19 do Atkins).
  import { gasPorId, volumeMolarVanDerWaals, fatorCompressibilidade, ATM, R } from '../../lib/fisico-quimica-01-gases-reais';
  import { fmt } from './grafico';
  let { descricao }: { descricao: string } = $props();
  const IDS = ['CO2', 'Ar', 'N2', 'CH4'];
  const TS = [300, 500, 800];
  const PS = [1, 10, 100, 500];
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

<section class="cv" data-area="redox" aria-label="Volume molar: gás ideal contra van der Waals">
  <div class="grupo" role="group" aria-label="Gás">{#each IDS as i}<button type="button" class="botao botao-secundario" aria-pressed={id === i} onclick={() => mudar(() => (id = i))}>{gasPorId(i).formula}</button>{/each}</div>
  <div class="grupo" role="group" aria-label="Temperatura"><span class="et">T =</span>{#each TS as t}<button type="button" class="botao botao-secundario" aria-pressed={T === t} onclick={() => mudar(() => (T = t))}>{t} K</button>{/each}</div>
  <div class="grupo" role="group" aria-label="Pressão"><span class="et">p =</span>{#each PS as q}<button type="button" class="botao botao-secundario" aria-pressed={pAtm === q} onclick={() => mudar(() => (pAtm = q))}>{q} atm</button>{/each}</div>

  <svg viewBox="0 0 320 90" role="img" aria-label={descricao}>
    <text x="4" y="24" class="rot">ideal</text>
    <rect x="60" y="10" width={(ideal / maxV) * 250} height="20" class="barra-ideal" />
    <text x="4" y="64" class="rot">vdW</text>
    {#if palpite !== null}<rect x="60" y="50" width={(vdw / maxV) * 250} height="20" class="barra" />{:else}<rect x="60" y="50" width="250" height="20" class="oculta" /><text x="185" y="64" text-anchor="middle" class="rot">?</text>{/if}
  </svg>
  <p class="eq">Ideal: V<sub>m</sub> = RT/p = <strong>{fmt(ideal, 3)}</strong> dm³/mol</p>

  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever o volume molar real">
      <span class="et">Antes de ver: o volume molar de van der Waals é…</span>
      {#each ['menor', 'igual', 'maior'] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o} que o ideal</button>{/each}
    </div>
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}V<sub>m</sub>(vdW) = {fmt(vdw, 3)} dm³/mol, Z = {fmt(Z, 3)}.</strong>
      <span>{Z < 0.995 ? 'Z < 1: a atração entre moléculas domina e o gás ocupa menos volume que o ideal.' : Z > 1.005 ? 'Z > 1: o volume excluído (b) domina e o gás ocupa mais volume que o ideal.' : 'Z ≈ 1: nessa pressão o gás se comporta quase como ideal.'}</span>
      <span>Cúbica: x³ − {fmt(c2, 3)}x² + {fmt(coefA, 4)}x − {coefAB.toLocaleString('pt-BR', { maximumSignificantDigits: 3 })} = 0 (x em dm³/mol){sol.raizesReais.length === 3 ? ' · três raízes reais: região de condensação (cena 6)' : ''}.</span>
    </div>
  {/if}
</section>

<style>
  .cv { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 120px; }
  .rot { font-size: 11px; fill: var(--texto); }
  .barra-ideal { fill: var(--texto-secundario); }
  .barra { fill: var(--area); }
  .oculta { fill: var(--area-suave); stroke: var(--area); stroke-dasharray: 4 3; }
  .eq { margin: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
