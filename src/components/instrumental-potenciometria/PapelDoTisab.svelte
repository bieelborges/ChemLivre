<script lang="ts">
  // ============================================================
  // PapelDoTisab.svelte — cena 6 do M10: dosagem direta de F⁻ com e sem TISAB.
  // Fonte: Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed., p. 546 (NaCl + tampão de citrato + tampão de acetato, diluição 1:1, fixa a força
  // iônica e o pH) e p. 536 (abaixo de pH 5 forma-se HF; acima de pH 8 o OH⁻ interfere). Modelo: γ de Debye–Hückel estendida (src/lib/analitica-atividade.ts) em
  // erroPorForcaIonica (src/lib/instrumental-potenciometria.ts). μ dos padrões, das amostras e do diluente (0,1 M) são exemplos NOSSOS; NÃO são o TISAB real.
  // A função "complexante" (CDTA/citrato para liberar F⁻ de Al³⁺/Fe³⁺) e a faixa pH 5,0–5,5 vêm de Thermo Fisher Orion / Chemistry LibreTexts. Props: descricao (obrigatório)
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, ILUSTRACAO_TISAB, erroPorForcaIonica, estadoDoPhFluoreto, fmt } from '../../lib/instrumental-potenciometria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const MUS = ILUSTRACAO_TISAB.mu_amostras;
  const PHS = [3, 4.5, 6, 7, 9.5, 11];
  let com = $state(false);
  let iMu = $state(2);
  let iPh = $state(2);
  const mu = $derived(MUS[iMu]);
  const phAmostra = $derived(PHS[iPh]);
  const f = $derived(erroPorForcaIonica(ILUSTRACAO_TISAB.mu_padroes, mu, com ? ILUSTRACAO_TISAB.mu_diluente : undefined));
  const estadoPh = $derived(com ? 'janela' : estadoDoPhFluoreto(phAmostra));
  const TXT_PH = { hf: 'abaixo de pH 5 parte do F⁻ vira HF, que o eletrodo não vê: leitura baixa', janela: 'dentro da janela de pH 5 a 8: nem HF nem OH⁻ atrapalham', oh: 'acima de pH 8 o OH⁻ interfere no cristal: leitura alta' } as const;
  const leitura = $derived(
    `${com ? 'Com TISAB (1:1)' : 'Sem TISAB'}: padrões em μ = ${fmt(ILUSTRACAO_TISAB.mu_padroes, 3)} M, amostra em μ = ${fmt(mu, mu < 0.01 ? 3 : 2)} M${com ? ` e diluente de μ = ${fmt(ILUSTRACAO_TISAB.mu_diluente, 1)} M (exemplo nosso)` : ''}. ` +
      `γ(F⁻) vale ${fmt(f.gammaPadrao, 3)} no padrão e ${fmt(f.gammaAmostra, 3)} na amostra: a concentração lida erra ${fmt(f.erroPct, Math.abs(f.erroPct) < 0.1 ? 2 : 1)}%. ` +
      `pH da amostra ${com ? 'fixado pelo tampão' : fmt(phAmostra, 1)}: ${TXT_PH[estadoPh]}.`
  );

  let largura = $state(520);
  const W = $derived(Math.max(280, largura));
  const comp = $derived(W - 150);
  const posPh = (v: number) => 14 + (v / 14) * (W - 28);
  const j = DADOS.tisab.janela_ph;
</script>

