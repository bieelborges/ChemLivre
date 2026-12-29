<script lang="ts">
  // Cena 4: desconexão de um álcool terciário (2-fenil-2-butanol). Três cortes, três receitas de Grignard.
  import '../figura-viva/estilo.css';
  import Anel from '../figura-viva/Anel.svelte';
  let { descricao }: { descricao: string } = $props();
  const C = { x: 180, y: 130 }, B = [{ id: 'Ph', x: 96, y: 130, rg: 'PhMgBr', c: 'butanona', dx: -40, dy: 0, n: 'com o anel' }, { id: 'Et', x: 250, y: 92, rg: 'CH₃CH₂MgBr', c: 'acetofenona', dx: 28, dy: -20, n: 'com CH₂CH₃' }, { id: 'Me', x: 226, y: 200, rg: 'CH₃MgBr', c: 'propiofenona', dx: 26, dy: 34, n: 'com CH₃' }, { id: 'OH', x: 180, y: 58, rg: '', c: '', dx: 0, dy: 0, n: 'com OH' }];
  let s = $state(''), viu = $state<string[]>([]);
  const b = $derived(B.find((q) => q.id === s)), bom = $derived(!!b && s !== 'OH');
  const corta = (id: string) => { s = id; if (id !== 'OH' && !viu.includes(id)) viu = [...viu, id]; };
  const P = (q: (typeof B)[number]) => (s === q.id && bom ? { x: q.x + q.dx, y: q.y + q.dy } : { x: q.x, y: q.y });
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A tesoura">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="22" class="rot-b">{bom ? b!.c + ' + ' + b!.rg : '2-fenil-2-butanol'}</text>
    {#each B as q (q.id)}{@const p = P(q)}{#if s === q.id && bom}<path d={`M ${C.x + (p.x - C.x) * 0.2} ${C.y + (p.y - C.y) * 0.2} L ${C.x + (p.x - C.x) * 0.72} ${C.y + (p.y - C.y) * 0.72}`} class="corte" />{:else}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Cortar a ligação ${q.n}`} onclick={() => corta(q.id)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); corta(q.id); } }}><circle cx={(C.x + q.x) / 2} cy={(C.y + q.y) / 2} r="24" fill="transparent" /><path d={q.id === 'OH' && bom ? `M ${C.x - 4} ${C.y} V ${q.y} M ${C.x + 4} ${C.y} V ${q.y}` : `M ${C.x} ${C.y} L ${q.x} ${q.y}`} class="li" class:err={s === q.id} class:foi={viu.includes(q.id)} /></g>{/if}{/each}
    <circle cx={C.x} cy={C.y} r="16" class="g" class:pos={bom} /><text x={C.x} y={C.y + 5} text-anchor="middle" class="bola-t">C{bom ? '⁺' : ''}</text>
    <g class="solto" style={`transform: translate(${P(B[0]).x - 24}px, ${P(B[0]).y}px)`}><Anel x={0} y={0} r={27} />{#if s === 'Ph'}<text y="48" text-anchor="middle" class="rot-b">⁻ MgBr</text>{/if}</g><g class="solto" style={`transform: translate(${P(B[1]).x}px, ${P(B[1]).y}px)`}><rect x="-6" y="-16" width="76" height="32" rx="14" class="g" class:neg={s === 'Et'} /><text x="32" y="5" text-anchor="middle" class="bola-t">CH₂CH₃</text>{#if s === 'Et'}<text x="32" y="-24" text-anchor="middle" class="rot-b">⁻ MgBr</text>{/if}</g><g class="solto" style={`transform: translate(${P(B[2]).x}px, ${P(B[2]).y}px)`}><circle r="19" class="g" class:neg={s === 'Me'} /><text y="5" text-anchor="middle" class="bola-t">CH₃</text>{#if s === 'Me'}<text x="28" y="5" class="rot-b">⁻ MgBr</text>{/if}</g>
    <circle cx="180" cy="54" r="19" class="g o" /><text x="180" y="59" text-anchor="middle" class="bola-t">{bom ? 'O' : 'OH'}</text>
    {#each ['Ph', 'Et', 'Me'] as v, i (v)}<circle cx={24 + i * 20} cy="272" r="6" class="feito" class:sim={viu.includes(v)} />{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if s === 'OH'}Este corte não faz ligação C–C: o OH já vem da carbonila. Corte entre carbonos.
    {:else if viu.length === 3}Três cortes, três receitas para o mesmo álcool. Escolhe-se pelo que se tem na prateleira.
    {:else if bom}O pedaço solto fica com os elétrons e vira Grignard; o centro vira carbonila. {viu.length === 1 ? 'Há outros dois cortes.' : 'Falta um.'}
    {:else}Este álcool nasce de uma cetona e um Grignard. Toque na ligação que a reação formaria. Quantas respostas há?{/if}
  </p>
</section>

<style>
  .li { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; } .li.err { stroke: var(--erro); } .li.foi { stroke: var(--acidos); } .corte { stroke: var(--destaque); stroke-width: 3; stroke-dasharray: 3 7; } .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.3; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.pos { fill: var(--aviso-suave); stroke: var(--aviso); } .g.neg { fill: var(--destaque-suave); stroke: var(--destaque); } .solto { transition: transform 0.35s; pointer-events: none; } .g, .g + text, .bola-t { pointer-events: none; } .feito { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .feito.sim { fill: var(--acidos); stroke: var(--acidos); } @media (prefers-reduced-motion: reduce) { .solto { transition: none; } }
</style>
