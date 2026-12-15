<script lang="ts">
  // ============================================================
  // CurvaErroFotometrico.svelte — cena 3 do M14: σ_c/c × A para os três casos de ruído (Eq. 13-13 a 13-15, Tab. 13-3 e 13-4, p. 282–285; Fig. 13-7, p. 285).
  //   k1 = k2 = ±0,0030 e k3 = ±0,013 (valores do livro, p. 283–285). Passo percorre as 11 absorbâncias da Tab. 13-4.
  // Interação: um passo de absorbância; sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';
  import { DADOS, fmt, incertezaRelativaConcentracao, minimoDoErro, type CasoRuido } from '../../lib/instrumental-uv-vis';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const LINHAS = DADOS.ruido_fotometrico.tabela_13_4_pct.linhas;
  const CASOS = DADOS.ruido_fotometrico.casos;
  const TRACO: Record<string, string> = { I: '', II: '7 4', III: '2 3' };
  const FORMA: Record<string, string> = { I: 'circulo', II: 'quadrado', III: 'losango' };
  let i = $state(4);
  const A = $derived(LINHAS[i].A);
  const T = $derived(LINHAS[i].T);
  const erro = (caso: CasoRuido, a = A) => 100 * incertezaRelativaConcentracao(a, caso);

  const W = 330, H = 230, X0 = 44, X1 = 318, YT = 14, YB = 188;
  const xs = escala(0, 3, X0, X1);
  const lg = (v: number) => Math.log10(v);
  const ys = escala(lg(0.1), lg(100), YB, YT); // % em escala logarítmica
  const AS = Array.from({ length: 150 }, (_, k) => 0.02 + (k * 2.98) / 149);
  const trilha = (caso: CasoRuido) => AS.map((a, k) => `${k === 0 ? 'M' : 'L'}${xs(a).toFixed(1)},${ys(Math.min(100, Math.max(0.1, erro(caso, a)))).toFixed(1)}`).join(' ');
  const MIN_I = minimoDoErro('I');
  const nivel = (v: number) => (v <= 1 ? 'dentro da faixa boa' : v <= 3 ? 'aceitável' : 'ruim');
  const leitura = $derived(
    `A = ${fmt(A, 2)} (T = ${fmt(100 * T, T < 0.01 ? 2 : 1)} %): Caso I ±${fmt(erro('I'), 1)} %, Caso II ±${fmt(erro('II'), 2)} %, Caso III ±${fmt(erro('III'), 2)} %. ` +
      (A < 0.1 ? 'Leitura rasa: quase tudo o que entra sai, e o ruído pesa muito (Casos I e II).' : A > 2 ? 'Quase nada chega ao detector: o erro dispara nos Casos I e II. Dilua a amostra.' : A >= 0.4 && A <= 1.1 ? 'Janela ótima do laboratório.' : 'Leitura utilizável, mas fora do ótimo.') +
      ` Caso I: ${nivel(erro('I'))}; Caso II: ${nivel(erro('II'))}.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Erro fotométrico relativo contra a absorbância, três casos de ruído" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Absorbância lida" valor={fmt(A, 2)} indice={i} total={LINHAS.length} aoMudar={(k) => (i = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Erro relativo na concentração, em escala logarítmica, contra a absorbância de 0 a 3, para três casos de ruído. O Caso I tem mínimo perto de 0,43; o Caso II é baixo e largo entre 0,4 e 2; o Caso III cai sempre. Marcador em A = ${fmt(A, 2)}.`}>
      <rect x={xs(0.4)} y={YT} width={xs(2) - xs(0.4)} height={YB - YT} class="faixa" />
      <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
      {#each [0, 0.5, 1, 1.5, 2, 2.5, 3] as a (a)}<line x1={xs(a)} x2={xs(a)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(a)} y={YB + 16} text-anchor="middle" class="t">{fmt(a, a % 1 ? 1 : 0)}</text>{/each}
      {#each [0.1, 1, 10, 100] as v (v)}<line x1={X0 - 4} x2={X0} y1={ys(v)} y2={ys(v)} class="eixo" /><text x={X0 - 7} y={ys(v) + 4} text-anchor="end" class="t">{fmt(v, v < 1 ? 1 : 0)}</text>{/each}
      {#each CASOS as k (k.id)}<path d={trilha(k.id as CasoRuido)} class="linha" stroke-dasharray={TRACO[k.id]} />{/each}
      <line x1={xs(A)} x2={xs(A)} y1={YT} y2={YB} class="marca" />
      {#each CASOS as k (k.id)}
        {@const v = Math.min(100, Math.max(0.1, erro(k.id as CasoRuido)))}
        {#if FORMA[k.id] === 'circulo'}<circle cx={xs(A)} cy={ys(v)} r="5" class="ponto" />{:else if FORMA[k.id] === 'quadrado'}<rect x={xs(A) - 4.5} y={ys(v) - 4.5} width="9" height="9" class="ponto" />{:else}<path d={`M${xs(A)},${ys(v) - 6} L${xs(A) + 6},${ys(v)} L${xs(A)},${ys(v) + 6} L${xs(A) - 6},${ys(v)} Z`} class="ponto" />{/if}
      {/each}
      <text x={xs(MIN_I.A)} y={YT + 10} text-anchor="middle" class="t">I: mín. 0,43</text>
      <text x={X1} y={H - 4} text-anchor="end" class="t">A →</text><text x={X0 + 4} y={H - 4} class="t">± σc/c (%) ↑</text>
    </svg>
    <figcaption>Faixa sombreada: A de 0,4 a 2,0. Cheia: Caso I. Tracejada longa: Caso II. Pontilhada: Caso III.</figcaption>
  </figure>
  <ul class="chave">{#each CASOS as k (k.id)}<li><strong>{k.rotulo}</strong>: {k.equacao}</li>{/each}</ul>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Fórmulas e k do livro (Inst5, p. 282–285); as curvas são calculadas, e as linhas da Tab. 13-4 conferidas nos testes.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .faixa { fill: var(--area-suave); }
  .linha { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .marca { stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 1.5; }
  .chave { margin: 0; padding-left: 1.1rem; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
