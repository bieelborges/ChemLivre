<script lang="ts">
  // ============================================================
  // CoulometroFaradayVivo.svelte — cenas 5 e 6 do M11: a carga Q como área sob i(t).
  //   Potenciostática: i(t) = i₀·e^(−kt), Q = ∫ i dt (Inst5, Seção 24C, p. 556–560; Fig. 24-4); Lei de Faraday n = Q/(nF) (Fund8, Eq. 22.8, p. 660).
  //   Amperostática (titulação coulométrica): Q = i·t, reagente gerado in situ com 100% de eficiência de corrente (Inst5, Seção 24D, p. 557 e 560–564; Tab. 24-1 e 24-2, p. 563).
  // Exemplo NOSSO (potenciostática): o Cu²⁺ 0,0220 M, 200 mL da eletrólise do livro (p. 552), com k de Lingane (p. 553) e i₀ = k·Q_total.
  // Interação: botões trocam o método e o reagente; passos mudam tempo e corrente. Sem animação. Cálculo: src/lib/instrumental-condutimetria-coulometria.ts.
  // Props: inicial ('potenciostatica' | 'amperostatica'), descricao (obrigatório)
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, FARADAY, K_LINGANE_MIN, SISTEMAS_COULOMETRICOS, cargaParaMols, cargaPotenciostatica, cargaTotalPotenciostatica, decaimentoCorrentePotenciostatica, fmt, massaOuMolsFaraday, molsDeReagente } from '../../lib/instrumental-condutimetria-coulometria';

  interface Props { inicial?: 'potenciostatica' | 'amperostatica'; descricao: string }
  let { inicial = 'potenciostatica', descricao }: Props = $props();
  const uid = $props.id();
  const E = DADOS.eletrolise_cobre;

  let metodo = $state<'potenciostatica' | 'amperostatica'>(inicial);
  const metodoRotulo = inicial === 'potenciostatica' ? 'Coulômetro: a carga como área sob a corrente' : 'Coulômetro: titulação com corrente constante';
  // ---- potenciostática ----
  const TEMPOS_MIN = [0, 2, 5, 10, 15, 20, 30, 45, 60, 90];
  let iT = $state(3);
  const molCu = (E.c0_mol_l * E.volume_ml) / 1000;
  const qTotal = cargaParaMols(molCu, 2);
  const kS = K_LINGANE_MIN / 60;
  const i0 = kS * qTotal;
  const tS = $derived(TEMPOS_MIN[iT] * 60);
  const qAteT = $derived(cargaPotenciostatica(i0, kS, tS));
  const iAgora = $derived(decaimentoCorrentePotenciostatica(i0, kS, tS));
  const depCu = $derived(massaOuMolsFaraday(qAteT, 2, 63.546));
  const fracao = $derived(qAteT / cargaTotalPotenciostatica(i0, kS));

  // ---- amperostática ----
  const CORRENTES = [1, 5, 10, 50];
  const TEMPOS_S = [10, 60, 300, 600];
  let iI = $state(2);
  let iTa = $state(1);
  let reag = $state('Br2');
  const sis = $derived(SISTEMAS_COULOMETRICOS.find((x) => x.id === reag)!);
  const qAmp = $derived((CORRENTES[iI] / 1000) * TEMPOS_S[iTa]);
  const molsR = $derived(molsDeReagente(CORRENTES[iI], TEMPOS_S[iTa], sis.e_por_mol));
  const mlEquiv = $derived((molsR / 0.1) * 1000);

  // ---- desenho ----
  const W = 320, H = 150, X0 = 30, X1 = 308, Y0 = 130, Y1 = 14;
  const xs = (t: number, tmax: number) => X0 + (t / tmax) * (X1 - X0);
  const TMAX_MIN = 90;
  const curva = $derived(Array.from({ length: 91 }, (_, j) => j).map((m) => `${m === 0 ? 'M' : 'L'}${xs(m, TMAX_MIN).toFixed(1)},${(Y0 - (decaimentoCorrentePotenciostatica(i0, kS, m * 60) / i0) * (Y0 - Y1)).toFixed(1)}`).join(' '));
  const area = $derived(
    `M${xs(0, TMAX_MIN)},${Y0} ` + Array.from({ length: TEMPOS_MIN[iT] + 1 }, (_, m) => `L${xs(m, TMAX_MIN).toFixed(1)},${(Y0 - (decaimentoCorrentePotenciostatica(i0, kS, m * 60) / i0) * (Y0 - Y1)).toFixed(1)}`).join(' ') + ` L${xs(TEMPOS_MIN[iT], TMAX_MIN)},${Y0} Z`
  );
  const alturaAmp = $derived(Y0 - ((CORRENTES[iI] / 50) * 0.85 + 0.1) * (Y0 - Y1));
  const larguraAmp = $derived(xs(TEMPOS_S[iTa], 600));
  const leitura = $derived(
    metodo === 'potenciostatica'
      ? `Cu²⁺ 4,40 mmol em 200 mL, potencial do cátodo fixo. Aos ${TEMPOS_MIN[iT]} min a corrente caiu de ${fmt(i0, 2)} A para ${fmt(iAgora, 3)} A. A área já colhida é Q = ${fmt(qAteT, 0)} C de ${fmt(qTotal, 0)} C no total (${fmt(100 * fracao, 1)}%), o que dá ${fmt(depCu.mols * 1000, 2)} mmol e ${fmt(depCu.massa_g! * 1000, 0)} mg de Cu. Não precisa pesar o depósito: basta integrar i.`
      : `${sis.reagente} gerado por ${sis.semirreacao}. ${fmt(CORRENTES[iI], 0)} mA durante ${TEMPOS_S[iTa]} s: Q = i·t = ${fmt(qAmp, 3)} C, ${fmt(molsR * 1e6, 2)} µmol de ${sis.reagente} (${sis.e_por_mol} e⁻ por mol), como ${fmt(mlEquiv, 3)} mL de solução 0,1 M de ${sis.reagente}. Serve para analitos como ${sis.analitos} (Tab. ${sis.tabela}, p. 563).`
  );
