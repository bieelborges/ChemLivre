<script lang="ts">
  // Cena 6: rearranjos [3,3] de Cope e Claisen: romper a ligação do meio e unir as pontas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  // 0–2: metade de cima (3, 2, 1); 3–5: metade de baixo (1', 2', 3'). Vértices de um hexágono aberto à esquerda.
  const V = [{ x: 118, y: 92 }, { x: 180, y: 56 }, { x: 242, y: 92 }, { x: 242, y: 164 }, { x: 180, y: 200 }, { x: 118, y: 164 }];
  const G = [{ i: 0, d: true, n: 'dupla de cima' }, { i: 1, d: false, n: 'simples de cima' }, { i: 2, d: false, n: 'simples do meio' }, { i: 3, d: false, n: 'simples de baixo' }, { i: 4, d: true, n: 'dupla de baixo' }];
  let k = $state(0), f = $state(0), err = $state(-1);
  const rot = $derived(k ? ['CH₂', 'CH', 'O', 'CH₂', 'CH', 'CH₂'] : ['CH₂', 'CH', 'CH', 'CH₂', 'CH', 'CH₂']);
  const toca = (i: number) => { if (f) return; if (i === 2) { f = 1; err = -1; } else err = i; };
  const P = $derived(V.map((v, i) => (f === 0 && (i === 0 || i === 5) ? { x: v.x - 26, y: v.y + (i ? 22 : -22) } : v)));
  const dup = (a: { x: number; y: number }, b: { x: number; y: number }) => { const l = Math.hypot(b.x - a.x, b.y - a.y), nx = (-(b.y - a.y) / l) * 4.5, ny = ((b.x - a.x) / l) * 4.5; return `M ${a.x + nx} ${a.y + ny} L ${b.x + nx} ${b.y + ny} M ${a.x - nx} ${a.y - ny} L ${b.x - nx} ${b.y - ny}`; };
  const dupla = (i: number) => (f === 2 ? i === 1 || i === 3 : i === 0 || i === 4);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Três e três">
  <svg viewBox="0 0 360 270" class="cena-svg" role="group" aria-label={descricao}>
    <text x="346" y="22" text-anchor="end" class="rot-b">{k ? 'Claisen' : 'Cope'}</text>
    {#each G as g (g.i)}{@const a = P[g.i]}{@const b = P[g.i + 1]}{#if !(g.i === 2 && f === 2)}{#if f === 0}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Ligação ${g.n}`} onclick={() => toca(g.i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(g.i); } }}><circle cx={(a.x + b.x) / 2} cy={(a.y + b.y) / 2} r="24" fill="transparent" /><path d={dupla(g.i) ? dup(a, b) : `M ${a.x} ${a.y} L ${b.x} ${b.y}`} class="li" class:err={err === g.i} /></g>{:else}<path d={dupla(g.i) ? dup(a, b) : `M ${a.x} ${a.y} L ${b.x} ${b.y}`} class="li" class:fraca={g.i === 2} class:muda={f === 2 && (g.i === 1 || g.i === 3)} />{/if}{/if}{/each}
    {#if f === 2}<path d={`M ${V[0].x} ${V[0].y} L ${V[5].x} ${V[5].y}`} class="nov" />{/if}
    {#if k}<path d={`M ${V[2].x} ${V[2].y} h 0`} />{:else}<path d={`M ${V[2].x} ${V[2].y} L 294 70`} class="li" /><circle cx="300" cy="66" r="17" class="g" /><text x="300" y="71" text-anchor="middle" class="bola-t">CH₃</text>{/if}
    {#each P as p, i (i)}{#if !(f === 1 && i === 0)}<circle cx={p.x} cy={p.y} r="17" class="g" class:o={rot[i] === 'O'} class:pt={f === 1 && i === 5} /><text x={p.x} y={p.y + 5} text-anchor="middle" class="bola-t">{f === 2 && i === 2 && k ? 'O' : rot[i]}</text>{/if}{/each}
    {#if f === 1}<Peca casa={P[0]} w={52} h={52} raio={46} mostrarLugares={false} alvos={[{ id: 'p', x: P[5].x, y: P[5].y - 30, nome: 'ponta de baixo' }]} rotulo="Ponta de cima" aoencaixar={() => (f = 2)}><circle r="17" class="g pt" /><text y="5" text-anchor="middle" class="bola-t">CH₂</text></Peca>{/if}
    <text x="180" y="252" text-anchor="middle" class="rot">{k ? (f === 2 ? 'aldeído com dupla longe' : 'éter alil vinílico') : f === 2 ? '1,5-hexadieno rearranjado' : '3-metil-1,5-hexadieno'}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 2 && k}Nasceu uma C=O, ligação muito forte, e por isso a reação não volta. Tudo aconteceu num só passo, em roda.
    {:else if f === 2}Uma ligação saiu do meio, outra surgiu nas pontas, e as duas duplas andaram uma casa. Três átomos de cada lado: [3,3].
    {:else if f === 1}Enquanto a do meio cede, as duas pontas se aproximam. Leve uma à outra.
    {:else if err === 0 || err === 4}As duplas só mudam de lugar. Procure uma ligação simples que divida a molécula em duas partes iguais.
    {:else if err >= 0}Aqui sobrariam pedaços de tamanhos diferentes. São três átomos para cada lado.
    {:else}Seis átomos em roda, duas duplas nas pontas. Aquecida, a molécula rompe uma ligação e cria outra. Toque na que se rompe.{/if}
  </p>
  {#if f === 2}<button type="button" class="recomecar" onclick={() => { k = 1 - k; f = 0; err = -1; }}>{k ? 'Voltar ao primeiro' : 'Trocar um carbono por oxigênio'}</button>{/if}
</section>

<style>
  .li { fill: none; stroke: var(--texto); stroke-width: 3.6; stroke-linecap: round; } .li.err { stroke: var(--erro); } .li.fraca { stroke-dasharray: 5 7; stroke: var(--erro); } .li.muda { stroke: var(--destaque); } .nov { stroke: var(--acidos); stroke-width: 7; stroke-linecap: round; } .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; pointer-events: none; } .g + text { pointer-events: none; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.pt { fill: var(--destaque-suave); stroke: var(--destaque); }
</style>
