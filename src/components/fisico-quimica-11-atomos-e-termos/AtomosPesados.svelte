<script lang="ts">
  // Cena 6: descer o grupo dos alcalinos; o par de níveis se abre. O césio é uma aposta antes de ver.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, separacao } from '../../lib/fisico-quimica-11-atomos-e-termos';
  let { descricao }: { descricao: string } = $props();
  const A = dados.alcalinos.A_cm, B = 262, K = 220 / 600, YA = (i: number) => 54 + i * 56;
  let i = $state(0), ap = $state(240), sabe = $state(false), mexeu = $state(false);
  const d = $derived(separacao(A[i].A)), cs = $derived(i === 4 && !sabe), topo = $derived(cs ? ap : d), n = (v: number) => (v < 1 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v.toFixed(0)).replace('.', ',');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Átomos pesados">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`M 52 ${YA(0)} V ${YA(4)}`} class="eixo" />{#each A as a, k (a.e)}<circle cx="52" cy={YA(k)} r={11 + k * 2.5} class="at" class:eu={k === i} /><text x="52" y={YA(k) + 5} text-anchor="middle" class="bola-t">{a.e}</text><text x="80" y={YA(k) + 5} class="rot">Z = {a.Z}</text>{/each}
    <path d={`M 180 ${B} H 330`} class="nv" /><path d={`M 180 ${B - topo * K} H 330`} class="nv cima" class:ap={cs} />
    {#if topo * K > 24}<path d={`M 200 ${B - 3} V ${B - topo * K + 3}`} class="guia-c" />{/if}<text x="330" y={B + 20} text-anchor="end" class="rot">j = 1/2</text><text x="182" y={B - topo * K - 9} class="rot">j = 3/2</text><text x="255" y={topo * K > 34 ? B - (topo * K) / 2 + 5 : B - topo * K - 9} dx={topo * K > 34 ? 0 : 20} text-anchor="middle" class="rot-b">{cs ? 'sua aposta: ' : ''}{n(topo)} cm⁻¹</text>{#if i === 4 && sabe}<path d={`M 172 ${B - ap * K} H 338`} class="lugar" />{/if}
    {#if cs}<g transform={`translate(${318} ${B - ap * K})`}><circle r="12" class="pega" /></g><Alca x={318} y={B - ap * K} w={52} h={48} rotulo="Aposta para o césio" min={60} max={600} valor={Math.round(ap)} texto={`${Math.round(ap)} por centímetro`} aomover={(p) => (ap = lim((B - p.y) / K, 60, 600))} aoseta={(k) => (ap = lim(ap + k * 30, 60, 600))} />{/if}
    <g transform={`translate(${52} ${YA(i)})`}><circle r={17 + i * 2.5} class="anel" /></g><Alca x={52} y={YA(i)} w={60} h={52} rotulo="Metal alcalino" min={0} max={4} valor={i} texto={A[i].e} aomover={(p) => { i = lim(Math.round((p.y - YA(0)) / 56), 0, 4); mexeu = true; }} aoseta={(k) => { i = lim(i + k, 0, 4); mexeu = true; }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if i === 4 && sabe}Césio: {n(d)} cm⁻¹, mais de mil vezes o lítio. {Math.abs(ap - d) < 80 ? 'Boa aposta.' : ap < d ? 'Apostou pouco.' : 'Apostou demais.'} Em átomos assim, a regra que separa as escadas de spin começa a falhar.
    {:else if cs}Césio: puxe o nível de cima até onde acha que ele vai e confira. O rubídio abriu {n(separacao(A[3].A))}.
    {:else if i}{['', 'Sódio: o par amarelo da cena anterior.', 'Potássio: três vezes o sódio.', 'Rubídio: agora se vê de longe.'][i]} {n(d)} cm⁻¹. Continue descendo.
    {:else if mexeu}Lítio: {n(d)} cm⁻¹. As duas linhas parecem uma só.
    {:else}Quanto mais prótons no núcleo, mais forte o ímã que o elétron sente. Desça do lítio ao césio e veja os dois níveis.{/if}
  </p>
  {#if cs}<button type="button" class="recomecar" onclick={() => (sabe = true)}>Conferir</button>{:else if sabe}<button type="button" class="recomecar" onclick={() => { i = 0; sabe = false; ap = 240; mexeu = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .at { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .at.eu { fill: var(--redox-suave); stroke: var(--redox); } .anel { fill: none; stroke: var(--destaque); stroke-width: 2.6; stroke-dasharray: 5 4; } .nv { stroke: var(--texto); stroke-width: 4; } .cima { stroke: var(--destaque); } .cima.ap { stroke-dasharray: 8 6; } .pega { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; }
</style>
