<script lang="ts">
  // ============================================================
  // AdicaoDePadrao.svelte — cena 4: efeito de matriz e adição de padrão em balões de mesmo volume.
  //
  // Alíquotas do padrão entram na PRÓPRIA amostra; a reta sinal × padrão adicionado corta o eixo x em −cx (Skoog et al., 8ª ed.,
  // p. 214–217). Linha tracejada = curva em água limpa (inclinação cheia). Com matriz, a inclinação cai 25% (exemplo nosso) e
  // ler a amostra na curva de água subestima; a adição mede a inclinação dentro da amostra. A leitura tem ruído fixo (exemplo),
  // por isso há incerteza de extrapolação ±scx, que encolhe com mais alíquotas.
  // Química: simularAdicaoComRuido (src/lib/analitica-calibracao.ts). Props: descricao (obrigatório)
  // ============================================================
  import { fmt, simularAdicaoComRuido } from '../../lib/analitica-calibracao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from './escala';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const NS = [3, 4, 5, 6];
  let iN = $state(2);
  let matriz = $state(true);
  const r = $derived(simularAdicaoComRuido(NS[iN], matriz));

  let largura = $state(560);
  const W = $derived(Math.max(280, largura));
  const ML = 44;
  const MR = 14;
  const H = 240;
  const MT = 14;
  const MB = 34;
  const X0 = -9;
  const X1 = 11;
  const yMax = 24;
  const X = $derived(escala(X0, X1, ML, W - MR));
  const Y = escala(0, yMax, H - MB, MT);
  const xFim = $derived(Math.min(X1, (yMax - r.b) / r.m));
  const marcasX = $derived(marcas(X0, X1, W < 480 ? 5 : 10));
  const leitura = $derived(
    `Intercepto: −c_x = ${fmt(-r.cx, 2)} → c_x = ${fmt(r.cx, 2)} ± ${fmt(r.scx, 2)} ppm (valor real 5,00). Inclinação ${fmt(r.m, 2)} ${matriz ? `(água limpa: ${fmt(r.inclinacaoAgua, 2)})` : '(igual à da água)'}. ${matriz ? `Lida na curva de água, a mesma amostra daria ${fmt(r.leituraNaCurvaDeAgua, 2)} ppm.` : ''}`,
  );
  const descricaoDesenho = $derived(`${descricao} Agora: ${NS[iN]} alíquotas, matriz ${matriz ? 'ligada' : 'desligada'}. ${leitura}`);
</script>

<section class="adicao" data-area="quimiometria" aria-label="Adição de padrão">
  <div class="figura" bind:clientWidth={largura}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricaoDesenho}>
      {#each marcas(0, yMax, 4) as t (t)}
        <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
        <text x={ML - 6} y={Y(t) + 4} class="eixo" text-anchor="end">{fmt(t, 0)}</text>
      {/each}
      {#each marcasX as t (t)}
        <line x1={X(t)} x2={X(t)} y1={Y(0)} y2={Y(0) + 5} class="eixo-linha" />
        <text x={X(t)} y={H - MB + 18} class="eixo" text-anchor="middle">{fmt(t, 0).replace('−0', '0')}</text>
      {/each}
      <line x1={ML} x2={W - MR} y1={Y(0)} y2={Y(0)} class="eixo-linha" />
      <line x1={X(0)} x2={X(0)} y1={MT} y2={Y(0)} class="eixo-linha" />
      <text x={W - MR} y={H - 4} class="rotulo-eixo" text-anchor="end">padrão adicionado (ppm)</text>
      <text x={ML + 4} y={MT - 2} class="rotulo-eixo">sinal</text>
      <!-- curva em água limpa: inclinação cheia, passa pela origem -->
      <line x1={X(0)} y1={Y(0)} x2={X(Math.min(X1, yMax / r.inclinacaoAgua))} y2={Y(Math.min(yMax, r.inclinacaoAgua * X1))} class="agua" />
      <!-- reta de adição, estendida até y = 0 -->
      <line x1={X(-r.cx)} y1={Y(0)} x2={X(xFim)} y2={Y(r.b + r.m * xFim)} class="reta" />
      {#each r.adicoes as a, i (i)}
        <circle cx={X(a)} cy={Y(r.ys[i])} r="5" class="ponto" />
      {/each}
      <!-- incerteza e valor real no eixo -->
      <line x1={X(-r.cx - r.scx)} x2={X(-r.cx + r.scx)} y1={Y(0) - 9} y2={Y(0) - 9} class="banda" />
      <path d={`M ${X(-r.cx)} ${Y(0) - 8} l 7 14 h -14 z`} class="estimado"><title>−c_x estimado</title></path>
      <path d={`M ${X(-5)} ${Y(0) - 8} l 7 8 l -7 8 l -7 -8 z`} class="real"><title>−c_x real</title></path>
    </svg>
    <p class="chaves"><span>● soluções com padrão</span><span>— reta de adição</span><span>┄ curva em água limpa</span><span>▲ −c_x estimado</span><span>◆ −c_x real</span></p>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <div class="controles">
    <button type="button" class="botao botao-secundario" aria-pressed={matriz} onclick={() => (matriz = !matriz)}>Matriz suprime 25% do sinal: {matriz ? 'ligada' : 'desligada'}</button>
    <Passo rotulo="Alíquotas" valor={String(NS[iN])} indice={iN} total={NS.length} aoMudar={(i) => (iN = i)} />
  </div>
</section>

<style>
  .adicao {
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
    stroke-width: 1;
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
  .reta {
    stroke: var(--area);
    stroke-width: 2;
  }
  .agua {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 5 4;
  }
  .ponto {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .banda {
    stroke: var(--texto);
    stroke-width: 4;
    opacity: 0.55;
  }
  .estimado {
    fill: var(--texto);
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .real {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .chaves {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
    margin: 0;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .leitura {
    margin: 0;
    min-height: 5.5em;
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
