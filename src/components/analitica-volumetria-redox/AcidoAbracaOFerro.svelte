<script lang="ts">
  // Cena 2: quantidades iguais de Fe³⁺ e Fe²⁺; troque o ácido e o voltímetro anda, porque o ânion prende mais o Fe³⁺.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { semirreacao } from '../../lib/analitica-volumetria-redox';
  let { descricao }: { descricao: string } = $props();
  // quantos ânions desenhar em volta do Fe³⁺ é esquemático: só a ordem segue o deslocamento medido
  const M = [{ id: 'HClO4', n: 'HClO₄', a: 'ClO₄⁻', q: 0 }, { id: 'HCl', n: 'HCl', a: 'Cl⁻', q: 1 }, { id: 'H2SO4', n: 'H₂SO₄', a: 'SO₄²⁻', q: 2 }, { id: 'H3PO4', n: 'H₃PO₄', a: 'PO₄³⁻', q: 4 }], fe = semirreacao('fe').formais, ce = semirreacao('ce').formais;
  let k = $state<number | null>(null), vistos = $state<number[]>([]);
  const m = $derived(k === null ? null : M[k]!), E = $derived(m ? fe[m.id]! : null), Ec = $derived(m ? (ce[m.id] ?? null) : null), fy = linear(0.3, 1.8, 206, 20), P = [[-40, -4], [4, -42], [40, 4], [-4, 42]], S = [[-58, -52], [62, -54], [64, 50], [-58, 52]];
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="O ácido abraça o ferro">
  <svg viewBox="0 0 400 316" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 14 26 V 196 Q 14 208 26 208 H 224 Q 236 208 236 196 V 26" class="vidro-c" /><path d="M 15 44 H 235 V 196 Q 235 207 224 207 H 26 Q 15 207 15 196 Z" class="sol" />
    {#if m}{#each P as p, i (i)}{@const s = i < m.q ? p : S[i]!}<g class="an" style={`transform: translate(${96 + s[0]! * (i < m.q ? 1 : 0.92)}px, ${126 + s[1]!}px)`}><circle r="17" class="ani" /><text y="4" text-anchor="middle" class="bola-t">{m.a}</text></g>{/each}{/if}
    <circle cx="96" cy="126" r="24" class="f3" /><text x="96" y="131" text-anchor="middle" class="rot-b">Fe³⁺</text><circle cx="202" cy="126" r="24" class="f2" /><text x="202" y="131" text-anchor="middle" class="rot-b">Fe²⁺</text>
    <!-- escada de potenciais -->
    <path d="M 296 14 V 212" class="eixo" />{#each [0.4, 0.8, 1.2, 1.6] as q (q)}<text x="288" y={fy(q) + 4} text-anchor="end" class="rot">{fmt(q, 1)}</text><path d={`M 292 ${fy(q)} h 4`} class="eixo" />{/each}<text x="302" y="14" class="rot">E°′ / V</text>
    {#each vistos.filter((i) => i !== k) as i (i)}<path d={`M 298 ${fy(fe[M[i]!.id]!)} H 330`} class="old" />{#if ce[M[i]!.id]}<path d={`M 298 ${fy(ce[M[i]!.id]!)} H 330`} class="old oc" />{/if}{/each}
    {#if m && E !== null}<path d={`M 298 ${fy(E)} H 336`} class="nf" /><text x="342" y={fy(E) + 4} class="rot-b">Fe {fmt(E)}</text>{#if Ec !== null}<path d={`M 298 ${fy(Ec)} H 336`} class="nc" /><text x="342" y={fy(Ec) + 4} class="rot-b">Ce {fmt(Ec)}</text><path d={`M 318 ${fy(E) - 5} V ${fy(Ec) + 5} m -5 7 l 5 -7 l 5 7`} class="sal" /><text x="342" y={(fy(E) + fy(Ec)) / 2 + 4} class="rot">{fmt(Ec - E)} V</text>{/if}{/if}
    {#each M as a, i (a.id)}{#if i !== k}<Peca casa={{ x: 60 + i * 92, y: 268 }} alvos={[{ id: 'b', x: 125, y: 126, nome: 'béquer' }]} raio={130} w={60} h={64} rotulo={a.n} mostrarLugares={false} aoencaixar={() => { k = i; if (!vistos.includes(i)) vistos = [...vistos, i]; }}>{#snippet children()}<path d="M -23 -12 Q -23 -18 -10 -20 V -28 H 10 V -20 Q 23 -18 23 -12 V 30 H -23 Z" class="fr" /><rect x="-23" y="-4" width="46" height="20" class="et" /><text y="10" text-anchor="middle" class="bola-t">{a.n}</text>{/snippet}</Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !m}Fe³⁺ e Fe²⁺ em partes iguais. Leve um ácido ao béquer e leia o potencial do par.
    {:else if m.q === 0}O perclorato quase não se liga: {fmt(E!, 3)} V, o mais perto do padrão (0,771 V). Troque o ácido.
    {:else}O {m.a} prende o Fe³⁺ mais que o Fe²⁺. Preso, ele atrai menos elétrons: {fmt(E!, 2)} V. {Ec === null ? 'O livro não dá o cério neste meio.' : ''}{vistos.length === 4 ? ' O fosfórico, o que mais prende, é o que mais abaixa.' : ''}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { k = null; vistos = []; }}>Recomeçar</button>
</section>

<style>.sol { fill: var(--destaque-suave); opacity: 0.6; } .f3 { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.6; } .f2 { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.6; } .ani { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2; } .an { transition: transform 0.6s; } .nf { stroke: var(--redox); stroke-width: 5; } .nc { stroke: var(--aviso); stroke-width: 5; } .old { stroke: var(--redox); stroke-width: 2; opacity: 0.4; } .oc { stroke: var(--aviso); } .sal { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; } .et { fill: var(--redox-suave); } @media (prefers-reduced-motion: reduce) { .an { transition: none; } }</style>
