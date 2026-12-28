<script lang="ts">
  // ============================================================
  // GraficoArrhenius.svelte — ln k (ou ln(k/T)) contra 1000/T. As duas pontas da reta são alças: o estudante a leva até
  // os pontos, e os traços verticais mostram quanto falta em cada um.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { EA, K, energia, pontoArrhenius, pontoEyring } from '../../../lab/modelos/cineticaArrhenius';
  import { ehPadrao, kDaCorrida, type BancadaArrhenius, type Sinal } from '../../../lab/motor/cinetica-arrhenius.svelte';
  let { b }: { b: BancadaArrhenius } = $props();
  let escolha = $state<'arrhenius' | 'eyring' | null>(null);
  const modo = $derived(escolha ?? (b.retaFeita ? 'eyring' : 'arrhenius'));
  const ey = $derived(modo === 'eyring');
  const pts = $derived(b.corridas.filter((c) => ehPadrao(c.mist)).map((c) => ({ ...(ey ? pontoEyring : pontoArrhenius)(c.T, kDaCorrida(c.mist, c.dt)), T: c.T, ruim: !!c.defeito })));
  const bons = $derived(pts.filter((p) => !p.ruim));
  const livre = $derived(!ey && !b.retaFeita && b.varredura.length > 1);

  const G = { L: 320, H: 226, e: 36, d: 10, t: 22, b: 46 };
  const [X0, X1] = $derived(b.X);
  const faixa = $derived<[number, number]>(ey ? [-13, -9] : [-7.5, -3.5]);
  const x = (v: number) => G.e + ((v - X0) / (X1 - X0)) * (G.L - G.e - G.d);
  const y = (v: number) => G.H - G.b - ((v - faixa[0]) / (faixa[1] - faixa[0])) * (G.H - G.t - G.b);
  const reta = $derived.by(() => {
    if (!ey) return { a: b.reta.a, b: b.reta.b };
    const f = b.ajusteEyring;
    return { a: f.a + f.b * X0, b: f.a + f.b * X1 };
  });
  const naReta = (v: number) => reta.a + ((reta.b - reta.a) * (v - X0)) / (X1 - X0);
  const mostra = $derived(ey ? b.retaFeita : livre || b.retaFeita);
  const Ea = $derived(energia((b.reta.b - b.reta.a) / (X1 - X0)));

  let svg: SVGSVGElement;
  let pega = $state<'a' | 'b' | null>(null);
  const yDe = (ev: PointerEvent) => { const c = svg.getBoundingClientRect(); return faixa[0] + ((G.H - G.b - ((ev.clientY - c.top) / c.height) * G.H) / (G.H - G.t - G.b)) * (faixa[1] - faixa[0]); };
  function baixar(ev: PointerEvent) {
    if (!livre) return;
    const c = svg.getBoundingClientRect();
    svg.setPointerCapture(ev.pointerId);
    pega = (ev.clientX - c.left) / c.width < 0.55 ? 'a' : 'b';
    b.moverPonta(pega, yDe(ev));
  }
  function tecla(q: 'a' | 'b', ev: KeyboardEvent) {
    if (ev.key === 'Enter') { ev.preventDefault(); b.fecharReta(); return; }
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[ev.key];
    if (!d) return;
    ev.preventDefault();
    b.moverPonta(q, b.reta[q] + d * 0.02);
  }
  const SINAIS: { id: Sinal; nome: string }[] = [{ id: 'positivo', nome: 'positiva' }, { id: 'zero', nome: 'zero' }, { id: 'negativo', nome: 'negativa' }];
</script>

