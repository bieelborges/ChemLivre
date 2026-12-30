<script lang="ts">
  // Cena 2: janela de 8 nm num mol de argônio. Aumente a pressão e veja a distância média entre vizinhos encolher até poucos diâmetros.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { num as fmt } from '../figura-viva/num';
  import { animar } from '../figura-viva/animar';
  import { gasPorId, volumeMolarVanDerWaals, ATM, R } from '../../lib/fisico-quimica-01-gases-reais';
  import { vizinhanca } from '../../lib/fisico-quimica-01-figuras';
  let { descricao }: { descricao: string } = $props();
  const g = gasPorId('Ar'), T = 300, L = 8, PX = 260 / L;
  let p = $state(1), t = $state(0), maxP = $state(1);
  $effect(() => animar((dt) => (t += dt)));
  const v = $derived(vizinhanca(g, p, T)), Vr = $derived(volumeMolarVanDerWaals(p * ATM, T, g.a, g.b).faseVapor * 1000), Vi = $derived(((R * T) / (p * ATM)) * 1000);
  const n = $derived(Math.ceil(L / v.d) + 1), folga = $derived((v.d - v.diam) * PX * 0.42);
  const mol = $derived(Array.from({ length: n * n }, (_, k) => { const i = k % n, j = Math.floor(k / n); return { x: 70 + (i + 0.35 + (j % 2) * 0.3) * v.d * PX + folga * Math.sin(t * 2.1 + k * 1.7), y: 20 + (j + 0.4) * v.d * PX + folga * Math.cos(t * 1.8 + k * 2.3) }; }));
  const ir = (q: number) => { p = lim(q, 1, 800); maxP = Math.max(maxP, p); }, u = $derived(Math.log(p) / Math.log(800));
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="A que distância está o vizinho">
  <svg viewBox="0 0 400 352" class="cena-svg" role="group" aria-label={descricao}>
    <defs><clipPath id="jan-gr"><rect x="70" y="20" width="260" height="260" rx="6" /></clipPath></defs>
    <rect x="70" y="20" width="260" height="260" rx="6" class="jan" /><g clip-path="url(#jan-gr)">{#each mol as m, k (k)}<circle cx={m.x} cy={m.y} r={(v.diam / 2) * PX} class="arg" />{/each}</g><rect x="70" y="20" width="260" height="260" rx="6" class="vidro-c" />
    <path d="M 70 12 H 330 M 70 8 v 8 M 330 8 v 8" class="eixo" /><text x="200" y="8" text-anchor="middle" class="rot">8 nm</text>
    <!-- prensa: o parafuso desliza de 1 a 800 atm -->
    <path d="M 80 312 H 320" class="trilho" />{#each [1, 10, 100, 800] as m (m)}{@const x = 80 + (Math.log(m) / Math.log(800)) * 240}<path d={`M ${x} 318 v 7`} class="eixo" /><text {x} y="340" text-anchor="middle" class="rot">{m} atm</text>{/each}
    <circle cx={80 + 240 * u} cy="312" r="12" class="alca" /><Alca x={80 + 240 * u} y={312} rotulo="Pressão" min={1} max={800} valor={Math.round(p)} texto={`${fmt(p, 0)} atmosferas, vizinho a ${fmt(v.d / v.diam, 1)} diâmetros`} cursor="ew-resize" aomover={(q) => ir(800 ** ((q.x - 80) / 240))} aoseta={(d) => ir(p * 1.5 ** d)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    <strong>{fmt(p, 0)} atm: vizinho a {fmt(v.d / v.diam, 1)} diâmetros.</strong>
    {#if maxP < 3}Argônio a 300 K, moléculas e distâncias na mesma escala. Aumente a pressão.
    {:else if p < 20}Longe assim, nem o tamanho nem a atração contam. Volume molar: {fmt(Vr, 2)} dm³; pelo ideal, {fmt(Vi, 2)}.
    {:else if p < 250}Os vizinhos já se sentem. Volume molar: {fmt(Vr, 4)} dm³; pelo ideal, {fmt(Vi, 4)}.
    {:else}Quase encostando: o tamanho das moléculas manda. Volume molar: {fmt(Vr, 4)} dm³; pelo ideal, {fmt(Vi, 4)}.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { p = maxP = 1; }}>Recomeçar</button>
</section>

<style>.jan { fill: var(--superficie); } .arg { fill: var(--redox); stroke: var(--texto); stroke-width: 1; } .trilho { stroke: var(--borda); stroke-width: 8; stroke-linecap: round; }</style>
