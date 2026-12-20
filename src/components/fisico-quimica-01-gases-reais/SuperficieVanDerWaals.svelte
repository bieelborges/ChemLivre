<script lang="ts">
  // Âncora: isoterma p × Vm e curva Z × p de van der Waals, com a, b e T escolhidos; e o colapso em variáveis reduzidas.
  import { gasPorId, GASES, constantesCriticasVdw, isoterma, curvaZ, ATM, R, pressaoReduzidaVdw, zVanDerWaals } from '../../lib/fisico-quimica-01-gases-reais';
  import { trechos, polilinha, linear, logaritmica, fmt } from './grafico';
  let { descricao }: { descricao: string } = $props();

  const IDS = ['Ar', 'N2', 'CH4', 'CO2', 'H2O'];
  const TRS = [1.0, 1.2, 1.5, 2.0, 3.0];
  let id = $state('CO2');
  let Tr = $state(2.0);
  let escala = $state(1);
  let modo = $state<'real' | 'reduzido'>('real');
  let palpite = $state<string | null>(null);

  const g = $derived(gasPorId(id));
  const crit0 = $derived(constantesCriticasVdw(g.a, g.b));
  const a = $derived(g.a * escala);
  const crit = $derived(constantesCriticasVdw(a, g.b));
  const T = $derived(Tr * crit0.Tc);
  const pMaxZ = $derived(3 * crit0.pc);

  // painel esquerdo, em unidades de tela: p em atm, Vm em dm³/mol
  const W = 320, H = 210, ML = 38, MR = 10, MT = 10, MB = 30;
  const xv = $derived(logaritmica(1.2 * g.b * 1e3, 30 * g.b * 1e3, ML, W - MR));
  const yMaxP = $derived((2.5 * crit0.pc) / ATM);
  const yp = $derived(linear(0, yMaxP, H - MB, MT));
  const iso = $derived(isoterma(T, a, g.b, 1.2 * g.b, 30 * g.b).map((q) => ({ x: q.Vm * 1e3, y: q.p / ATM })));
  const ideal = $derived(isoterma(T, 0, 1e-12, 1.2 * g.b, 30 * g.b).map((q) => ({ x: q.Vm * 1e3, y: (R * T) / q.Vm / ATM })));

  // painel direito: Z × p
  const xz = $derived(linear(0, pMaxZ / ATM, ML, W - MR));
  const yz = linear(0, 1.6, H - MB, MT);
  const zc = $derived(curvaZ(T, a, g.b, pMaxZ).map((q) => ({ x: q.p / ATM, y: q.Z })));
  const zMin = (s: number) => Math.min(...curvaZ(T, g.a * s, g.b, pMaxZ).map((q) => q.Z));
  const z1 = $derived(zMin(1));
  const z15 = $derived(zMin(1.5));

  // modo reduzido
  const xr = linear(0.4, 5, ML, W - MR);
  const yr = linear(0, 2.5, H - MB, MT);
  const redP = $derived(Array.from({ length: 160 }, (_, i) => { const Vr = 0.4 + (4.6 * i) / 159; return { x: Vr, y: pressaoReduzidaVdw(Vr, Tr) }; }));
  const xzr = linear(0, 6, ML, W - MR);
  const redZ = (t: number) => Array.from({ length: 60 }, (_, i) => {
    const pr = 0.05 + (5.95 * i) / 59;
    return { x: pr, y: zVanDerWaals(pr * crit0.pc, t * crit0.Tc, g.a, g.b) };
  });

  function prever(r: string) { palpite = r; escala = 1.5; }
  function reiniciar() { palpite = null; escala = 1; }
  const real = $derived(z15 < z1 - 0.005 ? 'fundo' : z15 > z1 + 0.005 ? 'raso' : 'igual');
</script>

