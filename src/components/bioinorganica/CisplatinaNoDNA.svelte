<script lang="ts">
  // ============================================================
  // CisplatinaNoDNA.svelte — cena curta do metalofármaco (Housecroft 2ª ed., p. 689, Box 22.10).
  //
  // Esquema em SVG, com dois estados (botões):
  //   1. o fármaco livre: cis-[PtCl₂(NH₃)₂], Pt(II) quadrado planar (os dois NH₃ vizinhos, os dois Cl vizinhos);
  //   2. ligado ao DNA: os Cl saem, e N-doadores de DUAS guaninas VIZINHAS da MESMA fita ocupam os dois lugares
  //      (ligação cruzada G–G intrafita). O livro diz "N-doadores da base"; não diz qual N, então o desenho não diz.
  // O que NÃO entra (sem fonte no acervo): como os Cl saem (hidrólise), e a comparação com a transplatina.
  // A síntese da cisplatina e o efeito trans estão no módulo 13 (link no fim).
  // Tocar no Pt abre o cartão com fórmula, usos e efeitos colaterais.
  //
  // Props: descricao (obrigatório).
  // ============================================================
  import { Tween, prefersReducedMotion } from 'svelte/motion';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { CISPLATINA } from '../../lib/bioinorganica';
  import { url } from '../../lib/caminhos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let ligado = $state(false);
  // o Pt anda da esquerda (livre) até junto da fita (ligado)
  const X_LIVRE = 100;
  const X_LIGADO = 176;
  const xPt = new Tween(X_LIVRE, { duration: 700 });
  $effect(() => {
    xPt.set(ligado ? X_LIGADO : X_LIVRE, { duration: prefersReducedMotion.current ? 0 : 700 });
  });
  const x = $derived(xPt.current);
  const Y = 120;
  const D = 34; // meia-diagonal do quadrado planar desenhado

  // a dupla hélice esquematizada como escada (fita 1 à esquerda, fita 2 à direita)
  const F1 = 250;
  const F2 = 318;
  const DEGRAUS = [
    { y: 40, a: 'A', b: 'T' },
    { y: Y - D, a: 'G', b: 'C', alvo: true },
    { y: Y + D, a: 'G', b: 'C', alvo: true },
    { y: 200, a: 'T', b: 'A' },
  ];

  let cartao: CartaoItem | undefined = $state();
  function teclaPt(ev: KeyboardEvent) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      cartao?.abrir(ev.currentTarget as HTMLElement);
    }
  }
</script>

