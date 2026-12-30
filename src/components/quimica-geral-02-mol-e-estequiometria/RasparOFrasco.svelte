<script lang="ts">
  // Cena 6: 17,0 g de nitrato de prata viram AgCl. A pureza da amostra muda o teórico; a espátula decide quanto chega à balança.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { noSvg, lim, seta } from '../figura-viva/gesto';
  import { REACOES, massaMolarDe } from '../../lib/quimica-geral-02-mol-e-estequiometria';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const r = REACOES.find((q) => q.id === 'cloreto-de-prata')!, MA = massaMolarDe(r.reagentes[0]!.formula), MB = massaMolarDe(r.produtos[0]!.formula), AM = 17, N = 50, PERDIDO = 3;
  let pureza = $state(1), levou = $state<number[]>([]), esp = $state({ x: 214, y: 86 }), preso = false;
  const puro = $derived((AM / MA) * MB), teorico = $derived(puro * pureza), obtido = $derived((teorico * levou.length) / N);
  // grãos no fundo e nas paredes; os últimos ficam no canto, fora do alcance
  const G = Array.from({ length: N }, (_, i) => { if (i >= N - PERDIDO) return { x: 159 + (i % 3) * 4, y: 226 - (i % 2) * 4 }; if (i < 32) return { x: 172 + sorte(i, 11) * 88, y: 224 - sorte(i, 12) ** 2 * 26 }; const s = i % 2; return { x: s ? 268 - sorte(i, 4) * 5 : 161 + sorte(i, 4) * 5, y: 130 + sorte(i, 5) * 74 }; });
  function raspar(x: number, y: number) { esp = { x: lim(x, 166, 264), y: lim(y, 96, 220) }; const n = G.map((g, i) => i).filter((i) => i < N - PERDIDO && !levou.includes(i) && Math.hypot(G[i]!.x - esp.x, G[i]!.y - esp.y) < 11); if (n.length) levou = [...levou, ...n]; }
  const pilha = (j: number) => { let l = 0, c = 13, r0 = j; while (r0 >= c) { r0 -= c; l++; c = Math.max(3, c - 2); } return { x: 334 - (c - 1) * 3.4 + r0 * 6.8, y: 222 - l * 6.4 }; };
  const amostra = Array.from({ length: 40 }, (_, i) => ({ x: 30 + (i % 8) * 9 + (Math.floor(i / 8) % 2) * 4, y: 218 - Math.floor(i / 8) * 9 }));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Raspar o frasco">
  <svg viewBox="0 0 400 322" class="cena-svg" role="group" aria-label={descricao}>
    <!-- amostra pesada -->
    <text x="64" y="110" text-anchor="middle" class="rot">amostra: 17,0 g</text><rect x="16" y="228" width="98" height="8" rx="3" class="pratoB" />{#each amostra as g, i (i)}<circle cx={g.x} cy={g.y} r="4.600" class={i / 40 < pureza - 0.001 ? 'ag' : 'areia'} />{/each}
    <path d="M 24 262 H 104" class="trilho" /><circle cx={24 + ((pureza - 0.8) / 0.2) * 80} cy="262" r="11" class="alca" /><text x="64" y="290" text-anchor="middle" class="rot-b">pureza {fmt(pureza * 100, 0)} %</text>
    <Alca x={24 + ((pureza - 0.8) / 0.2) * 80} y={262} rotulo="Pureza do nitrato de prata" min={80} max={100} valor={Math.round(pureza * 100)} texto={`${Math.round(pureza * 100)} por cento`} cursor="ew-resize" aomover={(q) => (pureza = Math.round(lim(0.8 + ((q.x - 24) / 80) * 0.2, 0.8, 1) * 40) / 40)} aoseta={(d) => (pureza = lim(pureza + d * 0.025, 0.8, 1))} />
    <path d="M 122 170 H 146 m -8 -5 l 8 5 l -8 5" class="fluxo" />
    <!-- béquer com o precipitado -->
    <path d="M 153 118 V 228 H 277 V 118 Z" class="liq" />{#each G as g, i (i)}{#if !levou.includes(i)}<circle cx={g.x} cy={g.y} r="4" class="grao" />{/if}{/each}
    <path d="M 146 84 Q 152 86 152 94 V 222 Q 152 230 160 230 H 270 Q 278 230 278 222 V 94 Q 278 86 284 84" class="vidro-c" /><text x="215" y="250" text-anchor="middle" class="rot">AgCl no béquer</text>
    <g transform={`translate(${esp.x} ${esp.y})`} style="pointer-events: none"><path d="M 6 -6 L 34 -66" class="cabo" /><path d="M -9 -2 Q -10 8 0 9 Q 11 7 11 -3 L 7 -9 Z" class="lam" /></g>
    <!-- balança -->
    <rect x="286" y="228" width="98" height="8" rx="3" class="pratoB" /><path d="M 294 236 H 376 L 382 264 H 288 Z" class="corpo" /><text x="335" y="256" text-anchor="middle" class="simb">{fmt(obtido, 1)} g</text>{#each levou as _, j (j)}{@const p = pilha(j)}<circle cx={p.x} cy={p.y} r="4" class="grao" />{/each}
    <!-- régua de rendimento -->
    <path d="M 384 210 V 100" class="trilho fino" /><path d={`M 384 210 V ${210 - pureza * 110}`} class="teo" /><path d={`M 384 210 V ${210 - pureza * 110 * (levou.length / N)}`} class="obt" /><path d={`M 376 ${210 - pureza * 110} h 16`} class="eixo" /><text x="372" y={214 - pureza * 110} text-anchor="end" class="rot">teórico {fmt(teorico, 1)} g</text>
    <text x="215" y="302" text-anchor="middle" class="simb">rendimento: {fmt((levou.length / N) * 100, 0)} %</text>
    <rect x="152" y="60" width="126" height="170" class="toque" style="cursor:grab" role="slider" tabindex="0" aria-label="Espátula: raspe o AgCl do béquer" aria-valuemin={0} aria-valuemax={100} aria-valuenow={levou.length * 2} aria-valuetext={`${fmt(obtido, 1)} gramas na balança`}
      onpointerdown={(e) => { const el = e.currentTarget as SVGElement; el.setPointerCapture(e.pointerId); preso = true; const q = noSvg(el.ownerSVGElement!, e); raspar(q.x, q.y); e.preventDefault(); }} onpointermove={(e) => { if (preso) { const q = noSvg((e.currentTarget as SVGElement).ownerSVGElement!, e); raspar(q.x, q.y); } }} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}
      onkeydown={(e) => { if (seta(e) || e.key === 'Enter') { e.preventDefault(); const i = G.findIndex((_, j) => j < N - PERDIDO && !levou.includes(j)); if (i >= 0) raspar(G[i]!.x, G[i]!.y); } }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !levou.length && pureza === 1}Todo o cloreto de prata já se formou: no máximo {fmt(teorico, 1)} g. Raspe o béquer com a espátula e leve o que conseguir à balança.
    {:else if levou.length >= N - PERDIDO}Chegaram {fmt(obtido, 1)} g de {fmt(teorico, 1)} g possíveis. O que ficou no canto a espátula não alcança: rendimento de 100 % quase nunca acontece. {pureza === 1 ? 'Agora diminua a pureza da amostra.' : ''}
    {:else if pureza < 1}Só {fmt(AM * pureza, 1)} g da amostra são nitrato de prata, e o teórico cai para {fmt(teorico, 1)} g. A impureza muda o teórico; o que fica no frasco muda o rendimento.
    {:else}Na balança, {fmt(obtido, 1)} g. Raspe também as paredes.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { pureza = 1; levou = []; esp = { x: 214, y: 86 }; }}>Recomeçar</button>
</section>

<style>
  .ag { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; } .areia { fill: var(--elementos); } .grao { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.3; } .liq { fill: var(--destaque-suave); } .pratoB { fill: var(--texto-secundario); } .corpo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; stroke-linejoin: round; }
  .trilho { stroke: var(--borda); stroke-width: 8; stroke-linecap: round; } .teo { stroke: var(--solidos); opacity: 0.45; stroke-width: 8; } .obt { stroke: var(--acidos); stroke-width: 8; } .fluxo { fill: none; stroke: var(--texto-secundario); stroke-width: 2.4; } .cabo { stroke: var(--texto-secundario); stroke-width: 7; stroke-linecap: round; } .lam { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.4; }
</style>
