<script lang="ts">
  // Cena 3: prótons, nêutrons e elétrons saem dos potes para o átomo e voltam. O símbolo se escreve sozinho.
  import './estilo.css';
  import { elementoPorZ, situacaoNuclideo } from '../../lib/quimica-geral-05-modelos-atomicos';
  import { noSvg, seta } from './gesto';
  let { descricao }: { descricao: string } = $props();

  type Tipo = 'p' | 'n' | 'e';
  const MAX: Record<Tipo, number> = { p: 10, n: 12, e: 10 };
  const POTES: { t: Tipo; nome: string; y: number }[] = [{ t: 'p', nome: 'prótons', y: 52 }, { t: 'n', nome: 'nêutrons', y: 142 }, { t: 'e', nome: 'elétrons', y: 232 }];
  const CX = 226, CY = 150, RA = 104;
  let q = $state<Record<Tipo, number>>({ p: 6, n: 6, e: 6 });
  let preso = $state<{ t: Tipo; x: number; y: number; deDentro: boolean } | null>(null);
  let ultimo = $state('');
  let svg: SVGSVGElement | undefined = $state();

  const el = $derived(elementoPorZ(q.p));
  const A = $derived(q.p + q.n);
  const carga = $derived(q.p - q.e);
  const cargaTxt = $derived(carga === 0 ? '' : `${Math.abs(carga) > 1 ? Math.abs(carga) : ''}${carga > 0 ? '+' : '−'}`);
  const sit = $derived(situacaoNuclideo(q.p, q.n));
  // núcleons intercalados, em espiral compacta
  const nucleons = $derived.by(() => {
    const lista: Tipo[] = []; let p = q.p, n = q.n;
    while (p + n > 0) { if (p > 0 && (p >= n || n === 0)) { lista.push('p'); p--; } else { lista.push('n'); n--; } }
    return lista.map((t, k) => { const r = 8.2 * Math.sqrt(k + 0.5), a = k * 2.39996; return { t, x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r }; });
  });
  const nuvem = $derived(Array.from({ length: q.e }, (_, k) => { const dentro = k < 2, a = dentro ? k * Math.PI + 0.6 : ((k - 2) * Math.PI) / 4 + 0.2, r = dentro ? 58 : 88; return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r }; }));

  const NOME: Record<Tipo, string> = { p: 'próton', n: 'nêutron', e: 'elétron' };
  function muda(t: Tipo, d: number) {
    const v = q[t] + d;
    if (v < 0) return;
    if (v > MAX[t]) { ultimo = 'Esta mesa vai só até o neônio (Z = 10).'; return; }
    q[t] = v;
    ultimo = t === 'p' ? 'Mudou o próton: é outro elemento.' : t === 'n' ? 'Mudou o nêutron: mesmo elemento, outro isótopo.' : 'Mudou o elétron: mesmo átomo, outra carga.';
  }
  function pegar(t: Tipo, deDentro: boolean, e: PointerEvent) {
    if (!svg || (deDentro && !q[t])) return;
    svg.setPointerCapture(e.pointerId); e.preventDefault();
    const s = noSvg(svg, e);
    preso = { t, ...s, deDentro };
    if (deDentro) q[t]--;
  }
  function mover(e: PointerEvent) { if (preso && svg) { const s = noSvg(svg, e); preso.x = s.x; preso.y = s.y; } }
  function soltar() {
    if (!preso) return;
    const dentro = Math.hypot(preso.x - CX, preso.y - CY) < RA + 12, { t, deDentro } = preso;
    preso = null;
    if (deDentro) { q[t]++; if (!dentro) muda(t, -1); } else if (dentro) muda(t, 1);
  }
</script>

