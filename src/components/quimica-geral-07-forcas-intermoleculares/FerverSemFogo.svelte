<script lang="ts">
  // Cena 4: a água ferve quando sua pressão de vapor alcança a pressão de fora; dá para chegar lá esquentando ou bombeando.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { pVapor, tEbulicao } from '../../lib/quimica-geral-07-forcas-intermoleculares';
  let { descricao }: { descricao: string } = $props();
  let T = $state(60), p = $state(101.3), ferveu = $state<number | null>(null), t = $state(0), cabo = $state(0);
  const pv = $derived(pVapor(T)), ferve = $derived(pv >= p - 0.02);
  $effect(() => { if (ferve) ferveu = p; });
  $effect(() => animar((dt) => { t += dt; if (ferve) { const e = tEbulicao(lim(p, 0.62, 101.3)); if (T > e) T = Math.max(e, T - dt * 4); } }));
  const bomba = (v: number) => { const c = lim(v, 0, 1); p = Math.exp(Math.log(101.3) + c * (Math.log(2) - Math.log(101.3))); cabo = c; if (semMovimento() && pVapor(T) > p) { ferveu = p; T = tEbulicao(p); } };
  const gx = (c: number) => 214 + c * 1.24, gy = (k: number) => 176 - (k / 101.3) * 134, n = (v: number) => (v < 10 ? v.toFixed(1).replace('.', ',') : String(Math.round(v)));
  const curva = Array.from({ length: 41 }, (_, i) => `${gx(i * 2.5)},${gy(pVapor(i * 2.5))}`).join(' ');
  const bolhas = $derived(Array.from({ length: 12 }, (_, i) => { const u = (t * 0.7 + i * 0.37) % 1; return { x: 58 + ((i * 37) % 64), y: 196 - u * 56, r: 2 + u * 4 }; }));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Ferver sem fogo">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <!-- campânula com o copo -->
    <path d="M 22 214 V 86 A 68 62 0 0 1 158 86 V 214" class="vidro-c" /><path d="M 10 214 H 170" class="base" />
    <path d="M 48 116 V 204 H 132 V 116" class="vidro-c" /><path d="M 49 138 H 131 V 203 H 49 Z" class="agua" />
    {#if ferve}{#each bolhas as b, i (i)}<circle cx={b.x} cy={b.y} r={b.r} class="bol" />{/each}{/if}
    {#each Array(Math.round(lim(p / 101.3, 0, 1) * 16)) as _, i (i)}<circle cx={38 + ((i * 47) % 104)} cy={48 + ((i * 23) % 58)} r="2.6" class="molec" />{/each}
    <path d="M 90 214 V 252 H 196" class="cano" />
    <!-- bomba -->
    <rect x="196" y="236" width="96" height="32" rx="4" class="vidro-c" /><rect x={200 + cabo * 66} y="238" width="8" height="28" class="embolo" /><path d={`M ${208 + cabo * 66} 252 H ${306 + cabo * 28}`} class="haste" /><circle cx={310 + cabo * 28} cy="252" r="9" class="alca" />
    <text x="200" y="288" class="rot">puxe a bomba</text><text x="200" y="226" class="rot-b">fora: {n(p)} kPa</text>
    <Alca x={310 + cabo * 28} y={252} rotulo="Cabo da bomba de vácuo" min={0} max={100} valor={Math.round(cabo * 100)} texto={`pressão ${n(p)} quilopascals`} cursor="ew-resize" aomover={(q) => bomba((q.x - 310) / 28)} aoseta={(d) => bomba(cabo + d * 0.04)} />
    <!-- termômetro -->
    <rect x="24" y="286" width="130" height="8" rx="4" class="trilho" /><rect x="24" y="286" width={T * 1.3} height="8" rx="4" class="merc" /><circle cx={24 + T * 1.3} cy="290" r="9" class="alca" /><text x="24" y="318" class="rot">0</text><text x="90" y="318" text-anchor="middle" class="rot-b">{Math.round(T)} °C</text><text x="160" y="318" text-anchor="end" class="rot">100</text>
    <Alca x={24 + T * 1.3} y={290} w={48} h={44} rotulo="Temperatura da água" min={0} max={100} valor={Math.round(T)} texto={`${Math.round(T)} graus`} cursor="ew-resize" aomover={(q) => (T = lim((q.x - 24) / 1.3, 0, 100))} aoseta={(d) => (T = lim(T + d * 2, 0, 100))} />
    <!-- mapa -->
    <path d="M 214 34 V 176 H 344" class="eixo" /><polyline points={curva} class="curva-e" /><text x="218" y="28" class="rot">pressão, kPa</text><text x="344" y="192" text-anchor="end" class="rot">100 °C</text><text x="214" y="192" class="rot">0</text>
    <path d={`M 214 ${gy(p)} H 340`} class="guia-c" /><path d={`M ${gx(T)} 176 V ${gy(pv)}`} class="guia-c" /><circle cx={gx(T)} cy={gy(pv)} r="6" class="ponto" />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ferve}Ferveu a {Math.round(T)} °C! As bolhas de vapor só resistem quando empurram tanto quanto o ar de fora. {T < 95 ? 'Sem fogo, a água esfria enquanto ferve.' : 'Ao nível do mar, isso só acontece a 100 °C.'}
    {:else if ferveu !== null}Parou de ferver: a {Math.round(T)} °C o vapor faz {n(pv)} kPa, e o ar de fora, {n(p)}. Esquente ou bombeie mais.
    {:else}Água a {Math.round(T)} °C: seu vapor faz {n(pv)} kPa, menos que o ar de fora. Faça ferver sem passar de 60 °C.{/if}
  </p>
</section>

<style>
  .agua { fill: var(--destaque-suave); } .bol { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.4; } .molec { fill: var(--texto-secundario); opacity: 0.7; } .base { stroke: var(--texto); stroke-width: 5; } .cano { fill: none; stroke: var(--texto-secundario); stroke-width: 5; } .embolo { fill: var(--texto); } .haste { stroke: var(--texto); stroke-width: 3; }
  .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .merc { fill: var(--erro); }
</style>
