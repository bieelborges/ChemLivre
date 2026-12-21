<script lang="ts">
  // ============================================================
  // FantasmasPoliatomicosIcpMs.svelte — cena 4 do M18: íons do plasma e da matriz com a mesma razão m/z nominal do analito
  //   (Inst5, Seção 11C-2, p. 245–246, Tab. 11-2). Um quadrupolo de resolução unitária (1 Da) não separa massas iguais. O efeito do Cl do HCl
  //   (⁴⁰Ar³⁵Cl⁺ sobre ⁷⁵As⁺) vem de Chemistry LibreTexts / Thermo Fisher ICP-MS e é mostrado quando se escolhe HCl.
  // Interação: botões escolhem o analito e o ácido da digestão. Sem formulário. Props: descricao.
  // ============================================================
  import { DADOS, diagnosticarInterferenciaIcpMs, escala, type AcidoDigestao } from '../../lib/instrumental-icp-preparo';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const AN = DADOS.ions_icpms.analitos;
  const IONS = DADOS.ions_icpms.ions;
  let ia = $state(4); // ⁵⁶Fe⁺
  let acido = $state<AcidoDigestao>('HNO3');
  const an = $derived(AN[ia]);
  const diag = $derived(diagnosticarInterferenciaIcpMs(an.mz, acido));

  const W = 330, H = 190, X0 = 20, X1 = 316, MZ0 = 26, MZ1 = 82, YA = 150;
  const xs = escala(MZ0, MZ1, X0, X1);
  const ticks = [30, 40, 50, 60, 70, 80];
  const leitura = $derived(
    diag.interferentes.length
      ? `${an.isotopo} tem m/z ${an.mz}. Têm a mesma massa nominal: ${diag.interferentes.map((i) => `${i.formula} (${i.origem})`).join(' e ')}. Um quadrupolo de resolução unitária não separa; só um instrumento de alta resolução ou outro isótopo resolve.${an.abundancia_pct != null ? ` Abundância do isótopo: ${String(an.abundancia_pct).replace('.', ',')} %.` : ''}${'alternativa' in an && an.alternativa ? ` Alternativa: ${an.alternativa}` : ''}`
      : 'Sem interferente listado.',
  );
</script>

<section class="painel" data-area="elementos" aria-label="Íons poliatômicos no ICP-MS" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Isótopo do analito">
    {#each AN as a, i (a.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={i === ia} onclick={() => (ia = i)}>{a.isotopo}</button>
    {/each}
  </div>
  <div class="grupo" role="group" aria-label="Ácido da digestão">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={acido === 'HNO3'} onclick={() => (acido = 'HNO3')}>HNO₃</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={acido === 'HCl'} onclick={() => (acido = 'HCl')}>HCl</button>
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Eixo de massa nominal m/z de ${MZ0} a ${MZ1}. Analito escolhido: ${an.isotopo}, em ${an.mz}. ${diag.interferentes.length ? `Íons que caem na mesma massa: ${diag.interferentes.map((i) => i.formula).join(' e ')}.` : 'Nenhum íon listado na mesma massa.'} Os demais íons de fundo aparecem como marcas pequenas.`}>
      <!-- janela de 1 unidade -->
      <rect x={xs(an.mz - 0.5)} y="20" width={xs(an.mz + 0.5) - xs(an.mz - 0.5)} height={YA - 20} class="janela" />
      <line x1={X0} x2={X1} y1={YA} y2={YA} class="eixo" />
      {#each ticks as t (t)}<line x1={xs(t)} x2={xs(t)} y1={YA} y2={YA + 4} class="eixo" /><text x={xs(t)} y={YA + 17} text-anchor="middle" class="rot">{t}</text>{/each}
      <text x={X1} y={H - 4} text-anchor="end" class="rot">m/z nominal</text>
      <!-- outros íons de fundo -->
      {#each IONS as ion (ion.id)}
        {#if ion.mz !== an.mz}<line x1={xs(ion.mz)} x2={xs(ion.mz)} y1={YA - 14} y2={YA} class="fraco" />{/if}
      {/each}
      <!-- interferentes -->
      {#each diag.interferentes as ion, k (ion.id)}
        <rect x={xs(ion.mz) - 6} y={YA - 46 - k * 34} width="12" height="12" class="inter" />
        <text x={xs(ion.mz) + (an.mz > 60 ? -12 : 12)} y={YA - 36 - k * 34} text-anchor={an.mz > 60 ? 'end' : 'start'} class="rot forte">{ion.formula}</text>
      {/each}
      <!-- analito -->
      <circle cx={xs(an.mz)} cy={YA - 10} r="7" class="analito" />
      <text x={xs(an.mz) + (an.mz > 60 ? -12 : 12)} y={YA - 7} text-anchor={an.mz > 60 ? 'end' : 'start'} class="rot forte">{an.isotopo}</text>
      <text x={xs(an.mz)} y="14" text-anchor="middle" class="rot">janela de 1 unidade</text>
    </svg>
    <figcaption>Círculo: o analito. Quadrados: íons do plasma ou da matriz na mesma massa. Traços: outros íons de fundo.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  {#if diag.pendencia}<p class="pend">{diag.pendencia}</p>{/if}
  <p class="rodape">Livro: ⁴⁰Ar¹⁶O⁺ com ⁵⁶Fe⁺ e ⁴⁰Ar₂⁺ com ⁸⁰Se⁺ (Inst5, p. 246); ⁴⁰Ar⁺ com ⁴⁰Ca⁺ (p. 245); linhas de ⁴⁰CaO⁺ e ⁴⁰CaOH⁺ na Tab. 11-2 (p. 246). Massas nominais conferidas pela soma dos isótopos.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); min-width: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .janela { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-dasharray: 3 3; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .fraco { stroke: var(--texto-secundario); stroke-width: 1.4; }
  .inter { fill: var(--fundo); stroke: var(--texto); stroke-width: 2.4; }
  .analito { fill: var(--area); stroke: var(--texto); stroke-width: 2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .pend { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); border-left: 3px solid var(--texto-secundario); padding-left: var(--espaco-2); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
