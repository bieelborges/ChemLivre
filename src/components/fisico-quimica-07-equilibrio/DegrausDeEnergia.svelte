<script lang="ts">
  // Cena 6: duas escadas de níveis. As de B começam mais alto; se os degraus dela forem apertados, cabem mais moléculas.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { fracaoB } from '../../lib/fisico-quimica-07-equilibrio';
  let { descricao }: { descricao: string } = $props();

  const E0 = 2, U = 26, N = 40; // B começa 2 unidades acima; altura por unidade; bolinhas
  let kT = $state(0.7), sB = $state(1), mexeu = $state({ t: false, s: false });
  const y = (e: number) => 236 - e * U;
  const nivA = Array.from({ length: 8 }, (_, k) => k), nivB = $derived(Array.from({ length: 60 }, (_, k) => E0 + k * sB).filter((e) => e <= 7.05));
  // bolinhas por nível: maiores restos, para somar N
  const pop = $derived.by(() => { const w = [...nivA.map((e) => ['a', e] as const), ...nivB.map((e) => ['b', e] as const)].map(([q, e]) => ({ q, e, w: Math.exp(-e / kT) })); const s = w.reduce((t, x) => t + x.w, 0); const r = w.map((x) => ({ ...x, r: (x.w / s) * N, n: Math.floor((x.w / s) * N) })); let f = N - r.reduce((t, x) => t + x.n, 0); [...r].sort((a, b) => b.r - b.n - (a.r - a.n)).forEach((x) => { if (f-- > 0) x.n++; }); return r; });
  const nB = $derived(pop.filter((x) => x.q === 'b').reduce((t, x) => t + x.n, 0)), fB = $derived(fracaoB(kT, E0, sB)), Kq = $derived(fB / (1 - fB));
  const ty = $derived(214 - ((kT - 0.4) / 3.2) * 170);
  const f = (n: number) => (n < 0.095 ? n.toFixed(2) : n.toFixed(1)).replace('.', ',');
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Degraus de energia">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <text x="88" y="22" text-anchor="middle" class="rot-b">A: {N - nB}</text><text x="222" y="22" text-anchor="middle" class="rot-b">B: {nB}</text>
    {#each nivA as e (e)}<line x1="28" x2="148" y1={y(e)} y2={y(e)} class="lig" />{/each}{#each nivB as e, i (i)}<line x1="162" x2="282" y1={y(e)} y2={y(e)} class="lig b" />{/each}
    {#each pop as l, i (i)}{#each Array(l.n) as _, k (k)}<circle cx={(l.q === 'a' ? 88 : 222) + (((k % 14) - (Math.min(l.n, 14) - 1) / 2) * 8.4)} cy={y(l.e) - 4.5 - Math.floor(k / 14) * 8.4} r="4" class={l.q === 'a' ? 'ma' : 'mb'} />{/each}{/each}
    <path d={`M 222 ${y(E0)} V ${y(0)}`} class="guia-c" /><text x="230" y="214" class="rot">B é mais alto</text>
    <path d={`M 286 ${y(E0 + sB * 3) } l 12 -8 v 16 Z`} class="alca" /><text x="285" y={y(E0 + sB * 3) + 22} class="rot">aperte</text>
    <rect x="346" y="36" width="10" height="188" rx="5" class="vidro-c" /><rect x="348.5" y={ty} width="5" height={222 - ty} class="merc" /><path d={`M 343 ${ty} l -11 -7 v 14 Z`} class="alca" /><text x="350" y="28" text-anchor="middle" class="rot-b">T</text>
    <text x="28" y="270" class="rot-b">K = B/A = {f(Kq)}</text><rect x="28" y="280" width="254" height="9" rx="4" class="ma" /><rect x={28 + 254 * (1 - fB)} y="280" width={254 * fB} height="9" rx="4" class="mb" />
    <Alca x={300} y={y(E0 + sB * 3)} w={46} rotulo="Espaço entre os degraus de B" min={10} max={100} valor={Math.round(sB * 100)} texto={`${Math.round(sB * 100)} por cento do espaço de A`} cursor="ns-resize" aomover={(p) => { sB = lim(((236 - p.y) / U - E0) / 3, 0.15, 1); mexeu.s = true; }} aoseta={(d) => { sB = lim(sB + d * 0.1, 0.15, 1); mexeu.s = true; }} />
    <Alca x={338} y={ty} w={44} rotulo="Temperatura" min={4} max={36} valor={Math.round(kT * 10)} texto={`kT igual a ${f(kT)} degraus de A`} cursor="ns-resize" aomover={(p) => { kT = lim(0.4 + ((214 - p.y) / 170) * 3.2, 0.4, 3.6); mexeu.t = true; }} aoseta={(d) => { kT = lim(kT + d * 0.2, 0.4, 3.6); mexeu.t = true; }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if Kq > 1.02}B venceu, com K = {f(Kq)}, mesmo começando mais alto. Os degraus apertados oferecem mais lugares ao alcance: é a entropia ganhando da energia.
    {:else if mexeu.t && !mexeu.s}{kT > 1.5 ? 'Mais quente, mais moléculas chegam a B, mas com degraus iguais A continua na frente.' : 'No frio, quase todas ficam embaixo, em A.'} Agora aperte os degraus de B, puxando a seta para baixo.
    {:else if mexeu.s}Degraus mais próximos, mais lugares por perto. {kT < 1.4 ? 'Falta calor para alcançá-los: suba T.' : 'Aperte mais.'}
    {:else}Quarenta moléculas podem ser A ou B. Virar B custa energia. Dá para B ficar com a maioria? Suba a temperatura e veja.{/if}
  </p>
</section>

<style>
  .b { stroke: var(--redox); } .ma { fill: var(--destaque); } .mb { fill: var(--redox); } .lig { stroke-width: 1.4; } .merc { fill: var(--erro); }
</style>
