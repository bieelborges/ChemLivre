<script lang="ts">
  // ============================================================
  // ReguaFaixaDinamica.svelte — cena 6: onde o método enxerga (LOD), mede (LOQ) e deixa de ser linear (LOL).
  //
  // LOD = 3·s_bl/m e LOQ = 10·s_bl/m (Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed., p. 27–28; Exemplo 1-1: m = 1,12,
  // s_br = 0,0082 → LOD = 0,022 ppm). LOL = ponto em que a resposta se afasta 5% da reta (Skoog et al., Fundamentos, p. 219); aqui, 100 ppm (exemplo nosso).
  // Eixo logarítmico. Química: figurasDeMerito / classificarFaixa (src/lib/analitica-calibracao.ts). Props: descricao (obrigatório)
  // ============================================================
  import { MERITO, classificarFaixa, figurasDeMerito, fmt } from '../../lib/analitica-calibracao';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const SBL = MERITO.branco_s_opcoes;
  const MS = MERITO.inclinacao_opcoes;
  const LOL = MERITO.lol_exemplo_ppm;
  let iS = $state(1);
  let iM = $state(1);
  let iC = $state(4);
  const CS = [0.005, 0.03, 0.05, 0.3, 3, 30, 300];

  const f = $derived(figurasDeMerito(MS[iM], SBL[iS], SBL[iS]));
  const decadas = $derived(Math.log10(LOL / f.loq));
  const c = $derived(CS[iC]);
  const faixa = $derived(classificarFaixa(c, f.lod, f.loq, LOL));
  const NOMES = { 'nao-detecta': 'abaixo do LOD: indistinguível do branco', detecta: 'entre LOD e LOQ: detecta, mas não quantifica', quantifica: 'faixa útil: quantifica', satura: 'acima do LOL: a resposta satura' } as const;

  const D0 = -3;
  const D1 = 3;
  let largura = $state(560);
  const W = $derived(Math.max(280, largura));
  const ML = 14;
  const MR = 14;
  const X = $derived((v: number) => ML + ((Math.log10(v) - D0) / (D1 - D0)) * (W - ML - MR));
  const xl = $derived(Math.max(ML, Math.min(W - MR, X(f.lod))));
  const xq = $derived(Math.max(ML, Math.min(W - MR, X(f.loq))));
  const xL = $derived(X(LOL));
  const fim = $derived(W - MR);
  const rotuloDe = (v: number) => (v >= 1 ? fmt(v, v >= 10 ? 0 : 1) : fmt(v, 3));
  const leitura = $derived(`LOD = ${rotuloDe(f.lod)} ppm · LOQ = ${rotuloDe(f.loq)} ppm · LOL = ${LOL} ppm. Faixa útil de ${fmt(decadas, 1)} décadas. Uma amostra de ${fmt(c, c < 0.1 ? 3 : 1)} ppm está ${NOMES[faixa]}.`);
  const descricaoDesenho = $derived(`${descricao} Agora: ruído do branco ${fmt(SBL[iS], 4)}, inclinação ${fmt(MS[iM], 2)}. ${leitura}`);
  const ticks = [0.001, 0.01, 0.1, 1, 10, 100, 1000];
  const ehEixo = (t: number) => (t < 1 ? fmt(t, Math.max(0, -Math.log10(t))) : fmt(t, 0));
</script>

