<script lang="ts">
  // Cena 5: dar calor a 18 g de gelo e ver onde ele é gasto: em agitar (sobe T) ou em soltar as moléculas (T parada).
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { estado, trechos } from '../../lib/quimica-geral-07-forcas-intermoleculares';
  let { descricao }: { descricao: string } = $props();
  const TS = trechos(), QT = TS.reduce((s, x) => s + x.q, 0), AC = TS.map((_, i) => TS.slice(0, i).reduce((s, x) => s + x.q, 0));
  let q = $state(0), max = $state(0), palpite = $state(22), t = $state(0);
  const e = $derived(estado(q)), solto = $derived(e.id === 'gelo' ? 0 : e.id === 'fusao' ? e.f : 1), gas = $derived(e.id === 'ebulicao' ? e.f : e.id === 'vapor' ? 1 : 0);
  $effect(() => animar((dt) => { t += dt; }));
  const muda = (v: number) => { q = lim(v, 0, QT); max = Math.max(max, q); };
  const gx = (v: number) => 44 + (v / QT) * 296, gy = (T: number) => 284 - ((T + 20) / 140) * 116;
  const linha = $derived([0, ...AC.slice(1), QT].filter((v) => v < max).concat(max).map((v) => `${gx(v)},${gy(estado(v).T)}`).join(' '));
  const sin = (v: number) => String(Math.round(v)).replace('-', '−');
  const N = 18, amp = $derived(0.8 + (e.T + 20) / 60);
  const mol = $derived(Array.from({ length: N }, (_, i) => {
    const c = i % 6, l = Math.floor(i / 6), vib = { x: Math.sin(t * 9 + i * 2.1) * amp, y: Math.cos(t * 8 + i * 1.3) * amp };
    const g = i / N < gas - 0.001 ? 1 : 0, s = (N - 1 - i) / N < solto - 0.001 || solto === 1 ? 1 : 0;
    if (g) return { x: 60 + ((i * 97 + t * 40 * (i % 2 ? 1 : -1)) % 230 + 230) % 230, y: 24 + ((i * 41) % 52), g, s };
    if (s) return { x: 84 + c * 34 + Math.sin(t * 1.3 + i * 1.9) * 9 + (l % 2) * 9, y: 100 + l * 15 + Math.cos(t * 1.1 + i) * 4, g, s };
    return { x: 92 + c * 30 + (l % 2) * 15 + vib.x, y: 88 + l * 22 + vib.y, g, s };
  }));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Do gelo ao vapor">
  <svg viewBox="0 0 360 346" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 52 16 V 144 H 308 V 16" class="vidro-c" />
    {#each mol as m, i (i)}<g transform={`translate(${m.x} ${m.y}) rotate(${m.s ? i * 47 + t * 20 : 0})`}><circle cx="-6" cy="5" r="3" class="h" /><circle cx="6" cy="5" r="3" class="h" /><circle r="6.4" class="o" class:ge={!m.s} /></g>{/each}
    <text x="180" y="14" text-anchor="middle" class="rot-b">18 g de água, {sin(e.T)} °C</text>
    <path d="M 44 164 V 286 H 344" class="eixo" />{#each [0, 100] as T (T)}<text x="40" y={gy(T) + 4} text-anchor="end" class="rot">{T}</text><path d={`M 44 ${gy(T)} H 340`} class="guia-c" />{/each}<text x="6" y="162" class="rot">°C</text>
    <polyline points={linha} class="curva-e" /><circle cx={gx(q)} cy={gy(e.T)} r="5" class="ponto" />
    <path d={`M ${gx(palpite)} 286 V 180 l 20 8 l -20 8`} class="band" /><Alca x={gx(palpite) + 6} y={188} w={48} h={44} rotulo="Bandeira: calor em que a última gota some" min={0} max={55} valor={Math.round(palpite)} texto={`${Math.round(palpite)} quilojoules`} cursor="ew-resize" aomover={(p) => (palpite = lim(((p.x - 50) / 296) * QT, 1, QT))} aoseta={(d) => (palpite = lim(palpite + d, 1, QT))} />
    <rect x="44" y="304" width="296" height="8" rx="4" class="trilho" /><rect x="44" y="304" width={gx(q) - 44} height="8" rx="4" class="fogo" /><circle cx={gx(q)} cy="308" r="9" class="alca" />
    <text x="44" y="338" class="rot">calor recebido</text><text x="340" y="338" text-anchor="end" class="rot-b">{q.toFixed(1).replace('.', ',')} kJ</text>
    <Alca x={gx(q)} y={308} w={48} h={44} rotulo="Calor recebido" min={0} max={56} valor={Math.round(q)} texto={`${q.toFixed(1).replace('.', ',')} quilojoules, ${Math.round(e.T)} graus`} cursor="ew-resize" aomover={(p) => muda(((p.x - 44) / 296) * QT)} aoseta={(d) => muda(q + d)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if e.id === 'vapor'}Tudo vapor. A última gota sumiu com {Math.round(AC[4])} kJ; sua bandeira está em {Math.round(palpite)}. Só ferver consumiu 41 deles.
    {:else if e.id === 'ebulicao'}100 °C e parado. O calor agora separa as moléculas umas das outras: 41 kJ, cinco vezes o que levou a água de 0 a 100 °C.
    {:else if e.id === 'agua' && q > AC[2]}Água líquida: de novo o calor vira agitação, e a temperatura sobe.
    {:else if e.id === 'fusao'}0 °C e parado. O calor está soltando o cristal, e não agitando mais.
    {:else}{max > 0 ? 'De novo gelo' : 'Gelo'} a {sin(e.T)} °C. Finque a bandeira onde você acha que a última gota some, e dê calor.{/if}
  </p>
</section>

<style>
  .o { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.4; } .o.ge { fill: var(--destaque-suave); stroke: var(--destaque); } .h { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1; }
  .band { fill: var(--redox); stroke: var(--redox); stroke-width: 2; } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .fogo { fill: var(--erro); }
</style>
