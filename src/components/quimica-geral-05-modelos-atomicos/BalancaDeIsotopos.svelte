<script lang="ts">
  // Cena 4: cem átomos no prato. A divisa entre leves e pesados é arrastada até o ponteiro marcar a massa da tabela.
  import './estilo.css';
  import { elemento, isotoposDe, massaMedia } from '../../lib/quimica-geral-05-modelos-atomicos';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { lim, noSvg, seta } from './gesto';
  let { descricao }: { descricao: string } = $props();

  let qual = $state<'Cl' | 'Cu'>('Cl');
  let leves = $state<Record<'Cl' | 'Cu', number>>({ Cl: 50, Cu: 50 });
  let presa = $state(false);
  let svg: SVGSVGElement | undefined = $state();
  const iso = $derived(isotoposDe(qual));
  const alvo = $derived(elemento(qual).massa_atomica);
  const nL = $derived(leves[qual]);
  const media = $derived(massaMedia([{ ...iso[0], abundancia_pct: nL }, { ...iso[1], abundancia_pct: 100 - nL }]));
  const achou = $derived(Math.abs(media - alvo) < 0.0105);

  const COLS = 20, X0 = 40, DX = 16, Y0 = 34, DY = 17;
  const pos = (k: number) => ({ x: X0 + 8 + Math.floor(k / 5) * DX, y: Y0 + (k % 5) * DY });
  const xDiv = $derived(X0 + (nL / 100) * COLS * DX);
  // a divisa contorna as bolinhas: a coluna incompleta faz um degrau
  const cerca = $derived.by(() => { const c = Math.floor(nL / 5), r = nL % 5, xa = X0 + (c + (r ? 1 : 0)) * DX, xb = X0 + c * DX, y = Y0 + r * DY - DY / 2; return `M ${xa} 24 V ${r ? y : 24} H ${xb} V 120`; });
  // mostrador semicircular: de A leve a A pesado
  const MX = 200, MY = 268, RM = 74;
  const ang = (m: number) => Math.PI * (1 - (m - iso[0].massa_u) / (iso[1].massa_u - iso[0].massa_u));
  const pm = (m: number, r: number) => ({ x: MX + Math.cos(ang(m)) * r, y: MY - Math.sin(ang(m)) * r });
  const mover = (e: PointerEvent) => { if (presa && svg) leves[qual] = Math.round(lim((noSvg(svg, e).x - X0) / (COLS * DX), 0, 1) * 100); };
</script>