<section class="sv" data-area="redox" aria-label="Isotermas de van der Waals e fator de compressibilidade">
  <div class="grupo" role="group" aria-label="Gás">
    {#each IDS as i}<button type="button" class="botao botao-secundario" aria-pressed={id === i} onclick={() => { id = i; reiniciar(); }}>{gasPorId(i).formula}</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Temperatura reduzida">
    <span class="et">T / T<sub>c</sub> =</span>
    {#each TRS as t}<button type="button" class="botao botao-secundario" aria-pressed={Tr === t} onclick={() => { Tr = t; reiniciar(); }}>{fmt(t, 1)}</button>{/each}
    <span class="et">· T = {fmt(T, 0)} K</span>
  </div>
  <div class="grupo" role="group" aria-label="Variáveis">
    <button type="button" class="botao botao-secundario" aria-pressed={modo === 'real'} onclick={() => (modo = 'real')}>Unidades reais</button>
    <button type="button" class="botao botao-secundario" aria-pressed={modo === 'reduzido'} onclick={() => (modo = 'reduzido')}>Variáveis reduzidas</button>
  </div>

  <div class="paineis">
    {#if modo === 'real'}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricao}>
        <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
        {#each trechos(ideal, 0, yMaxP) as t}<polyline points={polilinha(t, xv, yp)} class="ideal" />{/each}
        {#each trechos(iso, 0, yMaxP) as t}<polyline points={polilinha(t, xv, yp)} class="curva" />{/each}
        {#if crit.pc / ATM < yMaxP}<circle cx={xv(crit.Vc * 1e3)} cy={yp(crit.pc / ATM)} r="4" class="critico" /><text x={xv(crit.Vc * 1e3) + 6} y={yp(crit.pc / ATM) - 4} class="rot">ponto crítico</text>{/if}
        <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">V<tspan baseline-shift="sub" font-size="8">m</tspan> (dm³/mol, escala log)</text>
        <text x="4" y="14" class="rot">p (atm)</text>
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Fator de compressibilidade Z contra a pressão, na mesma temperatura">
        <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
        <line x1={ML} y1={yz(1)} x2={W - MR} y2={yz(1)} class="ideal" />
        {#each trechos(zc, 0, 1.6) as t}<polyline points={polilinha(t, xz, yz)} class="curva" />{/each}
        <text x={W - MR} y={yz(1) - 4} text-anchor="end" class="rot">gás ideal, Z = 1</text>
        <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">p (atm)</text><text x="4" y="14" class="rot">Z</text>
      </svg>
    {:else}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Isoterma em variáveis reduzidas: as cinco curvas dos gases caem uma sobre a outra">
        <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
        {#each trechos(redP, 0, 2.5) as t}<polyline points={polilinha(t, xr, yr)} class="curva" />{/each}
        <circle cx={xr(1)} cy={yr(1)} r="4" class="critico" />
        <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">V<tspan baseline-shift="sub" font-size="8">r</tspan> = V<tspan baseline-shift="sub" font-size="8">m</tspan>/V<tspan baseline-shift="sub" font-size="8">c</tspan></text>
        <text x="4" y="14" class="rot">p<tspan baseline-shift="sub" font-size="8">r</tspan></text>
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Z contra pressão reduzida para cinco temperaturas reduzidas, e os Z críticos experimentais de cada gás">
        <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
        <line x1={ML} y1={yz(1)} x2={W - MR} y2={yz(1)} class="ideal" />
        {#each TRS as t}{#each trechos(redZ(t).map((q) => ({ x: q.x, y: q.y })), 0, 1.6) as s}<polyline points={polilinha(s, xzr, yz)} class="curva" opacity={t === Tr ? 1 : 0.35} />{/each}{/each}
        {#each GASES.filter((x) => IDS.includes(x.id)) as x}<circle cx={xzr(1)} cy={yz(x.Zc)} r="3.5" class="exp" /><text x={xzr(1) + 6} y={yz(x.Zc) + 3} class="rot">{x.formula}</text>{/each}
        <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">p<tspan baseline-shift="sub" font-size="8">r</tspan></text><text x="4" y="14" class="rot">Z</text>
      </svg>
    {/if}
  </div>

  {#if modo === 'real'}
    {#if palpite === null}
      <div class="grupo" role="group" aria-label="Prever o efeito de aumentar a">
        <span class="et">Antes de ver: aumentando <em>a</em> em 50% (b fixo), o vale de Z &lt; 1 fica…</span>
        <button type="button" class="botao botao-secundario" onclick={() => prever('fundo')}>mais fundo</button>
        <button type="button" class="botao botao-secundario" onclick={() => prever('igual')}>igual</button>
        <button type="button" class="botao botao-secundario" onclick={() => prever('raso')}>mais raso</button>
      </div>
    {:else}
      <div class="resultado" role="status" aria-live="polite">
        <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}Com a × 1,5, o mínimo de Z vai de {fmt(z1)} para {fmt(z15)}.</strong>
        <span>{real === 'fundo' ? 'A atração (−a/V²) reduz a pressão: quanto maior a, menor o Z.' : 'Com a maior, a temperatura relativa cai e o gás passa a condensar: a curva termina na pressão de vapor.'}</span>
        <button type="button" class="botao botao-secundario" onclick={reiniciar}>Voltar a a × 1</button>
      </div>
    {/if}
  {:else}
    <p class="msg">As cinco curvas de vdW coincidem, porque a forma reduzida não tem a nem b. Os pontos mostram Z<sub>c</sub> experimental de cada gás (Atkins, Tab. 1.5, p. 991), longe de 0,375.</p>
  {/if}
</section>

<style>
  .sv { display: grid; gap: var(--espaco-3); min-width: 0; }
  .paineis { display: grid; grid-template-columns: 1fr; gap: var(--espaco-3); }
  @media (min-width: 640px) { .paineis { grid-template-columns: 1fr 1fr; } }
  svg { width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .curva { stroke: var(--area); stroke-width: 3; fill: none; }
  .ideal { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 5 4; fill: none; }
  .critico { fill: var(--destaque); stroke: var(--fundo, #fff); stroke-width: 1.5; }
  .exp { fill: var(--destaque); }
  .rot { font-size: 10px; fill: var(--texto); }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
