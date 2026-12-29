<script lang="ts">
  // Cena 5: distribuir 60 moléculas de HCl pelos níveis de rotação conforme a temperatura.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { lotacao } from '../../lib/fisico-quimica-10-oscilador-e-rotor';
  let { descricao }: { descricao: string } = $props();
  let T = $state(20), foi = $state(false);
  const p = $derived(lotacao(T)), cheio = $derived(p.indexOf(Math.max(...p)));
  // arredonda sem perder moléculas: maiores restos
  const n = $derived.by(() => { const q = p.slice(0, 11).map((x) => x * 60), b = q.map(Math.floor); let f = 60 - b.reduce((a, c) => a + c, 0); [...q.keys()].sort((i, j) => q[j] - b[j] - (q[i] - b[i])).forEach((i) => { if (f > 0) { b[i]++; f--; } }); return b; });
  const Y = (J: number) => 280 - J * (J + 1) * 2.3, y = $derived(276 - ((T - 20) / 480) * 226);
  const muda = (v: number) => { T = lim(Math.round(v / 10) * 10, 20, 500); if (T >= 290) foi = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quem gira quanto">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="26" y="40" width="20" height="246" rx="10" class="vaso" /><rect x="30" y={y} width="12" height={284 - y} rx="5" class="merc" /><circle cx="36" cy={y} r="11" class="alca" /><text x="36" y="24" text-anchor="middle" class="rot-b">{T} K</text>
    <Alca x={36} y={y} w={56} h={50} rotulo="Temperatura" min={20} max={500} valor={T} texto={`${T} kelvin; nível mais cheio J = ${cheio}`} cursor="ns-resize" aomover={(q) => muda(20 + ((276 - q.y) / 226) * 480)} aoseta={(d) => muda(T - d * 20)} />
    {#each n as q, J (J)}<path d={`M 104 ${Y(J)} H 340`} class="niv" class:eu={J === cheio} />{#if J !== 1}<text x="96" y={Y(J) + 5} text-anchor="end" class="rot">{J}</text>{/if}{#each Array.from({ length: q }) as _, i (i)}<circle cx={112 + i * Math.min(11.2, 224 / Math.max(1, q - 1))} cy={Y(J)} r="4.6" class="mol" />{/each}{/each}<text x="72" y="24" text-anchor="middle" class="rot-b">J</text><text x="222" y="306" text-anchor="middle" class="rot">60 moléculas de HCl</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if T >= 290 && T <= 310}Temperatura ambiente: o nível mais cheio é o {cheio}, e não o 0. Cada nível J tem 2J + 1 jeitos de girar, e isso atrai moléculas para cima.
    {:else if T > 310}Mais quente: a fila se espalha e o pico sobe para J = {cheio}. {foi ? '' : 'Volte a 300 K.'}
    {:else if T > 60}{T} K: o mais cheio é J = {cheio}. Continue até a temperatura ambiente, perto de 300 K.
    {:else}Muito frio: quase todas paradas em J = 0 ou girando pouco. Ao aquecer, o nível 0 continua sendo o mais cheio?{/if}
  </p>
</section>

<style>
  .vaso { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .merc { fill: var(--erro); } .niv { stroke: var(--borda); stroke-width: 1.6; } .niv.eu { stroke: var(--acidos); stroke-width: 2.4; } .mol { fill: var(--destaque); stroke: var(--superficie); stroke-width: 0.8; }
</style>