{#snippet bola(t: Tipo, x: number, y: number, r: number)}
  <circle cx={x} cy={y} {r} class="b-{t}" />
  {#if t !== 'n'}<path d={`M ${x - r * 0.45} ${y} h ${r * 0.9}${t === 'p' ? ` M ${x} ${y - r * 0.45} v ${r * 0.9}` : ''}`} class="sinal" />{/if}
{/snippet}

<section role="group" class="bloco qg5" aria-label="Montar um núcleo">
  <svg bind:this={svg} viewBox="0 0 400 300" class="cena-svg" role="group" aria-label={descricao} onpointermove={mover} onpointerup={soltar} onpointercancel={soltar}>
    <circle cx={CX} cy={CY} r={RA} class="regiao" class:alvo={preso !== null} />
    {#each nuvem as e, k (k)}{@render bola('e', e.x, e.y, 5)}{/each}
    {#each nucleons as n, k (k)}{@render bola(n.t, n.x, n.y, 7.5)}{/each}

    {#each POTES as p (p.t)}
      <path d={`M 14 ${p.y - 22} v 34 q 0 8 8 8 h 52 q 8 0 8 -8 v -34`} class="pote" />
      {#each [[30, 8], [48, 9], [66, 8], [39, -5], [57, -5]] as [x, y], k (k)}{@render bola(p.t, x, p.y + y, p.t === 'e' ? 5 : 7.5)}{/each}
      <text x="48" y={p.y + 36} text-anchor="middle" class="rot">{p.nome}: {q[p.t]}</text>
    {/each}

    <!-- símbolo que se escreve sozinho -->
    <g transform="translate(364 58)">
      <text x="-14" y="-12" text-anchor="end" class="ind">{A}</text>
      <text x="-14" y="14" text-anchor="end" class="ind">{q.p}</text>
      <text x="-11" y="8" class="simb">{el?.simbolo ?? '?'}</text>
      <text x={el && el.simbolo.length > 1 ? 24 : 13} y="-12" class="ind">{cargaTxt}</text>
    </g>
    <text x="396" y="98" text-anchor="end" class="rot-b">{el?.nome.toLocaleLowerCase('pt-BR') ?? 'sem prótons'}</text>

    {#if preso}{@render bola(preso.t, preso.x, preso.y, preso.t === 'e' ? 7 : 10)}{/if}

    <!-- toque: tirar do átomo (elétrons na região de fora, núcleons no centro) e pôr a partir dos potes -->
    {#each nuvem as e, k (k)}<circle cx={e.x} cy={e.y} r="17" class="toque" role="presentation" onpointerdown={(ev) => pegar('e', true, ev)} />{/each}
    {#each nucleons as n, k (k)}<circle cx={n.x} cy={n.y} r="8" class="toque" role="presentation" onpointerdown={(ev) => pegar(n.t, true, ev)} />{/each}
    {#each POTES as p (p.t)}
      <rect x="8" y={p.y - 32} width="80" height="56" class="toque" role="slider" tabindex="0" aria-label={`Pote de ${p.nome}: seta para cima põe no átomo, para baixo tira`} aria-valuemin={0} aria-valuemax={MAX[p.t]} aria-valuenow={q[p.t]} aria-valuetext={`${q[p.t]} no átomo`}
        onpointerdown={(e) => pegar(p.t, false, e)} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); muda(p.t, d); } }} />
    {/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {ultimo || 'Arraste partículas dos potes para o átomo, ou do átomo para fora.'}
    {#if el}
      {el.nome}-{A}{carga === 0 ? ', neutro' : carga > 0 ? `, íon positivo (${cargaTxt})` : `, íon negativo (${cargaTxt})`}.
      {sit === 'natural' ? 'Este núcleo existe na natureza.' : 'Este núcleo não está na lista dos que têm abundância natural: ou é instável, ou não se forma.'}
    {/if}
  </p>
</section>

<style>
  .regiao { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 4; }
  .regiao.alvo { stroke: var(--destaque); stroke-width: 2.5; }
  .pote { fill: none; stroke: var(--texto); stroke-width: 2; }
  .b-p { fill: var(--erro); stroke: var(--superficie); stroke-width: 0.8; pointer-events: none; }
  .b-n { fill: var(--texto-secundario); stroke: var(--superficie); stroke-width: 0.8; pointer-events: none; }
  .b-e { fill: var(--quimiometria); stroke: var(--superficie); stroke-width: 0.8; pointer-events: none; }
  .sinal { stroke: var(--superficie); stroke-width: 1.5; pointer-events: none; }
  .simb { font-size: 34px; font-weight: 700; fill: var(--texto); }
  .ind { font-size: 15px; font-weight: 600; fill: var(--texto); }
</style>
