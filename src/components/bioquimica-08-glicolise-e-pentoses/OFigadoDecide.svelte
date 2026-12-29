<script lang="ts">
  // Cena 5: puxar a glicose do sangue muda o hormônio, a frutose 2,6-bisfosfato e o sentido da via no fígado.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { fbpase, pfk } from '../../lib/bioquimica-08-glicolise-e-pentoses';
  let { descricao }: { descricao: string } = $props();
  let g = $state(0.5), f = $state(0.5), a = $state(0), b = $state(0), viu = $state<string[]>([]);
  const va = $derived(pfk(f) / 0.85), vb = $derived(fbpase(f) / 0.52);
  $effect(() => { if (semMovimento()) f = g; });
  $effect(() => animar((dt) => { f += (g - f) * Math.min(1, dt * 2.5); a += va * dt * 150; b += vb * dt * 150; }));
  const Y = $derived(270 - g * 200);
  const muda = (v: number) => { g = lim(v, 0, 1); const z = g > 0.8 ? 'alta' : g < 0.2 ? 'baixa' : ''; if (z && !viu.includes(z)) viu = [...viu, z]; };
  const PT = Array.from({ length: 10 }, (_, i) => ({ x: 88 + (i % 2) * 26 + ((i * 7) % 11), y: 76 + i * 17 }));
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="O fígado decide">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <text x="8" y="20" class="rot-b">sangue</text><rect x="20" y="62" width="30" height="216" rx="14" class="vaso" /><rect x="20" y={Y} width="30" height={278 - Y} rx="10" class="acu" /><circle cx="35" cy={Y} r="11" class="alca" /><text x="8" y="300" class="rot">glicose</text>
    <Alca x={35} y={Y} w={54} h={50} rotulo="Glicose no sangue" min={0} max={100} valor={Math.round(g * 100)} texto={g > 0.6 ? 'alta, insulina' : g < 0.4 ? 'baixa, glucagon' : 'média'} cursor="ns-resize" aomover={(p) => muda((270 - p.y) / 200)} aoseta={(d) => muda(g - d * 0.1)} />
    {#each PT as p, i (i)}<circle cx={p.x} cy={p.y} r="5" class={g > 0.5 ? 'ins' : 'glu'} style={`opacity:${Math.abs(g - 0.5) * 20 > i ? 1 : 0.1}`} />{/each}<text x="72" y="20" class="rot-b">{g > 0.55 ? 'insulina' : g < 0.45 ? 'glucagon' : 'hormônios'}</text>
    <!-- fígado -->
    <path d="M 146 44 H 318 Q 354 44 352 96 Q 350 220 262 288 Q 230 306 200 292 Q 146 270 146 220 Z" class="fig" /><text x="238" y="66" text-anchor="middle" class="rot-b">fígado</text>
    <text x="236" y="90" text-anchor="middle" class="rot-b">frutose 6-P</text><text x="236" y="232" text-anchor="middle" class="rot-b">frutose 1,6-bisP</text>
    <path d="M 196 100 V 216 m -7 -10 l 7 10 l 7 -10" class="desce" style={`stroke-width:${1.2 + va * 6}`} /><path d="M 276 216 V 100 m -7 10 l 7 -10 l 7 10" class="sobe" style={`stroke-width:${1.2 + vb * 6}`} />
    <g transform={`translate(196 158) rotate(${a})`}><circle r="17" class="rd" /><path d="M -17 0 H 17 M 0 -17 V 17" class="rr" /></g><g transform={`translate(276 158) rotate(${-b})`}><circle r="17" class="ru" /><path d="M -17 0 H 17 M 0 -17 V 17" class="rr" /></g>
    <text x="196" y="252" text-anchor="middle" class="rot">queima</text><text x="272" y="252" text-anchor="middle" class="rot">fabrica</text>
    {#each Array.from({ length: 8 }) as _, i (i)}<rect x={236 - 8} y={110 + i * 13} width="16" height="9" rx="4" class="f26" style={`opacity:${f * 8 > i + 0.5 ? 1 : 0.12}`} />{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if g > 0.7}Muita glicose: a insulina faz subir a frutose 2,6-bisfosfato (os tijolinhos). Ela acelera a roda que queima e freia a que fabrica.
    {:else if g < 0.3}Pouca glicose: o glucagon derruba os tijolinhos. A roda que queima quase para, e o fígado fabrica glicose para o corpo.
    {:else if viu.length < 2}As duas rodas giram ao mesmo tempo: uma põe o fosfato, a outra tira, e o ATP vira só calor. Puxe a glicose do sangue para cima e para baixo.
    {:else}No meio, as duas rodas giram e o ATP é gasto à toa. Um único sinal, que acelera uma e freia a outra, evita isso.{/if}
  </p>
</section>

<style>
  .vaso { fill: var(--superficie); stroke: var(--erro); stroke-width: 2.4; } .acu { fill: var(--aviso); opacity: 0.6; } .ins { fill: var(--destaque); } .glu { fill: var(--redox); } .fig { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .desce { stroke: var(--aviso); fill: none; } .sobe { stroke: var(--acidos); fill: none; } .rd { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 3; } .ru { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 3; } .rr { stroke: var(--texto); stroke-width: 2; } .f26 { fill: var(--destaque); }
</style>
