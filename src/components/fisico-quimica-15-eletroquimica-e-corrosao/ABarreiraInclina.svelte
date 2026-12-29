<script lang="ts">
  // Cena 2: o potencial inclina a barreira; a posição do topo (α) reparte o efeito entre ida e volta.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { f } from '../../lib/fisico-quimica-15-eletroquimica-e-corrosao';
  let { descricao }: { descricao: string } = $props();
  let al = $state(0.5), v = $state(0), viu = $state<string[]>([]);
  const XO = 60, XR = 300, YB = 176, s = 130, top = $derived(XO + 30 + al * (XR - XO - 60)), yR = $derived(YB - v * s), yT = $derived(YB - 92 - al * v * s);
  const dc = $derived((-al * f * v) / Math.LN10), da = $derived(((1 - al) * f * v) / Math.LN10);
  const conta = () => { if (Math.abs(v) < 0.2) return; const k = al < 0.15 ? 'zero' : al > 0.85 ? 'um' : ''; if (k && !viu.includes(k)) viu = [...viu, k]; };
  const poeV = (x: number) => { v = lim(Math.round(x * 20) / 20, -0.4, 0.4); conta(); }, poeA = (x: number) => { al = lim(Math.round(x * 20) / 20, 0, 1); conta(); };
  const vz = (d: number) => { const a = 10 ** Math.abs(d); return Math.abs(d) < 0.05 ? 'não muda' : `${d > 0 ? '×' : '÷'} ${a < 100 ? Math.round(a) : `10${String(Math.round(Math.abs(d))).replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])}`}`; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A barreira que se inclina">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`M 24 ${YB} H ${XO} C ${(XO + top) / 2} ${YB} ${(XO + top) / 2} ${yT} ${top} ${yT} C ${(top + XR) / 2} ${yT} ${(top + XR) / 2} ${yR} ${XR} ${yR} H 340`} class="curva-e" /><path d={`M ${XO} ${YB} L ${XR} ${yR}`} class="guia-c" /><circle cx={top} cy={yT} r="12" class="pega" /><circle cx="320" cy={yR} r="12" class="pega s" />
    <text x="22" y={YB + 22} class="rot-b">Ox + e⁻</text><text x="340" y={yR + 32} text-anchor="end" class="rot-b">Red</text><text x="14" y="22" class="rot">topo: α = {al.toFixed(2).replace('.', ',')}</text><text x="346" y="22" text-anchor="end" class="rot">potencial: {v > 0 ? '+' : v < 0 ? '−' : ''}{Math.abs(v).toFixed(2).replace('.', ',')} V</text>
    {#each [{ t: 'ida, redução', d: dc, y: 262, c: 'c' }, { t: 'volta, oxidação', d: da, y: 294, c: 'a' }] as b (b.t)}<text x="14" y={b.y + 4} class="rot">{b.t}</text><path d={`M 200 ${b.y - 12} v 24`} class="eixo" /><rect x={b.d < 0 ? 200 + b.d * 12 : 200} y={b.y - 8} width={Math.abs(b.d) * 12} height="16" class={'ba ' + b.c} /><text x="350" y={b.y + 5} text-anchor="end" class="rot-b">{vz(b.d)}</text>{/each}
    <Alca x={320} y={yR} rotulo="Potencial do eletrodo" min={-0.4} max={0.4} valor={v} texto={`${v} volts`} cursor="ns-resize" aomover={(p) => poeV((YB - p.y) / s)} aoseta={(d) => poeV(v + d * 0.05)} />
    <Alca x={top} y={yT} rotulo="Posição do topo" min={0} max={1} valor={al} texto={`alfa ${al}`} cursor="ew-resize" aomover={(p) => poeA((p.x - XO - 30) / (XR - XO - 60))} aoseta={(d) => poeA(al + d * 0.05)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 2}Os dois extremos vistos. O topo sente só a parte da inclinação que lhe cabe: perto de Ox, quem muda é a volta; perto de Red, é a ida.
    {:else if v === 0}Potencial de referência. Levante ou abaixe o lado direito: a inclinação vai mexer mais na ida ou na volta?
    {:else if al < 0.15}Topo colado em Ox: a ida quase não sente; a volta leva tudo. Agora leve o topo ao outro lado.
    {:else if al > 0.85}Topo colado em Red: a ida leva tudo; a volta quase não sente. E no outro extremo?
    {:else}O produto {v > 0 ? 'subiu' : 'desceu'}, e o topo foi junto, mas só em parte. A ida {dc < 0 ? 'ficou mais lenta' : 'acelerou'}, a volta {da > 0 ? 'acelerou' : 'ficou mais lenta'}. Leve o topo a um extremo.{/if}
  </p>
</section>

<style>
  .pega { fill: var(--destaque); } .pega.s { fill: var(--superficie); stroke: var(--destaque); stroke-width: 4; } .ba.c { fill: var(--redox); } .ba.a { fill: var(--aviso); }
</style>
