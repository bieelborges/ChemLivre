<script lang="ts">
  // Cena 5: partir um cubo de mármore em ácido. Mesma massa, mais área, mais bolhas.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { area } from '../../lib/quimica-geral-09-cinetica';
  let { descricao }: { descricao: string } = $props();
  let n = $state(1), t = $state(0);
  $effect(() => animar((dt) => { t += dt; }));
  const A = $derived(area(n)), L0 = 92, gap = $derived(n === 1 ? 0 : 26 / (n - 1)), l = $derived(L0 / n);
  // projeção isométrica simples: eixos x (direita-baixo), y (esquerda-baixo), z (cima)
  const iso = (x: number, y: number, z: number) => ({ x: 150 + (x - y) * 0.75, y: 206 + (x + y) * 0.38 - z * 0.86 });
  const pol = (q: { x: number; y: number }[]) => q.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const cubos = $derived.by(() => { const o: { t: string; e: string; d: string }[] = [], p = l + gap, s = (L0 + 26 * (n > 1 ? 1 : 0)) / 2; for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { const a = x * p - s, b = y * p - s, c = z * p; o.push({ t: pol([iso(a, b, c + l), iso(a + l, b, c + l), iso(a + l, b + l, c + l), iso(a, b + l, c + l)]), e: pol([iso(a, b + l, c), iso(a + l, b + l, c), iso(a + l, b + l, c + l), iso(a, b + l, c + l)]), d: pol([iso(a + l, b, c), iso(a + l, b + l, c), iso(a + l, b + l, c + l), iso(a + l, b, c + l)]) }); } return o; });
  const bol = $derived(Array.from({ length: A * 9 }, (_, i) => { const u = (i * 0.618034) % 1, v = ((i * 0.7548777) % 1 + t * (0.32 + 0.2 * u)) % 1; return { x: 78 + u * 144 + Math.sin(t * 2 + i) * 3, y: 238 - v * 180, r: 2.4 + ((i * 0.37) % 1) * 2.4 }; }));
  const hx = $derived(312), hy = $derived(250 - ((n - 1) / 3) * 160);
  const muda = (v: number) => (n = lim(Math.round(v), 1, 4));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Partir o cubo">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 40 30 V 276 Q 40 292 56 292 H 244 Q 260 292 260 276 V 30" class="vidro-c" /><path d="M 42 58 H 258 V 276 Q 258 290 244 290 H 56 Q 42 290 42 276 Z" class="acido" />
    {#each cubos as c, i (`${n}-${i}`)}<polygon points={c.e} class="fe" /><polygon points={c.d} class="fd" /><polygon points={c.t} class="ft" />{/each}
    {#each bol as b, i (i)}<circle cx={b.x} cy={b.y} r={b.r} class="bol" />{/each}
    <path d="M 312 90 V 250" class="eixo" />{#each [1, 2, 3, 4] as q (q)}<circle cx="312" cy={250 - ((q - 1) / 3) * 160} r="4" class="mk" />{/each}<circle cx={hx} cy={hy} r="11" class="alca" /><text x="312" y="278" text-anchor="middle" class="rot">inteiro</text><text x="312" y="72" text-anchor="middle" class="rot">picado</text>
    <Alca x={hx} y={hy} w={54} h={54} rotulo="Partir o sólido" min={1} max={4} valor={n} texto={`${n ** 3} pedaços, área ${A} vezes`} cursor="ns-resize" aomover={(p) => muda(1 + ((250 - p.y) / 160) * 3)} aoseta={(d) => muda(n - d)} />
    <text x="312" y="24" text-anchor="middle" class="rot">área</text><text x="312" y="46" text-anchor="middle" class="simb">{A} ×</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n === 1}Um cubo de mármore borbulha em ácido. Se você o partir, a massa é a mesma. E a velocidade?
    {:else if n < 4}{n ** 3} pedaços, a mesma massa e {A} vezes mais superfície. Só o que está exposto reage.
    {:else}64 pedaços, 4 vezes mais superfície e muito mais bolhas. Farinha no ar vai tão longe nisso que pode explodir.{/if}
  </p>
</section>

<style>
  .acido { fill: var(--destaque-suave); opacity: 0.45; } .ft { fill: var(--superficie); } .fe { fill: var(--borda); } .fd { fill: var(--texto-secundario); } .ft, .fe, .fd { stroke: var(--texto); stroke-width: 0.9; stroke-linejoin: round; } .bol { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.4; opacity: 0.85; } .mk { fill: var(--texto-secundario); }
</style>
