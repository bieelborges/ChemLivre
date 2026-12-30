<script lang="ts">
  // Cena 4: leve Ag⁺ ou Cl⁻ à partícula de AgCl. Quando a superfície fica positiva, o corante gruda e muda de cor; volta se a carga voltar.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  let { descricao }: { descricao: string } = $props();
  let q = $state(-4), t = $state(0), virou = $state(false), voltou = $state(false);
  $effect(() => animar((dt) => (t += dt)));
  const cx = 200, cy = 148, N = 6, gruda = $derived(q > 0 ? Math.min(N, q * 2) : 0);
  const sup = (i: number, n: number, r = 62) => { const a = (i / n) * 6.283 - 1.2; return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }; };
  const cor = (i: number) => { if (i < gruda) { const a = (i / N) * 6.283 - 0.8; return { x: cx + 90 * Math.cos(a), y: cy + 88 * Math.sin(a), g: true }; } const l = i % 2 ? 322 : 52; return { x: l + 22 * sorte(i, 3) + 5 * Math.sin(t + i * 2), y: 50 + i * 34 + 5 * Math.cos(t * 0.9 + i), g: false }; };
  function por(s: number) { q = Math.max(-5, Math.min(4, q + s)); if (q > 0) virou = true; if (virou && q < 0) voltou = true; }
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Inverter a carga do coloide">
  <svg viewBox="0 0 400 356" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="12" y="12" width="376" height="264" rx="14" class={q > 0 ? 'sol rosa' : 'sol verde'} />
    <!-- rede do AgCl -->
    <circle {cx} {cy} r="50" class="col" />{#each Array(16) as _, i (i)}{@const x = cx - 27 + (i % 4) * 18}{@const y = cy - 27 + Math.floor(i / 4) * 18}<circle cx={x} cy={y} r={(i + Math.floor(i / 4)) % 2 ? 8.5 : 5.5} class={(i + Math.floor(i / 4)) % 2 ? 'cl' : 'ag'} />{/each}
    {#each Array(Math.abs(q)) as _, i (i)}{@const p = sup(i, Math.max(5, Math.abs(q)))}<circle cx={p.x} cy={p.y} r="13" class={q < 0 ? 'cl' : 'ag'} /><text x={p.x} y={p.y + 4} text-anchor="middle" class="bola-t">{q < 0 ? 'Cl⁻' : 'Ag⁺'}</text>{/each}
    {#each Array(N) as _, i (i)}{@const p = cor(i)}<g class="cor" style={`transform: translate(${p.x}px, ${p.y}px)`}><path d="M -13 0 L -7 -10 H 7 L 13 0 L 7 10 H -7 Z" class={p.g ? 'dye g' : 'dye'} /><text y="4" text-anchor="middle" class="bola-t">−</text></g>{/each}
    <text x="200" y="266" text-anchor="middle" class="rot-b">superfície {q < 0 ? 'negativa' : q > 0 ? 'positiva' : 'neutra'}</text>
    {#each [{ s: 1, x: 130, n: 'Ag⁺', c: 'ag' }, { s: -1, x: 270, n: 'Cl⁻', c: 'cl' }] as d (d.s)}<Peca casa={{ x: d.x, y: 316 }} alvos={[{ id: 'p', x: cx, y: cy, nome: 'partícula de AgCl' }]} raio={110} rotulo={`Íon ${d.n}`} mostrarLugares={false} aoencaixar={() => por(d.s)}>{#snippet children()}<circle r="19" class={d.c} /><text y="5" text-anchor="middle" class="rot-b">{d.n}</text>{/snippet}</Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if voltou && q < 0}O Cl⁻ devolveu a carga negativa e expulsou o corante. A viragem do Fajans é reversível.
    {:else if q > 0}Superfície positiva: o ânion do corante gruda nela e a cor muda. É o ponto final. {voltou ? '' : 'Agora leve Cl⁻ de volta.'}
    {:else if q === 0}Empate, na equivalência. O próximo Ag⁺ decide.
    {:else if q > -4}Cada Ag⁺ tira um Cl⁻ da superfície. Continue.
    {:else}Com cloreto sobrando, a partícula de AgCl fica coberta de Cl⁻ e repele o corante, que também é negativo. Leve Ag⁺ até ela.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { q = -4; virou = voltou = false; }}>Recomeçar</button>
</section>

<style>.sol { stroke: var(--borda); stroke-width: 2; transition: fill 0.5s; } .verde { fill: color-mix(in srgb, #c6d93b 22%, var(--superficie)); } .rosa { fill: color-mix(in srgb, #e0567d 26%, var(--superficie)); } .col { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; } .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.8; } .ag { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 1.8; } .cor { transition: transform 0.5s; } .dye { fill: #c6d93b; stroke: var(--texto); stroke-width: 1.4; } .dye.g { fill: #e0567d; } .dye + .bola-t { fill: #17191c; } @media (prefers-reduced-motion: reduce) { .cor, .sol { transition: none; } }</style>
