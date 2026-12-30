<script lang="ts">
  // Cena 5: aqueça o cadinho pendurado na termobalança; pare em um patamar e pese o cálcio.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { lim } from '../figura-viva/gesto';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { composto, fatorGravimetrico, fracaoDaEspecie, massaMolarDe, perdaMassaOxalatoCalcio, TRANSICOES } from '../../lib/analitica-gravimetria';
  let { descricao }: { descricao: string } = $props();
  const M0 = 250; // mg de precipitado: exemplo nosso
  let T = $state(25), max = $state(25), pesou = $state<string[]>([]);
  const e = $derived(perdaMassaOxalatoCalcio(max)), m = $derived(M0 * e.fracaoMassaRestante), sp = $derived(e.especieDominante), fg = $derived(fatorGravimetrico(massaMolarDe('Ca'), massaMolarDe(sp), 1, 1)), ty = $derived(258 - (T / 1000) * 190);
  const GAS: Record<string, string> = { agua: 'H₂O', co: 'CO', co2: 'CO₂' }, fx = linear(0, 1000, 36, 214), fy = linear(30, 105, 176, 14), pts = $derived(Array.from({ length: 200 }, (_, i) => (max * (i + 1)) / 200).map((q) => `${fx(q).toFixed(1)},${fy(100 * perdaMassaOxalatoCalcio(q).fracaoMassaRestante).toFixed(1)}`).join(' '));
  const mv = (t: number) => { T = lim(t, 25, 980); if (T > max) max = T; }, saiu = $derived(TRANSICOES.filter((t) => max > t.de).length), hh = $derived(26 * e.fracaoMassaRestante);
  function pesar() { if (!e.emTransicao && !pesou.includes(sp)) pesou = [...pesou, sp]; }
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="O forno na balança">
  <div class="par">
    <svg viewBox="0 0 250 306" class="cena-svg" role="group" aria-label={descricao}>
      <rect x="16" y="8" width="146" height="42" rx="8" class="bal" /><rect x="34" y="16" width="110" height="26" rx="4" class="vis" /><text x="89" y="35" text-anchor="middle" class="rot-b">{fmt(m, 1)} mg</text><path d="M 89 50 V 168 M 89 168 L 62 190 M 89 168 L 116 190" class="fio" />
      <path d="M 24 116 H 48 V 262 H 130 V 116 H 154 V 284 H 24 Z" class="forno" style={`fill: color-mix(in srgb, var(--erro) ${Math.round(T / 14)}%, var(--borda))`} />{#each Array(5) as _, i (i)}<circle cx="38" cy={136 + i * 28} r="5" class="res" style={`opacity:${0.15 + (T / 1000) * 0.85}`} /><circle cx="140" cy={136 + i * 28} r="5" class="res" style={`opacity:${0.15 + (T / 1000) * 0.85}`} />{/each}
      <path d="M 60 190 H 118 L 110 236 H 68 Z" class="cad" /><path d={`M ${68 - hh * 0.16} ${235 - hh} Q 89 ${228 - hh} ${110 + hh * 0.16} ${235 - hh} L 109 235 H 69 Z`} class="po" />
      {#if e.emTransicao}{#each [0, 1, 2] as i (i)}<g transform={`translate(${72 + i * 18} ${150 - i * 13})`}><circle r="12" class="gas" /><text y="4" text-anchor="middle" class="bola-t">{GAS[e.transicaoId!]}</text></g>{/each}{/if}
      <text x="89" y="302" text-anchor="middle" class="rot-b">{composto(sp).rotulo}</text>
      <rect x="196" y="68" width="8" height="190" rx="4" class="trilho" />{#each [0, 500, 1000] as q (q)}<text x="222" y={262 - q * 0.19} class="rot">{q}</text>{/each}<text x="200" y="56" text-anchor="middle" class="rot-b">{fmt(T, 0)} °C</text><circle cx="200" cy={ty} r="12" class="alca" /><Alca x={200} y={ty} rotulo="Temperatura do forno" min={25} max={980} valor={Math.round(T)} texto={`${fmt(T, 0)} graus, ${fmt(m, 1)} miligramas de ${composto(sp).rotulo}`} cursor="ns-resize" aomover={(q) => mv(((258 - q.y) / 190) * 1000)} aoseta={(d) => mv(T + d * 25)} aosoltar={pesar} />
    </svg>
    <svg viewBox="0 0 230 206" class="grafico cena-svg" role="img" aria-label="Massa restante por temperatura">
      <path d="M 36 8 V 176 H 218" class="eixo" />{#each [40, 70, 100] as q (q)}<text x="31" y={fy(q) + 4} text-anchor="end" class="rot">{q}</text>{/each}<text x="42" y="10" class="rot">massa / %</text>{#each [0, 500, 1000] as q (q)}<text x={fx(q)} y="193" text-anchor="middle" class="rot">{q}</text>{/each}<text x="110" y="205" text-anchor="middle" class="rot">°C</text>
      <polyline points={pts} class="curva-e" /><circle cx={fx(max)} cy={fy(100 * e.fracaoMassaRestante)} r="5" class="ponto" />{#each ['CaC2O4.H2O', 'CaC2O4', 'CaCO3', 'CaO'] as s, i (s)}{#if i <= saiu && max > [0, 226, 420, 840][i]!}<text x={[fx(205), fx(415), fx(785), 214][i]} y={fy(100 * fracaoDaEspecie(s)) + [4, 4, 4, -9][i]!} text-anchor={i === 3 ? 'end' : 'start'} class="rot">{composto(s).rotulo}</text>{/if}{/each}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if max <= 30}Pese 250 mg de oxalato de cálcio e suba a temperatura devagar.
    {:else if e.emTransicao}Saindo {GAS[e.transicaoId!]}: a massa ainda muda, não dá para pesar.
    {:else}Patamar: {fmt(m, 1)} mg de {composto(sp).rotulo}. FG = {fmt(fg, 4)}, logo {fmt(m * fg, 1)} mg de Ca. {T < max - 20 ? 'Esfriar não devolve o gás que saiu. ' : ''}{pesou.length > 1 ? 'A massa mudou, o cálcio não.' : 'Siga até o próximo patamar.'}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { T = max = 25; pesou = []; }}>Novo cadinho</button>
</section>

<style>.bal { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 2; } .vis { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .fio { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .forno { stroke: var(--texto-secundario); stroke-width: 2; } .res { fill: var(--erro); } .cad { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .po { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.6; } .gas { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.8; } .trilho { fill: var(--borda); }</style>
