<script lang="ts">
  // Cena 3: salto de temperatura num equilíbrio A ⇌ B; a volta tem sempre o mesmo ritmo, ka + kb.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { relaxa } from '../../lib/fisico-quimica-13-cinetica-integrada';
  let { descricao }: { descricao: string } = $props();
  const S = 0.9, TF = 5, M = Math.LN2 / S;
  let dT = $state(0), t = $state(-1), hist = $state<number[]>([]);
  const alvo = (d: number) => { const K = 0.6 + d * 0.14; return K / (1 + K); }, b0 = alvo(0), corre = $derived(t >= 0 && t < TF), b = $derived(t < 0 ? b0 : alvo(dT) - relaxa(alvo(dT) - b0, S / 2, S / 2, t));
  $effect(() => { if (t >= 0 && t < TF) return animar((dt) => { t = Math.min(TF, t + dt); if (t >= TF && !hist.includes(dT)) hist = [...hist.slice(-2), dT]; }); });
  const poe = (n: number) => { if (t >= 0) return; dT = lim(Math.round(n / 5) * 5, 0, 30); }, HX = $derived(60 + dT * 4);
  const GX = (s: number) => 46 + (s / TF) * 294, GY = (f: number) => 284 - ((f - b0) / (alvo(30) - b0)) * 74, cur = (d: number, ate: number) => Array.from({ length: Math.floor(ate * 10) + 1 }, (_, i) => `${GX(i / 10)},${GY(alvo(d) - relaxa(alvo(d) - b0, S / 2, S / 2, i / 10))}`).join(' ');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O salto de temperatura">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    {#each [{ x: 120, f: 1 - b, n: 'A', c: 'a' }, { x: 240, f: b, n: 'B', c: 'b' }] as k (k.n)}<rect x={k.x - 38} y={112 - k.f * 92} width="76" height={k.f * 92} class={k.c} /><path d={`M ${k.x - 40} 18 V 112 H ${k.x + 40} V 18`} class="vidro-c" /><text x={k.x} y="102" text-anchor="middle" class="simb">{k.n}</text>{/each}<path d="M 164 62 H 196 l -7 -6 M 196 76 H 164 l 7 6" class="seta" />
    <path d="M 60 158 H 180" class="eixo" /><path d={`M ${HX} 178 q -16 -14 -4 -30 q 2 8 6 8 q 0 -14 10 -20 q -2 12 6 20 q 6 12 -6 22 Z`} class="fogo" /><text x="200" y="163" class="rot-b">salto: {dT} K</text>
    <path d="M 46 200 V 284 H 344" class="eixo" /><text x="344" y="318" text-anchor="end" class="rot">tempo</text><path d={`M ${GX(M)} 200 V 290`} class="guia-c" /><text x={GX(M)} y="304" text-anchor="middle" class="rot">meio caminho</text>
    {#each hist as d (d)}<polyline points={cur(d, TF)} class="ve" /><circle cx={GX(M)} cy={GY((alvo(d) + b0) / 2)} r="5" class="me" />{/each}{#if t > 0}<polyline points={cur(dT, t)} class="curva-e" />{/if}
    {#if t < 0}<Alca x={HX} y={158} w={56} h={56} rotulo="Chama, tamanho do salto" min={0} max={30} valor={dT} texto={`${dT} kelvins`} aomover={(p) => poe((p.x - 60) / 4)} aoseta={(d) => poe(dT + d * 5)} />{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if corre}A quente, o equilíbrio é outro. Os tanques correm para lá.
    {:else if t >= TF && hist.length > 1}Saltos de tamanhos diferentes, e o meio caminho sempre no mesmo instante. Esse tempo mede a soma das duas constantes, ida e volta.
    {:else if t >= TF}Novo equilíbrio. Marcamos quando ele fez meio caminho. Com outro salto, esse ponto muda de lugar?
    {:else if dT}Salto de {dT} K escolhido. {hist.length ? 'Aposte onde cairá o meio caminho e aqueça.' : 'Aqueça de uma vez.'}
    {:else}A e B estão em equilíbrio: parece que nada acontece. Escolha um salto de temperatura para cutucá-los.{/if}
  </p>
  {#if t >= TF}<button type="button" class="recomecar" onclick={() => { t = -1; dT = 0; }}>Esfriar</button>{:else if t < 0 && dT}<button type="button" class="recomecar" onclick={() => (t = 0)}>Aquecer</button>{/if}
</section>

<style>
  .a { fill: var(--destaque); fill-opacity: 0.45; } .b { fill: var(--aviso); fill-opacity: 0.5; } .seta { fill: none; stroke: var(--texto-secundario); stroke-width: 2.4; } .fogo { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.6; } .ve { fill: none; stroke: var(--texto-secundario); stroke-width: 2; } .me { fill: var(--acidos); }
</style>
