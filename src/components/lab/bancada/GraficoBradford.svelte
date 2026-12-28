<script lang="ts">
  // ============================================================
  // GraficoBradford.svelte — absorbância × concentração na cubeta. Primeiro o aluno arrasta a ponta da reta até os
  // padrões (os traços verticais são os resíduos); depois arrasta o marcador pela reta até a altura da amostra.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import type { BancadaBradford } from '../../../lab/motor/dosagem-de-proteinas.svelte';
  let { b }: { b: BancadaBradford } = $props();

  const G = { L: 320, H: 212, e: 34, d: 10, t: 24, b: 32 };
  const alvo = $derived(b.alvo && b.alvo.a !== null ? b.alvo : null);
  const longe = $derived(!!b.reta && !b.resultado && !!alvo && !b.naFaixa(alvo));
  const x1 = $derived(longe ? 62 : 30);
  const y1 = $derived(longe || b.tipoBranco === 'agua' ? 2.1 : 1.2);
  const mx = $derived(longe ? [0, 10, 20, 30, 40, 50, 60] : [0, 5, 10, 15, 20, 25, 30]);
  const my = $derived(y1 > 2 ? [0, 0.5, 1, 1.5, 2] : [0, 0.2, 0.4, 0.6, 0.8, 1]);
  const x = (v: number) => G.e + (v / x1) * (G.L - G.e - G.d);
  const y = (v: number) => G.H - G.b - (v / y1) * (G.H - G.t - G.b);

  const base = $derived(b.ajuste?.a ?? 0);
  const inclina = $derived((b.ponta - base) / 25);
  const naReta = (c: number) => (b.reta ? b.reta.a + b.reta.b * c : base + inclina * c);
  const lerReta = $derived(!!b.reta && !b.resultado && !!alvo);
  const ajustar = $derived(b.lidas && !b.reta);
  const alca = $derived(
    ajustar ? { x: 25, y: b.ponta, min: 0.1, max: 1.35, v: b.ponta, passo: 0.01, nome: 'Ponta da reta', falado: `absorbância ${fmt(b.ponta, 2)} em 25 microgramas por mililitro`, texto: `ponta: ${fmt(b.ponta, 2)}`, mover: (v: number) => b.moverPonta(v), marcar: () => b.marcarReta(), botao: 'A reta é esta' }
      : lerReta ? { x: b.marca, y: naReta(b.marca), min: 0, max: 60, v: b.marca, passo: 0.2, nome: 'Marcador na reta', falado: `${fmt(b.marca, 1)} microgramas por mililitro, absorbância ${fmt(naReta(b.marca), 2)}`, texto: `${fmt(b.marca, 1)} µg/mL`, mover: (v: number) => b.moverMarca(v), marcar: () => b.marcarLeitura(), botao: 'A amostra está aqui' }
      : null,
  );
  const resumo = $derived(`Absorbância contra concentração: ${Math.max(0, b.pontos.length - 1)} padrões lidos${alvo ? `, amostra em ${fmt(alvo.a!, 2)}` : ''}`);

  let svg: SVGSVGElement;
  let arrastando = $state(false);
  const mover = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    if (ajustar) b.moverPonta(((G.H - G.b - ((e.clientY - r.top) / r.height) * G.H) / (G.H - G.t - G.b)) * y1);
    else b.moverMarca(((((e.clientX - r.left) / r.width) * G.L - G.e) / (G.L - G.e - G.d)) * x1);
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
  <svg bind:this={svg} viewBox={`0 0 ${G.L} ${G.H}`} class:ativo={!!alca} class:vertical={ajustar} role="group" aria-label={resumo}
    onpointerdown={(e) => { if (!alca) return; svg.setPointerCapture(e.pointerId); arrastando = true; mover(e); }}
    onpointermove={(e) => arrastando && mover(e)}
    onpointerup={() => (arrastando = false)}
    onpointercancel={() => (arrastando = false)}>
    <rect class="faixa" x={x(5)} y={G.t} width={x(25) - x(5)} height={G.H - G.b - G.t} />
    <text class="marca" x={x(15)} y={G.t + 10} text-anchor="middle">{longe ? 'padrões' : 'faixa dos padrões'}</text>
    <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
    <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
    {#each mx as v}<text class="marca" x={x(v)} y={G.H - G.b + 13} text-anchor="middle">{v}</text>{/each}
    {#each my as v}<text class="marca" x={G.e - 5} y={y(v) + 4} text-anchor="end">{fmt(v, 1)}</text>{/each}
    <text class="marca" x={(G.e + G.L - G.d) / 2} y={G.H - 4} text-anchor="middle">µg/mL na cubeta</text>
    <text class="marca" x={4} y={11}>A em 595 nm</text>

    {#if ajustar || b.reta}
      <line class="reta" x1={x(0)} y1={y(naReta(0))} x2={x(25)} y2={y(naReta(25))} />
      {#if b.reta}<line class="alem" x1={x(25)} y1={y(naReta(25))} x2={x(Math.min(x1, (y1 - b.reta.a) / b.reta.b))} y2={y(Math.min(y1, naReta(x1)))} />{/if}
      {#each b.pontos as p}<line class="residuo" x1={x(p.c)} x2={x(p.c)} y1={y(p.a)} y2={y(naReta(p.c))} />{/each}
    {/if}
    {#each b.pontos as p}<circle class="ponto" cx={x(p.c)} cy={y(Math.max(0, p.a))} r="4" />{/each}
    {#if alvo}
      <line class="amostra" x1={G.e} x2={G.L - G.d} y1={y(alvo.a!)} y2={y(alvo.a!)} />
      <text class="marca forte" x={longe || !b.reta ? G.L - G.d : G.e + 4} y={y(alvo.a!) - 5} text-anchor={longe || !b.reta ? 'end' : 'start'}>{alvo.tipo === 'diluida' ? 'amostra diluída' : 'amostra'}</text>
    {/if}
    {#if b.resultado}<path class="reta" d={`M${x(b.resultado.c)},${y(naReta(b.resultado.c))} V${G.H - G.b}`} /><text class="nome" x={G.L - G.d} y={11} text-anchor="end">{fmt(b.resultado.c, 1)} µg/mL</text>{/if}
    {#if !b.pontos.length}<text class="marca" x={x(x1 / 2)} y={G.H / 2} text-anchor="middle">os pontos aparecem com a leitura</text>{/if}

    {#if alca}
      <g class="marcador" role="slider" tabindex="0" aria-label={alca.nome} aria-valuemin={alca.min} aria-valuemax={alca.max} aria-valuenow={alca.v} aria-valuetext={alca.falado} onkeydown={tecla}>
        {#if lerReta}<line x1={x(alca.x)} y1={y(alca.y)} x2={x(alca.x)} y2={G.H - G.b} />{/if}
        <circle cx={x(alca.x)} cy={y(Math.min(y1, alca.y))} r="8" />
        <text class="nome" x={G.L - G.d} y={11} text-anchor="end">{alca.texto}</text>
      </g>
    {/if}
  </svg>
  {#if alca}<button type="button" class="botao botao-principal" onclick={() => alca?.marcar()}>{alca.botao}</button>{/if}
</div>

<style>
  .grafico { display: grid; gap: var(--espaco-1); justify-items: start; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  svg.ativo { touch-action: none; cursor: ew-resize; user-select: none; -webkit-user-select: none; }
  svg.vertical { cursor: ns-resize; }
  .faixa { fill: var(--destaque-suave); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 11px; }
  .marca.forte { fill: var(--erro); }
  .nome { fill: var(--texto); font-family: var(--fonte-mono); font-size: 12px; font-weight: 600; }
  .reta { fill: none; stroke: var(--destaque); stroke-width: 2.4; }
  .alem { stroke: var(--destaque); stroke-width: 1.6; stroke-dasharray: 5 4; }
  .residuo { stroke: var(--aviso); stroke-width: 2.4; }
  .ponto { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.4; }
  .amostra { stroke: var(--erro); stroke-width: 1.6; stroke-dasharray: 2 4; }
  .marcador line { stroke: var(--texto); stroke-width: 1.6; }
  .marcador circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .marcador:focus, .marcador:focus-visible { outline: none !important; }
  .marcador:focus-visible circle { stroke: var(--destaque); stroke-width: 4; }
</style>