<div class="grafico">
  {#if b.retaFeita}
    <div class="abas" role="group" aria-label="Gráfico">
      <button type="button" class="mini" aria-pressed={!ey} onclick={() => (escolha = 'arrhenius')}>Arrhenius</button>
      <button type="button" class="mini" aria-pressed={ey} onclick={() => (escolha = 'eyring')}>Eyring</button>
    </div>
  {/if}
  <svg bind:this={svg} viewBox={`0 0 ${G.L} ${G.H}`} class:ativo={livre} role="group" aria-label={`${ey ? 'ln de k sobre T' : 'ln k'} contra mil sobre T, com ${pts.length} pontos`}
    onpointerdown={baixar} onpointermove={(ev) => pega && b.moverPonta(pega, yDe(ev))} onpointerup={() => (pega = null)} onpointercancel={() => (pega = null)}>
    <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} /><line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
    {#each [3.1, 3.2, 3.3, 3.4, 3.5] as v}<text class="marca" x={x(v)} y={G.H - G.b + 13} text-anchor="middle">{fmt(v, 1)}</text>{/each}
    {#each [45, 30, 15] as v}<text class="marca" x={x(1000 / K(v))} y={G.H - G.b + 26} text-anchor="middle">{v} °C</text>{/each}
    {#each [0, 1, 2, 3, 4] as i}{@const v = Math.ceil(faixa[0]) + i}{#if v <= faixa[1] && v > faixa[0]}<text class="marca" x={G.e - 5} y={y(v) + 4} text-anchor="end">{v}</text>{/if}{/each}
    <text class="marca" x={(G.e + G.L - G.d) / 2} y={G.H - 4} text-anchor="middle">1000/T (1/K)</text>
    <text class="marca" x={4} y={11}>{ey ? 'ln(k/T)' : 'ln k'}</text>
    {#if mostra && bons.length}
      {#each bons as p}<line class="falta" x1={x(p.x)} x2={x(p.x)} y1={y(p.y)} y2={y(naReta(p.x))} />{/each}
      <line class="reta" x1={x(X0)} y1={y(reta.a)} x2={x(X1)} y2={y(reta.b)} />
    {/if}
    {#each pts as p}<circle class="ponto" class:ruim={p.ruim} cx={x(p.x)} cy={y(p.y)} r="4.5" />{/each}
    {#if !pts.length}<text class="marca" x={(G.e + G.L) / 2} y={G.H / 2} text-anchor="middle">cada temperatura vira um ponto</text>{/if}
    {#if livre}
      {#each ['a', 'b'] as const as q}
        <g class="alca" role="slider" tabindex="0" aria-orientation="vertical" aria-label={q === 'a' ? 'Ponta quente da reta' : 'Ponta fria da reta'} aria-valuemin={-9} aria-valuemax={-3} aria-valuenow={b.reta[q]} aria-valuetext={`ln k ${fmt(b.reta[q], 2)}; inclinação dá ${fmt(Ea, 0)} quilojoules por mol`} onkeydown={(ev) => tecla(q, ev)}>
          <circle cx={x(q === 'a' ? X0 : X1)} cy={y(b.reta[q])} r="9" />
        </g>
      {/each}
    {/if}
    {#if mostra}<text class="nome" x={G.L - G.d} y={11} text-anchor="end">{ey ? `ΔH‡ = ${fmt(b.resultado!.dH, 1)} kJ/mol` : `Ea = ${fmt(Ea, b.retaFeita ? 1 : 0)} kJ/mol`}</text>{/if}
  </svg>
  {#if livre}
    {#if b.suficiente}<button type="button" class="botao botao-principal" onclick={() => b.fecharReta()}>A reta é esta</button>{:else}<p class="legenda">{b.varredura.length} de 5 temperaturas.</p>{/if}
  {:else if ey && b.retaFeita}
    {#if b.sinal}
      <p class="legenda">ΔS‡ = {fmt(b.resultado!.dS, 0)} J/(mol·K). E<sub>a</sub> − ΔH‡ = {fmt(b.resultado!.Ea - b.resultado!.dH, 1)} kJ/mol, que é RT.</p>
    {:else}
      <div class="abas" role="group" aria-label="Sinal da entropia de ativação">
        <p>Dois ânions se juntam no topo da barreira. A entropia de ativação é…</p>
        {#each SINAIS as s}<button type="button" class="mini" onclick={() => b.dizerSinal(s.id)}>{s.nome}</button>{/each}
      </div>
    {/if}
  {/if}
  {#if b.retaFeita && !ey}<p class="legenda">Literatura: {fmt(EA, 1)} kJ/mol.</p>{/if}
</div>

<style>
  .grafico { display: grid; gap: var(--espaco-1); justify-items: start; min-width: 0; }
  .grafico p { margin: 0; }
  .abas { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .abas p { flex-basis: 100%; }
  .mini { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; }
  .mini[aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  svg { display: block; width: 100%; height: auto; }
  svg.ativo { touch-action: none; cursor: ns-resize; user-select: none; -webkit-user-select: none; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 11px; }
  .nome { fill: var(--texto); font-family: var(--fonte-mono); font-size: 12px; font-weight: 600; }
  .reta { stroke: var(--texto); stroke-width: 1.8; }
  .falta { stroke: var(--aviso); stroke-width: 2; }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1; }
  .ponto.ruim { fill: var(--superficie); stroke: var(--aviso); stroke-width: 2; }
  .alca circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .alca:focus, .alca:focus-visible { outline: none !important; }
  .alca:focus-visible circle { stroke: var(--destaque); stroke-width: 4; }
</style>