</script>

<section class="painel" data-area="redox" aria-label={metodoRotulo} aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Método coulométrico">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={metodo === 'potenciostatica'} onclick={() => (metodo = 'potenciostatica')}>Potencial controlado (corrente cai)</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={metodo === 'amperostatica'} onclick={() => (metodo = 'amperostatica')}>Corrente constante (titulação)</button>
  </div>

  {#if metodo === 'potenciostatica'}
    <Passo rotulo="Tempo" valor={`${TEMPOS_MIN[iT]} min`} indice={iT} total={TEMPOS_MIN.length} aoMudar={(i) => (iT = i)} />
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Corrente contra tempo: uma exponencial decrescente de ${fmt(i0, 2)} A até zero em 90 minutos. A área sombreada até ${TEMPOS_MIN[iT]} min vale ${fmt(qAteT, 0)} coulombs, ${fmt(100 * fracao, 1)}% da carga total.`}>
      <line x1={X0} x2={X1} y1={Y0} y2={Y0} class="eixo" /><line x1={X0} x2={X0} y1={Y1} y2={Y0} class="eixo" />
      <path d={area} class="area" />
      <path d={curva} class="linha" />
      <text x={X0 + 4} y={Y1 + 8} class="t">i₀ = {fmt(i0, 2)} A</text>
      <text x={X1} y={H - 6} text-anchor="end" class="t">tempo (0 a 90 min)</text>
      <text x={xs(TEMPOS_MIN[iT], TMAX_MIN)} y={Y0 + 12} text-anchor="middle" class="t">{TEMPOS_MIN[iT]}</text>
    </svg>
  {:else}
    <div class="escolha" role="group" aria-label="Reagente gerado">
      {#each SISTEMAS_COULOMETRICOS as x (x.id)}
        <button type="button" class="botao botao-secundario opcao" aria-pressed={reag === x.id} onclick={() => (reag = x.id)}>{x.reagente}</button>
      {/each}
    </div>
    <div class="controles">
      <Passo rotulo="Corrente" valor={`${CORRENTES[iI]} mA`} indice={iI} total={CORRENTES.length} aoMudar={(i) => (iI = i)} />
      <Passo rotulo="Tempo" valor={`${TEMPOS_S[iTa]} s`} indice={iTa} total={TEMPOS_S.length} aoMudar={(i) => (iTa = i)} />
    </div>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Corrente constante de ${CORRENTES[iI]} mA durante ${TEMPOS_S[iTa]} s: um retângulo cuja área é a carga, ${fmt(qAmp, 3)} coulombs.`}>
      <line x1={X0} x2={X1} y1={Y0} y2={Y0} class="eixo" /><line x1={X0} x2={X0} y1={Y1} y2={Y0} class="eixo" />
      <rect x={X0} y={alturaAmp} width={Math.max(2, larguraAmp - X0)} height={Y0 - alturaAmp} class="area" />
      <text x={X0 + 4} y={Y1 + 8} class="t">i = {CORRENTES[iI]} mA (constante)</text>
      <text x={X1} y={H - 6} text-anchor="end" class="t">tempo (0 a 600 s)</text>
    </svg>
  {/if}

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">F = {fmt(FARADAY, 2)} C/mol. {metodo === 'potenciostatica' ? 'Exemplo nosso: Cu²⁺ da p. 552 e k de Lingane (p. 553); a corrente real depende da agitação.' : 'Requisito: 100% de eficiência de corrente (cada faraday = 1 mol de e⁻ no analito, direta ou indiretamente; p. 557).'}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 40rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .controles { display: grid; gap: var(--espaco-2); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .area { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .linha { fill: none; stroke: var(--texto); stroke-width: 2; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
