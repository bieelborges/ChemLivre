<script lang="ts">
  // Cena 6: a cadeira do ciclo-hexano vira depressa ou devagar; o espectro mostra um sinal ou dois.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { forma, trocas } from '../../lib/organica-18-rmn';
  let { descricao }: { descricao: string } = $props();
  const YT = (t: number) => 206 - ((t + 100) / 130) * 150;
  let T = $state(25), f = $state(0), viu = $state<string[]>(['1']), mexeu = $state(false);
  const k = $derived(trocas(T + 273)), giro = $derived(lim((Math.log10(k) - 0.3) * 0.5, 0, 2)), estado = $derived(T > -40 ? '1' : T < -72 ? '2' : 'm');
  $effect(() => animar((dt) => { f += dt * giro; }));
  const s = $derived(giro < 0.05 ? (Math.cos(Math.PI * f) < 0 ? -1 : 1) : Math.max(-1, Math.min(1, 4 * Math.cos(Math.PI * f))));
  const proj = (x: number, y: number, z: number) => [150 + x, 92 + y * 0.34 - z * 0.94];
  const at = $derived(Array.from({ length: 6 }, (_, i) => { const a = ((i * 60 + 17) * Math.PI) / 180, g = i % 2 ? 1 : -1, c = Math.cos(a), q = Math.sin(a), z = 14 * g * s, u = (1 + s) / 2, w = 1 - u;
    const p = proj(66 * c, 66 * q, z), h = (rd: number, vz: number) => { const n = 32 / Math.hypot(rd, vz); return proj((66 + rd * n) * c, (66 + rd * n) * q, z + vz * n); };
    return { p, v: h(w, g * (u + 0.33 * w)), e: h(u, -g * (w + 0.33 * u)) }; }));
  const curva = $derived(Array.from({ length: 121 }, (_, i) => { const x = 120 - i * 2; return `${40 + i * 1.85},${(308 - forma(x, k) * 2100).toFixed(1)}`; }).join(' '));
  const muda = (t: number) => { T = lim(Math.round(t), -100, 30); mexeu = true; const e = T > -40 ? '1' : T < -72 ? '2' : 'm'; if (!viu.includes(e)) viu = [...viu, e]; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A foto borrada">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each at as a, i (i)}<path d={`M ${a.p[0]} ${a.p[1]} L ${a.v[0]} ${a.v[1]} M ${a.p[0]} ${a.p[1]} L ${a.e[0]} ${a.e[1]}`} class="hh" />{/each}<polygon points={at.map((a) => a.p.map((v) => v.toFixed(1)).join(',')).join(' ')} class="an" />{#each at as a, i (i)}<circle cx={a.v[0]} cy={a.v[1]} r="7" class="v" /><circle cx={a.e[0]} cy={a.e[1]} r="7" class="e" />{/each}
    <path d="M 30 308 H 274" class="eixo" /><polyline points={curva} class="cv" /><text x="30" y="212" class="rot">espectro</text>
    <path d="M 316 46 V 212" class="tub" /><path d={`M 316 ${YT(T)} V 212`} class="mer" /><circle cx="316" cy="222" r="14" class="bul" /><circle cx="316" cy={YT(T)} r="11" class="pega" /><text x="316" y="26" text-anchor="middle" class="rot-b">{String(T).replace('-', '−')} °C</text>
    <Alca x={316} y={YT(T)} rotulo="Temperatura" min={-100} max={30} valor={T} texto={`${T} graus Celsius, ${estado === '1' ? 'um sinal' : estado === '2' ? 'dois sinais' : 'sinal largo'}`} cursor="ns-resize" aomover={(p) => muda(((206 - p.y) / 150) * 130 - 100)} aoseta={(d) => muda(T + d * 13)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if estado === '2'}A cadeira quase parou. Agora os hidrogênios em pé e os deitados aparecem separados: dois sinais.
    {:else if estado === 'm'}O sinal alargou: as viradas estão quase no ritmo da câmera. Esfrie mais.
    {:else if viu.includes('2')}Quente de novo, e um sinal só. A máquina é lenta: vê a média das duas posições.
    {:else if mexeu}Ainda um sinal, com muitas viradas por segundo. Continue esfriando.
    {:else}A cadeira do ciclo-hexano vira sem parar e troca vermelhos por azuis. O espectro mostra um sinal só. E no frio? Aposte e abaixe o termômetro.{/if}
  </p>
</section>

<style>
  .an { fill: none; stroke: var(--texto); stroke-width: 4; stroke-linejoin: round; } .hh { stroke: var(--texto-secundario); stroke-width: 2.4; } .v { fill: var(--erro); } .e { fill: var(--destaque); } .cv { fill: none; stroke: var(--redox); stroke-width: 3; stroke-linejoin: round; } .tub { stroke: var(--borda); stroke-width: 13; stroke-linecap: round; } .mer { stroke: var(--erro); stroke-width: 7; } .bul { fill: var(--erro); } .pega { fill: var(--destaque); }
</style>
