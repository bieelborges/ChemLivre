<script lang="ts">
  // Cena 3: na superfície faltam vizinhas de cima; num tubo fino a água sobe e o mercúrio desce.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { alturaCapilar, dados } from '../../lib/quimica-geral-07-forcas-intermoleculares';
  let { descricao }: { descricao: string } = $props();
  let my = $state(226), mx = $state(70), r = $state(1.5), hg = $state(false), min = $state(1.5);
  const SUP = 118, viz = $derived([[-26, 0], [26, 0], [0, 26], [0, -26]].map(([a, b]) => ({ a, b, ha: my + b >= SUP - 2 }))), naPele = $derived(my < SUP + 24);
  const NIV = 236, h = $derived(alturaCapilar(r)), topo = $derived(hg ? NIV + 6 + 14 / r / 3 : NIV - lim(h * 2.5, 0, 200)), w = $derived(6 + r * 14), cx = 262;
  const men = $derived(hg ? `Q ${cx} ${topo - 10} ${cx + w} ${topo + 3}` : `Q ${cx} ${topo + 10} ${cx + w} ${topo - 3}`);
  const mudaR = (v: number) => { r = lim(v, 0.2, 2); min = Math.min(min, r); };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="A superfície puxa">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <!-- molécula entre as vizinhas -->
    <path d="M 14 96 V 300 H 146 V 96" class="vidro-c" /><path d={`M 15 ${SUP - 14} H 145 V 299 H 15 Z`} class="agua" /><path d={`M 15 ${SUP - 14} H 145`} class="sup" />
    {#each viz as v (v.a + '/' + v.b)}{#if v.ha}<circle cx={mx + v.a} cy={my + v.b} r="11" class="viz" /><line x1={mx + v.a * 0.42} y1={my + v.b * 0.42} x2={mx + v.a * 0.62} y2={my + v.b * 0.62} class="seta-f-c" />{/if}{/each}
    <circle cx={mx} cy={my} r="12" class="eu" />{#if naPele}<path d={`M ${mx} ${my + 40} v 26 m -7 -8 l 7 8 l 7 -8`} class="puxa" />{/if}
    <text x="80" y="22" text-anchor="middle" class="rot-b">uma molécula</text><text x="80" y="38" text-anchor="middle" class="rot">e suas vizinhas</text>
    <Alca x={mx} y={my} rotulo="Molécula de água: altura dentro do copo" min={0} max={100} valor={Math.round((250 - my) / 1.32)} texto={naPele ? 'na superfície' : 'no meio do líquido'} aomover={(p) => { mx = lim(p.x, 54, 106); my = lim(p.y, SUP, 250); }} aoseta={(d) => (my = lim(my - d * 12, SUP, 250))} />
    <!-- capilar -->
    <path d="M 186 214 V 300 H 338 V 214" class="vidro-c" /><path d={`M 187 ${NIV} H 337 V 299 H 187 Z`} class={hg ? 'hg' : 'agua'} />
    <rect x={cx - w} y="30" width={2 * w} height="252" class="furo" /><path d={`M ${cx - w} 282 V ${topo + (hg ? 3 : -3)} ${men} V 282 Z`} class={hg ? 'hg' : 'agua'} />
    <path d={`M ${cx - w - 3} 28 V 282 M ${cx + w + 3} 28 V 282`} class="parede" />
    {#if !hg && h > 8}<path d={`M ${cx - w - 14} ${NIV} V ${topo} m -5 0 h 10 m -10 ${NIV - topo} h 10`} class="guia-c" /><text x={cx - w - 8} y={topo - 9} text-anchor="end" class="rot-b">{Math.round(h)} mm</text>{/if}
    <text x={cx} y="16" text-anchor="middle" class="rot-b">raio {r.toFixed(1).replace('.', ',')} mm</text>
    <path d={`M ${cx + w + 5} 60 l 11 -7 v 14 Z`} class="alca" />
    <Alca x={cx + w + 14} y={60} w={44} h={48} rotulo="Parede do tubo: raio interno" min={0.2} max={2} valor={+r.toFixed(1)} texto={`${r.toFixed(1).replace('.', ',')} milímetros`} cursor="ew-resize" aomover={(p) => mudaR((p.x - cx - 14 - 6) / 14)} aoseta={(d) => mudaR(r + d * 0.1)} />
    <Peca casa={{ x: 166, y: 176 }} raio={80} alvos={[{ id: 'c', x: 216, y: 262, nome: 'copo do tubo' }]} rotulo={hg ? 'Água' : 'Mercúrio'} aoencaixar={() => (hg = !hg)}><path d="M 0 -20 C 14 -2 16 6 12 13 A 14 14 0 0 1 -12 13 C -16 6 -14 -2 0 -20 Z" class={hg ? 'gota agua' : 'gota hg'} /><text y="10" text-anchor="middle" class="bola-t">{hg ? 'H₂O' : 'Hg'}</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if hg}O mercúrio desce. Seus átomos se atraem muito mais do que são atraídos pelo vidro: a superfície fica curvada para cima.
    {:else if min < 0.5}Metade do raio, o dobro da altura. A água gruda no vidro, e a pele puxa a coluna. Agora leve a gota de mercúrio ao copo.
    {:else if naPele}Na superfície faltam as vizinhas de cima: a molécula é puxada para dentro. Por isso a água se encolhe na menor área possível. Agora aperte o tubo.
    {:else}No meio do líquido, os puxões se anulam. Arraste a molécula azul até a superfície.{/if}
  </p>
</section>

<style>
  .agua { fill: var(--destaque-suave); } .hg { fill: var(--texto-secundario); opacity: 0.55; } .sup { stroke: var(--destaque); stroke-width: 2.4; } .viz { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; } .eu { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; } .puxa { stroke: var(--erro); stroke-width: 3; fill: none; }
  .furo { fill: var(--superficie); } .parede { stroke: var(--texto); stroke-width: 3.4; } .gota { stroke: var(--texto); stroke-width: 1.6; } .gota.hg { opacity: 1; fill: var(--borda); }
</style>
