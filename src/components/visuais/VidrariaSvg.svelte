<svelte:options namespace="svg" />

<script lang="ts">
  // Vidraria do Registro A (ESTILO_ILUSTRACAO.md, seção 2) para usar dentro de qualquer <svg>.
  // (x, y) é o pé da peça no eixo; `volume` em mL (na bureta, o volume lido). O conteúdo extra (`children`)
  // usa as coordenadas do desenho original (src/lib/vidraria-svg.ts) e fica recortado pelo vidro.
  import type { Snippet } from 'svelte';
  import { MARCAS, PECAS, meiaLargura, yDoVolume, type TipoVidraria } from '../../lib/vidraria-svg';

  let {
    tipo, x, y, escala = 1, volume, cor = 'var(--area)', opacidade = 0.75, marcas = true, numeros = false, fonte = 9,
    numerosEsquerda = false, rolha = false, destaque = false, children,
  }: {
    tipo: TipoVidraria; x: number; y: number; escala?: number; volume?: number; cor?: string; opacidade?: number;
    marcas?: boolean; numeros?: boolean; fonte?: number; numerosEsquerda?: boolean; rolha?: boolean; destaque?: boolean; children?: Snippet;
  } = $props();

  const uid = $props.id();
  const p = $derived(PECAS[tipo]);
  const yLiq = $derived(volume === undefined ? null : yDoVolume(tipo, volume));
  const rx = $derived(yLiq === null ? 0 : meiaLargura(tipo, yLiq));
  const ry = $derived(Math.min(7.5, rx * 0.16 + 1));
  const escalaVol = $derived(marcas ? MARCAS[tipo] : undefined);
  const lado = $derived(numerosEsquerda ? -1 : 1);
</script>

<g transform={`translate(${x} ${y}) scale(${escala}) translate(${-p.eixo} ${-p.base})`} class="vidraria" class:destaque>
  <defs><clipPath id={`${uid}-v`}><path d={p.contorno} /></clipPath></defs>
  {#if tipo === 'proveta'}<path d="M184 344 L204 336 L276 336 L296 344 L288 353 L192 353 Z" class="pe contorno" />{/if}
  <path d={p.contorno} class="corpo" />
  <g clip-path={`url(#${uid}-v)`}>
    {#if yLiq !== null && yLiq < p.base - 0.5}
      <rect x={p.eixo - 120} y={yLiq} width="240" height={p.base - yLiq} fill={cor} fill-opacity={opacidade} />
      <ellipse cx={p.eixo} cy={yLiq} {rx} {ry} class="menisco" style={`stroke:${cor}`} />
    {/if}
    {#if tipo === 'funil'}
      <path d="M146 118 L159 122 L172 117 L185 122 L198 117 L210 122 L222 117 L235 122 L248 117 L261 122 L274 118 L210 228.8 Z" class="papel" />
      <path d="M172 118 L210 226 M198 118 L210 226 M222 118 L210 226 M248 118 L210 226" class="vinco" />
    {/if}
    {@render children?.()}
  </g>
  <path d={p.reflexo} class="reflexo" />
  {#if escalaVol}
    {#each escalaVol.volumes as v (v)}
      {@const ym = yDoVolume(tipo, v)}
      {@const borda = p.eixo + lado * meiaLargura(tipo, ym)}
      {@const longa = v % escalaVol.numerar === 0}
      <line x1={borda} x2={borda - lado * Math.min(longa ? 16 : 10, meiaLargura(tipo, ym))} y1={ym} y2={ym} class="grad" />
      {#if numeros && longa}
        <text x={borda + lado * (5 / escala)} y={ym + (fonte * 0.35) / escala} text-anchor={numerosEsquerda ? 'end' : 'start'} style={`font-size:${fonte / escala}px`} class="num">{v}</text>
      {/if}
    {/each}
  {/if}
  {#if tipo === 'balao'}<line x1="203" x2="237" y1="168" y2="168" class="afericao" />{/if}
  {#if tipo === 'pipeta'}<line x1="166" x2="186" y1="136" y2="136" class="afericao" />{/if}
  <path d={p.contorno} class="contorno" />
  {#if tipo === 'balao' && rolha}<path d="M200 94 L240 94 L236 106 L230 106 L229 124 L211 124 L210 106 L204 106 Z" class="solida contorno" />{/if}
  {#if tipo === 'funil-separacao'}
    <path d="M192 86 L232 86 L228 96 L221 96 L220 120 L204 120 L203 96 L196 96 Z" class="solida contorno" />
    <rect x="195" y="286" width="34" height="14" rx="3" class="solida contorno" />
    <rect x="183" y="279" width="11" height="28" rx="4" class="manipulo contorno" />
  {/if}
  {#if tipo === 'bureta'}
    <rect x="169" y="306" width="34" height="13" rx="3" class="solida contorno" />
    <rect x="203" y="298" width="11" height="29" rx="4" class="manipulo contorno" />
  {/if}
</g>

<style>
  .corpo { fill: var(--destaque-suave); fill-opacity: 0.35; }
  .pe { fill: var(--destaque-suave); }
  .solida { fill: var(--superficie); }
  .manipulo { fill: var(--destaque); }
  .contorno { stroke: var(--texto); stroke-width: 2px; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .contorno:not(.pe):not(.solida):not(.manipulo) { fill: none; }
  .destaque .contorno { stroke: var(--area); stroke-width: 3px; }
  .menisco { fill: var(--superficie); fill-opacity: 0.45; stroke-width: 1.2px; vector-effect: non-scaling-stroke; }
  .reflexo { fill: var(--superficie); fill-opacity: 0.4; }
  .papel { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1px; vector-effect: non-scaling-stroke; }
  .vinco { fill: none; stroke: var(--borda); stroke-width: 1px; vector-effect: non-scaling-stroke; }
  .grad { stroke: var(--texto-secundario); stroke-width: 1px; vector-effect: non-scaling-stroke; }
  .afericao { stroke: var(--texto); stroke-width: 2px; vector-effect: non-scaling-stroke; }
  .num { font-family: var(--fonte-mono); fill: var(--texto-secundario); }
</style>
