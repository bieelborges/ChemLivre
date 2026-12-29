<script lang="ts">
  // FolhaCroma.svelte — a folha vista de frente: tocar nas marcas aplica, arrastar a régua mede e tocar num padrão identifica.
  import { fmt } from '../../../lab/formato';
  import { AA, FOLHA, frenteEm, xRaia } from '../../../lab/modelos/cromatografia-papel';
  import type { BancadaCroma } from '../../../lab/motor/cromatografia-aminoacidos.svelte';
  let { b, aoAplicar, aoRepetir }: { b: BancadaCroma; aoAplicar?: (i: number) => void; aoRepetir?: () => void } = $props();
  const E = 20, W = FOLHA.L * E, H = FOLHA.H * E, y = (cm: number) => (FOLHA.H - FOLHA.base - cm) * E;
  const nomes = [...AA.map((a) => a.sigla), '?'];
  const aplicando = $derived(b.riscado && !b.pronta && !b.grampo && b.modo !== 'demonstracao');
  const lendo = $derived(b.cor >= 1 && !b.lavada && b.modo !== 'demonstracao');
  const podeId = $derived(lendo && b.medidas[5] !== null && !b.acertou);
  const topo = $derived(Array.from({ length: 26 }, (_, i) => `${(i / 25) * W},${y(frenteEm((i / 25) * FOLHA.L, b.frente, b.toca))}`).join(' '));
  let svg: SVGSVGElement, ativo = false;
  const doPonteiro = (e: PointerEvent) => { const r = svg.getBoundingClientRect(); b.mover(Math.round((FOLHA.H - FOLHA.base - ((e.clientY - r.top) / r.height) * FOLHA.H) * 10) / 10); };
  const tecla = (e: KeyboardEvent) => {
    const d = ({ ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 1, PageDown: -1, Home: -20, End: 20 } as Record<string, number>)[e.key];
    if (d) { e.preventDefault(); b.mover(Math.round((b.regua + d) * 10) / 10); }
  };
</script>

<div class="folha-c">
  <p><strong>{!b.riscado ? 'A folha' : aplicando ? 'Toque em cada marca' : lendo && b.medidos < 6 ? 'Suba a régua' : podeId ? 'Quem é o “?”' : b.acertou ? `“?” é ${AA[b.quem].nome.toLowerCase()}` : 'A folha'}</strong>{#if lendo} · <span class="mono">{fmt(b.regua, 1)} cm</span>{/if}</p>
  <svg bind:this={svg} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Folha de papel. ${b.cor >= 1 ? nomes.map((n, i) => `${n}: ${b.rfDe(i) === null ? 'não medida' : fmt(b.rfDe(i)!, 2)}`).join('; ') : b.tirada ? 'Sem manchas visíveis.' : 'Ainda não correu.'}`}>
    <rect class="papel" width={W} height={H} rx="2" />
    {#if b.frente > 0}<polygon class="molhado" class:seco={b.seca} points={`0,${H} ${topo} ${W},${H}`} />{/if}
    {#if b.riscado}
      <line class="lapis" x1="0" x2={W} y1={y(0)} y2={y(0)} /><line class="lapis" x1="0" x2={W} y1={y(FOLHA.chegada)} y2={y(FOLHA.chegada)} />
      {#if b.tirada}<polyline class="frente" points={topo} />{/if}
      {#each nomes as n, i}
        {@const cx = xRaia(i) * E}
        <path class="lapis" d={`M${cx - 3.5} ${y(0) - 3.5}l7 7m-7 0l7 -7`} />
        {#if b.gotas[i] && !b.t}<circle class="gota" {cx} cy={y(0)} r="6" opacity={0.35 * b.gotas[i]} />{/if}
        <text x={cx} y={y(0) + 19} text-anchor="middle">{n}</text>
      {/each}
    {/if}
    {#each b.marcas as m}<ellipse class="mancha" cx={m.x * E} cy={y(m.y)} rx={m.rx * E} ry={m.ry * E} opacity={m.op} />{/each}
    {#each b.medidas as m, i}{#if m !== null}<text class="rf" x={xRaia(i) * E} y={y(m) - 13} text-anchor="middle">{fmt(b.rfDe(i)!, 2)}</text>{/if}{/each}
    {#if aplicando}
      {#each nomes as n, i}
        <rect class="alvo" x={xRaia(i) * E - 14} y={y(0) - 22} width="28" height="46" rx="6" role="button" tabindex="0" aria-label={`Aplicar ${n === '?' ? 'o desconhecido' : AA[i].nome}: ${b.gotas[i]} de 2 gotas`}
          onclick={() => aoAplicar?.(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aoAplicar?.(i); } }} />
      {/each}
    {/if}
    {#if lendo}
      <g class="regua" role="slider" tabindex="0" aria-label="Régua de leitura" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={10} aria-valuenow={b.regua} aria-valuetext={`${fmt(b.regua, 1)} centímetros`} onkeydown={tecla}
        onpointerdown={(e) => { ativo = true; (e.currentTarget as Element).setPointerCapture(e.pointerId); doPonteiro(e); }} onpointermove={(e) => ativo && doPonteiro(e)} onpointerup={() => (ativo = false)} onpointercancel={() => (ativo = false)}>
        <rect class="pega" x="0" y={y(b.regua) - 14} width={W} height="28" /><line x1="0" x2={W} y1={y(b.regua)} y2={y(b.regua)} /><rect class="cabo" x={W - 20} y={y(b.regua) - 9} width="18" height="18" rx="4" />
      </g>
    {/if}
  </svg>
  {#if aplicando && b.gotas.every((g) => g > 0)}<button type="button" class="botao botao-principal" onclick={() => aoRepetir?.()}>Segunda gota em todas</button>{/if}
  {#if podeId}<div class="ops" role="group" aria-label="Identificar o desconhecido">{#each AA as a}<button type="button" class="mini" onclick={() => b.identificar(a.id)}>{a.nome}</button>{/each}</div>{/if}
</div>

<style>
  .folha-c { display: grid; gap: var(--espaco-1); }
  .folha-c p { margin: 0; }
  svg { display: block; width: 100%; max-width: 17rem; margin-inline: auto; height: auto; touch-action: pan-x; }
  .papel { fill: #fbfaf5; stroke: var(--borda); }
  .molhado { fill: #d4deea; }
  .molhado.seco { fill: #f1efe6; }
  .lapis { stroke: #59626e; stroke-width: 1.2; fill: none; }
  .frente { fill: none; stroke: #3a434f; stroke-width: 1.4; stroke-dasharray: 5 4; }
  .gota { fill: #5f9cc6; }
  .mancha { fill: #6a1f9c; }
  text { font-family: var(--fonte-texto); font-size: 11px; font-weight: 700; fill: #2b313a; }
  .rf { font-size: 11px; fill: #14408f; }
  .alvo { fill: #1d5fd6; fill-opacity: 0.1; stroke: #1d5fd6; stroke-dasharray: 3 3; cursor: pointer; }
  .regua { cursor: ns-resize; touch-action: none; }
  .regua line { stroke: #1d5fd6; stroke-width: 2.5; }
  .pega { fill: transparent; }
  .cabo { fill: #1d5fd6; }
  .ops { display: flex; flex-wrap: wrap; gap: 4px; }
</style>
