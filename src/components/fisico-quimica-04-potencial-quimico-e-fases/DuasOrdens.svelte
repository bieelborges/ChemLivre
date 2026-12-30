<script lang="ts">
  // Cena 6: o mesmo calor entra no gelo e num cristal alongado. No gelo o termômetro trava e S salta; no cristal, a célula vira cubo sem parada.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { CP2, entropia, primeiraOrdem, Q1, Q2, QC, segundaOrdem } from '../../lib/fisico-quimica-04-figuras';
  let { descricao }: { descricao: string } = $props();
  let q = $state(0), max = $state(0), t = $state(0);
  $effect(() => animar((dt) => (t += dt)));
  const a = $derived(primeiraOrdem(q)), b = $derived(segundaOrdem(q)), T1 = primeiraOrdem(1).T;
  const parado = $derived(q > Q1 && q < Q2);
  function ir(v: number) { q = lim(v, 0, 1); max = Math.max(max, q); }
  const yt = (T: number) => 130 - ((T - 0.65) / 0.7) * 100;
  // gelo: rede em hexágonos que se desmancha de cima para baixo
  const N = 36, gelo = Array.from({ length: N }, (_, i) => { const l = Math.floor(i / 6), k = i % 6; return { x: 46 + k * 16, y: 34 + l * 18 + ((k + l) % 2 ? 4 : -4), fx: 44 + sorte(i, 4) * 86, fy: 78 + sorte(i, 5) * 54 }; });
  const solta = (i: number) => lim(a.f * (N + 5) - i, 0, 5) / 5;
  // célula: lado da base cresce até igualar a altura (exagerado)
  const alt = $derived(1 + 0.05 * q + (q > QC ? (q - QC) * 0.14 : 0)), lado = $derived(q < QC ? 0.66 + (1.025 - 0.66) * (q / QC) : alt);
  // projeção ortográfica (giro de 30°, vista 20° de cima): um cubo de verdade parece cubo
  const pr = (x: number, y: number, z: number) => ({ x: 272 + (0.866 * x - 0.5 * y) * 41 * lado, y: 87 + ((0.5 * x + 0.866 * y) * 0.342 * lado - z * 0.94 * alt) * 41 });
  const NOS = [-0.5, 0.5].flatMap((x) => [-0.5, 0.5].flatMap((y) => [-0.5, 0.5].map((z) => [x * 1.7, y * 1.7, z * 1.7] as const)));
  const ARE = NOS.flatMap((u, i) => NOS.slice(i + 1).filter((v) => u.filter((w, k) => w !== v[k]).length === 1).map((v) => [u, v] as const));
  // gráficos: S(T) e Cp(T), revelados até o maior calor já dado
  const gx = (o: number, T: number) => o + ((T - 0.68) / 0.66) * 132, ys = (s: number) => 262 - s * 66, yc = (c: number) => 350 - c * 24;
  const curva = (m: typeof primeiraOrdem, o: number) => Array.from({ length: 61 }, (_, i) => { const v = (max * i) / 60; return `${gx(o, m(v).T).toFixed(1)},${ys(entropia(m, v, 40)).toFixed(1)}`; }).join(' ');
  const ate = (m: typeof primeiraOrdem, o: number) => gx(o, m(max).T);
  const cp1 = $derived(`M ${gx(26, 0.7)} ${yc(1)} H ${ate(primeiraOrdem, 26)}` + (max > Q1 ? ` M ${gx(26, 1)} ${yc(1)} V 294` : ''));
  const cp2 = $derived(max <= QC ? `M ${gx(222, 0.7)} ${yc(CP2)} H ${ate(segundaOrdem, 222)}` : `M ${gx(222, 0.7)} ${yc(CP2)} H ${gx(222, 1)} V ${yc(1)} H ${ate(segundaOrdem, 222)}`);
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Transições de primeira e de segunda ordem">
  <svg viewBox="0 0 380 432" class="cena-svg" role="group" aria-label={descricao}>
    <text x="86" y="14" text-anchor="middle" class="rot-b">gelo</text><text x="272" y="14" text-anchor="middle" class="rot-b">cristal alongado</text>
    <!-- gelo -->
    <rect x="34" y="24" width="104" height="116" class="f-gelo" /><rect x="34" y={24 + (1 - a.f) * 0} width="104" height="116" class="f-agua" opacity={a.f} />
    {#each gelo as g, i (i)}{@const s = solta(N - 1 - i)}<circle cx={g.x + (g.fx - g.x) * s + s * Math.sin(t * 2 + i) * 4 + (1 - s) * Math.sin(t * 9 + i * 2) * q} cy={g.y + (g.fy - g.y) * s + s * Math.cos(t * 1.7 + i * 2) * 4} r="5.500" class="mol" class:liq={s > 0.5} />{/each}
    <path d="M 34 22 V 140 H 138 V 22" class="vidro-c" />
    <!-- célula do cristal -->
    {#each ARE as [u, v], i (i)}{@const m = pr(...u)}{@const n = pr(...v)}<line x1={m.x} y1={m.y} x2={n.x} y2={n.y} class="lig" class:vert={u[2] !== v[2]} />{/each}
    {#each NOS as u, i (i)}{@const m = pr(...u)}<circle cx={m.x + Math.sin(t * 8 + i) * q * 1.4} cy={m.y + Math.cos(t * 9 + i) * q * 1.4} r="8" class="atomo" />{/each}
    <!-- termômetros -->
    {#each [{ x: 158, T: a.T, trava: parado }, { x: 354, T: b.T, trava: false }] as m (m.x)}<rect x={m.x - 6} y="24" width="12" height="112" rx="6" class="term" /><rect x={m.x - 2.5} y={yt(m.T)} width="5" height={140 - yt(m.T)} class="merc" /><circle cx={m.x} cy="142" r="9" class="merc" /><path d={`M ${m.x + 7} ${yt(1)} h 7`} class="eixo" />{#if m.trava}<circle cx={m.x} cy={yt(m.T)} r="12" class="trava" />{/if}{/each}
    <!-- placa de aquecimento -->
    <rect x="18" y="154" width="350" height="12" rx="4" class="placa" /><path d="M 30 160 H 356" class="resist" opacity={0.25 + q * 0.75} />
    <!-- gráficos -->
    {#each [26, 222] as o (o)}<path d={`M ${o} 186 V 266 H ${o + 140} M ${o} 288 V 350 H ${o + 140}`} class="eixo" /><path d={`M ${gx(o, 1)} 190 V 350`} class="guia-c" /><text x={o + 5} y="194" class="rot">S</text><text x={o + 5} y="298" class="rot">C<tspan dy="3" font-size="9">p</tspan></text><text x={o + 140} y="364" text-anchor="end" class="rot">T</text>{/each}
    <polyline points={curva(primeiraOrdem, 26)} class="cv" /><polyline points={curva(segundaOrdem, 222)} class="cv" /><path d={cp1} class="cv" /><path d={cp2} class="cv" />{#if max > Q1}<text x={gx(26, 1) + 5} y="298" class="rot-b">∞</text>{/if}
    <circle cx={gx(26, a.T)} cy={ys(entropia(primeiraOrdem, q))} r="5.500" class="ponto" /><circle cx={gx(222, b.T)} cy={ys(entropia(segundaOrdem, q))} r="5.500" class="ponto" />
    <!-- calor -->
    <path d="M 50 396 H 330" class="trilho" /><path d={`M 50 396 H ${50 + q * 280}`} class="calor" /><path d={`M ${50 + q * 280} 378 q 2 10 9 15 q 7 7 5 14 q -3 11 -14 11 q -12 0 -14 -11 q -1 -7 5 -12 q 1 5 5 6 q -1 -12 4 -23 Z`} class="chama" /><path d={`M ${50 + q * 280} 402 q 7 6 5 10 q -2 4 -5 4 q -4 0 -5 -4 q -1 -4 5 -10 Z`} class="miolo" />
    <text x="190" y="430" text-anchor="middle" class="rot">calor dado aos dois</text>
    <Alca x={50 + q * 280} y={398} w={56} h={52} rotulo="Calor dado às duas amostras" min={0} max={100} valor={Math.round(q * 100)} texto={`${Math.round(q * 100)} por cento; gelo ${a.f === 0 ? 'inteiro' : a.f === 1 ? 'derretido' : 'derretendo, termômetro parado'}; cristal ${q < QC ? 'alongado' : 'cúbico'}`} cursor="ew-resize" aomover={(p) => ir((p.x - 50) / 280)} aoseta={(d) => ir(q + d * 0.04)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if max < 0.05}As duas amostras recebem o mesmo calor. Um dos termômetros vai travar no meio do caminho. Qual? Arraste a chama.
    {:else if parado && q < QC}O do gelo travou: o calor desmancha a rede em vez de aquecer, e S sobe a prumo. No cristal, a base cresce mais que a altura.
    {:else if parado}O gelo ainda derrete na mesma temperatura. O cristal já virou cubo, e o termômetro dele nem parou.
    {:else if q >= Q2}No gelo, S saltou e C<sub>p</sub> foi ao infinito: primeira ordem. No cristal, S só mudou de ritmo e C<sub>p</sub> desceu um degrau: segunda ordem.
    {:else}Os dois esquentam. Continue.{/if}
  </p>
</section>

<style>
  .f-gelo { fill: var(--quimiometria-suave); } .f-agua { fill: var(--destaque-suave); } .mol { fill: var(--quimiometria); } .mol.liq { fill: var(--destaque); }
  .lig.vert { stroke: var(--redox); stroke-width: 3.4; } .atomo { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.4; }
  .term { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; } .merc { fill: var(--erro); } .trava { fill: none; stroke: var(--erro); stroke-width: 2.4; }
  .placa { fill: var(--texto-secundario); } .resist { stroke: var(--erro); stroke-width: 4; stroke-dasharray: 14 5; } .trilho { stroke: var(--borda); stroke-width: 8; stroke-linecap: round; } .calor { stroke: var(--erro); stroke-width: 8; stroke-linecap: round; } .chama { fill: var(--erro); stroke: var(--superficie); stroke-width: 1.5; pointer-events: none; } .miolo { fill: var(--solidos-suave); pointer-events: none; }
  .cv { fill: none; stroke: var(--redox); stroke-width: 2.6; stroke-linejoin: round; }
</style>
