<script lang="ts">
  // ============================================================
  // GraficoCrioscopia.svelte — T × t no gelo: duas alças correm sobre a curva, cada uma com a sua reta;
  // o ponto de congelamento é onde as retas se cruzam.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { naReta } from '../../../lab/modelos/calorimetria';
  import { retaEm } from '../../../lab/modelos/crioscopia';
  import { NOMES, SIM, type BancadaCrioscopia, type Tipo } from '../../../lab/motor/crioscopia.svelte';

  let { b }: { b: BancadaCrioscopia } = $props();
  let escolha = $state<Tipo | null>(null);
  $effect(() => { void b.ultimo; void b.corrida; escolha = null; });
  const feitos = $derived((['puro', 'naftaleno', 'desconhecido'] as Tipo[]).filter((t) => b.ensaios[t]));
  const tipo = $derived(escolha ?? b.ultimo ?? feitos.at(-1) ?? null);
  const e = $derived(tipo ? (b.ensaios[tipo] ?? null) : null);
  const correndo = $derived(!!b.corrida && b.ultimo === tipo);
  const pts = $derived(e ? (correndo ? b.curvaVisivel : e.curva) : []);
  /** solvente puro, pontilhado, para comparar */
  const outra = $derived(tipo && tipo !== 'puro' ? (b.ensaios.puro ?? null) : null);

  const G = { L: 320, H: 216, e: 28, d: 10, t: 22, b: 32 };
  const Y0 = 1, Y1 = 12;
  const x = (t: number) => G.e + (t / SIM.fim_s) * (G.L - G.e - G.d);
  const y = (T: number) => G.H - G.b - ((Math.max(Y0, Math.min(Y1, T)) - Y0) / (Y1 - Y0)) * (G.H - G.t - G.b);
  const linha = (q: { t: number; T: number }[]) => q.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.T).toFixed(1)}`).join(' ');

  const livre = $derived(b.lendo && tipo === b.ultimo);
  const mostra = $derived(!!e && !correndo && (livre || e.Tf !== null));
  const ra = $derived(e && mostra ? retaEm(e.curva, e.a) : null);
  const rb = $derived(e && mostra ? retaEm(e.curva, e.b) : null);
  const cruz = $derived(e && mostra ? (tipo === b.ultimo ? b.cruz : null) : null);
  /** trecho desenhado: da alça até um pouco além do cruzamento, dentro do gráfico */
  const trecho = (r: { a: number; b: number }, t1: number, t2: number) => {
    const q = Array.from({ length: 40 }, (_, k) => t1 + ((t2 - t1) * k) / 39).filter((t) => t >= 0 && t <= SIM.fim_s).map((t) => ({ t, T: naReta(r, t) })).filter((p) => p.T >= Y0 && p.T <= Y1);
    return q.length > 1 ? linha([q[0], q.at(-1)!]) : '';
  };
  const pontoEm = (t: number) => e!.curva.reduce((m, p) => (Math.abs(p.t - t) < Math.abs(m.t - t) ? p : m));

  let svg: SVGSVGElement;
  let pega = $state<'a' | 'b' | null>(null);
  const tDe = (ev: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return ((((ev.clientX - r.left) / r.width) * G.L - G.e) / (G.L - G.e - G.d)) * SIM.fim_s;
  };
  function baixar(ev: PointerEvent) {
    if (!livre || !e) return;
    svg.setPointerCapture(ev.pointerId);
    const t = tDe(ev);
    pega = Math.abs(t - e.a) < Math.abs(t - e.b) ? 'a' : 'b';
    b.moverMarca(pega, t);
  }
  function tecla(q: 'a' | 'b', ev: KeyboardEvent) {
    if (!livre || !e) return;
    if (ev.key === 'Enter') { ev.preventDefault(); b.marcar(); return; }
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[ev.key];
    if (!d) return;
    ev.preventDefault();
    b.moverMarca(q, e[q] + d * SIM.passo_s);
  }
</script>

<div class="grafico">
  {#if feitos.length > 1}
    <div class="abas" role="group" aria-label="Curva">
      {#each feitos as t}<button type="button" class="mini" aria-pressed={tipo === t} disabled={!!b.corrida} onclick={() => (escolha = t)}>{NOMES[t]}</button>{/each}
    </div>
  {/if}
  <svg bind:this={svg} viewBox={`0 0 ${G.L} ${G.H}`} class:ativo={livre} role="group" aria-label={pts.length > 1 ? `Temperatura no tempo, ${NOMES[tipo!]}: agora ${fmt(pts.at(-1)!.T, 1)} graus` : 'Gráfico de temperatura ainda vazio'}
    onpointerdown={baixar}
    onpointermove={(ev) => pega && b.moverMarca(pega, tDe(ev))}
    onpointerup={() => (pega = null)}
    onpointercancel={() => (pega = null)}>
    <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
    <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
    {#each [0, 120, 240, 360, 480] as v}<text class="marca" x={x(v)} y={G.H - G.b + 13} text-anchor="middle">{v / 60}</text>{/each}
    {#each [2, 4, 6, 8, 10, 12] as v}<text class="marca" x={G.e - 5} y={y(v) + 4} text-anchor="end">{v}</text>{/each}
    <text class="marca" x={(G.e + G.L - G.d) / 2} y={G.H - 4} text-anchor="middle">tempo no gelo (min)</text>
    <text class="marca" x={4} y={11}>T (°C)</text>
    {#if pts.length < 2}
      <text class="marca" x={x(240)} y={G.H / 2} text-anchor="middle">a curva aparece com o tubo no gelo</text>
    {:else}
      {#if outra}<path class="outra" d={linha(outra.curva)} />{/if}
      <path class="linha" d={linha(pts)} />
      {#if e && ra && rb}
        <path class="reta" d={trecho(ra, e.a - 20, cruz ? cruz.t + 40 : e.a + 90)} />
        <path class="reta" d={trecho(rb, cruz && cruz.t < e.b ? cruz.t - 40 : e.b - 60, e.b + 40)} />
        {#if cruz}
          <circle class="ponto" cx={x(cruz.t)} cy={y(cruz.T)} r="4" />
          {#if e.Tf !== null && outra?.Tf}
            <line class="salto" x1={x(cruz.t)} x2={x(cruz.t)} y1={y(outra.Tf)} y2={y(cruz.T) - 5} />
          {/if}
        {/if}
        {#if livre}
          {#each ['a', 'b'] as const as q}
            {@const p = pontoEm(e[q])}
            <g class="alca" role="slider" tabindex="0" aria-label={q === 'a' ? 'Reta do líquido que esfria' : 'Reta do congelamento'} aria-valuemin={0} aria-valuemax={SIM.fim_s} aria-valuenow={e[q]} aria-valuetext={`${fmt(e[q] / 60, 1)} minutos, ${fmt(p.T, 1)} graus${cruz ? `; as retas se cruzam em ${fmt(cruz.T, 2)} graus` : ''}`} onkeydown={(ev) => tecla(q, ev)}>
              <circle cx={x(p.t)} cy={y(p.T)} r="9" /><text x={x(p.t)} y={y(p.T) + 4} text-anchor="middle">{q === 'a' ? '1' : '2'}</text>
            </g>
          {/each}
        {/if}
      {/if}
    {/if}
    {#if e && mostra}<text class="nome" x={G.L - G.d} y={11} text-anchor="end">{e.Tf !== null ? `T = ${fmt(e.Tf, 2)} °C${tipo !== 'puro' && b.dT(tipo as 'naftaleno') !== null ? ` · ΔT = ${fmt(b.dT(tipo as 'naftaleno')!, 2)} K` : ''}` : cruz ? `cruzam em ${fmt(cruz.T, 2)} °C` : 'as retas não se cruzam'}</text>{/if}
  </svg>
  {#if outra}<p class="legenda">Pontilhada, a curva do cicloexano puro.</p>{/if}
  {#if livre}<button type="button" class="botao botao-principal" onclick={() => b.marcar()}>{tipo === 'puro' ? 'Congela aqui' : 'A quebra é aqui'}</button>{/if}
</div>

<style>
  .grafico { display: grid; gap: var(--espaco-1); justify-items: start; min-width: 0; }
  .grafico p { margin: 0; }
  .abas { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .mini { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; }
  .mini[aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  svg { display: block; width: 100%; height: auto; }
  svg.ativo { touch-action: none; cursor: ew-resize; user-select: none; -webkit-user-select: none; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 11px; }
  .nome { fill: var(--texto); font-family: var(--fonte-mono); font-size: 12px; font-weight: 600; }
  .linha { fill: none; stroke: var(--destaque); stroke-width: 2.4; stroke-linejoin: round; }
  .outra { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 2 5; }
  .reta { fill: none; stroke: var(--texto); stroke-width: 1.6; }
  .salto { stroke: var(--texto); stroke-width: 1.8; stroke-dasharray: 3 2; }
  .ponto { fill: var(--texto); }
  .alca circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .alca text { fill: var(--texto); font-family: var(--fonte-mono); font-size: 11px; font-weight: 600; }
  .alca:focus, .alca:focus-visible { outline: none !important; }
  .alca:focus-visible circle { stroke: var(--destaque); stroke-width: 4; }
</style>
