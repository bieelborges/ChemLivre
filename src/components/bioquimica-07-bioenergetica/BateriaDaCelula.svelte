<script lang="ts">
  // Cena 2: gastar o ATP de uma hemácia e ver o ponteiro de ΔG; só no equilíbrio, com ATP quase nulo, ele chega a zero.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, real } from '../../lib/bioquimica-07-bioenergetica';
  let { descricao }: { descricao: string } = $props();
  const c = dados.celula, L0 = Math.log10(c.ATP / c.ADP), TOT = c.ATP + c.ADP;
  let lg = $state(L0), foi = $state(false); // log10(ATP/ADP)
  const raz = $derived(10 ** lg), f = $derived(raz / (1 + raz)), dG = $derived(real(-30.5, c.Pi / 1000 / raz, c.T)), n = $derived(Math.round(f * 40)), zero = $derived(Math.abs(dG) < 0.8);
  const muda = (v: number) => { lg = lim(v, -8, 2); if (Math.abs(real(-30.5, c.Pi / 1000 / 10 ** lg, c.T)) < 1.2) lg = -Math.log10(Math.exp(30500 / (8.315 * c.T)) / (c.Pi / 1000)); if (dG > -1) foi = true; };
  const DOTS = Array.from({ length: 40 }, (_, i) => { const a = i * 2.39996, r = 11.5 * Math.sqrt(i + 0.6); return { x: 96 + r * Math.cos(a), y: 104 + r * Math.sin(a) }; });
  const ORD = DOTS.map((_, i) => (i * 17) % 40);
  const ang = $derived(((dG + 60) / 60) * 180 - 180), gx = (v: number) => 30 + ((2 - v) / 10) * 300;
  const num = (v: number) => (v >= 1e6 ? `${Math.round(v / 1e6)} milhões` : v >= 1000 ? `${Math.round(v / 1000)} mil` : v >= 10 ? `${Math.round(v)}` : v.toFixed(1).replace('.', ',').replace(',0', ''));
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="A carga da célula">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx="96" cy="104" r="86" class="cel" class:morta={zero} />
    {#each DOTS as d, i (i)}<circle cx={d.x} cy={d.y} r="5" class="mol" class:cheio={ORD[i] < n} />{/each}
    <!-- mostrador -->
    <path d="M 206 120 A 64 64 0 0 1 334 120 Z" class="mostra" />{#each [-60, -40, -20, 0] as v (v)}{@const a = (((v + 60) / 60) * Math.PI) - Math.PI}<line x1={270 + 54 * Math.cos(a)} y1={120 + 54 * Math.sin(a)} x2={270 + 64 * Math.cos(a)} y2={120 + 64 * Math.sin(a)} class="tic" /><text x={270 + 76 * Math.cos(a)} y={122 + 72 * Math.sin(a)} text-anchor="middle" class="rot">{v === 0 ? 0 : `−${-v}`}</text>{/each}
    <line x1="270" y1="120" x2={270 + 48 * Math.cos((ang * Math.PI) / 180)} y2={120 + 48 * Math.sin((ang * Math.PI) / 180)} class="pont" /><circle cx="270" cy="120" r="6" class="eixo-p" />
    <text x="270" y="148" text-anchor="middle" class="rot-b">ΔG = {zero ? '0' : `−${Math.trunc(Math.abs(dG))}`} kJ/mol</text><text x="270" y="170" text-anchor="middle" class="rot">ATP para ADP:</text><text x="270" y="190" text-anchor="middle" class="rot-b">{raz >= 1 ? `${num(raz)} para 1` : `1 para ${num(1 / raz)}`}</text>
    <circle cx="24" cy="208" r="5" class="mol cheio" /><text x="34" y="212" class="rot">ATP</text><circle cx="80" cy="208" r="5" class="mol" /><text x="90" y="212" class="rot">ADP</text>
    <rect x="30" y="246" width="300" height="8" rx="4" class="trilho" /><path d={`M ${gx(L0)} 240 V 260`} class="marca" /><circle cx={gx(lg)} cy="250" r="10" class="alca" /><text x="30" y="284" class="rot">cheia de ATP</text><text x="330" y="284" text-anchor="end" class="rot">sem ATP</text>
    <Alca x={gx(lg)} y={250} w={50} h={48} rotulo="Proporção de ATP para ADP" min={0} max={100} valor={Math.round((2 - lg) * 10)} texto={`delta G de ${dG.toFixed(0)} quilojoules por mol`} cursor="ew-resize" aomover={(p) => muda(2 - ((p.x - 30) / 300) * 10)} aoseta={(d) => muda(lg - d * 0.5)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if zero}Equilíbrio: 1 ATP para {num(1 / raz)} de ADP. O ponteiro zerou e nada mais se move. Uma célula em equilíbrio está morta.
    {:else if raz > 5}Hemácia viva: −52 kJ/mol, bem mais que os −30,5 da tabela, porque há muito mais ATP que ADP. Gaste o ATP: quando a energia acaba?
    {:else if raz > 0.02}Boa parte do ATP já se foi, e o ponteiro mal desceu. A energia depende do logaritmo da proporção.
    {:else}Quase nenhum ATP, e cada um ainda vale {Math.abs(dG).toFixed(0)} kJ/mol. Continue até zerar.{/if}
  </p>
</section>

<style>
  .cel { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .cel.morta { fill: var(--superficie); stroke: var(--texto-secundario); stroke-dasharray: 6 5; } .mol { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; } .mol.cheio { fill: var(--aviso); stroke: var(--aviso); }
  .mostra { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .tic { stroke: var(--texto); stroke-width: 2; } .pont { stroke: var(--destaque); stroke-width: 3.6; stroke-linecap: round; } .eixo-p { fill: var(--destaque); } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .marca { stroke: var(--texto); stroke-width: 2.4; }
</style>
