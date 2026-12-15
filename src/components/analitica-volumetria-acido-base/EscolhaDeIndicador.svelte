<script lang="ts">
  // ============================================================
  // EscolhaDeIndicador.svelte — cena 2 do módulo 7 da Analítica.
  // Quatro titulações (HCl 0,0500 M, HCl 0,000500 M, ácido acético 0,1 M, NH₃ 0,1 M), oito indicadores da Tab. 14.1 (Skoog et al., 8ª ed., p. 377).
  // O aluno escolhe a titulação e o indicador; o gráfico mostra a faixa de viragem sobre a curva e o erro de volume ao parar na cor do indicador.
  // A cor é ILUSTRAÇÃO nossa (mistura das duas cores nomeadas pela razão da Eq. 14.2); o espectro real por CIE é [PENDENTE_FONTE].
  // Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import {
    INDICADORES, curvaTitulacaoExata, sistemaHCl, sistemaDeFamilia, sistemaNH3, erroIndicador, faixaDoSalto, indicadorServe, corDoIndicador, fmt,
    type Sistema,
  } from '../../lib/analitica-volumetria-acido-base';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPH from './CurvaPH.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  interface Caso { id: string; rotulo: string; s: Sistema; c: number; v0: number; ct: number; titulante: string; fonte: string }
  const CASOS: Caso[] = [
    { id: 'hcl', rotulo: 'HCl 0,0500 M', s: sistemaHCl(), c: 0.05, v0: 50, ct: 0.1, titulante: 'NaOH 0,100 M', fonte: 'Tab. 14.2, p. 379' },
    { id: 'hcl-dil', rotulo: 'HCl 0,000500 M', s: sistemaHCl(), c: 0.0005, v0: 50, ct: 0.001, titulante: 'NaOH 0,00100 M', fonte: 'Tab. 14.2, p. 379; Fig. 14.3, p. 381' },
    { id: 'acetico', rotulo: 'Ácido acético 0,1 M', s: sistemaDeFamilia('acetico'), c: 0.1, v0: 50, ct: 0.1, titulante: 'NaOH 0,1000 M', fonte: 'Tab. 14.3, p. 384' },
    { id: 'nh3', rotulo: 'NH₃ 0,1 M', s: sistemaNH3(), c: 0.1, v0: 50, ct: 0.1, titulante: 'HCl 0,1 M', fonte: 'exemplo nosso (Ka do NH₄⁺, p. A-9)' },
  ];
  let iCaso = $state(2);
  let iInd = $state(5);
  const caso = $derived(CASOS[iCaso]);
  const curva = $derived(curvaTitulacaoExata(caso.s, caso.c, caso.v0, caso.ct));
  const ind = $derived(INDICADORES[iInd]);
  const veq = $derived(curva.equivalencias[curva.equivalencias.length - 1].v);
  const erro = $derived(erroIndicador(curva, ind.faixa));
  const salto = $derived(faixaDoSalto(curva));
  const serve = $derived(indicadorServe(curva, ind));
  const phPe = $derived(curva.phEmVolume(veq));
  const nomeTit = $derived(caso.s.titulante === 'base' ? 'NaOH' : 'HCl');
  const vistaX = $derived(Math.max(0, 1.5 * veq));
  const corPh = $derived(corDoIndicador(ind, phPe));

  const serie = $derived([{ id: 'curva', rotulo: 'pH', pontos: curva.pontos.map((p) => ({ x: p.v, y: p.pH })), marca: { x: veq, y: phPe } }]);
  const faixas = $derived([
    { lo: salto[0], hi: salto[1], tipo: 'salto' as const, rotulo: 'salto (±0,5 % do volume)' },
    { lo: ind.faixa[0], hi: ind.faixa[1], hex: ind.cor_basica.hex ?? '#808080', opacidade: 0.28, rotulo: ind.nome },
  ]);
  const sinal = (x: number) => `${x > 0 ? '+' : ''}${fmt(x, Math.abs(x) < 1 ? 2 : 1)} %`;
  const leitura = $derived(
    `${caso.rotulo} com ${caso.titulante}: PE em ${fmt(veq, 2)} mL, pH ${fmt(phPe, 2)}; salto de pH ${fmt(salto[0], 1)} a ${fmt(salto[1], 1)}. ` +
      `${ind.nome} (${fmt(ind.faixa[0], 1)}–${fmt(ind.faixa[1], 1)}; ${ind.mudanca}): erro de volume ${sinal(erro.inicio)} no começo da viragem, ${sinal(erro.meio)} no meio e ${sinal(erro.fim)} no fim. ` +
      (serve ? 'A faixa inteira cabe no salto: serve.' : 'A faixa sai do salto: erro sistemático.')
  );
