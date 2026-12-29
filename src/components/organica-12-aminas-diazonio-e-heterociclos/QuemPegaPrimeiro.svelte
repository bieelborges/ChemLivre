<script lang="ts">
  // Âncora: quatro nitrogênios numa água que vai ficando ácida. O par mais livre pega o H⁺ primeiro.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, protonada } from '../../lib/organica-12-aminas-diazonio-e-heterociclos';
  let { descricao }: { descricao: string } = $props();
  const B = dados.basicidade.lista, C = [{ x: 96, y: 70 }, { x: 262, y: 70 }, { x: 96, y: 186 }, { x: 262, y: 186 }], PQ: Record<string, string> = { metilamina: 'par solto, para fora', piridina: 'par fora do anel, mais preso', anilina: 'par vaza para o anel', pirrol: 'par é parte do anel' };
  let pH = $state(13), mexeu = $state(false);
  const X = (p: number) => 40 + ((14 - p) / 14) * 280, com = $derived(B.map((b) => protonada(pH, b.pKa))), n = $derived(com.filter((f) => f > 0.5).length), ult = $derived(n ? B[n - 1] : null);
  const poe = (p: number) => { pH = lim(Math.round(p * 2) / 2, 0, 14); mexeu = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quem pega o H⁺ primeiro">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each B as b, i (b.id)}{@const c = C[i]}{@const f = com[i]}<rect x={c.x - 78} y={c.y - 56} width="156" height="108" rx="12" class="card" class:sim={f > 0.5} /><g transform={`translate(${c.x} ${c.y})`}>
        {#if b.id === 'metilamina'}<path d="M -46 14 L -14 -2" class="lig" /><text x="-54" y="22" text-anchor="middle" class="simb">H₃C</text><ellipse cx="2" cy="-22" rx="9" ry="16" class="par" /><circle cx="0" cy="0" r="14" class="n" /><text y="5" text-anchor="middle" class="bola-t">N</text><text x="26" y="14" class="simb">H₂</text>
        {:else if b.id === 'piridina'}<path d="M 0 -22 L 24 -8 V 18 L 0 32 L -24 18 V -8 Z M 0 24 L -17 14 M -17 -4 L -2 -13 M 18 -4 V 14" class="lig" /><ellipse cx="0" cy="-42" rx="7" ry="11" class="par" /><circle cx="0" cy="-22" r="12" class="n" /><text y="-17" text-anchor="middle" class="bola-t">N</text>
        {:else if b.id === 'anilina'}<path d="M -4 -2 L 18 -14 L 40 -2 V 22 L 18 34 L -4 22 Z M 1 1 L 18 -8 M 35 2 V 18 M 18 28 L 1 19" class="lig" /><path d="M -32 -18 L -4 -2" class="lig" /><path d="M -38 -30 Q 0 -30 18 8" class="vaza" /><circle cx="-34" cy="-18" r="12" class="n" /><text x="-34" y="-13" text-anchor="middle" class="bola-t">N</text><text x="-52" y="4" text-anchor="middle" class="simb">H₂</text>
        {:else}<path d="M 0 -20 L 25 -2 L 16 28 H -16 L -25 -2 Z M -13 22 L -19 2 M 13 22 L 19 2" class="lig" /><circle cx="0" cy="8" r="10" class="par" /><circle cx="0" cy="-20" r="12" class="n" /><text y="-15" text-anchor="middle" class="bola-t">N</text><text x="15" y="-28" class="simb">H</text>{/if}
        {#if f > 0.5}{@const h = [[0, -42], [0, -46], [-34, -40], [-24, -36]][i]}<circle cx={h[0]} cy={h[1]} r="11" class="hh" /><text x={h[0]} y={h[1] + 4} text-anchor="middle" class="bola-t">H⁺</text>{/if}</g><text x={c.x} y={c.y + 47} text-anchor="middle" class="rot-b">{b.id}</text>{/each}
    <path d="M 40 278 H 320" class="eixo" /><text x="40" y="312" text-anchor="middle" class="rot">pH 14</text><text x="320" y="312" text-anchor="middle" class="rot">pH 0</text><circle cx={X(pH)} cy="278" r="17" class="bot" /><text x={X(pH)} y="283" text-anchor="middle" class="bt">{String(pH).replace('.', ',')}</text><Alca x={X(pH)} y={278} rotulo="Acidez da água" min={0} max={28} valor={Math.round((14 - pH) * 2)} texto={`pH ${String(pH).replace('.', ',')}`} aomover={(p) => poe(14 - ((p.x - 40) / 280) * 14)} aoseta={(d) => poe(pH - d * 0.5)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n === 4}Até o pirrol cedeu, em pH abaixo de 0,4, e estragou o próprio anel para isso. Do primeiro ao último, dez unidades de pH.
    {:else if ult}pH {String(pH).replace('.', ',')}: {ult.id} com H⁺ na maioria ({PQ[ult.id]}). {pH <= 8 && n === 1 ? 'No corpo, a pH 7,3, é assim que as aminas simples estão.' : ''} {n < 4 ? 'Quem será a próxima?' : ''}
    {:else if mexeu}pH {String(pH).replace('.', ',')}: todas com o par livre. Acidifique mais.
    {:else}As manchas mostram o par de elétrons de cada nitrogênio. Aposte a ordem e vá acidificando a água.{/if}
  </p>
</section>

<style>
  .card { fill: none; stroke: var(--borda); stroke-width: 1.6; } .card.sim { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; } .n { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.4; } .par { fill: var(--redox); fill-opacity: 0.45; } .vaza { fill: none; stroke: var(--redox); stroke-opacity: 0.45; stroke-width: 15; stroke-linecap: round; } .hh { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .bot { fill: var(--destaque); } .bt { font-size: 12px; font-weight: 800; fill: var(--superficie); }
</style>
