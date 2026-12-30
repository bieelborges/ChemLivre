<script lang="ts">
  // Cena 3: o nó da corda é Z. As moléculas que se atraem puxam para baixo, o tamanho delas empurra para cima. Arraste o nó e a curva fica desenhada.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { num as fmt } from '../figura-viva/num';
  import Termometro from '../figura-viva/Termometro.svelte';
  import { linear } from './grafico';
  import { gasPorId } from '../../lib/fisico-quimica-01-gases-reais';
  import { caboDeGuerra } from '../../lib/fisico-quimica-01-figuras';
  let { descricao }: { descricao: string } = $props();
  const GS = ['CO2', 'CH4', 'H2'], T0 = 310, PM = 800;
  let gi = $state(0), T = $state(T0), p = $state(5), ate = $state(5), velhas = $state<{ T: number; ate: number }[]>([]);
  const g = $derived(gasPorId(GS[gi]!)), c = $derived(caboDeGuerra(g, p, T)), fx = linear(0, PM, 40, 296), fy = linear(0, 2, 262, 30);
  const curva = (t: number, fim: number) => Array.from({ length: 61 }, (_, i) => Math.max(1, (fim * i) / 60)).map((q) => `${fx(q).toFixed(1)},${fy(Math.min(2, caboDeGuerra(g, q, t).Z)).toFixed(1)}`).join(' ');
  const ir = (q: number) => { p = lim(q, 5, PM); ate = Math.max(ate, p); };
  function esquentar(t: number) { const n = lim(t, 310, 900); if (ate > 60 && Math.abs(n - T) > 0.5) { velhas = [...velhas.slice(-2), { T, ate }]; ate = p; } T = n; ate = Math.max(ate, p); }
  const zy = $derived(fy(Math.min(2, c.Z))), px = $derived(fx(p));
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Cabo de guerra do fator Z">
  <svg viewBox="0 0 400 320" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 40 24 V 262 H 304" class="eixo" /><path d={`M 40 ${fy(1)} H 300`} class="ideal" /><text x="304" y={fy(1) + 4} class="rot">ideal</text><text x="34" y={fy(1) + 4} text-anchor="end" class="rot">1</text><text x="34" y={fy(0) + 4} text-anchor="end" class="rot">0</text><text x="34" y={fy(2) + 4} text-anchor="end" class="rot">2</text><text x="40" y="16" class="rot-b">Z do {g.formula}</text>
    {#each [200, 400, 600, 800] as m (m)}<path d={`M ${fx(m)} 262 v 5`} class="eixo" /><text x={fx(m)} y="282" text-anchor="middle" class="rot">{m}</text>{/each}<text x="168" y="302" text-anchor="middle" class="rot">pressão / atm</text>
    {#each velhas as v (v)}<polyline points={curva(v.T, v.ate)} class="velha" />{/each}<polyline points={curva(T, ate)} class="curva-e" />
    <!-- puxão e empurrão no nó -->
    <path d={`M ${px} ${zy + 13} v ${Math.min(6 + c.puxa * 34, 74, 246 - zy)} m -6 -9 l 6 9 l 6 -9`} class="puxa" style={`stroke-width:${2 + Math.min(7, c.puxa * 5)}`} /><path d={`M ${px} ${zy - 13} v ${-Math.min(6 + c.empurra * 34, 74, zy - 20)} m -6 9 l 6 -9 l 6 9`} class="empurra" style={`stroke-width:${2 + Math.min(7, c.empurra * 5)}`} />
    <circle cx={px} cy={zy} r="11" class="alca" /><Alca x={px} y={zy} rotulo="Nó da corda: pressão" min={5} max={PM} valor={Math.round(p)} texto={`${fmt(p, 0)} atmosferas, Z ${fmt(c.Z, 2)}`} cursor="ew-resize" aomover={(q) => ir(((q.x - 40) / 256) * PM)} aoseta={(d) => ir(p + d * 40)} />
    <Termometro x={350} y={246} h={196} f={(T - 200) / 750} /><circle cx="350" cy={238 - 188 * ((T - 200) / 750)} r="11" class="alca vazia" /><Alca x={350} y={238 - 188 * ((T - 200) / 750)} rotulo="Temperatura" min={310} max={900} valor={Math.round(T)} texto={`${fmt(T, 0)} kelvin`} cursor="ns-resize" aomover={(q) => esquentar(200 + ((238 - q.y) / 188) * 750)} aoseta={(d) => esquentar(T + d * 50)} /><text x="350" y="282" text-anchor="middle" class="rot-b">{fmt(T, 0)} K</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ate < 40}Arraste o nó para a direita. A seta de baixo é a atração; a de cima, o tamanho das moléculas.
    {:else if c.Z < 0.97}Z = {fmt(c.Z, 2)}: a atração puxa mais forte. {ate > 700 ? '' : 'Siga apertando.'}
    {:else if c.Z > 1.03}Z = {fmt(c.Z, 2)}: o tamanho venceu. {velhas.length ? 'Compare os vales das curvas: o mais quente é o mais raso.' : 'Esquente o gás e desenhe outra curva.'}
    {:else}Empate: as duas correções se cancelam e o gás parece ideal, sem ser.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { T = T0; p = ate = 5; velhas = []; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { gi = (gi + 1) % 3; T = T0; p = ate = 5; velhas = []; }}>Trocar o gás</button></div>
</section>

<style>.ideal { stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 5 4; } .velha { fill: none; stroke: var(--redox); stroke-width: 1.8; opacity: 0.6; } .puxa, .empurra { fill: none; stroke: var(--redox); stroke-linecap: round; stroke-linejoin: round; } .empurra { stroke: var(--solidos); }</style>
