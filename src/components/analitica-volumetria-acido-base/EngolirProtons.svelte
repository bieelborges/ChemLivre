<script lang="ts">
  // Cena 3: a mesma dose de OH⁻ ou H⁺ num tampão e em água pura. As moléculas do tampão trocam de forma e seguram o pH, até uma delas acabar.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { familia, phDeSolucao } from '../../lib/analitica-volumetria-acido-base';
  let { descricao }: { descricao: string } = $props();
  const N = 12, kas = familia('acetico').kas; // 12 moléculas = 0,12 mol em 1 L; cada dose = 0,01 mol
  let b = $state(6), ex = $state(0), ant = $state<{ t: number; a: number } | null>(null);
  // b = quantas são A⁻; ex = excesso de OH⁻ (+) ou H⁺ (−) depois que o tampão acaba
  const ph = (q: number, e: number) => phDeSolucao(kas, 0.12, (q + e) * 0.01), tam = $derived(ph(b, ex)), agua = $derived((() => { const d = (b + ex - 6) * 0.01; return d === 0 ? 7 : d > 0 ? 14 + Math.log10(d) : -Math.log10(-d); })());
  function dose(s: number) { ant = { t: tam, a: agua }; const n = b + ex + s; if (n < -3 || n > N + 3) return; b = Math.min(N, Math.max(0, n)); ex = n - b; }
  const m = $derived(Array.from({ length: N }, (_, i) => ({ x: 48 + (i % 4) * 35, y: 118 + Math.floor(i / 4) * 38, a: i < b })));
  const pega = (p: number) => 40 + (p / 14) * 140, muda = $derived(ant ? Math.abs(tam - ant.t) : 0);
</script>

{#snippet hac(a: boolean)}<ellipse rx="13" ry="10" class={a ? 'ac' : 'ha'} />{#if !a}<circle cx="13" cy="-6" r="5.500" class="hh" />{/if}<text y="4" text-anchor="middle" class="bola-t">{a ? 'A⁻' : 'HA'}</text>{/snippet}

<section role="group" class="bloco fv" data-area="acidos" aria-label="Tampão contra água pura">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each [{ x: 20, p: tam, t: 'tampão', o: ant?.t }, { x: 210, p: agua, t: 'água pura', o: ant?.a }] as q, i (i)}
      <text x={q.x + 84} y="16" text-anchor="middle" class="rot-b">{q.t}: pH {fmt(q.p)}</text><rect x={q.x + 14} y="30" width="140" height="12" rx="6" class="esc" />{#each [0, 7, 14] as v (v)}<text x={q.x + 14 + v * 10} y="58" text-anchor="middle" class="rot">{v}</text>{/each}{#if q.o !== undefined}<rect x={q.x + 14 + Math.min(q.o, q.p) * 10} y="30" width={Math.max(1, Math.abs(q.o - q.p) * 10)} height="12" class="pulo" />{/if}<path d={`M ${q.x + 14 + q.p * 10} 26 V 46`} class="ag" />
      <path d={`M ${q.x + 6} 82 V 232 Q ${q.x + 6} 242 ${q.x + 16} 242 H ${q.x + 152} Q ${q.x + 162} 242 ${q.x + 162} 232 V 82`} class="vidro-c" /><path d={`M ${q.x + 7} 98 H ${q.x + 161} V 231 Q ${q.x + 161} 241 ${q.x + 152} 241 H ${q.x + 16} Q ${q.x + 7} 241 ${q.x + 7} 231 Z`} class="liq" />{/each}
    {#each m as q, i (i)}<g transform={`translate(${q.x} ${q.y})`}>{@render hac(q.a)}</g>{/each}
    {#each Array(Math.abs(ex)) as _, i (i)}<g transform={`translate(${60 + i * 40} 226)`}><circle r="10" class={ex > 0 ? 'oh' : 'h'} /><text y="4" text-anchor="middle" class="bola-t">{ex > 0 ? 'OH⁻' : 'H⁺'}</text></g>{/each}
    {#each Array(Math.abs(b + ex - 6)) as _, i (i)}<g transform={`translate(${242 + (i % 4) * 36} ${124 + Math.floor(i / 4) * 36})`}><circle r="11" class={b + ex > 6 ? 'oh' : 'h'} /><text y="4" text-anchor="middle" class="bola-t">{b + ex > 6 ? 'OH⁻' : 'H⁺'}</text></g>{/each}
    {#each [{ s: 1, x: 130, t: 'OH⁻', c: 'oh' }, { s: -1, x: 270, t: 'H⁺', c: 'h' }] as d (d.s)}<text x={d.x} y="322" text-anchor="middle" class="rot">0,01 mol</text><Peca casa={{ x: d.x, y: 286 }} alvos={[{ id: 't', x: 104, y: 160, nome: 'tampão' }, { id: 'a', x: 294, y: 160, nome: 'água' }]} raio={90} rotulo={`Dose de ${d.t}`} mostrarLugares={false} aoencaixar={() => dose(d.s)}>{#snippet children()}<circle r="18" class={d.c} /><text y="5" text-anchor="middle" class="rot-b">{d.t}</text>{/snippet}</Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !ant}Meio a meio de ácido (HA) e base (A⁻), pH = pKa. Ponha uma dose de OH⁻: ela cai nos dois copos.
    {:else if ex}Acabou o {ex > 0 ? 'HA' : 'A⁻'}. Sem ninguém para {ex > 0 ? 'doar' : 'receber'} próton, o tampão virou água comum: o pH salta {fmt(muda)}.
    {:else if b === 6}De volta ao meio a meio, onde a capacidade tamponante é maior.
    {:else if muda < 0.2}{b > 6 ? 'Um HA doou o próton ao OH⁻ e virou A⁻.' : 'Um A⁻ recebeu o próton e virou HA.'} O pH mudou só {fmt(muda)}; na água, {fmt(Math.abs(agua - ant.a))}. Ponha outra.
    {:else}Restam {Math.min(b, N - b)} de {b > 6 ? 'HA' : 'A⁻'}: a mesma dose já muda {fmt(muda)}. Longe do meio a meio, o tampão cansa.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { b = 6; ex = 0; ant = null; }}>Recomeçar</button>
</section>

<style>.liq { fill: var(--destaque-suave); opacity: 0.6; } .ha { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .ac { fill: var(--superficie); stroke: var(--acidos); stroke-width: 2; stroke-dasharray: 4 2; } .hh, .h { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.8; } .oh { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.4; } .esc { fill: var(--superficie); stroke: var(--borda); stroke-width: 1.5; } .ag { stroke: var(--texto); stroke-width: 3.5; } .pulo { fill: var(--solidos); }</style>
