<script lang="ts">
  // Cena 3: solte cada sólido no próprio líquido e baixe os êmbolos. Quem boia tem V_m maior, sobe mais em μ e derrete; quem afunda cresce.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { animar, correr } from '../figura-viva/animar';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { submerso, subidaMu } from '../../lib/fisico-quimica-04-figuras';
  import type { ChaveSubstancia } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  let { descricao }: { descricao: string } = $props();
  const NIVEL = 128, FUNDO = 224, L = 44;
  const V: { c: ChaveSubstancia; x: number; solido: string; liquido: string }[] = [{ c: 'agua', x: 90, solido: 'gelo', liquido: 'água' }, { c: 'co2', x: 290, solido: 'CO₂ sólido', liquido: 'CO₂ líquido' }];
  let dentro = $state([false, false]), y = $state([96, 96]), lado = $state([L, L]), p = $state(0), t = $state(0);
  const ambos = $derived(dentro[0] && dentro[1]);
  const casaY = (i: number) => (submerso(V[i]!.c) < 1 ? NIVEL + lado[i]! * (submerso(V[i]!.c) - 0.5) : FUNDO - lado[i]! / 2 - 2);
  const alvoL = (i: number) => (i ? L * (1 + 0.45 * (p / 100)) : L * (1 - 0.6 * (p / 100)));
  const quieto = $derived([0, 1].every((i) => !dentro[i] || (Math.abs(y[i]! - casaY(i)) < 0.3 && Math.abs(lado[i]! - alvoL(i)) < 0.2)));
  $effect(() => { if (!quieto) return correr((dt) => { for (const i of [0, 1]) if (dentro[i]) { lado[i]! += (alvoL(i) - lado[i]!) * Math.min(1, 1.4 * dt); y[i]! += (casaY(i) - y[i]!) * Math.min(1, 3.2 * dt); } }); });
  $effect(() => animar((dt) => (t += dt)));
  const yB = $derived(30 + p * 0.4), balanco = (i: number) => (dentro[i] && !i ? Math.sin(t * 1.8) * 2.5 : 0);
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Sólido que boia ou afunda no próprio líquido">
  <svg viewBox="0 0 380 372" class="cena-svg" role="group" aria-label={descricao}>
    {#each V as v, i (v.c)}
      <rect x={v.x - 60} y={yB + 32} width="120" height={NIVEL - yB - 32} class="gas" opacity={0.25 + p / 140} /><rect x={v.x - 60} y={NIVEL} width="120" height={FUNDO - NIVEL} class="liq" />
      {#if dentro[i]}<g transform={`translate(${v.x} ${y[i]}) rotate(${balanco(i)}) scale(${lado[i]! / L})`}><path d="M -22 -14 L -12 -22 H 22 V 12 L 12 22 H -22 Z" class="bloco-s" /><path d="M -22 -14 H 12 V 22 M 12 -14 L 22 -22" class="aresta" /></g>{/if}
      <path d={`M ${v.x - 60} ${NIVEL} H ${v.x + 60}`} class="sup" />
      <path d={`M ${v.x - 62} 44 V ${FUNDO} Q ${v.x - 62} ${FUNDO + 6} ${v.x - 56} ${FUNDO + 6} H ${v.x + 56} Q ${v.x + 62} ${FUNDO + 6} ${v.x + 62} ${FUNDO} V 44`} class="vidro-c" />
      <rect x={v.x - 60} y={yB + 20} width="120" height="12" rx="2" class="embolo" /><path d={`M ${v.x} ${yB} V ${yB + 20}`} class="haste" />
      {#if ambos}{#each ['solido', 'liquido'] as const as f, k (f)}{@const m = subidaMu(v.c, f, p)}<text x={v.x - 84} y={254 + k * 34} class="rot">{v[f]}</text><rect x={v.x - 84} y={259 + k * 34} width={2 + m * 0.62} height="10" rx="2" class={k ? 'm-liq' : 'm-sol'} /><text x={v.x - 74 + m * 0.62} y={268 + k * 34} class="rot-b">+{fmt(m, 0)}</text>{/each}{/if}
    {/each}
    <path d={`M 26 ${yB} H 354`} class="barra" /><circle cx="190" cy={yB} r="13" class="alca" /><path d={`M 185 ${yB - 3} l 5 6 l 5 -6`} class="bico" /><text x="190" y={yB + 32} text-anchor="middle" class="rot-b">+{fmt(p, 0)} bar</text>
    {#if ambos}<text x="190" y="318" text-anchor="middle" class="rot">quanto μ subiu, em J/mol</text>{/if}
    <Alca x={190} y={yB} w={70} rotulo="Barra dos êmbolos: seta para baixo aperta os dois" min={0} max={100} valor={Math.round(p)} texto={`mais ${Math.round(p)} bar`} cursor="ns-resize" aomover={(q) => { if (ambos) p = lim((q.y - 30) / 0.4, 0, 100); }} aoseta={(d) => { if (ambos) p = lim(p - d * 10, 0, 100); }} />
    {#each V as v, i (v.c)}{#if !dentro[i]}<text x={v.x} y="356" text-anchor="middle" class="rot">{v.solido}</text><Peca casa={{ x: v.x, y: 310 }} alvos={[{ id: v.c, x: v.x, y: 160, nome: v.liquido }]} raio={66} w={60} h={60} rotulo={`Bloco de ${v.solido}`} aoencaixar={() => { y[i] = 160; dentro[i] = true; }}>{#snippet children()}<path d="M -22 -14 L -12 -22 H 22 V 12 L 12 22 H -22 Z" class="bloco-s" /><path d="M -22 -14 H 12 V 22 M 12 -14 L 22 -22" class="aresta" />{/snippet}</Peca><text x={v.x} y="212" text-anchor="middle" class="rot">{v.liquido}</text>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !dentro[0] && !dentro[1]}Dois líquidos, cada um no seu ponto de fusão. Solte cada bloco no próprio líquido.
    {:else if !ambos}{dentro[0] ? 'O gelo boia: o mesmo mol ocupa mais espaço no sólido. Agora o CO₂.' : 'O CO₂ sólido afunda: o mesmo mol ocupa menos espaço no sólido. Agora o gelo.'}
    {:else if p < 8}Um boia, o outro afunda. Quando você apertar os dois, qual bloco vai diminuir? Puxe a barra para baixo.
    {:else}O gelo, que boia, sobe {fmt(subidaMu('agua', 'solido', p) - subidaMu('agua', 'liquido', p), 1)} J/mol acima da água e derrete. O CO₂ sólido, que afunda, fica {fmt(subidaMu('co2', 'liquido', p) - subidaMu('co2', 'solido', p), 1)} J/mol abaixo do líquido e cresce.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { dentro = [false, false]; y = [96, 96]; lado = [L, L]; p = 0; }}>Recomeçar</button>
</section>

<style>
  .gas { fill: var(--elementos-suave); } .liq { fill: var(--destaque-suave); } .sup { stroke: var(--destaque); stroke-width: 2; }
  .bloco-s { fill: var(--quimiometria-suave); stroke: var(--quimiometria); stroke-width: 2.4; stroke-linejoin: round; } .aresta { fill: none; stroke: var(--quimiometria); stroke-width: 1.6; }
  .embolo { fill: var(--texto-secundario); } .haste { stroke: var(--texto-secundario); stroke-width: 7; } .barra { stroke: var(--texto); stroke-width: 8; stroke-linecap: round; } .bico { fill: none; stroke: var(--superficie); stroke-width: 2.4; pointer-events: none; }
  .m-sol { fill: var(--quimiometria); } .m-liq { fill: var(--destaque); }
</style>
