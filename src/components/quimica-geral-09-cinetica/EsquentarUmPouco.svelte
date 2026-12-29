<script lang="ts">
  // Cena 2: subir o termômetro de 25 a 50 °C: as batidas quase não mudam, as reações disparam.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { colisoes, vezesK } from '../../lib/quimica-geral-09-cinetica';
  let { descricao }: { descricao: string } = $props();
  let T = $state(25), max = $state(25);
  const fr = $derived(vezesK(T)), fc = $derived(colisoes(25, T)), y = $derived(262 - ((T - 25) / 25) * 190);
  const muda = (v: number) => { T = lim(Math.round(v), 25, 50); max = Math.max(max, T); };
  const v = (x: number) => (x < 10 ? x.toFixed(x < 1.2 ? 2 : 1) : String(Math.round(x))).replace('.', ',');
  // 48 pontos de batida; a sobra decimal vira o último ponto, mais fraco
  const G = (n: number, w: number, x0: number, y0: number, s: number) => Array.from({ length: Math.ceil(n) }, (_, i) => ({ x: x0 + (i % w) * s, y: y0 + Math.floor(i / w) * s, o: Math.min(1, n - i) }));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Esquentar um pouco">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="34" y="50" width="20" height="226" rx="10" class="vaso" /><rect x="38" y={y} width="12" height={270 - y} class="merc" /><circle cx="44" cy="280" r="17" class="merc" />{#each [25, 30, 35, 40, 45, 50] as q (q)}<path d={`M 54 ${262 - ((q - 25) / 25) * 190} h 8`} class="eixo" />{#if q % 25 === 0}<text x="66" y={267 - ((q - 25) / 25) * 190} class="rot">{q}</text>{/if}{/each}
    <circle cx="44" cy={y} r="11" class="alca" /><text x="44" y="32" text-anchor="middle" class="rot-b">{T} °C</text>
    <Alca x={44} y={y} w={56} h={50} rotulo="Temperatura" min={25} max={50} valor={T} texto={`${T} graus, reações ${v(fr)} vezes`} cursor="ns-resize" aomover={(p) => muda(25 + ((262 - p.y) / 190) * 25)} aoseta={(d) => muda(T - d)} />
    <text x="110" y="32" class="rot-b">batidas</text><text x="352" y="32" text-anchor="end" class="rot-b">× {v(fc)}</text><rect x="110" y="42" width="242" height="72" rx="8" class="cx" />
    {#each G(48 * fc, 18, 122, 56, 13) as p, i (i)}<circle cx={p.x} cy={p.y} r="4" class="bt" style={`opacity:${p.o}`} />{/each}
    <text x="110" y="146" class="rot-b">reações</text><text x="352" y="146" text-anchor="end" class="rot-b">× {v(fr)}</text><rect x="110" y="156" width="242" height="120" rx="8" class="cx" />
    {#each G(3 * fr, 9, 128, 174, 25.5) as p, i (i)}<path d="M 0 -8 L 2.4 -2.4 L 8 0 L 2.4 2.4 L 0 8 L -2.4 2.4 L -8 0 L -2.4 -2.4 Z" transform={`translate(${p.x} ${174 + ((p.y - 174) / 25.5) * 16.5})`} class="re" style={`opacity:${p.o}`} />{/each}
    <text x="231" y="300" text-anchor="middle" class="rot">bromoetano + OH⁻ em água</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if T >= 48}Subiu só 8% na escala absoluta, e a reação ficou {v(fr)} vezes mais rápida. O calor não aumenta tanto as batidas: ele cria muito mais batidas fortes.
    {:else if T >= 33}{T - 25} graus a mais: {v(fr)} vezes mais reações, e as batidas quase iguais. O que mais mudou nas moléculas?
    {:else if max > 40}De volta à temperatura ambiente, quase parou. É por isso que a geladeira conserva comida.
    {:else}Aqueça de 25 a 50 °C. Quem cresce mais: o número de batidas ou o de reações?{/if}
  </p>
</section>

<style>
  .vaso { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .merc { fill: var(--erro); } .cx { fill: var(--superficie); stroke: var(--borda); stroke-width: 1.6; } .bt { fill: var(--texto-secundario); } .re { fill: var(--aviso); }
</style>