<section role="group" class="bloco qg5" aria-label="Balança de isótopos">
  <svg bind:this={svg} viewBox="0 0 400 306" class="cena-svg" role="group" aria-label={descricao} onpointermove={mover} onpointerup={() => (presa = false)} onpointercancel={() => (presa = false)}>
    <!-- prato com cem átomos -->
    {#each Array(100) as _, k (k)}
      {@const p = pos(k)}
      <circle cx={p.x} cy={p.y} r={k < nL ? 6 : 7.4} class={k < nL ? 'leve' : 'pesado'} />
    {/each}
    <path d="M 28 122 H 372 L 356 134 H 44 Z" class="prato" />
    <path d="M 200 134 V 184" class="haste" />
    <text x={X0} y="18" class="rot-b">{nL} átomos de {qual}-{iso[0].A}</text>
    <text x={X0 + COLS * DX} y="18" text-anchor="end" class="rot-b">{100 - nL} de {qual}-{iso[1].A}</text>
    <path d={cerca} class="divisa" />
    <circle cx={xDiv} cy="70" r="9" class="alca" /><path d={`M ${xDiv - 3} 66 l -3 4 l 3 4 M ${xDiv + 3} 66 l 3 4 l -3 4`} class="setas" />

    <!-- mostrador -->
    <path d={`M ${MX - RM - 14} ${MY + 14} V ${MY} A ${RM + 14} ${RM + 14} 0 0 1 ${MX + RM + 14} ${MY} V ${MY + 14} Z`} class="caixa" />
    {#each Array(21) as _, k (k)}
      {@const m = iso[0].massa_u + ((iso[1].massa_u - iso[0].massa_u) * k) / 20}
      <line x1={pm(m, RM).x} y1={pm(m, RM).y} x2={pm(m, RM - (k % 5 ? 5 : 10)).x} y2={pm(m, RM - (k % 5 ? 5 : 10)).y} class="risco" />
    {/each}
    <path d={`M ${pm(alvo, RM + 2).x} ${pm(alvo, RM + 2).y} L ${pm(alvo + 0.03, RM + 13).x} ${pm(alvo + 0.03, RM + 13).y} L ${pm(alvo - 0.03, RM + 13).x} ${pm(alvo - 0.03, RM + 13).y} Z`} class="meta" />
    <line x1={MX} y1={MY} x2={pm(media, RM - 12).x} y2={pm(media, RM - 12).y} class="ponteiro" class:certo={achou} />
    <circle cx={MX} cy={MY} r="5" class="eixo-c" />
    <text x={MX} y={MY + 32} text-anchor="middle" class="rot-b">{fmt(media, 2)} u</text>
    <text x={MX - RM - 20} y={MY + 10} text-anchor="end" class="rot">{fmt(iso[0].massa_u, 2)}</text>
    <text x={MX + RM + 20} y={MY + 10} class="rot">{fmt(iso[1].massa_u, 2)}</text>

    <!-- frascos: trocar de elemento -->
    {#each ['Cl', 'Cu'] as const as s, k (s)}
      {@const x = k ? 372 : 28}
      <g class="frasco" class:usado={qual === s} transform={`translate(${x} 196)`}>
        <path d="M -8 -24 h 16 v 10 q 12 4 12 14 v 24 q 0 5 -5 5 h -30 q -5 0 -5 -5 v -24 q 0 -10 12 -14 z" />
        <text x="0" y="14" text-anchor="middle" class="rot-b">{s}</text>
      </g>
      <rect x={x - 27} y="166" width="54" height="66" class="toque frasco-t" role="button" tabindex="0" aria-pressed={qual === s} aria-label={`Frasco de ${elemento(s).nome.toLocaleLowerCase('pt-BR')}`} onclick={() => (qual = s)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); qual = s; } }} />
    {/each}
    <rect x={xDiv - 26} y="22" width="52" height="100" class="toque divisa-t" role="slider" tabindex="0" aria-label="Divisa entre os dois isótopos (setas)" aria-valuemin={0} aria-valuemax={100} aria-valuenow={nL} aria-valuetext={`${nL} leves e ${100 - nL} pesados, média ${fmt(media, 2)} u`}
      onpointerdown={(e) => { presa = true; svg?.setPointerCapture(e.pointerId); e.preventDefault(); mover(e); }} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); leves[qual] = lim(nL + d, 0, 100); } }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if achou}Encaixou. Na natureza, {fmt(iso[0].abundancia_pct, 2)} % dos átomos são {qual}-{iso[0].A} e {fmt(iso[1].abundancia_pct, 2)} % são {qual}-{iso[1].A}. A média ponderada dá {fmt(alvo, 3)} u, a massa da tabela. Nenhum átomo tem essa massa.
    {:else}Arraste a divisa até o ponteiro alcançar a marca azul, que é a massa da tabela: {fmt(alvo, 3)} u. {nL === 50 ? 'Meio a meio não serve.' : media > alvo ? 'Ainda está pesado: faltam átomos leves.' : 'Ficou leve: faltam átomos pesados.'}{/if}
  </p>
</section>

<style>
  .leve { fill: var(--solidos); }
  .pesado { fill: var(--coordenacao); }
  .prato { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; }
  .haste { stroke: var(--texto); stroke-width: 5; }
  .divisa { fill: none; stroke: var(--destaque); stroke-width: 2; }
  .setas { fill: none; stroke: var(--superficie); stroke-width: 1.6; pointer-events: none; }
  .caixa { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .risco { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .meta { fill: var(--destaque); }
  .ponteiro { stroke: var(--erro); stroke-width: 2.5; stroke-linecap: round; }
  .ponteiro.certo { stroke: var(--destaque); stroke-width: 4; }
  .eixo-c { fill: var(--texto); }
  .frasco path { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; }
  .frasco.usado path { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2.5; }
  .frasco-t { cursor: pointer; }
  .divisa-t { cursor: ew-resize; }
</style>
