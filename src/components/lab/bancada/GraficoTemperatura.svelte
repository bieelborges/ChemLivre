<script lang="ts">
  // ============================================================
  // GraficoTemperatura.svelte — T × t do ensaio em foco: arrasta-se a ponta da reta de resfriamento até a mistura.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { base, naReta, retaDepois } from '../../../lab/modelos/calorimetria';
  import { SIM, nomeDe, type BancadaCalorimetria, type Tipo } from '../../../lab/motor/calorimetria.svelte';

  let { b }: { b: BancadaCalorimetria } = $props();
  let escolha = $state<Tipo | null>(null);
  $effect(() => { void b.ultimo; void b.corrida; escolha = null; });
  const feitos = $derived((['agua', 'hcl', 'hno3', 'hac'] as Tipo[]).filter((t) => b.ensaios[t]));
  const tipo = $derived(escolha ?? b.ultimo);
  const e = $derived(tipo ? (b.ensaios[tipo] ?? null) : null);
  const correndo = $derived(!!b.corrida && b.ultimo === tipo);
  const pts = $derived(e ? (correndo ? b.curvaVisivel : e.curva) : []);
  /** outra neutralização, pontilhada, para comparar */
  const outra = $derived(tipo && tipo !== 'agua' && !correndo ? (feitos.filter((t) => t !== 'agua' && t !== tipo).map((t) => b.ensaios[t]!)[0] ?? null) : null);

  const G = { L: 320, H: 206, e: 32, d: 10, t: 22, b: 32 };
  const y1 = $derived(tipo === 'agua' ? 33 : 30);
  const passoY = $derived(tipo === 'agua' ? 3 : 2);
  const Y0 = 21;
  const x = (t: number) => G.e + (t / SIM.fim_s) * (G.L - G.e - G.d);
  const y = (T: number) => G.H - G.b - ((Math.min(y1, T) - Y0) / (y1 - Y0)) * (G.H - G.t - G.b);
  const linha = (q: { t: number; T: number }[]) => q.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.T).toFixed(1)}`).join(' ');
  const marcasY = $derived(Array.from({ length: Math.floor((y1 - 22) / passoY) + 1 }, (_, k) => 22 + k * passoY));

  const reta = $derived(e && !correndo ? retaDepois(e.curva) : null);
  const chao = $derived(e && !correndo ? base(e.curva) : null);
  const livre = $derived(!!e && !correndo && e.Tm === null && tipo === b.ultimo);
  const marca = $derived(e ? (e.Tm !== null ? SIM.mistura_s : e.marca) : 0);
  const Tmarca = $derived(reta ? naReta(reta, marca) : 0);

  let svg: SVGSVGElement;
  let arrastando = $state(false);
  const mover = (ev: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    b.moverMarca((((ev.clientX - r.left) / r.width) * G.L - G.e) / (G.L - G.e - G.d) * SIM.fim_s);
  };
  function tecla(ev: KeyboardEvent) {
    if (!livre || !e) return;
    if (ev.key === 'Enter') { ev.preventDefault(); b.marcar(); return; }
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[ev.key];
    if (!d) return;
    ev.preventDefault();
    b.moverMarca(e.marca + d * SIM.passo_s);
  }
  const minutos = (s: number) => `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, '0')} s`;
</script>

<div class="grafico">
  {#if feitos.length > 1}
    <div class="abas" role="group" aria-label="Ensaio">
      {#each feitos as t}<button type="button" class="mini" aria-pressed={tipo === t} disabled={!!b.corrida} onclick={() => (escolha = t)}>{nomeDe(t)}</button>{/each}
    </div>
  {/if}
  <svg bind:this={svg} viewBox={`0 0 ${G.L} ${G.H}`} class:ativo={livre} role="group" aria-label={pts.length > 1 ? `Temperatura no tempo, ${nomeDe(tipo!)}: agora ${fmt(pts.at(-1)!.T, 1)} graus` : 'Gráfico de temperatura ainda vazio'}
    onpointerdown={(ev) => { if (!livre) return; svg.setPointerCapture(ev.pointerId); arrastando = true; mover(ev); }}
    onpointermove={(ev) => arrastando && mover(ev)}
    onpointerup={() => (arrastando = false)}
    onpointercancel={() => (arrastando = false)}>
    <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
    <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
    {#each [0, 60, 120, 180, 240, 300, 360] as v}<text class="marca" x={x(v)} y={G.H - G.b + 13} text-anchor="middle">{v / 60}</text>{/each}
    {#each marcasY as v}<text class="marca" x={G.e - 5} y={y(v) + 4} text-anchor="end">{v}</text>{/each}
    <text class="marca" x={(G.e + G.L - G.d) / 2} y={G.H - 4} text-anchor="middle">tempo (min)</text>
    <text class="marca" x={4} y={11}>T (°C)</text>
    {#if pts.length < 2}
      <text class="marca" x={x(180)} y={G.H / 2} text-anchor="middle">a curva aparece com a mistura</text>
    {:else}
      <line class="mistura" x1={x(SIM.mistura_s)} x2={x(SIM.mistura_s)} y1={G.t} y2={G.H - G.b} />
      <text class="marca" x={x(SIM.mistura_s) + 5} y={G.H - G.b - 3}>mistura</text>
      <path class="linha" d={linha(pts)} />
      {#if outra}<path class="outra" d={linha(outra.curva)} />{/if}
      {#if reta && chao !== null}
        <line class="reta" x1={G.e} x2={x(marca)} y1={y(chao)} y2={y(chao)} />
        <path class="reta forte" d={linha([{ t: marca, T: Tmarca }, { t: SIM.fim_s, T: naReta(reta, SIM.fim_s) }])} />
        <line class="salto" x1={x(marca)} x2={x(marca)} y1={y(chao)} y2={y(Tmarca)} />
      {/if}
    {/if}
    {#if e && reta && chao !== null}
      {#if livre}
        <g class="marcador" role="slider" tabindex="0" aria-label="Ponta da reta de resfriamento" aria-valuemin={0} aria-valuemax={SIM.fim_s} aria-valuenow={e.marca} aria-valuetext={`${minutos(e.marca)}, ${fmt(Tmarca, 2)} graus`} onkeydown={tecla}>
          <circle cx={x(marca)} cy={y(Tmarca)} r="8" />
        </g>
      {:else}<circle class="ponto" cx={x(marca)} cy={y(Tmarca)} r="4" />{/if}
      <text class="nome" x={G.L - G.d} y={11} text-anchor="end">{fmt(Tmarca, 2)} °C · ΔT = {fmt(Tmarca - chao, 2)}</text>
    {/if}
  </svg>
  {#if outra}<p class="legenda">Pontilhada, a curva com {nomeDe(outra.tipo)}.</p>{/if}
  {#if livre}<button type="button" class="botao botao-principal" onclick={() => b.marcar()}>A mistura foi aqui</button>{/if}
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
  .outra { fill: none; stroke: var(--erro); stroke-width: 1.8; stroke-dasharray: 2 5; }
  .reta { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 5 4; }
  .reta.forte { stroke: var(--texto); stroke-width: 1.8; }
  .mistura { stroke: var(--borda); stroke-width: 1.4; }
  .salto { stroke: var(--texto); stroke-width: 1.8; }
  .ponto { fill: var(--texto); }
  .marcador circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .marcador:focus, .marcador:focus-visible { outline: none !important; }
  .marcador:focus-visible circle { stroke: var(--destaque); stroke-width: 4; }
</style>
