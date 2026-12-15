<script lang="ts">
  // ============================================================
  // PadraoInternoRazao.svelte — cena 5: o padrão interno cancela flutuações multiplicativas.
  //
  // Cinco injeções do MESMO padrão. Oscilação do volume injetado (exemplo nosso) multiplica o sinal do analito e, se o padrão
  // interno sente a mesma oscilação, também o dele; a razão S_A/S_PI fica constante (Skoog et al., 8ª ed., p. 214).
  // Se o PI NÃO acompanha a oscilação, o cancelamento falha. Pontos = desvio relativo de cada injeção em relação à própria média.
  // Química: simularInjecoes (src/lib/analitica-calibracao.ts). Props: descricao (obrigatório)
  // ============================================================
  import { fmt, simularInjecoes } from '../../lib/analitica-calibracao';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const AMPS = [0, 0.05, 0.1, 0.15];
  let iA = $state(2);
  let acompanha = $state(true);
  const r = $derived(simularInjecoes(AMPS[iA], acompanha));

  const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const desvios = (v: number[]) => v.map((x) => (100 * (x - media(v))) / media(v));
  const dBruto = $derived(desvios(r.sA));
  const dRazao = $derived(desvios(r.razoes));

  let largura = $state(560);
  const W = $derived(Math.max(280, largura));
  const H = 220;
  const MT = 26;
  const MB = 30;
  const LIM = 20; // ±20%
  const Y = (v: number) => MT + ((LIM - v) / (2 * LIM)) * (H - MT - MB);
  const meia = $derived((W - 20) / 2);
  const xi = (painel: 0 | 1, i: number) => 10 + painel * meia + 34 + (i * (meia - 50)) / 4;
  const leitura = $derived(
    `CV do sinal bruto S_A: ${fmt(r.cvBruto, 1)}%. CV da razão S_A/S_PI: ${fmt(r.cvRazao, 1)}%. ${acompanha ? 'O padrão interno oscila junto com o analito: a razão cancela a oscilação.' : 'O padrão interno NÃO sente a oscilação: não há o que cancelar.'}`,
  );
  const descricaoDesenho = $derived(`${descricao} Agora: oscilação de ±${fmt(AMPS[iA] * 100, 0)}%, padrão interno ${acompanha ? 'acompanha' : 'não acompanha'}. ${leitura}`);
</script>

<section class="interno" data-area="quimiometria" aria-label="Padrão interno">
  <div class="figura" bind:clientWidth={largura}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricaoDesenho}>
      {#each [0, 1] as p (p)}
        {@const dados = p === 0 ? dBruto : dRazao}
        <text x={10 + p * meia} y="14" class="titulo">{p === 0 ? 'Sinal bruto S_A' : 'Razão S_A / S_PI'}</text>
        {#each [-LIM, -10, 0, 10, LIM] as t (t)}
          <line x1={10 + p * meia + 28} x2={10 + p * meia + meia - 6} y1={Y(t)} y2={Y(t)} class={t === 0 ? 'eixo-linha' : 'grade'} />
          {#if p === 0}<text x="30" y={Y(t) + 4} class="eixo" text-anchor="end">{t > 0 ? '+' : t < 0 ? '−' : ''}{Math.abs(t)}%</text>{/if}
        {/each}
        {#each dados as d, i (i)}
          <line x1={xi(p as 0 | 1, i)} x2={xi(p as 0 | 1, i)} y1={Y(0)} y2={Y(d)} class="haste" />
          <circle cx={xi(p as 0 | 1, i)} cy={Y(d)} r="5" class={p === 0 ? 'ponto' : 'ponto-razao'} />
          <text x={xi(p as 0 | 1, i)} y={H - MB + 16} class="eixo" text-anchor="middle">{i + 1}</text>
        {/each}
      {/each}
      <text x={W / 2} y={H - 4} class="rotulo-eixo" text-anchor="middle">injeção (desvio em relação à média da série)</text>
    </svg>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <div class="controles">
    <Passo rotulo="Oscilação do volume" valor={`±${fmt(AMPS[iA] * 100, 0)}%`} indice={iA} total={AMPS.length} aoMudar={(i) => (iA = i)} />
    <button type="button" class="botao botao-secundario" aria-pressed={acompanha} onclick={() => (acompanha = !acompanha)}>O padrão interno oscila junto: {acompanha ? 'sim' : 'não'}</button>
  </div>
</section>

<style>
  .interno {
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
  .grade {
    stroke: var(--borda);
    stroke-width: 1;
    stroke-dasharray: 2 4;
  }
  .eixo-linha {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .titulo {
    font-size: 13px;
    font-weight: 600;
    fill: var(--texto);
  }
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
  .haste {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .ponto {
    fill: var(--texto-secundario);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .ponto-razao {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 2;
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
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
</style>
