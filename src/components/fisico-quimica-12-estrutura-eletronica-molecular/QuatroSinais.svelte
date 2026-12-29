<script lang="ts">
  // Cena 5: virar orbitais p do butadieno e achar os quatro níveis de Hückel; mais nós, mais energia.
  import '../figura-viva/estilo.css';
  import { BUTADIENO, qual } from '../../lib/fisico-quimica-12-estrutura-eletronica-molecular';
  let { descricao }: { descricao: string } = $props();
  let s = $state([1, 1, 1, -1]), ach = $state<number[]>([]), toc = $state(false);
  const k = $derived(qual(s)), n = $derived([0, 1, 2].filter((i) => s[i] !== s[i + 1])), X = (i: number) => 42 + i * 58, Y = (x: number) => 140 + x * 62, tam = (i: number) => (k < 0 ? 0.5 : BUTADIENO[k].c[i]) * 2;
  function vira(i: number) { s = s.map((v, j) => (j === i ? -v : v)); toc = true; const q = qual(s); if (q >= 0 && !ach.includes(q)) ach = [...ach, q]; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quatro sinais">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 42 140 H 216" class="lig" />{#each n as i (i)}<path d={`M ${X(i) + 29} 62 V 218`} class="no" />{/each}
    {#each s as v, i (i)}{@const h = 34 * tam(i)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Orbital do carbono ${i + 1}, ${v > 0 ? 'positivo' : 'negativo'} em cima`} onclick={() => vira(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vira(i); } }}><rect x={X(i) - 27} y="60" width="54" height="160" fill="transparent" /><ellipse cx={X(i)} cy={140 - h * 0.95 - 4} rx={17} ry={h * 0.95} class={v > 0 ? 'pos' : 'neg'} /><ellipse cx={X(i)} cy={140 + h * 0.95 + 4} rx={17} ry={h * 0.95} class={v > 0 ? 'neg' : 'pos'} /><circle cx={X(i)} cy="140" r="8" class="c" /></g>{/each}
    <path d="M 262 252 V 28 l -5 9 m 5 -9 l 5 9" class="eixo" /><text x="262" y="20" text-anchor="middle" class="rot">energia</text>
    {#each BUTADIENO as b, i (b.s)}{#if ach.includes(i)}<path d={`M 280 ${Y(b.x)} H 340`} class="niv" class:at={k === i} />{#if ach.length === 4 && i < 2}<path d={`M 302 ${Y(b.x) + 11} V ${Y(b.x) - 13} m -5 6 l 5 -6 M 318 ${Y(b.x) - 11} V ${Y(b.x) + 13} m 5 -6 l -5 6`} class="sp" />{/if}{:else}<path d={`M 280 ${Y(b.x)} H 340`} class="niv vaz" />{/if}{/each}
    <text x="129" y="262" text-anchor="middle" class="rot-b">{n.length === 0 ? 'nenhum nó' : n.length === 1 ? 'um nó' : `${n.length} nós`}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ach.length === 4}Os quatro níveis. Cada nó a mais sobe a energia. Os quatro elétrons ocupam os dois de baixo, o que torna a molécula mais estável que duas duplas separadas.
    {:else if k >= 0}Nível achado: {n.length === 0 ? 'sem nó, todos os vizinhos se somam, o mais baixo' : n.length === 3 ? 'três nós, nenhum vizinho se soma, o mais alto' : n.length === 1 ? 'um nó, bem no meio' : 'dois nós, só o meio se soma'}. {ach.length === 3 ? 'Falta 1' : `Faltam ${4 - ach.length}`}.
    {:else if toc}Este desenho não é nível: a molécula é igual dos dois lados, e os nós também têm de ser. Toque em outro.
    {:else}Quatro orbitais p em fila, no butadieno. Toque num deles para virá-lo. Só quatro combinações são níveis: ache todas.{/if}
  </p>
</section>

<style>
  .pos { fill: var(--destaque); fill-opacity: 0.55; } .neg { fill: var(--redox); fill-opacity: 0.35; stroke: var(--redox); stroke-width: 1.6; } .c { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .no { stroke: var(--erro); stroke-width: 2.4; stroke-dasharray: 5 4; } .niv { stroke: var(--texto); stroke-width: 4; } .niv.at { stroke: var(--destaque); stroke-width: 6; } .niv.vaz { stroke: var(--borda); stroke-width: 2; stroke-dasharray: 4 4; } .sp { fill: none; stroke: var(--acidos); stroke-width: 2.2; }
</style>
