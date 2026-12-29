<script lang="ts">
  // Cena 2: 100 g de metal a 100 °C em 100 g de água a 20 °C; o calor específico decide quanto a água esquenta.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { dados, mistura } from '../../lib/quimica-geral-08-termoquimica';
  let { descricao }: { descricao: string } = $props();
  const M = dados.metais.itens;
  let m = $state(''), p = $state(1), feitos = $state<Record<string, number>>({});
  const it = $derived(M.find((x) => x.id === m)), Tf = $derived(it ? mistura(it.c, 100, 100, 100, 20) : 20), Ta = $derived(20 + (Tf - 20) * p), Tm = $derived(100 + (Tf - 100) * p);
  $effect(() => { if (it && p < 1) return animar((d) => { p = Math.min(1, p + d * 0.6); if (p >= 1) feitos = { ...feitos, [m]: Tf }; }); });
  const poe = (id: string) => { m = id; p = 0; };
  const n1 = (v: number) => v.toFixed(1).replace('.', ','), nf = $derived(Object.keys(feitos).length);
  const TAM: Record<string, number> = { Al: 44, Fe: 30, Cu: 28, Pb: 26 };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Metal quente na água">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 24 40 V 180 H 164 V 40" class="vidro-c" /><path d="M 26 74 H 162 V 178 H 26 Z" class="agua" style={`opacity:${0.5 + (Ta - 20) / 30}`} class:quente={Ta > 26} />
    {#if it}<rect x={94 - TAM[m] / 2} y={176 - TAM[m]} width={TAM[m]} height={TAM[m]} rx="3" class="metal" /><rect x={94 - TAM[m] / 2} y={176 - TAM[m]} width={TAM[m]} height={TAM[m]} rx="3" class="brasa" style={`opacity:${(1 - p) * 0.8}`} />{:else}<path d="M 80 146 h 28 v 28 h -28 Z" class="vaga" />{/if}
    <text x="94" y="62" text-anchor="middle" class="rot">100 g de água</text><text x="94" y="104" text-anchor="middle" class="rot-b">{n1(Ta)} °C</text>{#if it}<text x="94" y="202" text-anchor="middle" class="rot">metal: {n1(Tm)} °C</text>{/if}
    <!-- registro -->
    <path d="M 206 40 V 196 H 350" class="eixo" /><text x="206" y="30" class="rot">quanto a água subiu</text>
    {#each M as q, k (q.id)}{@const h = feitos[q.id] ? (feitos[q.id] - 20) * 9.4 : 0}<rect x={214 + k * 34} y={196 - h} width="26" height={h} class="barra" class:on={q.id === m} />{#if h}<text x={227 + k * 34} y={190 - h} text-anchor="middle" class="rot-b">{Math.round(feitos[q.id] - 20)}</text>{/if}<text x={227 + k * 34} y="214" text-anchor="middle" class="rot">{q.id}</text>{/each}
    <!-- forno -->
    <rect x="12" y="236" width="336" height="82" rx="10" class="forno" /><text x="24" y="254" class="rot">100 g de cada, a 100 °C</text>
    {#each M as q, k (q.id)}{#if q.id !== m}<Peca casa={{ x: 60 + k * 80, y: 284 }} w={62} h={54} raio={80} alvos={[{ id: q.id, x: 94, y: 140, nome: 'água' }]} rotulo={`Bloco de ${q.nome}`} aoencaixar={poe}><rect x={-TAM[q.id] / 2} y={-TAM[q.id] / 2} width={TAM[q.id]} height={TAM[q.id]} rx="3" class="metal" /><rect x={-TAM[q.id] / 2} y={-TAM[q.id] / 2} width={TAM[q.id]} height={TAM[q.id]} rx="3" class="brasa" style="opacity:.55" /><text y="5" text-anchor="middle" class="bola-t">{q.id}</text></Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if it && p < 1}O {it.nome} esfria, a água esquenta…
    {:else if nf === 4}Mesma massa, mesma temperatura, calores bem diferentes. O alumínio guarda sete vezes mais calor por grama que o chumbo.
    {:else if it}Encontro em {n1(Tf)} °C. O {it.nome} despencou {Math.round(100 - Tf)} °C; a água subiu só {Math.round(Tf - 20)}. {nf === 1 ? 'Outro metal daria o mesmo?' : 'Teste os que faltam.'}
    {:else}Quatro blocos de mesma massa, todos a 100 °C. Qual deles vai esquentar mais a água? Escolha e mergulhe.{/if}
  </p>
</section>

<style>
  .agua { fill: var(--destaque-suave); } .agua.quente { fill: var(--erro-suave); } .metal { fill: var(--borda); stroke: var(--texto); stroke-width: 2; } .brasa { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2; } .vaga { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 4 4; } .barra { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.8; } .barra.on { fill: var(--solidos); } .forno { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.8; }
</style>
