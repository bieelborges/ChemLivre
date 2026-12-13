<script lang="ts">
  // ============================================================
  // EscadaDeK.svelte — cena "por que K₁ > K₂ > …": a escada das constantes por etapa.
  //
  // Barras de log Kₙ do Cu²⁺/NH₃ (Miessler 5ª ed., p. 385), com a linha de log K = 0 (K = 1) marcada:
  // a barra do K₅ fica ABAIXO dela. O botão "Só estatística" sobrepõe a escada que o fator estatístico
  // sozinho preveria a partir de K₁ (Cotton & Wilkinson, 3ª ed., p. 649, Tab. 21-3): a medida cai mais rápido.
  // Tocar numa barra abre o cartão colado a ela (Kₙ, razão medida × estatística).
  //
  // Teclado: as barras formam um grupo com foco itinerante (← → andam; Enter/espaço abrem o cartão).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { CU_NH3, FONTES_EXTRAS, cientifico, escadaEstatistica, num, razaoEstatistica } from '../../lib/equilibrio-complexos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const Ks = CU_NH3.K;
  const logs = Ks.map((k) => Math.log10(k));
  const est = escadaEstatistica(Ks[0], Ks.length, FONTES_EXTRAS.estatistico.N);
  const logsEst = est.map((k) => Math.log10(k));

  let mostrarEst = $state(false);
  let foco = $state(0);
  let escolhido = $state<number | null>(null);
  let cartao: CartaoItem | undefined = $state();
  const alvos: SVGGElement[] = $state([]);

  // ---------- escala ----------
  const ALT = 260;
  const M = { esq: 44, dir: 12, topo: 16, baixo: 36 };
  const Y_MIN = -1;
  const Y_MAX = 5;
  let largura = $state(0);
  const W = $derived(Math.max(300, largura));
  const gy = (v: number) => M.topo + ((Y_MAX - v) / (Y_MAX - Y_MIN)) * (ALT - M.topo - M.baixo);
  const passo = $derived((W - M.esq - M.dir) / Ks.length);
  const bx = (i: number) => M.esq + i * passo + passo * 0.2;
  const bw = $derived(passo * 0.6);

  function abrir(i: number) {
    foco = i;
    escolhido = i;
    cartao?.abrir(alvos[i] as unknown as HTMLElement);
  }
  function tecla(ev: KeyboardEvent, i: number) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(i);
      return;
    }
    let n = i;
    if (ev.key === 'ArrowRight') n = Math.min(Ks.length - 1, i + 1);
    else if (ev.key === 'ArrowLeft') n = Math.max(0, i - 1);
    else if (ev.key === 'Home') n = 0;
    else if (ev.key === 'End') n = Ks.length - 1;
    else return;
    ev.preventDefault();
    foco = n;
    alvos[n]?.focus();
  }
  const sub = (n: number) => '₀₁₂₃₄₅₆'[n];
</script>

