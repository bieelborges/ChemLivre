<script lang="ts">
  // Cena 5: baixar o potencial do cátodo; os íons entram na fila pelo potencial, e a água entra no meio.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { FILA, reduzidos } from '../../lib/quimica-geral-11-pilhas-e-eletrolise';
  let { descricao }: { descricao: string } = $props();
  const Y = (E: number) => 46 + ((1 - E) / 2) * 222, C: Record<string, string> = { Ag: 'ag', Cu: 'cu', Pb: 'pb', 'H₂': 'h2', Zn: 'zn' }, N: Record<string, string> = { Ag: 'Ag⁺', Cu: 'Cu²⁺', Pb: 'Pb²⁺', 'H₂': 'água', Zn: 'Zn²⁺' };
  let E = $state(1), t = $state(0), mexeu = $state(false);
  const r = $derived(reduzidos(E)), met = $derived(r.filter((x) => x !== 'H₂')), gas = $derived(r.includes('H₂')), ult = $derived(r[r.length - 1]), f = (x: number) => (x > 0 ? '+' : '') + x.toFixed(2).replace('.', ',').replace('-', '−');
  $effect(() => { if (gas && !semMovimento()) return animar((dt) => (t += dt)); });
  const poe = (x: number) => { E = lim(Math.round(x * 20) / 20, -1, 1); mexeu = true; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="A fila do cátodo">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`M 52 ${Y(1)} V ${Y(-1)}`} class="eixo" /><text x="8" y="22" class="rot">potencial do cátodo</text>{#each FILA as q (q.id)}<path d={`M 46 ${Y(q.E)} H 78`} class="deg" class:sim={r.includes(q.id)} /><text x="84" y={Y(q.E) + 5} class={r.includes(q.id) ? 'rot-b' : 'rot'}>{N[q.id]} {f(q.E)}</text>{/each}
    <circle cx="52" cy={Y(E)} r="16" class="bot" /><Alca x={52} y={Y(E)} rotulo="Potencial do cátodo" min={-100} max={100} valor={Math.round(E * 100)} texto={`${f(E)} volts`} aomover={(p) => poe(1 - ((p.y - 46) / 222) * 2)} aoseta={(d) => poe(E + d * 0.05)} />
    <rect x="188" y="96" width="156" height="176" class="liq" /><path d="M 184 70 V 268 Q 184 276 192 276 H 340 Q 348 276 348 268 V 70" class="vidro-c" />
    {#each [...met].reverse() as m, k (m)}{@const j = met.length - 1 - k}<rect x={260 - 14 - (j + 1) * 9} y={112 - (j + 1) * 3} width={28 + (j + 1) * 18} height={140 + (j + 1) * 6} rx="6" class={C[m]} />{/each}<rect x="246" y="40" width="28" height="212" rx="3" class="cat" /><text x="260" y="34" text-anchor="middle" class="rot-b">cátodo −</text>
    {#each FILA.filter((q) => q.id !== 'H₂' && !r.includes(q.id)) as q, k (q.id)}<text x={k % 2 ? 326 : 206} y={132 + k * 34} text-anchor="middle" class="ion">{N[q.id]}</text>{/each}
    {#if gas}{#each [0, 1, 2, 3, 4, 5] as k (k)}{@const u = (t * 0.5 + k / 6) % 1}<circle cx={k % 2 ? 314 + (k % 3) * 6 : 204 + (k % 3) * 6} cy={260 - u * 158} r={3.5 + u * 3} class="bolha" />{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !mexeu}Quatro íons esperam na solução. Baixe o potencial do cátodo e veja quem se deposita primeiro. E a água, entra na fila?
    {:else if !r.length}{f(E)} V: ninguém ainda. Desça mais.
    {:else if ult === 'Zn'}Enfim o zinco, mas com muita bolha junto: a água entrou antes dele. Na prática, o hidrogênio demora a sair, e isso salva a zincagem.
    {:else if ult === 'H₂'}Bolhas: a própria água passou a receber elétrons e fazer H₂. Quem está abaixo dela terá de dividir a corrente.
    {:else}{f(E)} V: {met.join(', ')}. {ult === 'Ag' ? 'A prata é a que mais puxa elétrons.' : ult === 'Cu' ? 'Entre a prata e o cobre há uma faixa em que se separa uma do outro.' : 'Três já saíram. Quem vem agora?'}{/if}
  </p>
</section>

<style>
  .deg { stroke: var(--texto-secundario); stroke-width: 2; } .deg.sim { stroke: var(--destaque); stroke-width: 4; } .bot { fill: var(--destaque); } .liq { fill: var(--destaque); fill-opacity: 0.12; } .cat { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .ag { fill: var(--borda); stroke: var(--texto); } .cu { fill: var(--solidos); stroke: var(--texto); } .pb { fill: var(--texto-secundario); stroke: var(--texto); } .zn { fill: var(--quimiometria); stroke: var(--texto); } .bolha { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; } .ion { font-size: 14px; font-weight: 700; fill: var(--texto); }
</style>
