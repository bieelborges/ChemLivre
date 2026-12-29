<script lang="ts">
  // Cena 2: um vaso fechado, o termômetro que se puxa e uma viga em equilíbrio com o líquido de um lado e o vapor do outro.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, liquidoVapor } from '../../lib/fisico-quimica-06-diagramas';
  let { descricao }: { descricao: string } = $props();

  const P = dados.ar.pontos;
  let T = $state(79.5), z = $state(0.5);
  const r = $derived(liquidoVapor(P, z, T));
  // 40 moléculas: em cada fase, a mistura é a da fase
  const nl = $derived(Math.round(r.liq * 40)), ml = $derived(Math.round(nl * r.x)), mv = $derived(Math.round((40 - nl) * r.y));
  const nivel = $derived(150 - r.liq * 66);
  const jit = (k: number, s: number) => (Math.sin(k * 12.9898 + s * 78.233) * 43758.5453) % 1;
  const pos = (k: number) => k < nl ? { x: 38 + ((k * 37) % 100) + 6, y: nivel + 9 + (((k * 17) % 10) / 10) * Math.max(2, 134 - nivel) } : { x: 44 + Math.abs(jit(k, 1)) * 92, y: 28 + Math.abs(jit(k, 2)) * Math.max(4, nivel - 42) };
  const eM = (k: number) => (k < nl ? k < ml : k - nl < mv);
  // termômetro e viga
  const ty = (t: number) => 146 - ((t - 76) / 16) * 118, bx = (x: number) => 40 + x * 280;
  const gx = (x: number) => 34 + x * 172, gy = (t: number) => 176 - ((t - 76) / 16) * 152;
  const v = (n: number) => n.toFixed(2).replace('.', ',');
  const nT = (t: number) => t.toFixed(1).replace('.', ',');
  const lado = (f: number) => 8 + Math.sqrt(f) * 30;
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="A alavanca das fases">
  <div class="par">
    <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
      <rect x="34" y="14" width="112" height="140" rx="10" class="vidro-c" /><path d={`M 36 ${nivel} H 144 V 146 Q 144 152 138 152 H 42 Q 36 152 36 146 Z`} class="agua" />
      {#each Array(40) as _, k (k)}{@const q = pos(k)}<circle cx={q.x} cy={q.y} r="4" class="m" class:met={eM(k)} />{/each}
      <circle cx="172" cy="30" r="5" class="m met" /><text x="182" y="34" class="rot">O₂</text><circle cx="172" cy="50" r="5" class="m" /><text x="182" y="54" class="rot">N₂</text>
      <!-- termômetro -->
      <rect x="293" y="18" width="14" height="138" rx="7" class="vidro-c" /><rect x="296" y={ty(T)} width="8" height={154 - ty(T)} class="merc" /><path d={`M 310 ${ty(T)} l 12 -8 v 16 Z`} class="alca" />
      <text x="286" y={ty(T) + 4} text-anchor="end" class="rot-b">{nT(T)} K</text>
      <!-- viga -->
      <path d={`M ${bx(z)} 236 l -12 24 h 24 Z`} class="alca" />
      <line x1={bx(r.fases === 2 ? r.x : z)} y1="234" x2={bx(r.fases === 2 ? r.y : z)} y2="234" class="viga" />
      {#if r.liq > 0}{@const s = lado(r.liq)}<rect x={bx(r.x) - s / 2} y={232 - s} width={s} height={s} rx="3" class="agua borda" /><text x={bx(r.x)} y={226 - s} text-anchor="middle" class="rot-b">líquido</text>{/if}
      {#if r.liq < 1}{@const s = lado(1 - r.liq)}<rect x={bx(r.y) - s / 2} y={232 - s} width={s} height={s} rx="3" class="gas borda" /><text x={bx(r.y)} y={r.fases === 2 && (r.y - r.x) * 280 < 60 ? 282 : 226 - s} text-anchor="middle" class="rot-b">vapor</text>{/if}
      <line x1="40" y1="264" x2="320" y2="264" class="eixo" /><text x="40" y="280" class="rot">N₂</text><text x="320" y="280" text-anchor="end" class="rot">O₂</text>
      <Alca x={316} y={ty(T)} rotulo="Temperatura" min={76} max={92} valor={Math.round(T)} texto={`${nT(T)} kelvin`} cursor="ns-resize" aomover={(p) => (T = lim(76 + ((146 - p.y) / 118) * 16, 76, 92))} aoseta={(d) => (T = lim(T + d * 0.5, 76, 92))} />
      <Alca x={bx(z)} y={252} h={44} rotulo="Apoio da viga: fração de O₂" min={5} max={95} valor={Math.round(z * 100)} texto={`${Math.round(z * 100)} por cento`} cursor="ew-resize" aomover={(p) => (z = lim((p.x - 40) / 280, 0.05, 0.95))} aoseta={(d) => (z = lim(z + d * 0.02, 0.05, 0.95))} />
    </svg>
    <svg viewBox="0 0 220 200" class="cena-svg grafico" role="img" aria-label={`Diagrama T–x. ${r.fases === 2 ? `Líquido ${v(r.x)}, vapor ${v(r.y)}.` : 'Uma fase só.'}`}>
      <path d="M 34 14 V 180 H 212" class="eixo" /><polygon points={[...P.map((p) => `${gx(p[1])},${gy(p[0])}`), ...[...P].reverse().map((p) => `${gx(p[2])},${gy(p[0])}`)].join(' ')} class="lente" />
      <text x="4" y="12" class="rot">T / K</text><text x="206" y="172" text-anchor="end" class="rot">só líquido</text><text x="42" y="34" class="rot">só vapor</text>
      <line x1={gx(z)} x2={gx(z)} y1="22" y2="180" class="guia-c" />
      {#if r.fases === 2}<line x1={gx(r.x)} x2={gx(r.y)} y1={gy(T)} y2={gy(T)} class="viga" /><circle cx={gx(r.x)} cy={gy(T)} r="4" class="agua borda" /><circle cx={gx(r.y)} cy={gy(T)} r="4" class="gas borda" />{/if}
      <circle cx={gx(z)} cy={gy(T)} r="4.5" class="ponto" /><text x="34" y="196" class="rot">N₂</text><text x="212" y="196" text-anchor="end" class="rot">O₂</text>
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if r.fases === 1 && r.liq}Tudo líquido. Puxe o termômetro para cima. Preveja: a primeira bolha terá mais ou menos O₂ que o líquido?
    {:else if r.fases === 1}Tudo vapor, com a mesma composição do começo: {v(z)}.
    {:else}Líquido com {v(r.x)} de O₂, vapor com {v(r.y)}. O apoio fica em {v(z)}: {r.liq > 0.53 ? 'perto do líquido, então há mais líquido' : r.liq < 0.47 ? 'perto do vapor, então há mais vapor' : 'no meio, metade de cada'} ({Math.round(r.liq * 100)}% líquido).{/if}
  </p>
</section>

<style>
  .agua { fill: var(--destaque-suave); } .gas { fill: var(--quimiometria-suave); } .borda { stroke: var(--texto); stroke-width: 1.4; }
  .m { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; } .m.met { fill: var(--redox); stroke: var(--redox); }
  .merc { fill: var(--erro); } .viga { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; } .lente { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.8; }
</style>
