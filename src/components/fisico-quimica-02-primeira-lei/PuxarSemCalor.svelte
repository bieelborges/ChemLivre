<script lang="ts">
  // Cena 4: cilindro com manta. Puxar o êmbolo esfria, empurrar esquenta; o ponto percorre a adiabática, mais inclinada que a isoterma.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Cilindro from '../figura-viva/Cilindro.svelte';
  import Termometro from '../figura-viva/Termometro.svelte';
  import { andar, criar } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { lim } from '../figura-viva/gesto';
  import { R } from '../../lib/fisico-quimica-02-primeira-lei';
  import { linear, polilinha } from '../fisico-quimica-01-gases-reais/grafico';
  import { num as fmt } from '../figura-viva/num';
  let { descricao }: { descricao: string } = $props();
  let V = $state(20), di = $state(false), min = $state(20), max = $state(20), troca = $state(false);
  const g = $derived(di ? 7 / 5 : 5 / 3), T = (v: number) => 300 * (20 / v) ** (g - 1), p = (v: number) => (R * T(v)) / v, Tv = $derived(T(V));
  const yP = $derived(268 - V * 4.6);
  const ps = $state(criar(14, () => 'g', () => ({ x0: 32, x1: 128, y0: 184, y1: 258 })));
  let t = $state(0);
  $effect(() => andar(ps, () => ({ x0: 32, x1: 128, y0: yP + 9, y1: 258 }), () => 52 * Math.sqrt(Tv / 300), (dt) => (t += dt * Math.sqrt(Tv / 300))));
  const ir = (v: number) => { V = lim(v, 10, 40); min = Math.min(min, V); max = Math.max(max, V); };
  const fx = linear(0, 44, 32, 206), fy = linear(0, 420, 176, 12);
  const cv = $derived(Array.from({ length: 50 }, (_, i) => { const v = 10 + (30 * i) / 49; return { x: v, y: p(v) }; })), iso = Array.from({ length: 50 }, (_, i) => { const v = 10 + (30 * i) / 49; return { x: v, y: (R * 300) / v }; });
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Puxar e empurrar sem calor">
  <div class="par">
    <svg viewBox="0 0 230 310" class="cena-svg" role="group" aria-label={descricao}>
      <Cilindro x={22} w={116} base={268} topo={62} y={yP} calor={lim((Tv - 150) / 350, 0, 1)} haste={26} isolado>{#snippet dentro()}{#each ps as b (b.id)}{#if di}{@const a = t * 4 + b.id}<g transform={`translate(${b.x} ${b.y}) rotate(${(a * 57) % 360})`}><circle cx="-3.600" r="4" class="mol" /><circle cx="3.600" r="4" class="mol" /></g>{:else}<circle cx={b.x} cy={b.y} r="4.600" class="mol" />{/if}{/each}{/snippet}</Cilindro>
      <text x="80" y="304" text-anchor="middle" class="rot">{di ? 'gás de duas bolas (N₂)' : 'gás de uma bola (Ar)'}</text>
      <circle cx="80" cy={yP - 40} r="11" class="alca" /><Alca x={80} y={yP - 40} rotulo="Haste do êmbolo" min={10} max={40} valor={Math.round(V)} texto={`${fmt(V, 0)} decímetros cúbicos, ${fmt(Tv, 0)} kelvin`} cursor="ns-resize" aomover={(q) => ir((268 - q.y - 40) / 4.6)} aoseta={(d) => ir(V + d * 2)} />
      <Termometro x={176} y={256} h={172} f={(Tv - 150) / 350} marcas={[{ f: 150 / 350, t: '300' }]} /><text x="176" y="284" text-anchor="middle" class="rot-b">{fmt(Tv, 0)} K</text>
    </svg>
    <svg viewBox="0 0 220 206" class="grafico cena-svg" role="img" aria-label="Pressão por volume: a adiabática corta a isoterma de 300 K e cai mais depressa">
      <path d="M 32 8 V 176 H 212" class="eixo" /><polyline points={polilinha(iso, fx, fy)} class="guia-c" /><polyline points={polilinha(cv.filter((q) => q.x >= min - 0.4 && q.x <= max + 0.4 && q.y < 400), fx, fy)} class="curva-e" /><text x="212" y="196" text-anchor="end" class="rot">volume</text><text x="28" y="2" class="rot">pressão</text><text x="204" y={fy(iso.at(-1)!.y) - 10} text-anchor="end" class="rot">300 K</text><circle cx={fx(V)} cy={Math.max(8, fy(p(V)))} r="5" class="ponto" />
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if min > 19 && max < 21}A manta não deixa passar calor. Puxe a haste e olhe o termômetro.
    {:else if max < 38}Puxe até 40 dm³.
    {:else if min > 11}O dobro do volume, e {fmt(300 - T(40), 0)} K a menos. O êmbolo que foge devolve as moléculas mais lentas. Agora empurre até o fundo.
    {:else if !troca}Empurrar esquenta: a 10 dm³, {fmt(T(10), 0)} K. A curva é mais íngreme que a isoterma porque a pressão perde volume e temperatura juntos. Troque o gás.
    {:else}{di ? 'As moléculas de duas bolas também giram, e o giro guarda parte da energia: a mesma puxada muda menos a temperatura.' : 'Uma bola só anda, não gira: toda a energia tirada sai da velocidade.'} A 40 dm³, {fmt(T(40), 0)} K.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { V = min = max = 20; di = troca = false; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { di = !di; troca = true; }}>Trocar o gás</button></div>
</section>

<style>.mol { fill: var(--redox); stroke: var(--superficie); stroke-width: 0.6; }</style>