<section class="cisplatina cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grupo" role="group" aria-label="Estado da cisplatina">
    <button type="button" class="botao chip" aria-pressed={!ligado} onclick={() => (ligado = false)}>Fármaco livre</button>
    <button type="button" class="botao chip" aria-pressed={ligado} onclick={() => (ligado = true)}>Ligado ao DNA</button>
  </div>

  <svg
    viewBox="0 0 340 240"
    class="desenho"
    role="group"
    aria-label={ligado
      ? 'Pt(II) ligado a duas guaninas vizinhas da mesma fita do DNA, no lugar dos dois cloretos; os dois NH₃ continuam no Pt.'
      : 'cis-[PtCl₂(NH₃)₂]: Pt(II) quadrado planar, com os dois NH₃ de um lado e os dois Cl do outro. À direita, um trecho de DNA com duas guaninas vizinhas na mesma fita.'}
  >
    <!-- DNA esquemático -->
    <line class="fita" x1={F1} y1="16" x2={F1} y2="224" />
    <line class="fita" x1={F2} y1="16" x2={F2} y2="224" />
    {#each DEGRAUS as d}
      <line class="par" x1={F1} y1={d.y} x2={F2} y2={d.y} />
      <rect class="base" class:alvo={d.alvo} x={F1 - 2} y={d.y - 11} width="30" height="22" rx="4" />
      <text class="simb" class:forte={d.alvo} x={F1 + 13} y={d.y + 4} text-anchor="middle">{d.a}</text>
      <rect class="base" x={F2 - 28} y={d.y - 11} width="30" height="22" rx="4" />
      <text class="simb" x={F2 - 13} y={d.y + 4} text-anchor="middle">{d.b}</text>
    {/each}
    <text class="rot sec" x={F1} y="236" text-anchor="middle">fita 1</text>
    <text class="rot sec" x={F2} y="236" text-anchor="middle">fita 2</text>

    <!-- ligantes que ficam: dois NH₃, vizinhos (cis) -->
    <line class="lig" x1={x} y1={Y} x2={x - D} y2={Y - D} />
    <line class="lig" x1={x} y1={Y} x2={x - D} y2={Y + D} />
    <text class="form" x={x - D - 4} y={Y - D - 4} text-anchor="end">H₃N</text>
    <text class="form" x={x - D - 4} y={Y + D + 14} text-anchor="end">H₃N</text>

    {#if !ligado}
      <!-- dois Cl, vizinhos -->
      <line class="lig" x1={x} y1={Y} x2={x + D} y2={Y - D} />
      <line class="lig" x1={x} y1={Y} x2={x + D} y2={Y + D} />
      <text class="form" x={x + D + 4} y={Y - D - 4}>Cl</text>
      <text class="form" x={x + D + 4} y={Y + D + 14}>Cl</text>
    {:else}
      <!-- N das duas guaninas da mesma fita no lugar dos Cl -->
      <!-- o quadrado planar não se deforma: os N ocupam os mesmos cantos dos Cl; o resto da guanina liga o N à fita -->
      {#each [Y - D, Y + D] as yn}
        <line class="lig nova" x1={x} y1={Y} x2={x + D} y2={yn} />
        <line class="ponte" x1={x + D + 8} y1={yn} x2={F1 - 2} y2={yn} />
        <circle class="atomo-n" cx={x + D} cy={yn} r="8" />
        <text class="simb" x={x + D} y={yn + 4} text-anchor="middle">N</text>
      {/each}
      <text class="rot" x="8" y="18">G–G na mesma fita (intrafita)</text>
      <text class="rot sec" x="8" y="34">os 2 Cl saíram</text>
    {/if}

    <!-- Pt (ficha) -->
    <g class="item" tabindex="0" role="button" aria-label="Pt(II): abrir ficha" onclick={(e) => cartao?.abrir(e.currentTarget as unknown as HTMLElement)} onkeydown={teclaPt}>
      <circle class="pt" cx={x} cy={Y} r="16" />
      <text class="simb pt-t" x={x} y={Y + 5} text-anchor="middle">Pt</text>
    </g>
  </svg>

  <p class="rodape">
    <span class="sec">Pt(II), quadrado planar. Esquema fora de escala. {CISPLATINA.fonte}.</span>
    <a href={url('/inorganica/mecanismos-de-reacao')}>Como se faz a cisplatina (módulo 13)</a>
  </p>

  <CartaoItem bind:this={cartao} rotulo="Ficha: cisplatina" titulo="cis-[PtCl₂(NH₃)₂]">
    <p>{CISPLATINA.geometria}. Coordena-se, por N-doadores, a guaninas do DNA, formando ligações cruzadas G–G na mesma fita.</p>
    <p>Usada contra câncer de bexiga, colo do útero, testículo e ovário; efeitos colaterais: náusea e dano renal. Atividade antitumoral conhecida desde a década de 1960.</p>
    <p class="sec fonte">Housecroft 2ª ed., p. 689 (Box 22.10)</p>
  </CartaoItem>
</section>

<style>
  .cisplatina {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .chip {
    min-width: 9.5rem;
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
    font-weight: 600;
  }
  .desenho {
    width: 100%;
    max-width: 40rem;
    height: auto;
    display: block;
  }
  .item {
    cursor: pointer;
  }
  .item:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .fita {
    stroke: var(--texto-secundario);
    stroke-width: 3;
  }
  .par {
    stroke: var(--borda);
    stroke-width: 2;
  }
  .base {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .base.alvo {
    stroke: var(--area);
    stroke-width: 2.5;
  }
  .lig {
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
  }
  .lig.nova {
    stroke: var(--area);
    stroke-width: 3;
  }
  .ponte {
    stroke: var(--area);
    stroke-width: 2;
  }
  .atomo-n {
    fill: var(--superficie);
    stroke: var(--area);
    stroke-width: 2;
  }
  .pt {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .simb {
    font-family: var(--fonte-mono);
    font-size: 12px;
    fill: var(--texto);
    pointer-events: none;
  }
  .simb.forte {
    font-weight: 700;
  }
  .pt-t {
    fill: var(--superficie);
    font-weight: 700;
  }
  .form {
    font-family: var(--fonte-mono);
    font-size: 13px;
    fill: var(--texto);
  }
  .rot {
    font-size: 12px;
    fill: var(--texto);
  }
  .rot.sec {
    fill: var(--texto-secundario);
  }
  .rodape {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2) var(--espaco-4);
    align-items: baseline;
    justify-content: space-between;
  }
  .rodape a {
    color: var(--destaque-texto);
  }
  .rodape a:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
</style>
