<script lang="ts">
  // Cena 6a: CO₂ do ar come OH⁻ dois a dois. Conte quantos H⁺ cabem até cada indicador virar.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import ContaGotas from '../figura-viva/ContaGotas.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { indicador, corDoIndicador } from '../../lib/analitica-volumetria-acido-base';
  let { descricao }: { descricao: string } = $props();
  const N = 12, IND = [indicador('fenolftaleina'), indicador('verde-de-bromocresol')];
  let co2 = $state(0), i = $state<number | null>(null), h = $state(0), ja = $state<number[]>([]);
  const oh = $derived(N - 2 * co2), resOH = $derived(Math.max(0, oh - h)), h1 = $derived(Math.min(co2, Math.max(0, h - oh))), h2 = $derived(Math.min(co2, Math.max(0, h - oh - co2)));
  const alvo = $derived(i === null ? 99 : i === 0 ? oh + co2 : oh + 2 * co2), virou = $derived(i !== null && h >= alvo), cor = $derived(i === null ? null : corDoIndicador(IND[i]!, virou ? (i ? 3 : 7) : 11.5));
  const pos = (j: number) => ({ x: 62 + (j % 6) * 40, y: 116 + Math.floor(j / 6) * 42 });
  function por() { if (virou) return; h++; if (h >= alvo && i !== null && !ja.includes(i)) ja = [...ja, i]; }
</script>

{#snippet ion(t: string, c: string, r = 14)}<circle {r} class={c} /><text y="4" text-anchor="middle" class="bola-t">{t}</text>{/snippet}

<section role="group" class="bloco fv" data-area="acidos" aria-label="Carbonato no hidróxido">
  <svg viewBox="0 0 400 326" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 34 62 V 226 Q 34 236 44 236 H 280 Q 290 236 290 226 V 62" class="vidro-c" /><path d="M 35 88 H 289 V 226 Q 289 235 280 235 H 44 Q 35 235 35 226 Z" fill={cor?.hex ?? 'var(--destaque-suave)'} opacity={cor ? 0.12 + 0.35 * cor.opacidade : 0.5} />
    <text x="162" y="50" text-anchor="middle" class="rot-b">NaOH, {N} OH⁻ na etiqueta</text>
    {#each Array(resOH) as _, j (j)}{@const p = pos(j)}<g transform={`translate(${p.x} ${p.y})`}>{@render ion('OH⁻', 'oh')}</g>{/each}
    {#each Array(co2) as _, j (j)}{@const q = j < h2 ? 2 : j < h1 ? 1 : 0}<g transform={`translate(${72 + j * 60} 206)`}>{@render ion(q === 2 ? 'H₂CO₃' : q ? 'HCO₃⁻' : 'CO₃²⁻', `c c${q}`, 20)}</g>{/each}
    <text x="345" y="60" text-anchor="middle" class="rot">H⁺ gastos</text><text x="345" y="88" text-anchor="middle" class="simb gd">{h}</text>
    {#if h === 0 && i === null && co2 < 3}<text x="56" y="318" text-anchor="middle" class="rot">CO₂ do ar</text><Peca casa={{ x: 56, y: 280 }} alvos={[{ id: 'f', x: 162, y: 150, nome: 'frasco' }]} raio={130} rotulo="CO₂ do ar" mostrarLugares={false} aoencaixar={() => co2++}>{#snippet children()}<circle cx="-15" r="9" class="ox" /><circle cx="15" r="9" class="ox" /><circle r="10" class="cc" />{/snippet}</Peca>{/if}
    {#if i === null}{#each IND as q, j (q.id)}<text x={164 + j * 90} y="318" text-anchor="middle" class="rot">{q.nome.replace(' de bromocresol', ' de brom.')}</text><Peca casa={{ x: 164 + j * 90, y: 280 }} alvos={[{ id: 'f', x: 162, y: 150, nome: 'frasco' }]} raio={130} rotulo={q.nome} mostrarLugares={false} aoencaixar={() => { i = j; h = 0; }}>{#snippet children()}<ContaGotas cor={corDoIndicador(q, 11.5).hex} />{/snippet}</Peca>{/each}
    {:else if !virou}<text x="345" y="196" text-anchor="middle" class="rot">HCl padrão</text><Peca casa={{ x: 345, y: 156 }} alvos={[{ id: 'f', x: 162, y: 150, nome: 'frasco' }]} raio={130} rotulo="H⁺ do HCl padrão" mostrarLugares={false} aoencaixar={por}>{#snippet children()}{@render ion('H⁺', 'h', 17)}{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if i === null && !co2}O frasco de NaOH ficou aberto. Deixe entrar uma ou duas moléculas de CO₂ e veja o que somem.
    {:else if i === null}Cada CO₂ levou 2 OH⁻ e virou carbonato. {ja.length ? 'Agora o outro indicador.' : 'Escolha um indicador e titule.'}
    {:else if !virou}{h < oh ? 'Leve H⁺ ao frasco. Os OH⁻ vão primeiro.' : 'Acabaram os OH⁻; agora o carbonato recebe próton.'}
    {:else if i === 0}A fenolftaleína perdeu a cor com {h} H⁺, não {N}: cada carbonato só recebeu um próton. {co2 ? `Você diria que a base tem ${fmt((100 * h) / N, 0)} % do que está na etiqueta.` : 'Sem carbonato, a conta fecha.'}
    {:else}O verde de bromocresol virou com {h} H⁺. O carbonato devolveu os dois prótons, e o erro sumiu.{/if}
  </p>
  <div class="linha">{#if virou}<button type="button" class="recomecar" onclick={() => { i = null; h = 0; }}>Outra alíquota do mesmo frasco</button>{/if}<button type="button" class="recomecar" onclick={() => { co2 = h = 0; i = null; ja = []; }}>Recomeçar</button></div>
</section>

<style>.oh { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.2; } .h { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2; } .c { stroke: var(--elementos); stroke-width: 2.2; } .c0 { fill: var(--elementos-suave); } .c1 { fill: var(--solidos-suave); } .c2 { fill: var(--superficie); } .ox { fill: var(--erro); } .cc { fill: var(--texto-secundario); } .gd { font-size: 24px; }</style>
