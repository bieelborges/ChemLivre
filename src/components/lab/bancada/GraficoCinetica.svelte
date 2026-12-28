<script lang="ts">
  // ============================================================
  // GraficoCinetica.svelte — os três gráficos da bancada de enzimas no mesmo quadro:
  //  traço A × t (arrasta o fim do trecho reto) · v0 × [S] (arrasta até Vmáx/2) · 1/v0 × 1/[S] (arrasta até o cruzamento).
  // Sem escolha do aluno, mostra o gráfico da etapa.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { retaInicial } from '../../../lab/modelos/cinetica-enzimatica';
  import type { Ajuste } from '../../../lab/modelos/cinetica-enzimatica';
  import type { BancadaCinetica } from '../../../lab/motor/cinetica-enzimatica.svelte';

  type Vista = 'traco' | 'curva' | 'duplo';
  let { b }: { b: BancadaCinetica } = $props();
  let escolha = $state<Vista | null>(null);
  const daEtapa = $derived<Vista>(b.corrida || !b.primeira?.v0 ? 'traco' : b.medida('b') ? 'duplo' : 'curva');
  // etapa nova: volta a seguir a bancada
  $effect(() => { void daEtapa; escolha = null; });
  const vista = $derived(escolha ?? daEtapa);
  const ABAS: { id: Vista; nome: string }[] = [{ id: 'traco', nome: 'Traço' }, { id: 'curva', nome: 'Curva' }, { id: 'duplo', nome: 'Recíproco' }];

  const G = { L: 320, H: 206, e: 34, d: 10, t: 22, b: 32 };
  const c = $derived(b.emFoco);
  const pts = $derived(b.tracoVisivel);
  const fim = $derived(b.corrida?.fim ?? pts.at(-1)?.t ?? 60);
  const longo = $derived(fim > 60);

  interface Eixos { x0: number; x1: number; y1: number; mx: number[]; my: number[]; nx: string; ny: string; tx: (v: number) => string; ty: (v: number) => string }
  const eixos = $derived.by((): Eixos => {
    if (vista === 'traco') return { x0: 0, x1: fim, y1: longo ? 2 : 1, mx: longo ? [0, 300, 600, 900] : [0, 20, 40, 60], my: longo ? [0, 0.5, 1, 1.5, 2] : [0, 0.25, 0.5, 0.75, 1], nx: longo ? 'tempo (min)' : 'tempo (s)', ny: 'A em 405 nm', tx: (v) => (longo ? fmt(v / 60, 0) : fmt(v, 0)), ty: (v) => fmt(v, longo ? 1 : 2) };
    if (vista === 'curva') return { x0: 0, x1: 15.6, y1: 45, mx: [0, 3, 6, 9, 12, 15], my: [0, 10, 20, 30, 40], nx: '[S] (mmol/L)', ny: 'v₀ (µmol/L por min)', tx: (v) => fmt(v, 0), ty: (v) => fmt(v, 0) };
    return { x0: -0.7, x1: 3.2, y1: 0.22, mx: [0, 1, 2, 3], my: [0, 0.05, 0.1, 0.15, 0.2], nx: '1/[S] (L/mmol)', ny: '1/v₀', tx: (v) => fmt(v, 0), ty: (v) => fmt(v, 2) };
  });
  const x = (v: number) => G.e + ((v - eixos.x0) / (eixos.x1 - eixos.x0)) * (G.L - G.e - G.d);
  const y = (v: number) => G.H - G.b - (Math.max(-0.02 * eixos.y1, v) / eixos.y1) * (G.H - G.t - G.b);
  const linha = (q: [number, number][]) => q.map(([p, r], i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)},${y(r).toFixed(1)}`).join(' ');

  // ---------- traço ----------
  const reta = $derived(pts.length > 2 && !b.corrida ? retaInicial(pts, c?.ate ?? 60) : null);
  const ateX = $derived(reta ? Math.min(fim, reta.b > 0 ? (eixos.y1 - reta.a) / reta.b : fim) : 0);
  // ---------- curva ----------
  const S = Array.from({ length: 60 }, (_, k) => 15.4 * (k / 59) ** 2);
  const mm = (a: Ajuste) => linha(S.map((s) => [s, (a.vmax * s) / (a.km + s)]));
  const a = $derived(b.ajusteA), f = $derived(b.ajusteB);
  const vNaMarca = $derived(a ? (a.vmax * b.marcaKm) / (a.km + b.marcaKm) : 0);
  // ---------- duplo recíproco ----------
  const yr = (q: Ajuste, u: number) => 1 / q.vmax + (q.km / q.vmax) * u;
  const retaLB = (q: Ajuste) => { const u1 = Math.min(3.1, (0.215 - 1 / q.vmax) / (q.km / q.vmax)), u0 = Math.max(-0.65, -1 / q.km); return linha([[u0, yr(q, u0)], [u1, yr(q, u1)]]); };

  const alca = $derived.by(() => {
    if (vista === 'traco' && b.primeira && b.primeira.v0 === null && c === b.primeira && !b.corrida) return { v: c.ate, min: 30, max: 900, passo: 15, nome: 'Fim do trecho reto', falado: `${fmt(c.ate / 60, 2)} minutos`, mover: (v: number) => b.moverJanela(v), marcar: () => b.marcarJanela(), botao: 'Usar este trecho', y: reta ? Math.min(eixos.y1 * 0.96, reta.a + reta.b * c.ate) : 0, texto: `${fmt(c.ate / 60, 2)} min` };
    if (vista === 'curva' && a && b.km === null) return { v: b.marcaKm, min: 0.1, max: 15, passo: 0.05, nome: 'Marcador do Km', falado: `${fmt(b.marcaKm, 2)} milimol por litro, velocidade ${fmt((vNaMarca / a.vmax) * 100, 0)}% de Vmáx`, mover: (v: number) => b.moverKm(v), marcar: () => b.marcarKm(), botao: 'Kₘ é aqui', y: vNaMarca, texto: `${fmt(b.marcaKm, 2)} · ${fmt((vNaMarca / a.vmax) * 100, 0)}% de Vmáx` };
    if (vista === 'duplo' && a && f && !b.resultado) return { v: b.marcaX, min: -0.6, max: 1.6, passo: 0.02, nome: 'Marcador do cruzamento', falado: `1 sobre S igual a ${fmt(b.marcaX, 2)}`, mover: (v: number) => b.moverX(v), marcar: () => b.marcarCruzamento(), botao: 'Cruzam aqui', y: yr(a, b.marcaX), texto: fmt(b.marcaX, 2) };
    return null;
  });
  const resumo = $derived(vista === 'traco' ? (pts.length > 1 ? `Traço de absorbância até ${fmt(pts.at(-1)!.t, 0)} s: A = ${fmt(pts.at(-1)!.a, 2)}` : 'Traço ainda vazio') : vista === 'curva' ? `Velocidade contra substrato: ${b.pontosDe('a').length} pontos sem fosfato e ${b.pontosDe('b').length} com` : 'Duplo recíproco das duas séries');

  let svg: SVGSVGElement;
  let arrastando = $state(false);
  const mover = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    alca?.mover(eixos.x0 + ((((e.clientX - r.left) / r.width) * G.L - G.e) / (G.L - G.e - G.d)) * (eixos.x1 - eixos.x0));
  };
  function tecla(e: KeyboardEvent) {
    if (!alca) return;
    if (e.key === 'Enter') { e.preventDefault(); alca.marcar(); return; }
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (!d) return;
    e.preventDefault();
    alca.mover(alca.v + d * alca.passo);
  }
</script>

<div class="grafico">
  <div class="abas" role="group" aria-label="Gráfico">
    {#each ABAS as q}<button type="button" class="mini" aria-pressed={vista === q.id} onclick={() => (escolha = q.id)}>{q.nome}</button>{/each}
  </div>
  <svg bind:this={svg} viewBox={`0 0 ${G.L} ${G.H}`} class:ativo={!!alca} role="group" aria-label={resumo}
    onpointerdown={(e) => { if (!alca) return; svg.setPointerCapture(e.pointerId); arrastando = true; mover(e); }}
    onpointermove={(e) => arrastando && mover(e)}
    onpointerup={() => (arrastando = false)}
    onpointercancel={() => (arrastando = false)}>
    <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
    <line class="eixo" x1={x(0)} y1={G.t} x2={x(0)} y2={G.H - G.b} />
    {#each eixos.mx as v}<text class="marca" x={x(v)} y={G.H - G.b + 13} text-anchor="middle">{eixos.tx(v)}</text>{/each}
    {#each eixos.my as v}<text class="marca" x={G.e - 5} y={y(v) + 4} text-anchor="end">{eixos.ty(v)}</text>{/each}
    <text class="marca" x={(G.e + G.L - G.d) / 2} y={G.H - 4} text-anchor="middle">{eixos.nx}</text>
    <text class="marca" x={4} y={11}>{eixos.ny}</text>

    {#if vista === 'traco'}
      <path class="linha" d={linha(pts.map((p) => [p.t, p.a]))} />
      {#if reta}<path class="reta" d={linha([[0, reta.a], [ateX, reta.a + reta.b * ateX]])} />{/if}
      {#if pts.length < 2}<text class="marca" x={x(fim / 2)} y={G.H / 2} text-anchor="middle">o traço aparece com a enzima</text>{/if}
    {:else if vista === 'curva'}
      {#if a}
        <path class="linha" d={mm(a)} />
        <line class="reta" x1={G.e} x2={G.L - G.d} y1={y(a.vmax)} y2={y(a.vmax)} />
        <line class="reta" x1={G.e} x2={G.L - G.d} y1={y(a.vmax / 2)} y2={y(a.vmax / 2)} />
        <text class="marca" x={G.L - G.d} y={y(a.vmax) - 4} text-anchor="end">Vmáx</text>
        <text class="marca" x={G.L - G.d} y={y(a.vmax / 2) - 4} text-anchor="end">Vmáx/2</text>
      {/if}
      {#if f}<path class="linha fosfato" d={mm(f)} />{/if}
      {#each b.pontosDe('a') as p}<circle class="ponto" cx={x(p.s)} cy={y(p.v0)} r="4" />{/each}
      {#each b.pontosDe('b') as p}<rect class="ponto fosfato" x={x(p.s) - 4} y={y(p.v0) - 4} width="8" height="8" />{/each}
    {:else}
      {#if a}<path class="linha" d={retaLB(a)} />{/if}
      {#if f}<path class="linha fosfato" d={retaLB(f)} />{/if}
      {#each b.pontosDe('a') as p}{#if 1 / p.v0 < 0.21}<circle class="ponto" cx={x(1 / p.s)} cy={y(1 / p.v0)} r="4" />{/if}{/each}
      {#each b.pontosDe('b') as p}{#if 1 / p.v0 < 0.21}<rect class="ponto fosfato" x={x(1 / p.s) - 4} y={y(1 / p.v0) - 4} width="8" height="8" />{/if}{/each}
      {#if !a}<text class="marca" x={x(1.5)} y={G.H / 2} text-anchor="middle">precisa das seis cubetas</text>{/if}
    {/if}

    {#if alca}
      <g class="marcador" role="slider" tabindex="0" aria-label={alca.nome} aria-valuemin={alca.min} aria-valuemax={alca.max} aria-valuenow={alca.v} aria-valuetext={alca.falado} onkeydown={tecla}>
        <line x1={x(alca.v)} y1={y(alca.y)} x2={x(alca.v)} y2={G.H - G.b} />
        <circle cx={x(alca.v)} cy={y(alca.y)} r="8" />
        <text class="nome" x={G.L - G.d} y={11} text-anchor="end">{alca.texto}</text>
      </g>
    {/if}
  </svg>
  {#if vista !== 'traco'}<p class="legenda"><span class="a">●</span> sem fosfato · <span class="b">■</span> com fosfato 3,6 mmol/L</p>{/if}
  {#if alca}<button type="button" class="botao botao-principal" onclick={() => alca?.marcar()}>{alca.botao}</button>{/if}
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
  .reta { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 5 4; }
  .ponto { fill: var(--destaque); }
  .linha.fosfato { stroke: var(--erro); }
  .ponto.fosfato { fill: var(--erro); }
  .a { color: var(--destaque); }
  .b { color: var(--erro); }
  .marcador line { stroke: var(--texto); stroke-width: 1.6; }
  .marcador circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .marcador:focus, .marcador:focus-visible { outline: none !important; }
  .marcador:focus-visible circle { stroke: var(--destaque); stroke-width: 4; }
</style>
