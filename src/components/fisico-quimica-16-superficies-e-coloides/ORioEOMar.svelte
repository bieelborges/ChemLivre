<script lang="ts">
  // Âncora: duas partículas de argila com nuvem de íons. A curva de energia fica embaixo, alinhada ao centro da partícula da direita.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { barreira, energia, espessura, parede } from '../../lib/fisico-quimica-16-superficies-e-coloides';
  let { descricao }: { descricao: string } = $props();
  const R = 28, X0 = 60, K = 14, Xs = (s: number) => X0 + 2 * R + s * K, Y = (v: number) => 196 - lim(v, -26, 46) * 1.45, L0 = Math.log10(0.001), L1 = Math.log10(0.7);
  let s = $state(10), q = $state(0), colou = $state(false), bateu = $state(false), mexeu = $state(false);
  const I = $derived(10 ** (L0 + q * (L1 - L0))), b = $derived(barreira(I)), w = $derived(parede(I)), hal = $derived(R + 5 + 3 * espessura(I)), ss = $derived(colou ? 0 : s);
  const curva = $derived(Array.from({ length: 118 }, (_, i) => 0.25 + i * 0.1).map((x) => `${Xs(x).toFixed(1)},${Y(energia(x, I)).toFixed(1)}`).join(' '));
  function poe(v: number) { if (colou) return; mexeu = true; bateu = w > 0 && v < w; s = lim(v, w || 0, 12); if (!w && s < Math.max(0.6, b.s)) { colou = true; bateu = false; } }
  const sal = (v: number) => { q = lim(v, 0, 1); mexeu = true; bateu = false; if (w > 0 && s < w) s = w; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O rio encontra o mar">
  <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="0" y="0" width="360" height="124" class="agua" />{#each [X0, Xs(ss)] as cx, j (j)}<circle {cx} cy="62" r={hal} class="halo" />{#each Array.from({ length: 10 }, (_, i) => i) as i (i)}{@const a = (i / 10) * 6.283 + j}<text x={cx + (hal - 3) * Math.cos(a)} y={66 + (hal - 3) * Math.sin(a)} text-anchor="middle" class="ion">+</text>{/each}{/each}{#each [X0, Xs(ss)] as cx, j (j)}<circle {cx} cy="62" r={R} class="grao" /><text x={cx} y="67" text-anchor="middle" class="bola-t">−  −</text>{/each}
    {#if !colou}<path d={`M ${Xs(ss) + R + 6} 62 l 10 -7 v 14 Z`} class="puxa" />{/if}
    <path d={`M ${Xs(0)} 122 V 236 M ${Xs(0)} 196 H 300`} class="eixo" /><polyline points={curva} class="en" /><path d={`M ${Xs(ss)} 92 V ${Y(colou ? -26 : energia(ss, I))}`} class="prumo" /><circle cx={Xs(ss)} cy={Y(colou ? -26 : energia(ss, I))} r="7" class="bol" />
    <text x="14" y="150" class="rot">energia</text><text x="300" y="232" text-anchor="end" class="rot">distância</text>{#if b.v > 2}<text x="348" y="142" text-anchor="end" class="rot-b">barreira: {Math.round(b.v)}</text>{/if}
    <path d="M 70 278 H 290" class="trilho" /><path d={`M 70 278 H ${70 + q * 220}`} class="trilho cheio" /><circle cx={70 + q * 220} cy="278" r="12" class="pega" /><text x="50" y="283" text-anchor="end" class="rot-b">rio</text><text x="310" y="283" class="rot-b">mar</text><text x="180" y="312" text-anchor="middle" class="rot">sal na água</text>
    <Alca x={Xs(ss)} y={62} w={60} h={60} rotulo="Partícula de argila" min={0} max={12} valor={Math.round(ss * 10) / 10} texto={colou ? 'colada na outra' : `a ${ss.toFixed(1).replace('.', ',')} nm da outra`} cursor="ew-resize" aomover={(p) => poe((p.x - Xs(0)) / K)} aoseta={(d) => poe(s + d * 0.8)} />
    <Alca x={70 + q * 220} y={278} rotulo="Sal na água" min={0} max={100} valor={Math.round(q * 100)} texto={q < 0.3 ? 'água de rio' : q > 0.85 ? 'água do mar' : 'água salobra'} cursor="ew-resize" aomover={(p) => sal((p.x - 70) / 220)} aoseta={(d) => sal(q + d * 0.1)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if colou && q < 0.3}Voltou a água doce, e as partículas seguem coladas. A queda no poço fundo não tem volta fácil.
    {:else if colou}Colaram. Com sal, a nuvem de íons encolhe, a barreira some e a atração vence. É assim que a foz do rio se enche de lama.
    {:else if bateu}Não passa: as nuvens de íons se repelem antes que a atração alcance. O que faria a nuvem encolher?
    {:else if w === 0}A barreira ficou baixa demais. Aproxime as partículas agora.
    {:else if q > 0.02}Mais sal, nuvem mais fina: {espessura(I).toFixed(1).replace('.', ',')} nm. Veja a barreira diminuir.
    {:else if mexeu}As partículas já se sentem. Continue empurrando.
    {:else}Duas partículas de argila num rio, cada uma com sua nuvem de íons. Empurre uma contra a outra. Será que grudam?{/if}
  </p>
  {#if colou}<button type="button" class="recomecar" onclick={() => { colou = false; s = 10; q = 0; bateu = false; mexeu = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .agua { fill: var(--destaque-suave); opacity: 0.35; } .halo { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.4; stroke-dasharray: 3 4; opacity: 0.75; } .ion { fill: var(--destaque); font-size: 13px; font-weight: 700; } .grao { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.6; } .puxa, .pega { fill: var(--destaque); } .en { fill: none; stroke: var(--redox); stroke-width: 3; } .prumo { stroke: var(--texto-secundario); stroke-dasharray: 2 5; } .bol { fill: var(--aviso); stroke: var(--texto); stroke-width: 1.6; } .trilho { stroke: var(--borda); stroke-width: 7; stroke-linecap: round; } .trilho.cheio { stroke: var(--destaque); }
</style>
