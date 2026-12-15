<script lang="ts">
  // ============================================================
  // TitulacaoFotometrica.svelte — cena 6 (parte 2) do M14: curva A × volume de titulante, com a correção (V+v)/V (Inst5, Seção 14E, p. 315–316; Fig. 14-18).
  //   Titulação 1:1 de 50,0 mL de analito 0,0100 mol/L com titulante 0,100 mol/L (exemplo NOSSO; equivalência em 5,00 mL) e quatro perfis de ε
  //   arbitrários (nossos): a forma — dois trechos retos que se cruzam na equivalência — é a do livro.
  // Interação: quatro botões de perfil e um passo de volume. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { DADOS, fmt, titulacaoFotometrica, volumeDeEquivalencia, pontoFinalPorExtrapolacao } from '../../lib/instrumental-uv-vis';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const PERFIS = DADOS.titulacao_fotometrica.perfis;
  const VEQ = volumeDeEquivalencia();
  const VOLS = Array.from({ length: 13 }, (_, i) => i * 0.75); // 0 a 9 mL
  let id = $state('produto');
  let iV = $state(3);
  const perfil = $derived(PERFIS.find((p) => p.id === id)!);
  const v = $derived(VOLS[iV]);
  const pt = $derived(titulacaoFotometrica(perfil.eps, v));
  const pf = $derived(pontoFinalPorExtrapolacao(perfil.eps, true));
  const pfSem = $derived(pontoFinalPorExtrapolacao(perfil.eps, false));

  const W = 330, H = 210, X0 = 44, X1 = 318, YT = 14, YB = 170;
  const VMAX = 9;
  const FV = Array.from({ length: 91 }, (_, k) => (k * VMAX) / 90);
  const yMax = $derived(Math.max(0.1, ...FV.map((x) => titulacaoFotometrica(perfil.eps, x).corrigida)) * 1.1);
  const xs = escala(0, VMAX, X0, X1);
  const ys = $derived(escala(0, yMax, YB, YT));
  const trilha = (campo: 'observada' | 'corrigida') => FV.map((x, k) => `${k === 0 ? 'M' : 'L'}${xs(x).toFixed(1)},${ys(titulacaoFotometrica(perfil.eps, x)[campo]).toFixed(1)}`).join(' ');
  const dCorr = $derived(trilha('corrigida'));
  const dObs = $derived(trilha('observada'));
  const leitura = $derived(
    `${perfil.rotulo}. Com ${fmt(v, 2)} mL de titulante, a absorbância lida é ${fmt(pt.observada, 3)} e, corrigida pela diluição (× (V + v)/V), ${fmt(pt.corrigida, 3)}. Cruzando as duas retas corrigidas, o ponto final sai em ${fmt(pf, 2)} mL (equivalência: ${fmt(VEQ, 2)} mL). Sem corrigir, o mesmo cruzamento daria ${fmt(pfSem, 2)} mL.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Curva de titulação fotométrica, absorbância contra volume" aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Quem absorve">
    {#each PERFIS as p (p.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={id === p.id} onclick={() => (id = p.id)}>{p.rotulo}</button>
    {/each}
  </div>
  <Passo rotulo="Titulante adicionado" valor={`${fmt(v, 2)} mL`} indice={iV} total={VOLS.length} aoMudar={(k) => (iV = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${perfil.rotulo}: absorbância corrigida contra volume de titulante, de 0 a 9 mililitros. A curva forma dois trechos retos que se cruzam na equivalência, em 5 mililitros. Uma linha tracejada mostra a absorbância sem a correção da diluição. Marcador em ${fmt(v, 2)} mililitros.`}>
      <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
      {#each [0, 3, 6, 9] as m (m)}<line x1={xs(m)} x2={xs(m)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(m)} y={YB + 16} text-anchor="middle" class="t">{m}</text>{/each}
      {#each marcas(0, yMax, 4) as m (m)}<line x1={X0 - 4} x2={X0} y1={ys(m)} y2={ys(m)} class="eixo" /><text x={X0 - 7} y={ys(m) + 4} text-anchor="end" class="t">{fmt(m, 2)}</text>{/each}
      <line x1={xs(VEQ)} x2={xs(VEQ)} y1={YT} y2={YB} class="eq" /><text x={xs(VEQ) + 3} y={YT + 10} class="t">equivalência</text>
      <path d={dObs} class="obs" /><path d={dCorr} class="linha" />
      <line x1={xs(v)} x2={xs(v)} y1={YT} y2={YB} class="marca" /><circle cx={xs(v)} cy={ys(pt.corrigida)} r="6" class="ponto" />
      <text x={X1} y={H - 6} text-anchor="end" class="t">V do titulante (mL) →</text><text x={X0 + 4} y={H - 6} class="t">A ↑</text>
    </svg>
    <figcaption>Cheia: corrigida por (V + v)/V. Tracejada: lida, sem correção. Vertical pontilhada: equivalência.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Forma da curva: Fig. 14-18 (Inst5, p. 315). Volumes, concentrações e ε são exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .linha { fill: none; stroke: var(--area); stroke-width: 3; }
  .obs { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 6 4; }
  .eq { stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 2 3; }
  .marca { stroke: var(--texto); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .ponto { fill: var(--texto); stroke: var(--superficie); stroke-width: 2; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
