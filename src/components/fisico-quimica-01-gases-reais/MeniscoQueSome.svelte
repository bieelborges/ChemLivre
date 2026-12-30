<script lang="ts">
  // Cena 6a: CO₂ num cilindro de vidro. Empurre o êmbolo e o vapor vira líquido a pressão constante; esquente e o menisco some no ponto crítico.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { num as fmt } from '../figura-viva/num';
  import Cilindro from '../figura-viva/Cilindro.svelte';
  import Termometro from '../figura-viva/Termometro.svelte';
  import { linear } from './grafico';
  import { constantesCriticasVdw, gasPorId, maxwellVdw, ATM } from '../../lib/fisico-quimica-01-gases-reais';
  import { cilindro } from '../../lib/fisico-quimica-01-figuras';
  let { descricao }: { descricao: string } = $props();
  const g = gasPorId('CO2'), c = constantesCriticasVdw(g.a, g.b), K = 330, B = 262;
  let V = $state(0.56), T = $state(0.86 * c.Tc), viu = $state(false), sumiu = $state(false);
  const e = $derived(cilindro(g, V, T)), yP = $derived(B - V * K), fT = $derived((T / c.Tc - 0.78) / 0.36), dens = $derived(lim(0.03 / V, 0.05, 0.55));
  function ir(v: number, t = T) { V = lim(v, 0.062, 0.6); T = lim(t, 0.82 * c.Tc, 1.1 * c.Tc); if (Math.abs(T / c.Tc - 1) < 0.006) T = c.Tc; if (cilindro(g, V, T).x > 0.4) viu = true; if (viu && T >= c.Tc) sumiu = true; }
  const fx = linear(0, 0.6, 34, 208), fy = linear(20, 125, 176, 12);
  const domo = Array.from({ length: 40 }, (_, i) => 0.8 + 0.1995 * (i / 39)).map((q) => maxwellVdw(q * c.Tc, g.a, g.b)!), L = domo.map((q) => `${fx(q.Vliquido * 1000)},${fy(q.p / ATM)}`), Vv = domo.map((q) => `${fx(q.Vvapor * 1000)},${fy(q.p / ATM)}`);
  const cupula = [...L, `${fx(c.Vc * 1000)},${fy(c.pc / ATM)}`, ...Vv.reverse()].join(' ');
  const iso = $derived(Array.from({ length: 110 }, (_, i) => 0.06 + (0.54 * i) / 109).map((v) => ({ v, p: cilindro(g, v, T).p })).filter((q) => q.p < 125).map((q) => `${fx(q.v).toFixed(1)},${fy(q.p).toFixed(1)}`).join(' '));
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="O menisco que some">
  <div class="par">
    <svg viewBox="0 0 230 310" class="cena-svg" role="group" aria-label={descricao}>
      <Cilindro x={22} w={104} base={B} topo={46} y={yP} calor={lim(fT, 0, 1)} haste={16}>{#snippet dentro()}<rect x="22" y={yP} width="104" height={B - yP} class="vap" style={`opacity:${e.fase === 'dois' ? 0.12 : dens}`} />{#if e.liquido > 0.001}<path d={`M 22 ${B - e.liquido * K - 5} Q 74 ${B - e.liquido * K + 6} 126 ${B - e.liquido * K - 5} V ${B} H 22 Z`} class="liq" />{/if}{/snippet}</Cilindro>
      <circle cx="74" cy={yP - 30} r="11" class="alca" /><Alca x={74} y={yP - 30} rotulo="Êmbolo" min={62} max={600} valor={Math.round(V * 1000)} texto={`${fmt(V, 3)} decímetros cúbicos, ${fmt(e.p, 0)} atmosferas`} cursor="ns-resize" aomover={(q) => ir((B - q.y - 30) / K)} aoseta={(d) => ir(V + d * 0.03)} />
      <text x="74" y="286" text-anchor="middle" class="rot-b">{fmt(e.p, 0)} atm</text><text x="74" y="303" text-anchor="middle" class="rot">CO₂, {fmt(V, 3)} dm³</text>
      <Termometro x={172} y={250} h={170} f={fT} marcas={sumiu ? [{ f: 0.22 / 0.36, t: 'Tc' }] : []} /><circle cx="172" cy={242 - 162 * fT} r="11" class="alca vazia" /><Alca x={172} y={242 - 162 * fT} rotulo="Temperatura" min={Math.round(0.82 * c.Tc)} max={Math.round(1.1 * c.Tc)} valor={Math.round(T)} texto={`${fmt(T, 0)} kelvin`} cursor="ns-resize" aomover={(q) => ir(V, (0.78 + ((242 - q.y) / 162) * 0.36) * c.Tc)} aoseta={(d) => ir(V, T + d * 3)} /><text x="172" y="286" text-anchor="middle" class="rot-b">{fmt(T, 0)} K</text>
    </svg>
    <svg viewBox="0 0 220 206" class="grafico cena-svg" role="img" aria-label="Pressão por volume: a isoterma corta a cúpula onde líquido e vapor convivem">
      <polygon points={cupula} class="cup" /><path d="M 34 8 V 176 H 212" class="eixo" /><polyline points={iso} class="curva-e" /><text x="106" y="161" text-anchor="middle" class="rot">líquido + vapor</text><text x="212" y="196" text-anchor="end" class="rot">volume</text><text x="28" y="1" class="rot">pressão</text><circle cx={fx(V)} cy={lim(fy(e.p), 12, 176)} r="5" class="ponto" />{#if sumiu}<circle cx={fx(c.Vc * 1000)} cy={fy(c.pc / ATM)} r="4" class="pc" />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if T >= c.Tc && sumiu}{T === c.Tc ? 'O menisco sumiu: neste ponto líquido e vapor ficam iguais. É o ponto crítico.' : 'Acima do ponto crítico, por mais que se aperte, não aparece superfície: um fluido só.'}
    {:else if e.fase === 'liquido'}Tudo líquido: agora a pressão dispara, porque líquido quase não encolhe.
    {:else if e.fase === 'dois'}O volume cai, a pressão não: o que entra é líquido. {viu ? 'Pare no meio e esquente devagar, de olho no menisco.' : 'Continue empurrando.'}
    {:else if T >= c.Tc}Fluido acima da temperatura crítica. Esfrie para ver o líquido aparecer.
    {:else}Vapor de CO₂. Empurre o êmbolo até aparecer líquido.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { V = 0.56; T = 0.86 * c.Tc; viu = sumiu = false; }}>Recomeçar</button>
</section>

<style>.vap { fill: var(--redox); } .liq { fill: var(--redox); opacity: 0.55; } .cup { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.2; stroke-dasharray: 4 3; } .pc { fill: var(--erro); }</style>