<section class="escada cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="acoes">
    <button type="button" class="botao chip" aria-pressed={mostrarEst} onclick={() => (mostrarEst = !mostrarEst)}>Só estatística</button>
    <span class="sec">Cu²⁺/NH₃ · toque numa barra</span>
  </div>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={W} height={ALT} viewBox={`0 0 ${W} ${ALT}`} role="group" aria-label="Barras de log K por etapa">
        {#each [-1, 0, 1, 2, 3, 4, 5] as v}
          <line class={v === 0 ? 'zero' : 'grade'} x1={M.esq} x2={W - M.dir} y1={gy(v)} y2={gy(v)} />
          <text class="marca" x={M.esq - 6} y={gy(v)} text-anchor="end" dominant-baseline="middle">{num(v, 0)}</text>
        {/each}
        <text class="marca" x={W - M.dir - 2} y={gy(0) - 5} text-anchor="end">K = 1</text>
        <text class="rot-eixo" transform={`translate(12 ${(M.topo + ALT - M.baixo) / 2}) rotate(-90)`} text-anchor="middle">log Kₙ</text>

        {#each logs as l, i}
          {@const topo = Math.max(l, 0)}
          {@const base = Math.min(l, 0)}
          <g
            class="barra"
            class:focado={foco === i}
            role="button"
            tabindex={foco === i ? 0 : -1}
            aria-label={`K${sub(i + 1)} = ${cientifico(Ks[i])}, log K = ${num(l, 2)}`}
            bind:this={alvos[i]}
            onclick={() => abrir(i)}
            onkeydown={(ev) => tecla(ev, i)}
            onfocus={() => (foco = i)}
          >
            <rect class="alvo" x={bx(i) - 4} y={M.topo} width={bw + 8} height={ALT - M.topo - M.baixo} />
            <rect class="medida" class:negativa={l < 0} x={bx(i)} y={gy(topo)} width={bw} height={Math.max(2, gy(base) - gy(topo))} />
            <text class="valor" x={bx(i) + bw / 2} y={l >= 0 ? gy(l) - 6 : gy(l) + 14} text-anchor="middle">{num(l, 1)}</text>
            <text class="marca" x={bx(i) + bw / 2} y={ALT - M.baixo + 18} text-anchor="middle">K{sub(i + 1)}</text>
          </g>
        {/each}

        {#if mostrarEst}
          {#each logsEst as l, i}
            <rect class="estat" x={bx(i) + bw * 0.15} y={gy(l)} width={bw * 0.7} height={gy(0) - gy(l)} />
          {/each}
          <text class="rot-est" x={bx(Ks.length - 1) + bw / 2} y={gy(logsEst[Ks.length - 1]) - 6} text-anchor="middle">estatística</text>
        {/if}
      </svg>
    {/if}
  </div>
  <p class="sec legenda-mini">
    Barra cheia: medido (Miessler, p. 385).{#if mostrarEst} Contorno tracejado: só o fator estatístico a partir de K₁ (Cotton e Wilkinson, p. 649).{/if}
  </p>

  <CartaoItem bind:this={cartao} rotulo={escolhido === null ? 'Constante por etapa' : `K${sub(escolhido + 1)}`} titulo={escolhido === null ? '' : `K${sub(escolhido + 1)} = ${cientifico(Ks[escolhido])}`}>
    {#if escolhido !== null}
      <p>{escolhido === 0 ? 'Cu²⁺' : `[Cu(NH₃)${escolhido > 1 ? sub(escolhido) : ''}]²⁺`} + NH₃: log K = {num(logs[escolhido], 2)}.</p>
      {#if escolhido > 0}
        <p>
          K{sub(escolhido + 1)}/K{sub(escolhido)} medido = <span class="mono">{num(Ks[escolhido] / Ks[escolhido - 1], 3)}</span>; só estatística =
          <span class="mono">{num(razaoEstatistica(escolhido, FONTES_EXTRAS.estatistico.N), 3)}</span>.
        </p>
      {/if}
      {#if logs[escolhido] < 0}
        <p>
          K &lt; 1: esta etapa só avança com muito NH₃. O livro relaciona a queda do K₅ ao efeito Jahn–Teller, ressalvando que causa e efeito ainda são incertos (p. 385, módulo 10): as duas posições trans
          ficam com ligações mais fracas, e a conta estatística, que supõe 6 posições iguais, deixa de valer.
        </p>
      {/if}
      <p class="sec">Como causas gerais, Cotton e Wilkinson (3ª ed., p. 649) citam o impedimento estérico e fatores coulômbicos, estes com ligantes carregados (o NH₃ é neutro).</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .escada {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-3);
  }
  .chip {
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .legenda-mini {
    margin: 0;
    min-height: 3em;
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .grade {
    stroke: var(--borda);
  }
  .zero {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .marca,
  .rot-eixo,
  .rot-est {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .valor {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .alvo {
    fill: transparent;
  }
  .barra {
    cursor: pointer;
    outline: none;
  }
  .medida {
    fill: var(--area);
  }
  /* K < 1: hachura (padrão de traços) em vez de só outra cor */
  .medida.negativa {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
    stroke-dasharray: 4 2;
  }
  .barra:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque); /* anel no próprio elemento (o traço no .alvo vem a seguir) */
    outline-offset: 2px;
  }
  .barra.focado:focus-visible .alvo {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .barra:hover .medida {
    opacity: 0.85;
  }
  .estat {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2;
    stroke-dasharray: 6 3;
  }
</style>
