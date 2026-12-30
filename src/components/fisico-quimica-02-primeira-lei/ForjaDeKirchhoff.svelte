<script lang="ts">
  // Cena 5b: esquente reagentes e produto juntos; os dois pisos sobem quase no mesmo passo, e o vão entre eles é o ΔrH° naquela temperatura.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Termometro from '../figura-viva/Termometro.svelte';
  import { lim } from '../figura-viva/gesto';
  import { niveisCO2 } from '../../lib/fisico-quimica-02-figuras';
  import { num as fmt } from '../figura-viva/num';
  let { descricao }: { descricao: string } = $props();
  let T = $state(298.15);
  const n = $derived(niveisCO2(T)), n0 = niveisCO2(298.15), sR = $derived(n.r), sP = $derived(n.p - n0.p), yR = $derived(104 - sR * 1.7), yP = $derived(222 - sP * 1.7);
  const ir = (v: number) => (T = lim(v < 312 ? 298.15 : v, 298.15, 1000)), f = $derived((T - 298.15) / 701.85), yT = $derived(214 - 142 * f);
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Aquecer a reação">
  <svg viewBox="0 0 400 268" class="cena-svg" role="group" aria-label={descricao}>
    <Termometro x={48} y={222} h={150} f={f} marcas={[]} /><circle cx="48" cy={yT} r="11" class="alca" /><Alca x={48} y={yT} rotulo="Temperatura" min={298} max={1000} valor={Math.round(T)} texto={`${fmt(T, 0)} kelvin`} cursor="ns-resize" aomover={(q) => ir(298.15 + ((214 - q.y) / 142) * 701.85)} aoseta={(d) => ir(T + d * 50 + (T < 300 && d > 0 ? 14 : 0))} /><text x="48" y="254" text-anchor="middle" class="rot-b">{fmt(T, 0)} K</text>
    <path d="M 130 104 H 270 M 130 222 H 270" class="guia-c" />
    <rect x="130" y={yR} width="140" height={104 - yR} class="q" /><rect x="130" y={yP} width="140" height={222 - yP} class="q" />
    <path d={`M 130 ${yR} H 270 M 130 ${yP} H 270`} class="piso" /><text x="200" y={yR - 9} text-anchor="middle" class="rot-b">C + O₂</text><text x="200" y={yP - 9} text-anchor="middle" class="rot-b">CO₂</text>
    <path d={`M 292 ${yR + 4} V 144 M 292 149 v 5 M 292 159 v 5 M 292 169 V ${yP - 3} m -5 -9 l 5 9 l 5 -9`} class="vao" /><text x="306" y="160" class="simb">{fmt(n.dH, 1)} kJ</text>
    <text x="278" y={yR - 6} class="rot">subiu {fmt(sR, 1)} kJ</text><text x="278" y={yP + 16} class="rot">subiu {fmt(sP, 1)} kJ</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">{#if T < 300}A tabela dá o calor a 298 K. E numa brasa a 1000 K? Arraste a coluna do termômetro.{:else}Aquecer os reagentes custa {fmt(sR, 1)} kJ, e o CO₂, {fmt(sP, 1)} kJ. O vão muda só a diferença: {fmt(n.dH - n0.dH, 1)} kJ. É a lei de Kirchhoff.{/if}</p>
  <button type="button" class="recomecar" onclick={() => (T = 298.15)}>Recomeçar</button>
</section>

<style>.piso { stroke: var(--texto); stroke-width: 4; } .q { fill: var(--erro-suave); } .vao { fill: none; stroke: var(--redox); stroke-width: 3; }</style>
