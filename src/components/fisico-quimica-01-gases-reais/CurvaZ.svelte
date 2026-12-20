<script lang="ts">
  // Cenas 3 e 4: Z × p de um gás real (vdW) contra o ideal; no modo "virial", também o virial truncado em B(T) e a B(T) tabelada.
  import { gasPorId, constantesCriticasVdw, curvaZ, zVirialB, segundoViriaisVdw, ATM, R } from '../../lib/fisico-quimica-01-gases-reais';
  import { trechos, polilinha, linear, fmt } from './grafico';
  let { descricao, modo }: { descricao: string; modo: 'z' | 'virial' } = $props();

  const virial = $derived(modo === 'virial');
  const IDS_Z = ['CH4', 'CO2', 'N2', 'H2', 'Ar'];
  const IDS_V = ['He', 'Ne', 'Ar', 'N2', 'O2', 'CO2'];
  const ids = $derived(virial ? IDS_V : IDS_Z);
  let id = $state(modo === 'virial' ? 'Ar' : 'CH4');
  let Tsel = $state<number | null>(null);
  let palpite = $state<string | null>(null);

  const g = $derived(gasPorId(id));
  const crit = $derived(constantesCriticasVdw(g.a, g.b));
  const Ttab = $derived(Object.keys(g.B).map(Number));
  const TZ = $derived([0.8, 1.0, 1.5, 3.0].map((f) => Math.round(f * crit.Tc)));
  const opcoesT = $derived(virial ? Ttab : TZ);
  const T = $derived(Tsel !== null && opcoesT.includes(Tsel) ? Tsel : (virial ? Ttab[Math.min(1, Ttab.length - 1)] : TZ[1]));
  const pMax = $derived(virial ? 200 * ATM : 4 * crit.pc);

  const W = 320, H = 210, ML = 38, MR = 10, MT = 10, MB = 30;
  const xp = $derived(linear(0, pMax / ATM, ML, W - MR));
  const yMax = 1.8;
  const yz = linear(0, yMax, H - MB, MT);
  const zc = $derived(curvaZ(T, g.a, g.b, pMax).map((q) => ({ x: q.p / ATM, y: q.Z })));
  const zv = $derived(virial && g.B[String(T)] !== undefined
    ? Array.from({ length: 80 }, (_, i) => { const p = Math.max(pMax * (i / 79), pMax * 1e-4); return { x: p / ATM, y: zVirialB(p, T, g.B[String(T)]) }; })
    : []);
  const fim = $derived(zc.length ? zc[zc.length - 1].y : 1);
  const real = $derived(fim < 0.995 ? 'menor' : fim > 1.005 ? 'maior' : 'igual');
  const cond = $derived(!virial && T < crit.Tc);

  // painel de B(T)
  const Bpts = $derived(Object.entries(g.B).map(([t, v]) => ({ x: Number(t), y: v * 1e6 })));
  const Tmax = 700;
  const Bmin = $derived(Math.min(...Bpts.map((q) => q.y), -50));
  const Bmax = $derived(Math.max(...Bpts.map((q) => q.y), 30));
  const xt = linear(0, Tmax, ML, W - MR);
  const yb = $derived(linear(Bmin * 1.1, Bmax * 1.1, H - MB, MT));
  const Bvdw = $derived(Array.from({ length: 70 }, (_, i) => { const t = 40 + (Tmax - 40) * (i / 69); return { x: t, y: segundoViriaisVdw(t, g.a, g.b) * 1e6 }; }));
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section class="cz" data-area="redox" aria-label={virial ? 'Expansão virial e temperatura de Boyle' : 'Fator de compressibilidade'}>
  <div class="grupo" role="group" aria-label="Gás">{#each ids as i}<button type="button" class="botao botao-secundario" aria-pressed={id === i} onclick={() => mudar(() => { id = i; Tsel = null; })}>{gasPorId(i).formula}</button>{/each}</div>
  <div class="grupo" role="group" aria-label="Temperatura"><span class="et">T =</span>{#each opcoesT as t}<button type="button" class="botao botao-secundario" aria-pressed={T === t} onclick={() => mudar(() => (Tsel = t))}>{t} K</button>{/each}</div>

  <div class="paineis">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricao}>
      <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
      <line x1={ML} y1={yz(1)} x2={W - MR} y2={yz(1)} class="ideal" />
      {#if palpite !== null || virial}
        {#each trechos(zc, 0, yMax) as t}<polyline points={polilinha(t, xp, yz)} class="curva" />{/each}
        {#if virial}{#each trechos(zv, 0, yMax) as t}<polyline points={polilinha(t, xp, yz)} class="virial" />{/each}{/if}
      {/if}
      <text x={W - MR} y={yz(1) - 4} text-anchor="end" class="rot">Z = 1 (ideal)</text>
      <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">p (atm)</text><text x="4" y="14" class="rot">Z</text>
    </svg>
    {#if virial}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Segundo coeficiente virial B contra a temperatura: pontos de Atkins e a curva de van der Waals, que cruza zero na temperatura de Boyle">
        <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
        <line x1={ML} y1={yb(0)} x2={W - MR} y2={yb(0)} class="ideal" />
        {#each trechos(Bvdw, Bmin * 1.1, Bmax * 1.1) as t}<polyline points={polilinha(t, xt, yb)} class="curva" />{/each}
        {#each Bpts as q}<circle cx={xt(q.x)} cy={yb(q.y)} r="4" class="exp" />{/each}
        {#if g.TB !== null}<line x1={xt(g.TB)} y1={MT} x2={xt(g.TB)} y2={H - MB} class="ideal" /><text x={xt(g.TB) - 4} y={MT + 10} text-anchor="end" class="rot">T_B = {fmt(g.TB, 1)} K</text>{/if}
        <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">T (K)</text><text x="4" y="14" class="rot">B (cm³/mol)</text>
      </svg>
    {/if}
  </div>

  {#if virial}
    <p class="msg"><span class="amostra a1"></span> vdW: B = b − a/RT · <span class="amostra a2"></span> virial truncado em B(T) · pontos: B tabelado (Atkins, Tab. 1.4, p. 991). T<sub>B</sub> de vdW (a/Rb) = {fmt(crit.TB, 0)} K{g.TB !== null ? `; experimental ${fmt(g.TB, 1)} K (Tab. 1.5)` : ''}.</p>
  {:else if palpite === null}
    <div class="grupo" role="group" aria-label="Prever Z em alta pressão">
      <span class="et">Antes de ver: a {fmt(pMax / ATM, 0)} atm, o gás tem Z…</span>
      {#each ['menor', 'igual', 'maior'] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o} que 1</button>{/each}
    </div>
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}No fim da curva, Z = {fmt(fim)}.</strong>
      <span>{cond ? 'Abaixo de T_c o gás condensa: a curva termina na pressão de vapor.' : fim < 1 ? 'Z < 1: a atração domina nesta temperatura e pressão.' : 'Z > 1: o volume excluído domina (repulsão), típico de T alta ou de moléculas pequenas.'}</span>
    </div>
  {/if}
</section>

<style>
  .cz { display: grid; gap: var(--espaco-3); min-width: 0; }
  .paineis { display: grid; grid-template-columns: 1fr; gap: var(--espaco-3); }
  @media (min-width: 640px) { .paineis:has(svg + svg) { grid-template-columns: 1fr 1fr; } }
  svg { width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .curva { stroke: var(--area); stroke-width: 3; fill: none; }
  .virial { stroke: var(--destaque); stroke-width: 2.5; fill: none; stroke-dasharray: 6 3; }
  .ideal { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 5 4; fill: none; }
  .exp { fill: var(--destaque); }
  .rot { font-size: 10px; fill: var(--texto); }
  .amostra { display: inline-block; width: 18px; height: 0; border-top: 3px solid; vertical-align: middle; }
  .a1 { border-color: var(--area); } .a2 { border-color: var(--destaque); border-top-style: dashed; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