<section class="tisab" data-area="redox" aria-label="Papel do tampão TISAB na dosagem de fluoreto">
  <div class="escolha" role="group" aria-label="Preparo da amostra">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={!com} onclick={() => (com = false)}>Sem TISAB</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={com} onclick={() => (com = true)}>Com TISAB (diluição 1:1)</button>
  </div>
  <div class="fig" bind:clientWidth={largura}>
    <svg width={W} height="196" viewBox={`0 0 ${W} 196`} role="img" aria-label={`${descricao} Agora: ${leitura}`}>
      <text x="4" y="22" class="rot">γ padrão</text>
      <rect x="110" y="8" width={comp} height="20" class="trilho" /><rect x="110" y="8" width={Math.max(2, comp * f.gammaPadrao)} height="20" class="barra" />
      <text x={W - 6} y="22" text-anchor="end" class="rot num">{fmt(f.gammaPadrao, 3)}</text>
      <text x="4" y="56" class="rot">γ amostra</text>
      <rect x="110" y="42" width={comp} height="20" class="trilho" /><rect x="110" y="42" width={Math.max(2, comp * f.gammaAmostra)} height="20" class="barra b" />
      <text x={W - 6} y="56" text-anchor="end" class="rot num">{fmt(f.gammaAmostra, 3)}</text>
      <text x="4" y="92" class="rot forte">erro: {fmt(f.erroPct, Math.abs(f.erroPct) < 0.1 ? 2 : 1)}% na concentração lida</text>
      <!-- faixa de pH do fluoreto -->
      <rect x={posPh(0)} y="124" width={posPh(j.hf_abaixo_de) - posPh(0)} height="16" class="z-hf" />
      <rect x={posPh(j.hf_abaixo_de)} y="124" width={posPh(j.oh_interfere_acima_de) - posPh(j.hf_abaixo_de)} height="16" class="z-ok" />
      <rect x={posPh(j.oh_interfere_acima_de)} y="124" width={posPh(14) - posPh(j.oh_interfere_acima_de)} height="16" class="z-oh" />
      <text x={(posPh(0) + posPh(j.hf_abaixo_de)) / 2} y="118" text-anchor="middle" class="rot">HF</text>
      <text x={(posPh(j.hf_abaixo_de) + posPh(j.oh_interfere_acima_de)) / 2} y="118" text-anchor="middle" class="rot">janela</text>
      <text x={(posPh(j.oh_interfere_acima_de) + posPh(14)) / 2} y="118" text-anchor="middle" class="rot">OH⁻</text>
      {#each [0, 5, 8, 14] as t (t)}<text x={posPh(t)} y="158" text-anchor="middle" class="rot">{t}</text>{/each}
      {#if com}
        <rect x={posPh(j.hf_abaixo_de)} y="124" width={posPh(j.oh_interfere_acima_de) - posPh(j.hf_abaixo_de)} height="16" class="tampao" />
        <text x={W / 2} y="180" text-anchor="middle" class="rot pequeno">tampão: pH preso na janela (~5,0–5,5; manuais TISAB)</text>
      {:else}
        <path d={`M ${posPh(phAmostra)} 146 l 6 8 h -12 z`} class="marca"><title>pH da amostra</title></path>
      {/if}
    </svg>
  </div>
  <div class="controles">
    <Passo rotulo="Força iônica da amostra" valor={`${fmt(mu, mu < 0.01 ? 3 : 2)} M`} indice={iMu} total={MUS.length} aoMudar={(i) => (iMu = i)} />
    <Passo rotulo="pH da amostra" valor={com ? 'fixado' : fmt(phAmostra, 1)} indice={iPh} total={PHS.length} aoMudar={(i) => (iPh = i)} desativado={com} />
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Livro (p. 546): NaCl + citrato + acetato, 1:1, fixa força iônica e pH. Manuais/literatura (Thermo Fisher Orion / Chemistry LibreTexts): CDTA (~0,01 M) complexa Al³⁺/Fe³⁺ para liberar F⁻ e tampão acetato fixa pH ~5,0–5,5 (~1 M NaCl). μ do exemplo: nossos.</p>
</section>

<style>
  .tisab { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .fig { min-width: 0; }
  svg { display: block; overflow: visible; }
  .trilho { fill: none; stroke: var(--borda); stroke-width: 1; }
  .barra { fill: var(--area); }
  .barra.b { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .z-hf { fill: none; stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 2 2; }
  .z-ok { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .z-oh { fill: none; stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 6 3; }
  .tampao { fill: none; stroke: var(--texto); stroke-width: 3; }
  .marca { fill: var(--texto); }
  .rot { font-size: 12px; fill: var(--texto); }
  .rot.num { font-family: var(--fonte-mono); }
  .rot.forte { font-weight: 700; font-size: 13px; }
  .rot.pequeno { fill: var(--texto-secundario); }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