<section class="regua" data-area="quimiometria" aria-label="Faixa dinâmica do método">
  <div class="figura" bind:clientWidth={largura}>
    <svg width={W} height="170" viewBox={`0 0 ${W} 170`} role="img" aria-label={descricaoDesenho}>
      <defs>
        <pattern id="hachura-rfd" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" class="fundo-hachura" />
          <line x1="0" y1="0" x2="0" y2="6" class="traco-hachura" />
        </pattern>
      </defs>
      <!-- quatro zonas: hachurada, clara, cheia, pontilhada -->
      <rect x={ML} y="46" width={Math.max(0, xl - ML)} height="38" class="z-nao" />
      <rect x={xl} y="46" width={Math.max(0, xq - xl)} height="38" class="z-detecta" />
      <rect x={xq} y="46" width={Math.max(0, xL - xq)} height="38" class="z-util" />
      <rect x={xL} y="46" width={Math.max(0, fim - xL)} height="38" class="z-satura" />
      {#if xq - xl > 44}<text x={(xl + xq) / 2} y="70" class="in-zona" text-anchor="middle">vê</text>{/if}
      <text x={(xq + xL) / 2} y="70" class="in-zona util" text-anchor="middle">mede</text>
      {#if fim - xL > 44}<text x={(xL + fim) / 2} y="70" class="in-zona" text-anchor="middle">satura</text>{/if}
      {#if xl - ML > 44}<text x={(ML + xl) / 2} y="70" class="in-zona" text-anchor="middle">não vê</text>{/if}
      <!-- bandeiras -->
      <line x1={xl} x2={xl} y1="24" y2="90" class="bandeira" />
      <text x={xl - 4} y="18" class="rotulo" text-anchor="end">LOD {rotuloDe(f.lod)}</text>
      <line x1={xq} x2={xq} y1="24" y2="90" class="bandeira" />
      <text x={xq + 4} y="18" class="rotulo">LOQ {rotuloDe(f.loq)}</text>
      <line x1={xL} x2={xL} y1="24" y2="90" class="bandeira" />
      <text x={xL} y="18" class="rotulo" text-anchor="middle">LOL {LOL}</text>
      <!-- eixo logarítmico -->
      <line x1={ML} x2={fim} y1="90" y2="90" class="eixo-linha" />
      {#each ticks as t (t)}
        {#if W >= 480 || Math.log10(t) % 2 === 0 || t === 1}
          <line x1={X(t)} x2={X(t)} y1="90" y2="96" class="eixo-linha" />
          <text x={X(t)} y="112" class="eixo" text-anchor="middle">{ehEixo(t)}</text>
        {/if}
      {/each}
      <text x={fim} y="134" class="rotulo-eixo" text-anchor="end">concentração (ppm), escala logarítmica</text>
      <!-- a amostra de teste -->
      <path d={`M ${X(c)} 100 l 6 -9 h -12 z`} class="amostra"><title>amostra de teste</title></path>
      <text x={X(c)} y="158" class="rotulo" text-anchor={X(c) > W - 80 ? 'end' : X(c) < 80 ? 'start' : 'middle'}>amostra {fmt(c, c < 0.1 ? 3 : 1)} ppm</text>
    </svg>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <div class="controles">
    <Passo rotulo="Ruído do branco s_bl" valor={fmt(SBL[iS], 4)} indice={iS} total={SBL.length} aoMudar={(i) => (iS = i)} />
    <Passo rotulo="Inclinação m" valor={fmt(MS[iM], 2)} indice={iM} total={MS.length} aoMudar={(i) => (iM = i)} />
    <Passo rotulo="Amostra de teste" valor={`${fmt(c, c < 0.1 ? 3 : 1)} ppm`} indice={iC} total={CS.length} aoMudar={(i) => (iC = i)} />
  </div>
</section>

<style>
  .regua {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .figura {
    min-width: 0;
  }
  svg {
    display: block;
    overflow: visible;
  }
  .z-nao {
    fill: url(#hachura-rfd);
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .z-detecta {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .z-util {
    fill: var(--area);
  }
  .z-satura {
    fill: none;
    stroke: var(--area);
    stroke-width: 1.5;
    stroke-dasharray: 4 4;
  }
  .fundo-hachura {
    fill: var(--superficie);
  }
  .traco-hachura {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .in-zona {
    font-size: 13px;
    font-weight: 600;
    fill: var(--texto);
  }
  .in-zona.util {
    fill: var(--superficie);
  }
  .bandeira {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .eixo-linha {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .rotulo,
  .eixo,
  .rotulo-eixo {
    font-size: 12px;
    fill: var(--texto);
  }
  .eixo {
    font-family: var(--fonte-mono);
  }
  .rotulo-eixo {
    fill: var(--texto-secundario);
  }
  .amostra {
    fill: var(--texto);
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .leitura {
    margin: 0;
    min-height: 4.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
</style>
