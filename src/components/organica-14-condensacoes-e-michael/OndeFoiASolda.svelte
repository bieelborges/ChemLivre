<script lang="ts">
  // Cena 6: ler o produto de trás para a frente e tocar na ligação C–C que a reação criou.
  import '../figura-viva/estilo.css';
  import { ALVOS } from '../../lib/organica-14-condensacoes-e-michael';
  let { descricao }: { descricao: string } = $props();
  let k = $state(0), toc = $state(-1), fim = $state(false), erros = $state(0);
  const q = $derived(ALVOS[k]), n = $derived(q.c.length), dx = $derived(Math.min(56, 300 / (n - 1))), X = (i: number) => 180 + (i - (n - 1) / 2) * dx, Y = (i: number) => (i % 2 ? 142 : 112), ok = $derived(q.solda.includes(toc)), ab = $derived(ok ? 14 : 0);
  // depois de certo, as duas metades se afastam
  const XX = (i: number) => X(i) + (ok ? (i <= toc ? -ab : ab) : 0);
  const poe = (i: number) => { if (ok) return; toc = i; if (!q.solda.includes(i)) erros++; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde foi a solda">
  <svg viewBox="0 0 360 250" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="24" class="rot">molécula {k + 1} de {ALVOS.length}</text><text x="346" y="24" text-anchor="end" class="rot-b">{q.nome}</text>
    {#each Array.from({ length: n - 1 }) as _, i (k + '-' + i)}{@const a = { x: XX(i), y: Y(i) }}{@const b = { x: XX(i + 1), y: Y(i + 1) }}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Ligação entre os carbonos ${i + 1} e ${i + 2}`} onclick={() => poe(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poe(i); } }}><rect x={(a.x + b.x) / 2 - dx / 2 + 1} y="98" width={dx - 2} height="58" fill="transparent" /><path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} class="li" class:certa={ok && toc === i} class:err={!ok && toc === i} />{#if q.dupla === i}<path d={`M ${a.x} ${a.y + 9} L ${b.x} ${b.y + 9}`} class="li" class:certa={ok && toc === i} class:err={!ok && toc === i} />{/if}</g>{/each}
    {#each q.c as s, i (k + 'c' + i)}{@const d = i % 2 ? 1 : -1}{#if s === '=O'}<path d={`M ${XX(i) - 4} ${Y(i) + d * 4} v ${d * 32} M ${XX(i) + 4} ${Y(i) + d * 4} v ${d * 32}`} class="lig" /><circle cx={XX(i)} cy={Y(i) + d * 46} r="14" class="g o" /><text x={XX(i)} y={Y(i) + d * 46 + 5} text-anchor="middle" class="bola-t">O</text>{:else if s === 'OH'}<path d={`M ${XX(i)} ${Y(i) + d * 4} v ${d * 32}`} class="lig" /><circle cx={XX(i)} cy={Y(i) + d * 46} r="15" class="g o" /><text x={XX(i)} y={Y(i) + d * 46 + 5} text-anchor="middle" class="bola-t">OH</text>{/if}{#if q.et === i}<path d={`M ${XX(i)} ${Y(i) + d * 4} v ${d * 30} l 22 14`} class="lig" />{/if}{#if s === 'OEt'}<circle cx={XX(i)} cy={Y(i)} r="18" class="g" /><text x={XX(i)} y={Y(i) + 5} text-anchor="middle" class="bola-t">OEt</text>{:else}<circle cx={XX(i)} cy={Y(i)} r="5.5" class="c" />{/if}{/each}
    {#if ok}<text x="180" y="236" text-anchor="middle" class="rot-b">{q.tipo}</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}{erros ? `Quatro soldas achadas, com ${erros} ${erros === 1 ? 'erro' : 'erros'}.` : 'Quatro soldas achadas, sem errar.'} A distância entre os oxigênios conta tudo: um carbono entre eles, aldólica ou Claisen; três, Michael.
    {:else if ok}Foi aqui. A pista: {q.dica}. Próxima.
    {:else if toc >= 0}Não foi aqui. Procure o carbono vizinho de uma C=O e veja a quem ele se ligou.
    {:else}Esta molécula nasceu de duas menores. Toque na ligação entre carbonos que a reação criou.{/if}
  </p>
  {#if ok}<button type="button" class="recomecar" onclick={() => { if (fim) { k = 0; fim = false; erros = 0; toc = -1; } else if (k < ALVOS.length - 1) { k++; toc = -1; } else fim = true; }}>{fim ? 'Recomeçar' : k < ALVOS.length - 1 ? 'Próxima molécula' : 'Ver o resumo'}</button>{/if}
</section>

<style>
  .li { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; } .li.certa { stroke: var(--acidos); stroke-width: 6; stroke-dasharray: 5 8; } .li.err { stroke: var(--erro); } .c { fill: var(--texto); pointer-events: none; } .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .g.o { fill: var(--erro-suave); stroke: var(--erro); }
</style>
