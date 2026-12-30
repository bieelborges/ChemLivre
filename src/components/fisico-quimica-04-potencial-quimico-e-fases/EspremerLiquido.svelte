<script lang="ts">
  // Cena 4: pesos sobre uma peneira que aperta o líquido, mas deixa o vapor passar. Marque a aposta na régua e veja quem perde mais moléculas.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import Graos from './Graos.svelte';
  import { lim } from '../figura-viva/gesto';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { razaoEspremido } from '../../lib/fisico-quimica-04-figuras';
  let { descricao }: { descricao: string } = $props();
  const V = [{ q: 'agua', nome: 'água', x: 76 }, { q: 'benzeno', nome: 'benzeno', x: 304 }] as const, PESO = 25, MAX = 4, N0 = 14;
  let n = $state(0), aposta = $state(1.1), apostou = $state(false);
  const bar = $derived(n * PESO), r = $derived(V.map((v) => razaoEspremido(v.q, bar)));
  const yr = (v: number) => 262 - ((v - 0.9) / 0.7) * 164;
  const pct = (v: number) => fmt((v - 1) * 100, v < 1.1 ? 1 : 0);
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Espremer um líquido e medir o vapor">
  <svg viewBox="0 0 380 352" class="cena-svg" role="group" aria-label={descricao}>
    {#each V as v, i (v.q)}
      <rect x={v.x - 58} y="92" width="116" height="122" class="vapor" /><rect x={v.x - 58} y="214" width="116" height="62" class="liq" />
      <Graos tipo={v.q} fase="liquido" x0={v.x - 56} x1={v.x + 56} y0={217} y1={275} n={30} r={7} agito={0.8} />
      <Graos tipo={v.q} fase="gas" x0={v.x - 56} x1={v.x + 56} y0={94} y1={208} n={Math.round(N0 * r[i]!)} total={24} r={7} nasce={206} />
      <path d={`M ${v.x - 57} 212 H ${v.x + 57}`} class="peneira" /><path d={`M ${v.x} 78 V 208`} class="haste" />
      <path d={`M ${v.x - 6} 92 H ${v.x - 60} V 272 Q ${v.x - 60} 278 ${v.x - 54} 278 H ${v.x + 54} Q ${v.x + 60} 278 ${v.x + 60} 272 V 92 H ${v.x + 6}`} class="vidro-c" />
      <text x={v.x} y="296" text-anchor="middle" class="rot-b">{v.nome}</text>
    {/each}
    <path d="M 60 78 H 320" class="barra" />{#each Array(n) as _, k (k)}<rect x={160 - k * 3} y={60 - k * 14} width={60 + k * 6} height="13" rx="2" class="peso" />{/each}
    <!-- régua p/p* -->
    <path d={`M 190 ${yr(1.58)} V ${yr(0.92)}`} class="eixo" /><text x="190" y="94" text-anchor="middle" class="rot">vapor</text>
    {#each [1, 1.2, 1.4] as m (m)}<path d={`M 185 ${yr(m)} h 10`} class="eixo" /><text x="181" y={yr(m) + 4} text-anchor="end" class="rot">{m === 1 ? 'igual' : `+${fmt((m - 1) * 100, 0)} %`}</text>{/each}
    <path d={`M 190 ${yr(r[0]!)} l -10 -6 v 12 Z`} class="ag" /><path d={`M 190 ${yr(r[1]!)} l 10 -6 v 12 Z`} class="bz" />
    <path d={`M 204 ${yr(aposta)} h 14`} class="ap" /><circle cx="218" cy={yr(aposta)} r="10" class="alca" class:vazia={!apostou} /><text x="218" y={yr(aposta) - 15} text-anchor="middle" class="rot">aposta</text>
    <Alca x={218} y={yr(aposta)} w={48} h={48} rotulo="Sua aposta para o vapor do benzeno com 100 bar" min={92} max={158} valor={Math.round(aposta * 100)} texto={`${fmt((aposta - 1) * 100, 0)} por cento`} cursor="ns-resize" aomover={(q) => { if (!n) { aposta = lim(0.9 + ((262 - q.y) / 164) * 0.7, 0.92, 1.58); apostou = true; } }} aoseta={(d) => { if (!n) { aposta = lim(aposta + d * 0.02, 0.92, 1.58); apostou = true; } }} />
    {#if n < MAX}<text x="152" y="334" text-anchor="end" class="rot">pesos de 25 bar</text>{#each Array(MAX - n - 1) as _, k (k)}<rect x="164" y={335 - k * 7} width="60" height="6" rx="1" class="peso" />{/each}
      <Peca casa={{ x: 194, y: 328 - Math.max(0, MAX - n - 1) * 7 }} alvos={[{ id: 'b', x: 190, y: 62, nome: 'barra' }]} raio={64} w={76} h={46} rotulo="Peso de 25 bar" aoencaixar={() => { if (apostou) n++; }}>{#snippet children()}<rect x="-32" y="-7" width="64" height="14" rx="2" class="peso" />{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !apostou}A peneira aperta só o líquido; o vapor passa pelos furos. Com 100 bar sobre o benzeno, o vapor aumenta ou diminui? Marque a sua aposta na régua.
    {:else if !n}Aposta feita. Agora ponha os pesos na barra, um de cada vez.
    {:else}Com {bar} bar, o vapor da água subiu {pct(r[0]!)} % e o do benzeno, {pct(r[1]!)} %. {n < MAX ? 'Ponha mais peso.' : `O mol de benzeno ocupa cinco vezes mais espaço que o de água, e por isso a pressão pesa mais no seu μ. ${Math.abs(aposta - r[1]!) < 0.06 ? 'Você chegou perto.' : aposta < 1 ? 'Apertar expulsa moléculas; não as prende.' : ''}`}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { n = 0; apostou = false; aposta = 1.1; }}>Recomeçar</button>
</section>

<style>
  .vapor { fill: var(--superficie); } .liq { fill: var(--destaque-suave); } .peneira { stroke: var(--texto); stroke-width: 7; stroke-dasharray: 9 5; } .haste { stroke: var(--texto-secundario); stroke-width: 6; } .barra { stroke: var(--texto); stroke-width: 8; stroke-linecap: round; }
  .peso { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.4; } .ag { fill: var(--erro); } .bz { fill: var(--redox); } .ap { stroke: var(--destaque); stroke-width: 2.4; }
</style>
