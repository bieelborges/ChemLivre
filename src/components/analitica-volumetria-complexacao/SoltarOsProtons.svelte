<script lang="ts">
  // Cena 1 (âncora): o pH decide quantos prótons o EDTA segura; titule e veja se a curva salta.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Titulador from '../figura-viva/Titulador.svelte';
  import Edta from './Edta.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { lim } from '../figura-viva/gesto';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { alfasEdta, cation, kmy, constanteCondicional, nitidezDoSalto, pMEmVolume, saltoDePM, volumesDaCurva } from '../../lib/analitica-volumetria-complexacao';
  let { descricao }: { descricao: string } = $props();
  const C = ['Ca', 'Fe3', 'Mg'], MAX = 40, VE = 25, SOB: Record<string, string> = { '-': '⁻' };
  let k = $state(0), pH = $state(4), v = $state(0), velhas = $state<{ k: number; pH: number }[]>([]);
  const id = $derived(C[k]!), sim = $derived(cation(id).simbolo), al = $derived(alfasEdta(pH)), a4 = $derived(al[0]!), presos = $derived(Math.round(al.reduce((s, f, i) => s + f * i, 0)));
  const KC = (i: number, h: number) => constanteCondicional(kmy(C[i]!), h), pM = (i: number, h: number, q: number) => pMEmVolume(0.005, 50, 0.01, KC(i, h), q);
  const salto = $derived(saltoDePM(0.005, 50, 0.01, KC(k, pH))), nit = $derived(nitidezDoSalto(salto)), fim = $derived(v >= MAX - 1e-6);
  const topo = 24, fx = linear(0, MAX, 32, 214), fy = linear(0, topo, 176, 14), VS = volumesDaCurva(VE, MAX, 100);
  const linha = (i: number, h: number, ate: number) => [...VS.filter((q) => q < ate), ate].map((q) => `${fx(q).toFixed(1)},${fy(pM(i, h, q)).toFixed(1)}`).join(' ');
  const px = $derived(32 + ((pH - 1) / 11) * 182);
  const muda = (h: number) => { if (fim) velhas = [...velhas, { k, pH }].slice(-3); pH = lim(h, 1, 12); v = 0; };
</script>

<section role="group" class="bloco fv" data-area="coordenacao" aria-label="Soltar os prótons do EDTA">
  <div class="par">
    <svg viewBox="0 0 240 326" class="cena-svg" role="group" aria-label={descricao}>
      <Titulador x={84} {v} vMax={MAX} nome="EDTA" para={fim} aogotejar={(d) => (v = Math.min(MAX, v + d))} />
      <text x="106" y="38" class="rot-b">EDTA 0,010 mol/L</text><text x="84" y="318" text-anchor="middle" class="rot-b">{sim} 0,0050 mol/L</text>
      <circle cx="188" cy="104" r="48" class="lupa" /><g transform="translate(188 110)"><Edta prende={presos} e={0.72} /></g><text x="188" y="184" text-anchor="middle" class="rot">{presos ? `${presos} H⁺ presos` : 'sítios livres'}</text>
    </svg>
    <svg viewBox="0 0 230 262" class="grafico cena-svg" role="group" aria-label="pM por volume de EDTA e régua de pH">
      <path d="M 32 8 V 176 H 216" class="eixo" />{#each [0, 12, 24] as q (q)}<text x="27" y={fy(q) + 4} text-anchor="end" class="rot">{q}</text>{/each}<text x="38" y="14" class="rot">pM</text><path d={`M ${fx(VE)} 176 V 14`} class="guia-c" /><text x={fx(VE)} y="193" text-anchor="middle" class="rot">25</text><text x="214" y="193" text-anchor="end" class="rot">mL</text>
      {#each velhas as o, i (i)}<polyline points={linha(o.k, o.pH, MAX)} class="velha" /><text x="216" y={fy(pM(o.k, o.pH, MAX)) - 5} text-anchor="end" class="rot">pH {fmt(o.pH, 0)}</text>{/each}
      {#if v > 0}<polyline points={linha(k, pH, v)} class="curva-e" /><circle cx={fx(v)} cy={fy(pM(k, pH, v))} r="5" class="ponto" />{/if}
      <rect x="32" y="222" width="182" height="8" rx="4" class="trilho" />{#each [1, 4, 7, 10, 12] as q (q)}<text x={32 + ((q - 1) / 11) * 182} y="254" text-anchor="middle" class="rot">{q}</text>{/each}<text x="4" y="230" class="rot-b">pH</text>
      <circle cx={px} cy="226" r="11" class="alca" /><Alca x={px} y={226} h={44} rotulo="pH da solução" min={1} max={12} valor={Math.round(pH * 10) / 10} texto={`pH ${fmt(pH, 1)}, ${presos} prótons presos no EDTA`} cursor="ew-resize" aomover={(q) => muda(1 + ((q.x - 32) / 182) * 11)} aoseta={(d) => muda(pH + d * 0.5)} />
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if v === 0}pH {fmt(pH, 1)}: {a4 > 0.005 ? `${fmt(a4 * 100, a4 > 0.1 ? 0 : 1)} % do EDTA está` : 'quase nada do EDTA está'} como Y⁴⁻. {velhas.length ? 'Titule de novo e compare.' : 'Titule assim e veja se a curva salta.'}
    {:else if !fim}{v < VE ? `Cada EDTA fecha um ${sim}, sempre 1:1.` : 'Passou da equivalência: agora sobra EDTA.'}
    {:else if nit === 'nitido'}Salto nítido. {id === 'Fe3' ? 'O Fe³⁺ se liga com tanta força que dispensa pH alto.' : 'O EDTA solto agarra o metal com força. Baixe o pH e titule de novo.'}
    {:else}{nit === 'ausente' ? 'Sem salto' : 'Salto fraco'}: o próton ocupa o lugar do metal. Suba o pH e titule de novo.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { v = 0; velhas = []; pH = 4; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { k = (k + 1) % 3; v = 0; velhas = []; }}>Trocar o metal</button></div>
</section>

<style>.lupa { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .velha { fill: none; stroke: var(--coordenacao); stroke-width: 2; opacity: 0.65; } .trilho { fill: var(--borda); }</style>
