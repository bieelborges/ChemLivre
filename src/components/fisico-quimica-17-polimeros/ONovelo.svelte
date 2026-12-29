<script lang="ts">
  // Cena 3: passeio aleatório. Agitar a cadeia e comparar a distância entre as pontas com raiz de N.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { acaso, passeio } from '../../lib/fisico-quimica-17-polimeros';
  let { descricao }: { descricao: string } = $props();
  const NS = [25, 100, 225, 400], K = 4.6, C = [180, 108], r = acaso(11), XT = (i: number) => 90 + i * 60;
  let i = $state(0), pts = $state.raw(passeio(25, r)), fins = $state.raw<[number, number][]>([]), feitos = $state<number[]>([]);
  const N = $derived(NS[i]), rms = $derived(fins.length ? Math.sqrt(fins.reduce((a, p) => a + p[0] ** 2 + p[1] ** 2, 0) / fins.length) : 0);
  function agita() { const novos: [number, number][] = []; for (let q = 0; q < 20; q++) { pts = passeio(N, r); novos.push(pts[N]); } fins = [...fins, ...novos].slice(-200); if (!feitos.includes(N)) feitos = [...feitos, N]; }
  const muda = (v: number) => { const n = lim(Math.round(v), 0, 3); if (n !== i) { i = n; fins = []; pts = passeio(NS[n], r); } };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O novelo">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <clipPath id="nov-c"><rect width="360" height="216" /></clipPath><g clip-path="url(#nov-c)">{#if fins.length}<circle cx={C[0]} cy={C[1]} r={rms * K} class="ro" />{/if}{#each fins as p, j (j)}<circle cx={C[0] + p[0] * K} cy={C[1] + p[1] * K} r="2.2" class="fi" />{/each}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label="Agitar a cadeia" onclick={agita} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agita(); } }}><circle cx={C[0]} cy={C[1]} r="70" fill="transparent" /><polyline points={pts.map((p) => `${(C[0] + p[0] * K).toFixed(1)},${(C[1] + p[1] * K).toFixed(1)}`).join(' ')} class="ca" /></g><circle cx={C[0]} cy={C[1]} r="6" class="po" /><circle cx={C[0] + pts[N][0] * K} cy={C[1] + pts[N][1] * K} r="6" class="po b" /></g>
    <text x="14" y="22" class="rot-b">{N} elos</text>{#if fins.length}<text x="346" y="22" text-anchor="end" class="rot-b">de ponta a ponta: {rms.toFixed(0)}</text>{/if}
    <path d="M 90 248 H 270" class="eixo" />{#each NS as n, j (n)}<text x={XT(j)} y="282" text-anchor="middle" class="rot">{n}</text>{#if feitos.includes(n)}<circle cx={XT(j)} cy="248" r="6" class="fe" />{/if}{/each}<circle cx={XT(i)} cy="248" r="12" class="pega" /><Alca x={XT(i)} y={248} rotulo="Número de elos" min={25} max={400} valor={N} texto={`${N} elos`} cursor="ew-resize" aomover={(p) => muda((p.x - 90) / 60)} aoseta={(d) => muda(i + d)} /><text x="290" y="282" class="rot">elos</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if feitos.includes(100) && feitos.includes(400)}Com 100 elos, cerca de 10; com 400, cerca de 20. Quatro vezes mais cadeia, só o dobro do tamanho.
    {:else if fins.length}Em {fins.length} formas sorteadas, as pontas ficam a uns {rms.toFixed(0)} elos uma da outra. Esticada, a cadeia mediria {N}. {i < 3 ? 'E com mais elos?' : 'Compare com 100 elos.'}
    {:else if feitos.length}Agora são {N} elos. Aposte no tamanho e toque no novelo para agitar.
    {:else}Uma cadeia de {N} elos soltos, enrolada ao acaso. A que distância costumam ficar as pontas? Toque nela para agitar.{/if}
  </p>
</section>

<style>
  .ca { fill: none; stroke: var(--destaque); stroke-width: 2.2; stroke-linejoin: round; } .fi { fill: var(--erro); opacity: 0.45; } .ro { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.6; stroke-dasharray: 6 5; } .po { fill: var(--texto); pointer-events: none; } .po.b { fill: var(--erro); } .rot-b { paint-order: stroke; stroke: var(--superficie); stroke-width: 5; } .pega { fill: var(--destaque); } .fe { fill: var(--acidos); }
</style>
