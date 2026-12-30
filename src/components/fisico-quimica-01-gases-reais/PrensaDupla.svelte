<script lang="ts">
  // Cena 1 (âncora): empurre o êmbolo do CO₂; o gás ideal ao lado recebe a mesma pressão. A diferença de altura é Z.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { num as fmt } from '../figura-viva/num';
  import Cilindro from '../figura-viva/Cilindro.svelte';
  import Termometro from '../figura-viva/Termometro.svelte';
  import { andar, criar } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { gasPorId } from '../../lib/fisico-quimica-01-gases-reais';
  import { prensa } from '../../lib/fisico-quimica-01-figuras';
  let { descricao }: { descricao: string } = $props();
  const g = gasPorId('CO2'), K = 300, B = 262; // px por dm³
  let V = $state(0.5), T = $state(320), menor = $state(false), maior = $state(false), quente = $state(false);
  const r = $derived(prensa(g, V, T)), yR = $derived(B - V * K), yI = $derived(B - r.Vi * K);
  const ps = $state(criar(24, (i) => (i < 12 ? 'r' : 'i'), (i) => (i < 12 ? { x0: 44, x1: 116, y0: 130, y1: 252 } : { x0: 194, x1: 266, y0: 130, y1: 252 })));
  $effect(() => andar(ps, (p) => (p.tipo === 'r' ? { x0: 45, x1: 115, y0: Math.min(yR + 7, 250), y1: 254 } : { x0: 195, x1: 265, y0: Math.min(yI + 4, 256), y1: 258 }), () => 40 * Math.sqrt(T / 300)));
  function ir(v: number, t = T) { T = lim(t, 320, 600); V = lim(v, 0.057, 0.64); const z = prensa(g, V, T); if (z.p < 28) V = lim((0.0821 * T) / 34, 0.057, 0.64); if (z.Z < 0.85) menor = true; if (z.Z > 1.03) maior = true; if (T > 550) quente = true; }
  const ang = $derived(-120 + Math.min(1, Math.log(r.p / 20) / Math.log(50)) * 240);
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Real e ideal na mesma pressão">
  <svg viewBox="0 0 400 318" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`M 28 ${yR} H 286`} class="guia-c" />
    <Cilindro x={36} w={88} base={B} topo={48} y={yR} calor={(T - 250) / 400} haste={20}>{#snippet dentro()}{#each ps.slice(0, 12) as p (p.id)}<g transform={`translate(${p.x} ${p.y}) rotate(${p.id * 40})`}><circle cx="-5" r="2.800" class="ox" /><circle cx="5" r="2.800" class="ox" /><circle r="3.400" class="cb" /></g>{/each}{/snippet}</Cilindro>
    <Cilindro x={186} w={88} base={B} topo={48} y={yI} calor={(T - 250) / 400}>{#snippet dentro()}{#each ps.slice(12) as p (p.id)}<circle cx={p.x} cy={p.y} r="1.600" class="pt" />{/each}{/snippet}</Cilindro>
    <circle cx="80" cy={yR - 34} r="11" class="alca" /><Alca x={80} y={yR - 34} rotulo="Êmbolo do gás carbônico" min={57} max={640} valor={Math.round(V * 1000)} texto={`${fmt(V, 3)} decímetros cúbicos, ${fmt(r.p, 0)} atmosferas, Z ${fmt(r.Z, 2)}`} cursor="ns-resize" aomover={(q) => ir((B - q.y - 34) / K)} aoseta={(d) => ir(V * (d > 0 ? 1.12 : 1 / 1.12))} />
    <text x="80" y="284" text-anchor="middle" class="rot-b">CO₂</text><text x="80" y="300" text-anchor="middle" class="rot">{fmt(V, 3)} dm³</text><text x="230" y="284" text-anchor="middle" class="rot-b">gás ideal</text><text x="230" y="300" text-anchor="middle" class="rot">{fmt(r.Vi, 3)} dm³</text>
    <!-- manômetro comum -->
    <path d="M 128 246 H 182" class="cano" /><circle cx="155" cy="206" r="23" class="mano" /><path d="M 155 229 V 246" class="cano" /><path d="M 155 206 V 190" class="pont" transform={`rotate(${ang} 155 206)`} /><circle cx="155" cy="206" r="2.500" class="cb" /><text x="155" y="174" text-anchor="middle" class="rot-b">{fmt(r.p, 0)} atm</text>
    <Termometro x={330} y={250} h={176} f={(T - 250) / 400} /><circle cx="330" cy={242 - 168 * ((T - 250) / 400)} r="11" class="alca vazia" /><Alca x={330} y={242 - 168 * ((T - 250) / 400)} rotulo="Temperatura" min={320} max={600} valor={Math.round(T)} texto={`${fmt(T, 0)} kelvin`} cursor="ns-resize" aomover={(q) => ir(V, 250 + ((242 - q.y) / 168) * 400)} aoseta={(d) => ir(V, T + d * 20)} /><text x="330" y="284" text-anchor="middle" class="rot-b">{fmt(T, 0)} K</text>
    <text x="230" y="26" text-anchor="middle" class="simb">Z = {fmt(r.Z, 2)}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !menor && !maior}Um mol de cada, na mesma pressão. Desça o êmbolo do CO₂ e compare as alturas.
    {:else if r.Z > 1.03}O CO₂ agora ocupa mais que o ideal: as moléculas têm tamanho e não cabem em menos.{quente ? '' : ' Esquente o gás e tente de novo.'}
    {:else if r.Z < 0.85}O CO₂ ocupa {fmt(r.Z * 100, 0)} % do volume ideal: as moléculas se atraem e se juntam. {maior ? '' : 'Continue descendo, até o fundo.'}
    {:else if quente}Quente, o CO₂ segue o ideal mais de perto: a pressa das moléculas vence a atração.
    {:else}Aqui os dois quase empatam: Z perto de 1.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { V = 0.5; T = 320; menor = maior = quente = false; }}>Recomeçar</button>
</section>

<style>
  .ox { fill: var(--erro); } .cb { fill: var(--texto); } .pt { fill: var(--texto-secundario); } .mano { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.6; } .pont { stroke: var(--erro); stroke-width: 2.4; stroke-linecap: round; } .cano { stroke: var(--texto-secundario); stroke-width: 6; fill: none; }
</style>
