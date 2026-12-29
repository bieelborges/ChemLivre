<script lang="ts">
  // CurvaRecristalizacao.svelte — quantos gramas cabem na água que o aluno pôs, da água fria à fervente.
  // Dois pontos medidos (cheios); a curva entre eles é ilustrativa e, por isso, tracejada.
  import { fmt } from '../../../lab/formato';
  import { cabe, recuperacaoMaxima } from '../../../lab/modelos/recristalizacao';
  import { AC, type BancadaRecristalizacao } from '../../../lab/motor/recristalizacao.svelte';
  let { b }: { b: BancadaRecristalizacao } = $props();
  const V = $derived(b.V);
  const X = (T: number) => 34 + ((T - 20) / 80) * 226;
  const Y = (g: number) => 150 - (Math.min(g, 8.6) / 8) * 128;
  const curva = $derived(Array.from({ length: 33 }, (_, i) => 20 + i * 2.5).filter((T) => cabe(V, T) <= 8.4).map((T) => `${X(T).toFixed(1)},${Y(cabe(V, T)).toFixed(1)}`).join(' '));
  const quente = $derived(cabe(V, 100)), frio = $derived(cabe(V, 20)), dissolve = $derived(quente >= AC);
</script>

<div class="curva-r">
  <p><strong>Quanto cabe em {fmt(V, 0)} mL de água</strong></p>
  <svg viewBox="0 0 304 176" role="img" aria-label={`Em ${fmt(V, 0)} mL cabem ${fmt(quente, 1)} gramas a 100 graus e ${fmt(frio, 2)} gramas a 20 graus. Você tem ${fmt(AC, 2)} gramas.`}>
    <line class="eixo" x1="34" x2="270" y1="150" y2="150" /><line class="eixo" x1="34" x2="34" y1="14" y2="150" />
    {#each [2, 4, 6, 8] as g}<text class="t" x="28" y={Y(g) + 4} text-anchor="end">{g}</text>{/each}
    <text class="t" x="40" y="18">gramas</text>
    {#each [20, 60, 100] as T}<text class="t" x={X(T)} y="166" text-anchor="middle">{T} °C</text>{/each}
    <line class="tenho" x1="34" x2="270" y1={Y(AC)} y2={Y(AC)} />
    <text class="t" x="40" y={Y(AC) - 5}>você tem {fmt(AC, 2)} g</text>
    {#if V > 0}
      <polyline class="curva" points={curva} />
      {#if dissolve}<line class="volta" x1={X(20)} x2={X(20)} y1={Y(AC)} y2={Y(frio)} />{/if}
      <line class="perde" x1={X(20)} x2={X(20)} y1={Y(frio)} y2="150" />
      <circle class="ponto" cx={X(20)} cy={Y(frio)} r="4.5" />
      <circle class="ponto" cx={X(100)} cy={Y(quente)} r="4.5" />
      <text class="t forte" x={X(100) + 8} y={Math.max(14, Y(quente) + (quente > 7.5 ? 18 : 4))}>{fmt(quente, 1)}</text>
      <text class="t forte" x={X(20) + 9} y={Y(frio) - 6}>{fmt(frio, 2)}</text>
    {/if}
  </svg>
  <p class="legenda">
    {#if !V}Abra a água e veja a curva subir.
    {:else if !dissolve}Fervendo, cabem {fmt(quente, 1)} g: ainda sobra sólido.
    {:else}Fervendo, dissolve tudo. Na água fria ficam {fmt(frio, 2)} g, então volta no máximo {fmt(recuperacaoMaxima(AC, V) * 100, 0)}%.{/if}
    Pontos cheios: valores medidos. Tracejado: curva ilustrativa.
  </p>
</div>

<style>
  .curva-r { display: grid; gap: var(--espaco-1); }
  .curva-r p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .t { fill: var(--texto); font-family: var(--fonte-texto); font-size: 11px; }
  .forte { font-weight: 600; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .tenho { stroke: var(--texto); stroke-width: 1.6; }
  .curva { fill: none; stroke: var(--destaque); stroke-width: 2.4; stroke-dasharray: 6 4; }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.5; }
  .volta { stroke: var(--destaque); stroke-width: 7; opacity: 0.35; }
  .perde { stroke: var(--erro); stroke-width: 7; }
</style>
