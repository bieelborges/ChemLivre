<script lang="ts">
  // Cena 2: varra os pesos do êmbolo para a estante; o cinzel os parte ao meio. Cada peso fica na altura em que saiu: é o trabalho guardado.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import Cilindro from '../figura-viva/Cilindro.svelte';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  import { tirarPesos } from '../../lib/fisico-quimica-02-figuras';
  import { R } from '../../lib/fisico-quimica-02-primeira-lei';
  import { linear, polilinha } from '../fisico-quimica-01-gases-reais/grafico';
  import { num as fmt } from '../figura-viva/num';
  let { descricao }: { descricao: string } = $props();
  let N = $state(1), k = $state(0), mao = $state(0), Vv = $state(10), rec = $state<Record<number, number>>({});
  const s = $derived(tirarPesos(N, k)), V = $derived(s.V * 1000), y = (v: number) => 270 - v * 4.6, yP = $derived(y(Vv)), max = (R * 300 * Math.log(4)) / 1000;
  $effect(() => { if (Math.abs(Vv - V) > 0.05) return correr((dt) => (Vv += (V - Vv) * Math.min(1, 9 * dt))); });
  const H = 72, hp = $derived(H / N); // altura total da pilha dividida pelos pesos
  function varrer(f: number) { mao = lim(f, 0, 1); const novo = Math.max(k, Math.floor(mao * N + 0.02)); if (novo !== k) { k = novo; if (k === N) rec = { ...rec, [N]: -s.w_J / 1000 }; } }
  const zerar = (n = N) => { N = n; k = 0; mao = 0; Vv = 10; };
  const fx = linear(0, 44, 34, 204), fy = linear(0, 270, 170, 12);
  const iso = Array.from({ length: 40 }, (_, i) => { const v = 10 + (30 * i) / 39; return { x: v, y: (R * 300) / v }; });
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Pesos no êmbolo">
  <div class="par">
    <svg viewBox="0 0 300 330" class="cena-svg" role="group" aria-label={descricao}>
      <path d="M 14 236 V 292 H 146 V 236" class="cuba" /><rect x="16" y="246" width="128" height="44" class="agua" /><text x="80" y="308" text-anchor="middle" class="rot">banho a 300 K</text>
      <Cilindro x={30} w={100} base={270} topo={70} y={yP} calor={0.5} />
      {#each Array(N - k) as _, j (j)}<rect x={48} y={yP - 12 - (j + 1) * hp} width="64" height={hp} rx={Math.min(3, hp / 3)} class="peso" />{/each}
      <!-- estante: cada peso na altura em que saiu -->
      <path d="M 182 60 V 270 M 262 60 V 270" class="est" />{#each s.passos as p, j (j)}{@const yy = y(p.V0 * 1000) - 12}<rect x="190" y={yy - hp} width="64" height={hp} rx={Math.min(3, hp / 3)} class="peso" /><path d={`M 182 ${yy} H 262`} class="tab" />{/each}
      {#if k < N}<g opacity="0.9"><circle cx={80 + mao * 142} cy={yP - 12 - (N - k) * hp - 16} r="11" class="alca" /></g><Alca x={80 + mao * 142} y={yP - 12 - (N - k) * hp - 16} rotulo="Varrer os pesos para a estante" min={0} max={N} valor={k} texto={`${k} de ${N} pesos na estante`} cursor="ew-resize" aomover={(q) => varrer((q.x - 80) / 142)} aoseta={(d) => { if (d > 0) varrer((k + 1) / N); }} />{/if}
      {#if k === N && N < 16 && Math.abs(Vv - V) < 0.3}<text x="222" y="302" text-anchor="middle" class="rot">partir ao meio</text><Peca casa={{ x: 280, y: 296 }} alvos={[{ id: 'p', x: 222, y: 180, nome: 'pesos na estante' }]} raio={110} w={40} rotulo="Cinzel: partir os pesos ao meio" mostrarLugares={false} aoencaixar={() => zerar(N * 2)}>{#snippet children()}<path d="M -5 -22 H 5 V 0 H -5 Z" class="cabo" /><path d="M -4 0 H 4 L 6 18 H -6 Z" class="lam" />{/snippet}</Peca>{/if}
    </svg>
    <svg viewBox="0 0 220 200" class="grafico cena-svg" role="img" aria-label="Pressão externa por volume: a área pintada é o trabalho">
      {#each s.passos as p, j (j)}<rect x={fx(p.V0 * 1000)} y={fy(p.p / 1000)} width={fx(p.V1 * 1000) - fx(p.V0 * 1000)} height={fy(0) - fy(p.p / 1000)} class="area" />{/each}
      <path d="M 34 8 V 170 H 210" class="eixo" /><polyline points={polilinha(iso, fx, fy)} class="curva-e" /><text x="210" y="190" text-anchor="end" class="rot">volume</text><text x="40" y="14" class="rot">pressão</text><circle cx={fx(Vv)} cy={fy((R * 300) / Vv)} r="5" class="ponto" />
      <text x="206" y="62" text-anchor="end" class="rot-b">{fmt(-s.w_J / 1000, 2)} kJ</text><text x="206" y="78" text-anchor="end" class="rot">de {fmt(max, 2)} possíveis</text>
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if N === 1 && !k}Um peso só segura o êmbolo. Varra-o para a estante.
    {:else if k < N}{N} pesos, a mesma carga. Varra-os um a um: cada um sai numa altura maior que a do anterior.
    {:else if N === 1}O êmbolo saltou, e o peso ficou lá embaixo: {fmt(-s.w_J / 1000, 2)} kJ. Parta o peso ao meio com o cinzel e tente de novo.
    {:else if N < 16}Com {N} pesos, {fmt(-s.w_J / 1000, 2)} kJ. Com {N / 2}, tinham sido {fmt(rec[N / 2] ?? -tirarPesos(N / 2, N / 2).w_J / 1000, 2)}. Parta de novo.
    {:else}{fmt(-s.w_J / 1000, 2)} kJ, quase o limite. Com grãos de areia, um por vez, seriam {fmt(max, 2)} kJ: o processo reversível, que poderia andar para trás a qualquer momento.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { zerar(1); rec = {}; }}>Recomeçar</button>
</section>

<style>
  .cuba { fill: none; stroke: var(--texto-secundario); stroke-width: 3; } .agua { fill: var(--erro-suave); } .peso { fill: var(--elementos); stroke: var(--superficie); stroke-width: 0.8; } .est { stroke: var(--texto-secundario); stroke-width: 3; } .tab { stroke: var(--texto-secundario); stroke-width: 1.6; }
  .cabo { fill: var(--elementos); stroke: var(--texto); stroke-width: 1.2; } .lam { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.2; } .area { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 0.8; }
</style>
