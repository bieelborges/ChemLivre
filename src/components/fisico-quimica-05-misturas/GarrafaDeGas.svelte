<script lang="ts">
  // Cena 4: duas garrafas com água sob o mesmo êmbolo. O gás dissolvido segue b = p/K; soltar depressa faz nascer bolhas.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { dados, henry } from '../../lib/fisico-quimica-05-misturas';
  import { sorte } from './particulas.svelte';
  let { descricao }: { descricao: string } = $props();

  const GAS = [dados.henry_agua_298K[0], dados.henry_agua_298K[1]];
  const TOPO = 58, AGUA = 172, FUNDO = 268, X = [64, 236], W = 100;
  let emb = $state(TOPO); // altura do êmbolo; o gás comprimido segue p = 100 kPa × V0/V
  const p = $derived((100 * (AGUA - TOPO)) / (AGUA - emb));
  const pMax = 500, embMax = AGUA - (AGUA - TOPO) / 5;
  const alvo = $derived(GAS.map((g) => henry(p, g.K_kPa_kg_mol)));
  // quantidade dissolvida de verdade: anda atrás do equilíbrio
  let b = $state(GAS.map((g) => henry(100, g.K_kPa_kg_mol)));
  let bolhas = $state<{ x: number; y: number; r: number }[]>([]);
  let t = 0, soltou = $state(false), mexeu = $state(false);
  $effect(() => { if (semMovimento()) b = alvo; });
  $effect(() => animar((dt) => {
    t += dt;
    b.forEach((v, i) => { b[i] = v + (alvo[i] - v) * Math.min(1, dt * 1.1); });
    if (b[0] > alvo[0] * 1.12 && t > 0.05) { t = 0; bolhas.push({ x: X[0] + 8 + sorte(performance.now() | 0) * (W - 16), y: FUNDO - 8 - sorte(performance.now() | 0, 4) * 60, r: 2 + sorte(performance.now() | 0, 6) * 3 }); }
    for (const q of bolhas) q.y -= 60 * dt;
    if (bolhas.length) bolhas = bolhas.filter((q) => q.y > AGUA + 4);
  }));
  const POR = henry(pMax, GAS[0].K_kPa_kg_mol) / 40; // cada bolinha vale 1/40 do CO₂ no máximo
  const nd = $derived(b.map((v) => Math.round(v / POR)));
  function mover(y: number) { const antes = emb; emb = lim(y, TOPO, embMax); if (antes - emb > 6) soltou = true; else if (emb > antes) soltou = false; mexeu = true; }
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Gás dissolvido sob pressão">
  <svg viewBox="0 0 400 316" class="cena-svg" role="group" aria-label={descricao}>
    <!-- barra que une os dois êmbolos -->
    <path d={`M ${X[0] + W / 2} ${emb - 4} V ${emb - 30} H ${X[1] + W / 2} V ${emb - 4}`} class="haste" />
    {#each GAS as g, i (g.gas)}
      <rect x={X[i]} y={AGUA} width={W} height={FUNDO - AGUA} class="agua" />
      {#each Array(22) as _, k (k)}<circle cx={X[i] + 9 + sorte(k, 8 + i) * (W - 18)} cy={emb + 8 + sorte(k, 9 + i) * (AGUA - emb - 14)} r="4" class={i ? 'o2' : 'co2'} />{/each}
      {#each Array(nd[i]) as _, k (k)}<circle cx={X[i] + 9 + sorte(k, 2 + i) * (W - 18)} cy={AGUA + 10 + sorte(k, 5 + i) * (FUNDO - AGUA - 20)} r="4" class={`${i ? 'o2' : 'co2'} diss`} />{/each}
      {#if i === 0}{#each bolhas as q, k (k)}<circle cx={q.x} cy={q.y} r={q.r} class="bolha" />{/each}{/if}
      <line x1={X[i]} y1={AGUA} x2={X[i] + W} y2={AGUA} class="superf" />
      <rect x={X[i] + 2} y={emb - 5} width={W - 4} height="9" rx="2" class="pistao" />
      <path d={`M ${X[i]} 36 V ${FUNDO - 8} q 0 8 8 8 H ${X[i] + W - 8} q 8 0 8 -8 V 36`} class="vidro" />
      <text x={X[i] + W / 2} y="290" text-anchor="middle" class="rot-b">{g.gas}</text>
      <text x={X[i] + W / 2} y="306" text-anchor="middle" class="rot">{fmt(b[i] * 1000, i ? 1 : 0)} mmol/kg</text>
      <!-- marca de dissolvido, na mesma escala -->
      <rect x={i ? X[1] + W + 14 : X[0] - 24} y="172" width="10" height="96" rx="5" class="regua" /><rect x={i ? X[1] + W + 14 : X[0] - 24} y={268 - Math.max(1.5, (b[i] / henry(pMax, GAS[0].K_kPa_kg_mol)) * 96)} width="10" height={Math.max(1.5, (b[i] / henry(pMax, GAS[0].K_kPa_kg_mol)) * 96)} rx="1.5" class={i ? 'o2' : 'co2'} />
    {/each}
    <rect x="170" y={emb - 41} width="60" height="22" rx="11" class="pegador" /><path d={`M 194 ${emb - 32} l 6 -5 l 6 5 M 194 ${emb - 28} l 6 5 l 6 -5`} class="bico" />
    <text x="200" y="152" text-anchor="middle" class="rot-b">{fmt(p, 0)}</text><text x="200" y="166" text-anchor="middle" class="rot">kPa</text>
    <Alca x={200} y={emb - 30} w={150} h={52} rotulo="Êmbolo das duas garrafas: seta para baixo comprime" min={100} max={500} valor={Math.round(p)} texto={`${Math.round(p)} quilopascals`} cursor="ns-resize" aomover={(q) => mover(q.y + 30)} aoseta={(d) => mover(emb - d * 10)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !mexeu}Empurre o êmbolo para baixo: a pressão sobe igual nas duas garrafas. Em qual delas mais gás entra na água?
    {:else if soltou && b[0] > alvo[0] * 1.12}A pressão caiu e a água ficou com mais CO₂ do que consegue segurar: ele sai em bolhas, como na garrafa recém-aberta.
    {:else}A {fmt(p, 0)} kPa, o equilíbrio é {fmt(alvo[0] * 1000, 0)} mmol de CO₂ e {fmt(alvo[1] * 1000, 1)} mmol de O₂ por quilo de água: {fmt(GAS[1].K_kPa_kg_mol / GAS[0].K_kPa_kg_mol, 0)} vezes mais CO₂. {p > 300 ? 'Agora puxe o êmbolo depressa para cima.' : 'Dobrar a pressão dobra os dois.'}{/if}
  </p>
</section>

<style>
  .agua { fill: var(--destaque-suave); } .superf { stroke: var(--destaque); stroke-width: 1.5; }
  .co2 { fill: var(--elementos); } .o2 { fill: var(--quimiometria); } .diss { stroke: var(--superficie); stroke-width: 1; }
  .bolha { fill: var(--superficie); stroke: var(--elementos); stroke-width: 1.4; }
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .pistao { fill: var(--texto-secundario); } .haste { fill: none; stroke: var(--texto-secundario); stroke-width: 6; }
  .pegador { fill: var(--destaque); } .bico { fill: none; stroke: var(--superficie); stroke-width: 2; pointer-events: none; }
  .regua { fill: var(--borda); }
</style>
