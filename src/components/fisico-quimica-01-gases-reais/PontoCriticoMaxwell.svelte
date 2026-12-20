<script lang="ts">
  // Cena 6 (parte 1): isoterma subcrítica de vdW, patamar de Maxwell (áreas iguais) e os volumes do líquido e do vapor saturados.
  import { gasPorId, constantesCriticasVdw, isoterma, maxwellVdw, volumeMolarVanDerWaals, ATM } from '../../lib/fisico-quimica-01-gases-reais';
  import { trechos, polilinha, linear, logaritmica, fmt } from './grafico';
  let { descricao }: { descricao: string } = $props();
  const IDS = ['Ar', 'CO2', 'H2O'];
  const TRS = [0.8, 0.9, 0.95, 0.99];
  let id = $state('CO2'); let Tr = $state(0.8);
  let palpite = $state<string | null>(null);
  const g = $derived(gasPorId(id));
  const c = $derived(constantesCriticasVdw(g.a, g.b));
  const T = $derived(Tr * c.Tc);
  const mx = $derived(maxwellVdw(T, g.a, g.b));
  const mx99 = $derived(maxwellVdw(0.99 * c.Tc, g.a, g.b));
  const mx80 = $derived(maxwellVdw(0.8 * c.Tc, g.a, g.b));

  const W = 320, H = 220, ML = 38, MR = 10, MT = 10, MB = 30;
  const x = $derived(logaritmica(1.15 * g.b * 1e3, 60 * g.b * 1e3, ML, W - MR));
  const yMax = $derived((1.4 * c.pc) / ATM);
  const y = $derived(linear(0, yMax, H - MB, MT));
  const iso = $derived(isoterma(T, g.a, g.b, 1.15 * g.b, 60 * g.b, 260).map((q) => ({ x: q.Vm * 1e3, y: q.p / ATM })));
  const lobos = $derived.by(() => {
    if (!mx) return null;
    const r = volumeMolarVanDerWaals(mx.p, T, g.a, g.b).raizesReais;
    if (r.length !== 3) return null;
    const entre = (v0: number, v1: number) => iso.filter((q) => q.x >= v0 * 1e3 && q.x <= v1 * 1e3);
    const forma = (pts: { x: number; y: number }[], p: number) => pts.map((q) => `${x(q.x).toFixed(1)},${y(q.y).toFixed(1)}`).join(' ') + ` ${x(pts[pts.length - 1].x).toFixed(1)},${y(p / ATM).toFixed(1)} ${x(pts[0].x).toFixed(1)},${y(p / ATM).toFixed(1)}`;
    return { a: forma(entre(r[0], r[1]), mx.p), b: forma(entre(r[1], r[2]), mx.p) };
  });
  const real = $derived(mx80 && mx99 ? (mx99.Vvapor - mx99.Vliquido < mx80.Vvapor - mx80.Vliquido ? 'mais curto' : 'mais longo') : 'mais curto');
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section class="pm" data-area="redox" aria-label="Construção de Maxwell e ponto crítico">
  <div class="grupo" role="group" aria-label="Gás">{#each IDS as i}<button type="button" class="botao botao-secundario" aria-pressed={id === i} onclick={() => mudar(() => (id = i))}>{gasPorId(i).formula}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever o patamar perto de Tc">
      <span class="et">Isoterma em T = 0,8 T<sub>c</sub>. Antes de ver: subindo até 0,99 T<sub>c</sub>, o patamar de condensação fica…</span>
      {#each ['mais curto', 'igual', 'mais longo'] as o}<button type="button" class="botao botao-secundario" onclick={() => { palpite = o; Tr = 0.99; }}>{o}</button>{/each}
    </div>
  {:else}
    <div class="grupo" role="group" aria-label="Temperatura reduzida"><span class="et">T / T<sub>c</sub> =</span>{#each TRS as t}<button type="button" class="botao botao-secundario" aria-pressed={Tr === t} onclick={() => (Tr = t)}>{fmt(t, 2)}</button>{/each}<span class="et">· T = {fmt(T, 0)} K</span></div>
  {/if}

  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricao}>
    <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
    {#if lobos}<polygon points={lobos.a} class="lobo-a" /><polygon points={lobos.b} class="lobo-b" />{/if}
    {#each trechos(iso, 0, yMax) as t}<polyline points={polilinha(t, x, y)} class="curva" />{/each}
    {#if mx}
      <line x1={x(mx.Vliquido * 1e3)} y1={y(mx.p / ATM)} x2={x(mx.Vvapor * 1e3)} y2={y(mx.p / ATM)} class="patamar" />
      <circle cx={x(mx.Vliquido * 1e3)} cy={y(mx.p / ATM)} r="4" class="ponto" /><circle cx={x(mx.Vvapor * 1e3)} cy={y(mx.p / ATM)} r="4" class="ponto" />
      <text x={x(mx.Vliquido * 1e3)} y={y(mx.p / ATM) + 16} text-anchor="middle" class="rot">líquido</text>
      <text x={x(mx.Vvapor * 1e3)} y={y(mx.p / ATM) - 8} text-anchor="middle" class="rot">vapor</text>
    {/if}
    <circle cx={x(c.Vc * 1e3)} cy={y(c.pc / ATM)} r="4" class="critico" />
    <text x={x(c.Vc * 1e3) + 6} y={y(c.pc / ATM) - 6} class="rot">crítico</text>
    <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">V<tspan baseline-shift="sub" font-size="8">m</tspan> (dm³/mol, escala log)</text><text x="4" y="14" class="rot">p (atm)</text>
  </svg>

  {#if palpite !== null && mx}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}O patamar fica {real}: líquido e vapor se aproximam do mesmo volume.</strong>
      <span>Em T = {fmt(T, 0)} K, p* = {fmt(mx.p / ATM, 1)} atm; V<sub>líq</sub> = {fmt(mx.Vliquido * 1e3, 3)} e V<sub>vap</sub> = {fmt(mx.Vvapor * 1e3, 3)} dm³/mol. As duas áreas sombreadas são iguais (construção de Maxwell). Em T<sub>c</sub> o patamar some e V<sub>c</sub> = 3b = {fmt(c.Vc * 1e3, 3)} dm³/mol.</span>
    </div>
  {/if}
</section>

<style>
  .pm { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 260px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .curva { stroke: var(--area); stroke-width: 3; fill: none; }
  .patamar { stroke: var(--destaque); stroke-width: 2.5; stroke-dasharray: 6 3; }
  .lobo-a { fill: var(--destaque); opacity: 0.3; } .lobo-b { fill: var(--area); opacity: 0.3; }
  .ponto { fill: var(--destaque); } .critico { fill: var(--texto); }
  .rot { font-size: 10px; fill: var(--texto); }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
