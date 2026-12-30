<script lang="ts">
  // Cena 3: a mesma queima numa bomba rígida e num cilindro com êmbolo. Se sobra menos gás, a atmosfera empurra o êmbolo e entra como calor a mais.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Cilindro from '../figura-viva/Cilindro.svelte';
  import { andar, criar, sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { correr } from '../figura-viva/animar';
  import { QUEIMAS } from '../../lib/fisico-quimica-02-figuras';
  import { num as fmt } from '../figura-viva/num';
  let { descricao }: { descricao: string } = $props();
  let c = $state<number | null>(null), u = $state(0), vistos = $state<string[]>([]);
  const q = $derived(QUEIMAS[c ?? 1]!), n = $derived(q.antes + (q.depois - q.antes) * u), fim = $derived(u >= 1), dif = $derived(q.dU - q.dH);
  const yP = $derived(222 - n * 15), M = 15; // duas bolinhas por mol de gás
  $effect(() => { if (u > 0 && u < 1) return correr((dt) => { u = Math.min(1, u + dt * 0.7); if (u === 1 && c !== null && !vistos.includes(q.id)) vistos = [...vistos, q.id]; }); });
  const ps = $state(criar(M * 2, (i) => (i < M ? 'b' : 'p'), (i) => (i < M ? { x0: 48, x1: 142, y0: 116, y1: 208 } : { x0: 258, x1: 352, y0: 130, y1: 214 })));
  $effect(() => andar(ps, (p) => (p.tipo === 'b' ? { x0: 48, x1: 142, y0: 116, y1: 208 } : { x0: 258, x1: 352, y0: yP + 8, y1: 214 }), () => 40));
  const vis = (i: number) => i < Math.round(n * 2);
  const X = [66, 176, 286];
</script>

{#snippet amostra(i: number)}{#if i === 0}<path d="M -15 9 L -9 -9 L 8 -11 L 16 2 L 9 11 Z" class="graf" />{:else if i === 1}<path d="M -9 -14 H 9 V 12 H -9 Z" class="fr" /><rect x="-7" y="-2" width="14" height="12" class="benz" />{:else}<path d="M -10 -8 Q 0 -18 10 -8 V 14 H -10 Z" class="propa" />{/if}{/snippet}

<section role="group" class="bloco fv" data-area="redox" aria-label="Bomba rígida e êmbolo livre">
  <svg viewBox="0 0 400 352" class="cena-svg" role="group" aria-label={descricao}>
    <text x="95" y="18" text-anchor="middle" class="rot-b">bomba: volume fixo</text><text x="305" y="18" text-anchor="middle" class="rot-b">êmbolo: pressão fixa</text>
    {#each [95, 305] as x (x)}<path d={`M ${x - 86} 78 V 254 H ${x + 86} V 78`} class="cuba" /><rect x={x - 84} y="92" width="168" height="160" class="agua" style={`opacity:${0.35 + 0.65 * u}`} />{/each}
    <!-- bomba -->
    <rect x="34" y="102" width="122" height="120" rx="16" class="aco" /><rect x="42" y="110" width="106" height="104" rx="9" class="dentro" /><path d="M 60 102 V 90 H 130 V 102" class="aco" />
    <rect x="252" y="96" width="106" height="126" class="dentro" /><Cilindro x={252} w={106} base={222} topo={62} y={yP} calor={0.4 + 0.3 * Math.sin(Math.PI * u)} />
    {#each ps as p (p.id)}{#if vis(p.id % M)}<circle cx={p.x} cy={p.y} r="4.200" class={u > 0.5 && p.id % M < q.depois * 2 ? 'g2' : 'g1'} />{/if}{/each}
    {#if u > 0 && u < 1}<circle cx="95" cy="176" r={34 * Math.sin(Math.PI * u)} class="fogo" /><circle cx="305" cy="190" r={30 * Math.sin(Math.PI * u)} class="fogo" />{/if}
    {#if c !== null && !u}<g transform="translate(95 200)">{@render amostra(c)}</g><g transform="translate(305 206)">{@render amostra(c)}</g>{/if}
    {#if u > 0 && q.antes > q.depois}{#each [276, 305, 334] as x (x)}<path d={`M ${x} ${yP - 48} V ${yP - 18} m -5 -8 l 5 8 l 5 -8`} class="atm" />{/each}{/if}
    {#if fim}<text x="95" y="278" text-anchor="middle" class="simb">{fmt(-q.dU, 1)} kJ</text><text x="305" y="278" text-anchor="middle" class="simb">{fmt(-q.dH, 1)} kJ</text><text x="200" y="278" text-anchor="middle" class="rot">calor na água</text>{:else if c !== null}<text x="200" y="278" text-anchor="middle" class="rot-b">{q.eq}</text>{/if}
    {#if c === null}{#each QUEIMAS as f, i (f.id)}<text x={X[i]} y="342" text-anchor="middle" class="rot">{f.nome}</text><Peca casa={{ x: X[i]!, y: 310 }} alvos={[{ id: 'b', x: 95, y: 170, nome: 'bomba' }, { id: 'p', x: 305, y: 170, nome: 'cilindro' }]} raio={96} rotulo={`1 mol de ${f.nome}`} mostrarLugares={false} aoencaixar={() => { c = i; u = 0; }}>{#snippet children()}{@render amostra(i)}{/snippet}</Peca>{/each}
    {:else if !u}<text x="200" y="342" text-anchor="middle" class="rot">faísca</text><Peca casa={{ x: 200, y: 308 }} alvos={[{ id: 'b', x: 95, y: 170, nome: 'bomba' }, { id: 'p', x: 305, y: 170, nome: 'cilindro' }]} raio={100} rotulo="Faísca" mostrarLugares={false} aoencaixar={() => (u = 0.01)}>{#snippet children()}<path d="M 4 -20 L -11 3 H -1 L -5 20 L 11 -5 H 1 Z" class="raio-f" />{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if c === null}{vistos.length ? 'Queime outro combustível. O êmbolo vai descer outra vez?' : 'Ponha um combustível num dos recipientes: o outro recebe a mesma porção.'}
    {:else if !u}{fmt(q.antes, 1)} mol de gás antes, {fmt(q.depois, 1)} depois. O que o êmbolo vai fazer? Solte a faísca.
    {:else if !fim}Queimando…
    {:else if Math.abs(dif) < 0.05}Um gás entra, um gás sai: o êmbolo não andou, ninguém fez trabalho, e o calor é o mesmo.
    {:else}O êmbolo desceu: a atmosfera fez {fmt(dif, 1)} kJ de trabalho sobre o gás, e esses {fmt(dif, 1)} kJ saíram como calor a mais. Na bomba, q = ΔU; no êmbolo, q = ΔH.{/if}
  </p>
  <div class="linha">{#if fim}<button type="button" class="recomecar" onclick={() => { c = null; u = 0; }}>Trocar o combustível</button>{/if}<button type="button" class="recomecar" onclick={() => { c = null; u = 0; vistos = []; }}>Recomeçar</button></div>
</section>

<style>
  .cuba { fill: none; stroke: var(--texto-secundario); stroke-width: 3; } .agua { fill: var(--destaque-suave); } .aco { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.6; } .dentro { fill: var(--superficie); } .g1 { fill: var(--destaque); } .g2 { fill: var(--redox); } .fogo { fill: var(--solidos); opacity: 0.6; } .atm { fill: none; stroke: var(--texto-secundario); stroke-width: 2.6; }
  .graf { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.6; } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; } .benz { fill: var(--solidos-suave); stroke: var(--solidos); } .propa { fill: var(--elementos-suave); stroke: var(--elementos); stroke-width: 2.2; } .raio-f { fill: var(--solidos); stroke: var(--texto); stroke-width: 1.4; stroke-linejoin: round; }
</style>
