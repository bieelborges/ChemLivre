<script lang="ts">
  // ============================================================
  // AtomoPesadoESupressao.svelte — cena 3 do M15: (a) efeito do átomo pesado nos benzenos substituídos (Inst5, Tab. 15-1, p. 328) e
  //   (b) supressão por colisão e reta de Stern–Volmer (Atkins, Eq. 23.35, p. 849; Fig. 23.14, p. 850). τ0 = 2,6 ns do triptofano: Atkins, p. 849.
  //   kQ, as concentrações do supressor e o ruído de 1 % são exemplo NOSSO (supressao_exemplo no JSON).
  // Interação: duas abas (botões) e um passo. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, marcas, constanteSternVolmer, razaoSternVolmer, serieSternVolmer } from '../../lib/instrumental-luminescencia';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const B = DADOS.benzenos_substituidos.itens;
  const S = DADOS.supressao_exemplo;
  const cs = S.concentracoes_mmol_L.map((x) => x / 1000);
  const ksv = constanteSternVolmer(S.tau0_s, S.kq_L_mol_s);
  const serie = serieSternVolmer(cs, ksv, S.ruido_relativo, S.semente_ruido);

  let aba = $state<'pesado' | 'sv'>('pesado');
  let ib = $state(3);
  let iq = $state(3);
  const b = $derived(B[ib]);
  const q = $derived(cs[iq]);
  const razao = $derived(serie.razoes[iq]);

  const W = 330, H = 200, X0 = 42, X1 = 318, YT = 14, YB = 160;
  // barras (aba 1): intensidade relativa da Tab. 15-1
  const xb = escala(0, 20, X0 + 92, X1);
  // reta de Stern–Volmer (aba 2)
  const xq = escala(0, 0.1, X0, X1 - 6), yr = escala(1, 4, YB, YT);
  const leitura = $derived(
    aba === 'pesado'
      ? `${b.rotulo}: intensidade relativa de fluorescência ${b.intensidade}${b.z ? ` (halogênio de número atômico ${b.z})` : ' (sem halogênio)'}. ` + (b.intensidade === 0 ? 'Não há fluorescência apreciável: o átomo pesado favorece o cruzamento intersistemas e o iodobenzeno ainda tem uma ligação que rompe com facilidade.' : b.z ? 'Quanto mais pesado o halogênio, menos fluorescência (efeito do átomo pesado, p. 328).' : 'Referência sem halogênio.')
      : `[Q] = ${fmt(1000 * q, 0)} mmol/L: F₀/F lido = ${fmt(razao, 2)} (teórico ${fmt(razaoSternVolmer(ksv, q), 2)}), ou seja, a fluorescência caiu a ${fmt(100 / razao, 0)} % da original. A reta ajustada em todos os pontos tem inclinação ${fmt(serie.ajuste.m, 1)} L/mol, a constante de Stern–Volmer (esperado ${fmt(ksv, 1)} = τ₀·kQ).`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Átomo pesado e supressão de fluorescência" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Efeito">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={aba === 'pesado'} onclick={() => (aba = 'pesado')}>Átomo pesado</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={aba === 'sv'} onclick={() => (aba = 'sv')}>Supressão por colisão</button>
  </div>
  {#if aba === 'pesado'}
    <Passo rotulo="Composto" valor={b.rotulo} indice={ib} total={B.length} aoMudar={(k) => (ib = k)} />
  {:else}
    <Passo rotulo="Concentração do supressor" valor={`${fmt(1000 * q, 0)} mmol/L`} indice={iq} total={cs.length} aoMudar={(k) => (iq = k)} />
  {/if}
  <figure>
    {#if aba === 'pesado'}
      <svg viewBox={`0 0 ${W} ${H - 40}`} role="img" aria-label="Barras horizontais com a intensidade relativa de fluorescência: benzeno 10, fluorobenzeno 10, clorobenzeno 7, bromobenzeno 5, iodobenzeno 0. A intensidade cai quando o halogênio é mais pesado.">
        {#each B as x, k (x.id)}
          {@const y = 10 + k * 28}
          <text x={X0 + 84} y={y + 15} text-anchor="end" class="t" class:negrito={k === ib}>{x.rotulo}</text>
          <rect x={X0 + 92} y={y + 2} width={Math.max(2, xb(x.intensidade) - xb(0))} height="18" class="barra" class:forte={k === ib} />
          <text x={xb(x.intensidade) + 5} y={y + 15} class="t">{x.intensidade}</text>
        {/each}
        <text x={X1} y={H - 46} text-anchor="end" class="t">intensidade relativa (Tab. 15-1) →</text>
      </svg>
      <figcaption>Do fluoro ao iodo, o número atômico sobe e a fluorescência cai (solução etanólica, Inst5, p. 328).</figcaption>
    {:else}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Gráfico de F0 sobre F contra a concentração do supressor, de 0 a 100 milimol por litro: pontos quase sobre uma reta que parte de 1 com inclinação ${fmt(ksv, 0)} litros por mol. Marcador em ${fmt(1000 * q, 0)} milimol por litro, valor ${fmt(razao, 2)}.`}>
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each marcas(0, 100, 5) as c (c)}<line x1={xq(c / 1000)} x2={xq(c / 1000)} y1={YB} y2={YB + 4} class="eixo" /><text x={xq(c / 1000)} y={YB + 17} text-anchor="middle" class="t">{fmt(c, 0)}</text>{/each}
        {#each [1, 2, 3, 4] as v (v)}<line x1={X0 - 4} x2={X0} y1={yr(v)} y2={yr(v)} class="eixo" /><text x={X0 - 7} y={yr(v) + 4} text-anchor="end" class="t">{v}</text>{/each}
        <line x1={xq(0)} x2={xq(0.1)} y1={yr(serie.ajuste.b)} y2={yr(serie.ajuste.b + serie.ajuste.m * 0.1)} class="reta" />
        {#each cs as c, k (k)}
          {#if k === iq}<rect x={xq(c) - 6} y={yr(serie.razoes[k]) - 6} width="12" height="12" class="ponto sel" />{:else}<circle cx={xq(c)} cy={yr(serie.razoes[k])} r="4.5" class="ponto" />{/if}
        {/each}
        <text x={X1} y={H - 6} text-anchor="end" class="t">[Q] (mmol/L) →</text><text x={X0 + 4} y={H - 6} class="t">F₀/F ↑</text>
      </svg>
      <figcaption>Pontos: leituras com 1 % de ruído (exemplo nosso). Linha: ajuste por mínimos quadrados. Inclinação = Ksv = τ₀·kQ.</figcaption>
    {/if}
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">{aba === 'pesado' ? 'Valores da Tab. 15-1, p. 328 (lidos do OCR do livro).' : 'τ₀ = 2,6 ns (triptofano em água, Atkins, p. 849); kQ = 1,0 × 10¹⁰ L mol⁻¹ s⁻¹ e as concentrações são exemplo nosso.'}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .negrito { font-weight: 700; }
  .barra { fill: var(--area-suave); stroke: var(--texto); stroke-width: 1.5; }
  .barra.forte { fill: var(--area); stroke-width: 2.5; }
  .reta { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 6 4; }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 1.5; }
  .ponto.sel { stroke-width: 3; }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
