<script lang="ts">
  // Cena 3: puxe o canto do cubo sobre a balança até contar 1 mol. Os cinco cubos ficam na prateleira, em escala.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import dados from '../../data/quimica-geral-02-mol-e-estequiometria.json';
  import { AVOGADRO, umMol } from '../../lib/quimica-geral-02-mol-e-estequiometria';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  const IT = dados.escalas_de_mol.map((e) => ({ id: e.id, nome: e.nome.replace(/ \(.*/, ''), ...umMol(e.id) }));
  let sel = $state(2), n = $state(0.2), prontos = $state<string[]>([]);
  const it = $derived(IT[sel]!), E = 15.5; // px por cm: aresta real
  const a = $derived(E * Math.cbrt(it.volume_cm3 * n)), certo = $derived(n === 1), px = 160, base = 206;
  const CF: Record<string, string> = { ferro: 'c-fe', cobre: 'c-cu', agua: 'c-ag', sal: 'c-sal', sacarose: 'c-sac' };
  function ir(v: number) { n = lim(v, 0.02, 1.3); if (Math.abs(n - 1) < 0.035) { n = 1; if (!prontos.includes(it.id)) prontos = [...prontos, it.id]; } }
  const cx = (i: number) => [30, 88, 150, 220, 316][i]!;
</script>

{#snippet cubo(id: string, x: number, y: number, l: number)}{@const p = l * 0.32}<path d={`M ${x} ${y} h ${l} v ${-l} h ${-l} Z`} class={CF[id]} /><path d={`M ${x} ${y - l} l ${p} ${-p} h ${l} l ${-p} ${p} Z M ${x + l} ${y} l ${p} ${-p} v ${-l} l ${-p} ${p} Z`} class={`${CF[id]} lado`} />{/snippet}

<section role="group" class="bloco fv" data-area="solidos" aria-label="Pesar um mol">
  <svg viewBox="0 0 400 392" class="cena-svg" role="group" aria-label={descricao}>
    <!-- balança -->
    <rect x="70" y={base} width="260" height="8" rx="3" class="pratoB" /><path d={`M 96 ${base + 8} H 304 L 318 ${base + 48} H 82 Z`} class="corpo" /><rect x="148" y={base + 16} width="104" height="24" rx="4" class="visor" /><text x="200" y={base + 34} text-anchor="middle" class="simb">{fmt(n * it.massa_g, 1)} g</text>
    {@render cubo(it.id, px, base, a)}
    <path d={`M ${px + a} ${base - a} l 13 -13 m -9 0 h 9 v 9`} class="puxa" /><circle cx={px + a + 15} cy={base - a - 15} r="10" class="alca" />
    <!-- contador -->
    <text x="10" y="26" class="rot">entidades no cubo</text><text x="10" y="48" class="simb">{fmt((n * AVOGADRO) / 1e23, 2)} × 10²³</text><path d="M 14 62 V 180" class="trilho" /><path d={`M 14 180 V ${180 - Math.min(1.3, n) * 90}`} class="cheio" class:certo /><path d="M 6 90 H 24" class="eixo" /><text x="30" y="94" class="rot-b">1 mol</text>
    {#if !certo}<Alca x={px + a + 15} y={base - a - 15} rotulo={`Canto do cubo de ${it.nome}`} min={0} max={130} valor={Math.round(n * 100)} texto={`${fmt(n, 2)} mol, ${fmt(n * it.massa_g, 1)} gramas`} cursor="nesw-resize" aomover={(q) => { const l = Math.max(4, (q.x - px - 15 + (base - 15 - q.y)) / 2); ir((l / E) ** 3 / it.volume_cm3); }} aoseta={(d) => ir(n + d * 0.05)} />{/if}
    <!-- prateleira: cubos de 1 mol já feitos, ou só o nome -->
    <path d="M 6 356 H 394" class="prateleira" />
    {#each IT as q, i (q.id)}{@const l = E * Math.cbrt(q.volume_cm3) * 0.62}<text x={cx(i) + 12} y="376" text-anchor="middle" class="rot">{q.nome}</text>
      {#if prontos.includes(q.id)}{@render cubo(q.id, cx(i) - l / 2 + 8, 354, l)}<text x={cx(i) + 12} y={344 - l * 1.32} text-anchor="middle" class="rot-b">{fmt(q.massa_g, 0)} g</text>
      {:else if i !== sel}<Peca casa={{ x: cx(i) + 10, y: 338 }} alvos={[{ id: 'b', x: 200, y: 190, nome: 'balança' }]} raio={80} w={52} rotulo={`Cubo de ${q.nome}`} mostrarLugares={false} aoencaixar={() => { sel = i; n = 0.2; }}>{#snippet children()}{@render cubo(q.id, -13, 14, 22)}{/snippet}</Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if prontos.length === IT.length}Os cinco cubos têm a mesma contagem de partículas. O que muda é quanto cada uma pesa e o espaço que ocupa.
    {:else if certo}Um mol de {it.nome.toLowerCase()}: {fmt(it.massa_g, 1)} g em {fmt(it.volume_cm3, 1)} cm³. {prontos.length < 2 ? 'Leve outro cubo da prateleira à balança. A massa vai ser a mesma?' : 'Falta pouco: leve outro cubo.'}
    {:else if n > 1}Passou de um mol. Empurre o canto de volta.
    {:else}Puxe o canto do cubo de {it.nome.toLowerCase()} até ele ter 1 mol, 6,02 × 10²³ entidades.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { sel = 2; n = 0.2; prontos = []; }}>Recomeçar</button>
</section>

<style>
  path[class^='c-'] { stroke: var(--texto); stroke-width: 1.8; stroke-linejoin: round; } .c-fe { fill: var(--texto-secundario); } .c-cu { fill: var(--elementos); } .c-ag { fill: var(--destaque-suave); } .c-sal { fill: var(--superficie); } .c-sac { fill: var(--solidos-suave); } .lado { filter: brightness(0.86); }
  .pratoB { fill: var(--texto-secundario); } .corpo { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 2; stroke-linejoin: round; } .visor { fill: var(--superficie); stroke: var(--texto-secundario); } .puxa { fill: none; stroke: var(--destaque); stroke-width: 2; }
  .trilho { stroke: var(--borda); stroke-width: 12; } .cheio { stroke: var(--destaque); stroke-width: 12; } .cheio.certo { stroke: var(--acidos); } .prateleira { stroke: var(--texto-secundario); stroke-width: 4; }
</style>
