<script lang="ts">
  // ============================================================
  // AjusteMQO.svelte — cena 3: mínimos quadrados, resíduos e a "cintura" de s_c.
  //
  // Dados: 5 padrões de isooctano (Skoog et al., 8ª ed., Tab. 8.1, p. 202) ou a curva que satura (exemplo nosso, R² = 0,996).
  // Vista "Resíduos": haste de cada resíduo (arco = falta de ajuste). Vista "Incerteza": s_c em função da concentração
  // (Eq. 8.18, p. 201), com mínimo em ȳ; mais réplicas M da amostra baixam a curva até o piso da própria calibração.
  // Química: regressaoLinearMQO / interpolarConcentracao (src/lib/analitica-calibracao.ts). Props: descricao (obrigatório)
  // ============================================================
  import { CURVA_QUE_SATURA, ISOOCTANO, fmt, interpolarConcentracao, regressaoLinearMQO } from '../../lib/analitica-calibracao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from './escala';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Conj = 'livro' | 'satura';
  let conj = $state<Conj>('livro');
  let vista = $state<'residuos' | 'incerteza'>('residuos');
  const MS = [1, 2, 4, 10];
  let iM = $state(0);
  let iY = $state(5);

  const xs = $derived(conj === 'livro' ? ISOOCTANO.x_mol_pct : CURVA_QUE_SATURA.x);
  const ysDados = $derived(conj === 'livro' ? ISOOCTANO.y_area : CURVA_QUE_SATURA.y);
  const mod = $derived(regressaoLinearMQO(xs, ysDados));
  // 11 sinais de amostra: 5 abaixo de ȳ, o centro ȳ e 5 acima
  const sinais = $derived.by(() => {
    const lo = Math.min(...ysDados);
    const hi = Math.max(...ysDados);
    return Array.from({ length: 11 }, (_, k) => (k < 5 ? lo + ((mod.yMedia - lo) * k) / 5 : k === 5 ? mod.yMedia : mod.yMedia + ((hi - mod.yMedia) * (k - 5)) / 5));
  });
  const yc = $derived(sinais[iY]);
  const M = $derived(MS[iM]);
  const r = $derived(interpolarConcentracao(mod, yc, M));
  const xMax = $derived(Math.max(...xs) * 1.1);
  const yMax = $derived(Math.max(...ysDados) * 1.1);

  let largura = $state(560);
  const W = $derived(Math.max(280, largura));
  const ML = 44;
  const MR = 14;
  const H1 = 210;
  const H2 = 120;
  const MT = 12;
  const MB = 30;
  const X = $derived(escala(0, xMax, ML, W - MR));
  const Y1 = $derived(escala(0, yMax, H1 - MB, MT));
  const resMax = $derived(Math.max(...mod.residuos.map(Math.abs)) * 1.3 || 0.1);
  const Y2res = $derived(escala(-resMax, resMax, H2 - 24, 10));
  // curva de s_c para a vista de incerteza (sinais de ymin a ymax)
  const curvaSc = $derived.by(() => {
    const pts: { c: number; sc: number }[] = [];
    for (let k = 0; k <= 40; k++) {
      const y = mod.b + mod.m * xMax * (0.02 + (0.96 * k) / 40);
      const q = interpolarConcentracao(mod, y, M);
      pts.push({ c: q.c, sc: q.sc });
    }
    return pts;
  });
  const scMax = $derived(Math.max(...curvaSc.map((p) => p.sc)) * 1.1);
  const Y2sc = $derived(escala(0, scMax, H2 - 24, 10));
  const caminho = $derived(curvaSc.map((p, k) => `${k ? 'L' : 'M'} ${X(p.c)} ${Y2sc(p.sc)}`).join(' '));
  const cCentro = $derived((mod.yMedia - mod.b) / mod.m);

  const sinaisArco = $derived(mod.residuos.map((v) => (v > 0 ? '+' : '−')).join(' '));
  const leitura = $derived(
    vista === 'residuos'
      ? `R² = ${fmt(mod.r2, 4)}. Sinais dos resíduos: ${sinaisArco}. ${conj === 'satura' ? 'Arco: a reta não descreve a curva, mesmo com R² alto.' : 'Sem padrão claro: a reta descreve bem os dados.'}`
      : `Sinal ${fmt(yc, 2)}${iY === 5 ? ' (centro ȳ)' : ''} → c = ${fmt(r.c, 3)} ± ${fmt(r.sc, 3)} com M = ${M}. Mínimo de s_c em ȳ; nas pontas, maior.`,
  );
  const descricaoDesenho = $derived(`${descricao} Agora: ${conj === 'livro' ? 'dados do isooctano' : 'curva que satura'}, vista ${vista === 'residuos' ? 'de resíduos' : 'da incerteza'}. ${leitura}`);
  const marcasX = $derived(marcas(0, xMax, 5));
  const marcasY = $derived(marcas(0, yMax, 4));
</script>