</script>

<section class="ind" data-area="acidos" aria-label="Escolha do indicador">
  <div class="botoes" role="group" aria-label="Titulação">
    {#each CASOS as k, i (k.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={iCaso === i} onclick={() => (iCaso = i)}>{k.rotulo}</button>
    {/each}
  </div>
  <div class="botoes" role="group" aria-label="Indicador">
    {#each INDICADORES as k, i (k.id)}
      <button type="button" class="botao botao-secundario chip" aria-pressed={iInd === i} onclick={() => (iInd = i)}>
        <span class="amostra" style={`background:${k.cor_basica.hex ?? 'transparent'}; border-style:${k.cor_acida.hex ? 'solid' : 'dashed'}`} aria-hidden="true"></span>{k.nome}
      </button>
    {/each}
  </div>

  <div class="duas">
    <CurvaPH
      series={serie}
      xMax={vistaX}
      {faixas}
      verticais={[{ v: veq, rotulo: 'PE' }]}
      yMin={0}
      yMax={14}
      yRotuloEixo="pH"
      xRotuloEixo={`volume de ${nomeTit} (mL)`}
      descricao={`${descricao} Agora: ${leitura}`}
    />
    <figure class="frasco">
      <svg viewBox="0 0 220 120" width="100%" role="img" aria-label={`Cor ilustrativa do ${ind.nome} em pH ${fmt(phPe, 1)}: ${corPh.rotulo}`}>
        <rect x="20" y="12" width="180" height="62" rx="4" class="vidro" />
        <rect x="21" y="13" width="178" height="60" rx="3" fill={corPh.hex} fill-opacity={corPh.opacidade} />
        <text x="110" y="100" text-anchor="middle" class="rot">pH {fmt(phPe, 1)}: {corPh.rotulo}</text>
        <text x="110" y="116" text-anchor="middle" class="rot-sec">ilustração; sem espectro</text>
      </svg>
      <figcaption class="legenda-frasco">
        <strong>{serve ? 'Serve.' : 'Não serve.'}</strong>
        Cor no PE ({fmt(phPe, 2)}): {corPh.rotulo}.
      </figcaption>
    </figure>
  </div>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">
    Faixas: Tab. 14.1 do Skoog (p. 377); {caso.fonte}. O critério de ±0,5 % e a cor do desenho são nossos (cor real por CIE: [PENDENTE_FONTE]).
  </p>
</section>

<style>
  .ind { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .chip { display: inline-flex; align-items: center; gap: var(--espaco-2); }
  .amostra { display: inline-block; width: 14px; height: 14px; border: 1.5px solid var(--texto-secundario); border-radius: 3px; }
  .duas { display: grid; gap: var(--espaco-3); grid-template-columns: minmax(0, 1fr); align-items: start; }
  @media (min-width: 760px) { .duas { grid-template-columns: minmax(0, 1fr) 14rem; } }
  .frasco { margin: 0; display: grid; gap: var(--espaco-2); }
  .vidro { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; }
  .rot { font-size: 12px; fill: var(--texto); font-weight: 700; }
  .rot-sec { font-size: 12px; fill: var(--texto-secundario); }
  .legenda-frasco, .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 6em; }
  .rodape { color: var(--texto-secundario); }
</style>
