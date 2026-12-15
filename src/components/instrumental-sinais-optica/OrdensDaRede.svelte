<script lang="ts">
  // ============================================================
  // OrdensDaRede.svelte — cena 4 do M13: equação da rede nλ = d(sen i + sen r) (Eq. 7-6, p. 153) e o fantasma da 2ª ordem.
  //   Girando a rede de φ, i = φ + K e r = φ − K, então λ = 2 d cos K sen φ / n: a MESMA rotação deixa passar λ (n = 1), λ/2 (n = 2) e λ/3 (n = 3);
  //   o livro dá 900, 450 e 300 nm (p. 153) e diz que o vidro, que absorve abaixo de 350 nm, elimina as ordens altas no visível (p. 153–154).
  //   O desvio fixo K = 10° e os ajustes de λ são exemplo NOSSO. Link para /equipamentos: o Espectrofotômetro por dentro (vista da Fase 4).
  // Interação: passo de λ e dois botões de filtro; sem formulário. Props: descricao (obrigatório).
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { url } from '../../lib/caminhos';
  import { DADOS, fmt, lambdaNaRotacao, rotacaoParaLambda, ordensNoMesmoAngulo } from '../../lib/instrumental-sinais-optica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const O = DADOS.ordens;
  const CORTE = DADOS.redes_difracao.filtro_de_corte_vidro_nm;
  let iL = $state(4);
  let filtro = $state(false);
  const lambda = $derived(O.lambda_ajuste_nm[iL]);
  const phi = $derived(rotacaoParaLambda(O.ranhuras_mm, O.meio_desvio_K_graus, lambda)!);
  const ordens = $derived(ordensNoMesmoAngulo(lambda, 3, filtro ? CORTE : null));

  const W = 330, H = 230, X0 = 42, X1 = 318, YT = 14, YB = 188, PHI_MAX = 32, L_MAX = 900;
  const xp = escala(0, PHI_MAX, X0, X1), yl = escala(0, L_MAX, YB, YT);
  const curva = (n: number) => Array.from({ length: 65 }, (_, k) => {
    const f = (k * PHI_MAX) / 64;
    return `${k === 0 ? 'M' : 'L'}${xp(f).toFixed(1)},${yl(lambdaNaRotacao(O.ranhuras_mm, O.meio_desvio_K_graus, f, n)).toFixed(1)}`;
  }).join(' ');
  const marcasP = marcas(0, PHI_MAX, 4), marcasL = marcas(0, L_MAX, 4);
  const rotulo = (n: number) => `${n}ª ordem`;
  const leitura = $derived(
    `Rede de ${O.ranhuras_mm} ranhuras/mm girada ${fmt(phi, 1)}° seleciona ${fmt(lambda, 0)} nm em 1ª ordem. No mesmo ângulo chegam também ${fmt(ordens[1].lambdaNm, 0)} nm (2ª ordem${ordens[1].bloqueada ? ', bloqueada pelo filtro' : ''}) e ${fmt(ordens[2].lambdaNm, 0)} nm (3ª ordem${ordens[2].bloqueada ? ', bloqueada pelo filtro' : ''}). ${filtro && !ordens[1].bloqueada ? `O vidro só corta abaixo de ${CORTE} nm: o fantasma de ${fmt(ordens[1].lambdaNm, 0)} nm passa e pode forjar um pico em ${fmt(lambda, 0)} nm.` : ''}${!filtro ? ' Sem filtro, uma amostra que absorve em ' + fmt(ordens[1].lambdaNm, 0) + ' nm também deixa marca em ' + fmt(lambda, 0) + ' nm.' : ''}`
  );
</script>

<section class="painel" data-area="elementos" aria-label="Ordens de difração da rede e filtro de ordem" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <Passo rotulo="Comprimento de onda ajustado" valor={`${fmt(lambda, 0)} nm`} indice={iL} total={O.lambda_ajuste_nm.length} aoMudar={(i) => (iL = i)} />
    <div class="escolha" role="group" aria-label="Filtro de corte">
      <button type="button" class="botao botao-secundario opcao" aria-pressed={!filtro} onclick={() => (filtro = false)}>Sem filtro</button>
      <button type="button" class="botao botao-secundario opcao" aria-pressed={filtro} onclick={() => (filtro = true)}>Filtro de vidro</button>
    </div>
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Comprimento de onda que passa pela fenda de saída contra a rotação da rede, para a primeira, a segunda e a terceira ordem. Com a rede em ${fmt(phi, 1)} graus, a primeira ordem deixa passar ${fmt(ordens[0].lambdaNm, 0)} nanômetros, a segunda ${fmt(ordens[1].lambdaNm, 0)} e a terceira ${fmt(ordens[2].lambdaNm, 0)}.`}>
      <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
      {#each marcasP as m (m)}<line x1={xp(m)} x2={xp(m)} y1={YB} y2={YB + 4} class="eixo" /><text x={xp(m)} y={YB + 16} text-anchor="middle" class="t">{m}°</text>{/each}
      {#each marcasL as m (m)}<line x1={X0 - 4} x2={X0} y1={yl(m)} y2={yl(m)} class="eixo" /><text x={X0 - 7} y={yl(m) + 4} text-anchor="end" class="t">{m}</text>{/each}
      {#if filtro}
        <rect x={X0} y={yl(CORTE)} width={X1 - X0} height={YB - yl(CORTE)} class="bloqueio" />
        <text x={X1 - 4} y={yl(CORTE) - 4} text-anchor="end" class="t">vidro corta abaixo de {CORTE} nm</text>
      {/if}
      <path d={curva(1)} class="linha" /><path d={curva(2)} class="linha l2" /><path d={curva(3)} class="linha l3" />
      <line x1={xp(phi)} x2={xp(phi)} y1={YT} y2={YB} class="guia" />
      {#each ordens as o (o.ordem)}
        <circle cx={xp(phi)} cy={yl(o.lambdaNm)} r="6" class={o.bloqueada ? 'ponto vazio' : 'ponto'} />
        {#if o.bloqueada}<path d={`M${xp(phi) - 4},${yl(o.lambdaNm) - 4} l8,8 m0,-8 l-8,8`} class="xis" />{/if}
        <text x={xp(phi) + 9} y={yl(o.lambdaNm) + 4} class="t">{rotulo(o.ordem)}: {fmt(o.lambdaNm, 0)} nm</text>
      {/each}
      <text x={X1} y={H - 4} text-anchor="end" class="t">rotação da rede φ →</text>
      <text x={X0 + 4} y={H - 4} class="t">λ na saída (nm) ↑</text>
    </svg>
    <figcaption>Uma só rotação, três comprimentos de onda: λ, λ/2 e λ/3.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <a class="botao botao-secundario cartao-link" href={url('/equipamentos')}>Abrir o Espectrofotômetro por dentro</a>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .controles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: var(--espaco-2); align-items: start; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao, .cartao-link { min-height: var(--altura-toque); }
  .cartao-link { justify-self: start; display: inline-flex; align-items: center; text-decoration: none; }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .l2 { stroke-dasharray: 7 3; }
  .l3 { stroke-dasharray: 2 3; }
  .guia { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .bloqueio { fill: var(--area-suave); opacity: 0.8; }
  .ponto { fill: var(--area); stroke: var(--superficie); stroke-width: 2; }
  .ponto.vazio { fill: var(--superficie); stroke: var(--area); }
  .xis { stroke: var(--texto); stroke-width: 1.6; fill: none; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