<section class="ajuste" data-area="quimiometria" aria-label="Ajuste por mínimos quadrados">
  <div class="linha" role="group" aria-label="Conjunto de dados">
    <span class="nome">Dados</span>
    <button type="button" class="botao botao-secundario" aria-pressed={conj === 'livro'} onclick={() => (conj = 'livro')}>Isooctano (livro)</button>
    <button type="button" class="botao botao-secundario" aria-pressed={conj === 'satura'} onclick={() => (conj = 'satura')}>Curva que satura</button>
  </div>
  <div class="linha" role="group" aria-label="Vista do gráfico de baixo">
    <span class="nome">Mostrar</span>
    <button type="button" class="botao botao-secundario" aria-pressed={vista === 'residuos'} onclick={() => (vista = 'residuos')}>Resíduos</button>
    <button type="button" class="botao botao-secundario" aria-pressed={vista === 'incerteza'} onclick={() => (vista = 'incerteza')}>Incerteza s_c</button>
  </div>

  <div class="figura" bind:clientWidth={largura}>
    <svg width={W} height={H1} viewBox={`0 0 ${W} ${H1}`} role="img" aria-label={descricaoDesenho}>
      {#each marcasY as t (t)}
        <line x1={ML} x2={W - MR} y1={Y1(t)} y2={Y1(t)} class="grade" />
        <text x={ML - 6} y={Y1(t) + 4} class="eixo" text-anchor="end">{fmt(t, 0)}</text>
      {/each}
      {#each marcasX as t (t)}
        <text x={X(t)} y={H1 - MB + 16} class="eixo" text-anchor="middle">{fmt(t, 0)}</text>
      {/each}
      <line x1={ML} x2={W - MR} y1={Y1(0)} y2={Y1(0)} class="eixo-linha" />
      <text x={W - MR} y={H1 - 4} class="rotulo-eixo" text-anchor="end">{conj === 'livro' ? '% em mol de isooctano' : 'concentração (u.a.)'}</text>
      <text x={ML} y={MT - 2} class="rotulo-eixo">{conj === 'livro' ? 'área do pico' : 'sinal'}</text>
      <line x1={X(0)} y1={Y1(mod.b)} x2={X(xMax)} y2={Y1(mod.b + mod.m * xMax)} class="reta" />
      <line x1={X(mod.xMedia)} x2={X(mod.xMedia)} y1={Y1(0)} y2={Y1(mod.yMedia)} class="centro" />
      <line x1={ML} x2={X(mod.xMedia)} y1={Y1(mod.yMedia)} y2={Y1(mod.yMedia)} class="centro" />
      {#each xs as x, i (i)}
        <circle cx={X(x)} cy={Y1(ysDados[i])} r="5" class="ponto" />
      {/each}
      {#if vista === 'incerteza'}
        <line x1={ML} x2={X(r.c)} y1={Y1(yc)} y2={Y1(yc)} class="amostra" />
        <line x1={X(r.c - r.sc)} x2={X(r.c + r.sc)} y1={Y1(0) - 8} y2={Y1(0) - 8} class="banda" />
        <circle cx={X(r.c)} cy={Y1(0) - 8} r="4" class="alvo" />
      {/if}
    </svg>
    <p class="chaves"><span>● padrões</span><span>— reta MQO</span><span>┄ centro (x̄, ȳ)</span></p>

    <svg width={W} height={H2} viewBox={`0 0 ${W} ${H2}`} role="img" aria-label={vista === 'residuos' ? `Resíduos do ajuste. Sinais: ${sinaisArco}.` : `Incerteza s_c em função da concentração, mínima no centro, M = ${M}.`}>
      {#if vista === 'residuos'}
        <line x1={ML} x2={W - MR} y1={Y2res(0)} y2={Y2res(0)} class="eixo-linha" />
        <text x={ML} y="9" class="rotulo-eixo">resíduos (y − ŷ)</text>
        {#each xs as x, i (i)}
          <line x1={X(x)} x2={X(x)} y1={Y2res(0)} y2={Y2res(mod.residuos[i])} class="haste" />
          <circle cx={X(x)} cy={Y2res(mod.residuos[i])} r="4" class="ponto-res" />
          <text x={X(x)} y={Y2res(mod.residuos[i]) + (mod.residuos[i] >= 0 ? -8 : 15)} class="eixo" text-anchor="middle">{mod.residuos[i] >= 0 ? '+' : '−'}</text>
        {/each}
      {:else}
        <line x1={ML} x2={W - MR} y1={Y2sc(0)} y2={Y2sc(0)} class="eixo-linha" />
        <text x={ML} y="9" class="rotulo-eixo">s_c (incerteza de c)</text>
        <path d={caminho} class="curva-sc" />
        <line x1={X(cCentro)} x2={X(cCentro)} y1={10} y2={Y2sc(0)} class="centro" />
        <circle cx={X(r.c)} cy={Y2sc(r.sc)} r="5" class="alvo" />
        <text x={X(cCentro) + 6} y="22" class="eixo">mínimo no centro</text>
      {/if}
    </svg>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  {#if vista === 'incerteza'}
    <div class="controles">
      <Passo rotulo="Sinal da amostra" valor={fmt(yc, 2)} indice={iY} total={11} aoMudar={(i) => (iY = i)} />
      <Passo rotulo="Réplicas M" valor={String(M)} indice={iM} total={MS.length} aoMudar={(i) => (iM = i)} />
    </div>
  {/if}
</section>

<style>
  .ajuste {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .nome {
    min-width: 4.5rem;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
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
  .centro {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    stroke-dasharray: 3 4;
  }
  .amostra {
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 5 4;
  }
  .banda {
    stroke: var(--texto);
    stroke-width: 5;
  }
  .alvo {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .ponto {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .haste {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .ponto-res {
    fill: var(--superficie);
    stroke: var(--area);
    stroke-width: 2;
  }
  .curva-sc {
    fill: none;
    stroke: var(--area);
    stroke-width: 2.5;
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
    min-height: 3.5em;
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
