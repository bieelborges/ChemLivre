<script lang="ts">
  // Âncora: quebrar o hexano ionizado. O pedaço com carga faz a curva no ímã e cai na sua massa; o neutro se perde.
  import '../figura-viva/estilo.css';
  import { correr } from '../figura-viva/animar';
  import { dados } from '../../lib/organica-17-uv-iv-e-massas';
  let { descricao }: { descricao: string } = $props();
  const P = dados.hexano.picos as Record<string, number>, M = [71, 57, 43, 29, 71], X = (m: number) => 34 + (m - 20) * 4.4, cx = (i: number) => 76 + i * 42, cy = (i: number) => (i % 2 ? 34 : 54);
  let k = $state(-1), t = $state(0), achou = $state<number[]>([]);
  $effect(() => { if (k >= 0 && t < 1) return correr((dt) => { t = Math.min(1, t + dt * 0.75); if (t >= 1 && !achou.includes(M[k])) achou = [...achou, M[k]]; }); });
  const m = $derived(k < 0 ? 86 : M[k]), carga = (i: number) => (k === 4 ? i <= 4 : i > k);
  const pt = $derived.by(() => { const a = 1 - t, q = [[40, 90], [40, 168], [X(m) - 34, 128], [X(m), 192]]; return [0, 1].map((j) => a ** 3 * q[0][j] + 3 * a * a * t * q[1][j] + 3 * a * t * t * q[2][j] + t ** 3 * q[3][j]); });
  const quebra = (i: number) => { if (k >= 0 && t < 1) return; k = i; t = 0; };
  const inteira = $derived(k < 0 || t >= 1);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quebrar e pesar">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="16" y="98" width="330" height="66" rx="10" class="ima" /><text x="336" y="150" text-anchor="end" class="rot-b">ímã</text>
    {#if inteira}{#each [0, 1, 2, 3, 4] as i (i)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Quebrar a ligação ${i + 1}`} onclick={() => quebra(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); quebra(i); } }}><rect x={cx(i)} y="20" width="42" height="48" fill="transparent" /><path d={`M ${cx(i)} ${cy(i)} L ${cx(i + 1)} ${cy(i + 1)}`} class="li" class:ja={achou.includes(M[i])} /></g>{/each}{#each [0, 1, 2, 3, 4, 5] as i (i)}<circle cx={cx(i)} cy={cy(i)} r="8" class="c" />{/each}<text x="308" y="38" class="rot-b">+•</text>
    {:else}<path d={`M 40 90 C 40 168 ${X(m) - 34} 128 ${X(m)} 192`} class="rota" /><g transform={`translate(${pt[0]} ${pt[1]}) scale(0.5)`}>{#each [0, 1, 2, 3, 4, 5].filter(carga) as i, j (i)}{#if j}<path d={`M ${(j - 1) * 30} ${(j - 1) % 2 ? -8 : 8} L ${j * 30} ${j % 2 ? -8 : 8}`} class="li" />{/if}<circle cx={j * 30} cy={j % 2 ? -8 : 8} r="10" class="c mais" />{/each}</g><g opacity={1 - t} transform={`translate(${k === 4 ? 40 * t : -30 * t} ${-20 * t})`}>{#each [0, 1, 2, 3, 4, 5].filter((i) => !carga(i)) as i, j (i)}{#if j}<path d={`M ${cx(i - 1)} ${cy(i - 1)} L ${cx(i)} ${cy(i)}`} class="li" />{/if}<circle cx={cx(i)} cy={cy(i)} r="8" class="c" />{/each}</g>{/if}
    <path d="M 28 192 H 346" class="det" /><path d="M 28 284 H 346" class="eixo" />{#each [29, 43, 57, 71, 86] as q (q)}{#if q === 86 || achou.includes(q)}<rect x={X(q) - 3} y={284 - P[q] * 0.8} width="6" height={P[q] * 0.8} class="pico" class:base={q === 57} />{/if}<text x={X(q)} y="300" text-anchor="middle" class="rot">{q}</text>{/each}<text x="14" y="314" class="rot">m/z</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !inteira}O pedaço com carga (massa {m}) faz a curva. O outro é neutro: o ímã não o sente, e ele se perde.
    {:else if achou.length === 4}Quatro pedaços. O 57 é o mais frequente, por isso vale 100. As distâncias contam a história: 15 é CH₃, 29 é C₂H₅.
    {:else if k >= 0}Mais um pico, em {m}: 86 − {86 - m}. Quebre em outro lugar. Qual pico será o mais alto?
    {:else}O hexano perdeu um elétron e pesa 86. Toque numa ligação para quebrá-lo. Onde o pedaço vai cair?{/if}
  </p>
  {#if achou.length && inteira}<button type="button" class="recomecar" onclick={() => { k = -1; t = 0; achou = []; }}>Recomeçar</button>{/if}
</section>

<style>
  .ima { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.6; } .li { stroke: var(--texto); stroke-width: 5; stroke-linecap: round; } .li.ja { stroke: var(--acidos); } .c { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; pointer-events: none; } .c.mais { fill: var(--erro-suave); stroke: var(--erro); } .rota { fill: none; stroke: var(--texto-secundario); stroke-dasharray: 3 5; } .det { stroke: var(--destaque); stroke-width: 5; } .pico { fill: var(--destaque); } .pico.base { fill: var(--erro); }
</style>
