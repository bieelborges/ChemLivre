<script lang="ts">
  // ============================================================
  // IndicadoresRedox.svelte — cena 3 do módulo 9: a janela de viragem E_In ± 0,0592/n contra o salto da titulação.
  // Onze indicadores gerais da Tab. 19.3 (impressa 19.5; Skoog et al., 8ª ed., p. 562), n = 2 típico (p. 562); três específicos (p. 563 e 576).
  // O salto (±0,1 % do PE) e o erro de volume vêm do modelo exato: critério NOSSO. Cor nunca é a única pista (símbolo e palavra no veredito).
  // Props: descricao (obrigatório). Sem movimento.
  // ============================================================
  import {
    INDICADORES, INDICADORES_ESPECIFICOS, saltoDePotencial, faixaDoIndicador, indicadorServe, erroDeViragem, fmt, type EntradaTitulacao, type VereditoIndicador,
  } from '../../lib/analitica-volumetria-redox';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const CURTO: Record<string, string> = {
    nitroferroina: '5-nitroferroína', 'difenilamina-dicarboxilico': 'ác. difenilaminodicarboxílico', ferroina: 'ferroína', metilferroina: '5-metilferroína',
    erioglaucina: 'erioglaucina A', 'difenilamina-sulfonato': 'ác. difenilaminossulfônico', difenilamina: 'difenilamina', etoxicrisoidina: 'p-etoxicrisoidina',
    'azul-de-metileno': 'azul de metileno', 'indigo-tetrassulfonato': 'índigo tetrassulfonato', fenosafranina: 'fenosafranina',
  };
  const TITULACOES: { rot: string; e: EntradaTitulacao }[] = [
    { rot: 'Fe²⁺ + Ce⁴⁺', e: { analito: 'fe', titulante: 'ce', cAnalito: 0.05, vAnalito: 50, cTitulante: 0.1, ph: 0, meio: 'H2SO4' } },
    { rot: 'Fe²⁺ + MnO₄⁻', e: { analito: 'fe', titulante: 'mno4', cAnalito: 0.05, vAnalito: 50, cTitulante: 0.02, ph: 0, meio: 'H2SO4' } },
    { rot: 'Fe²⁺ + Cr₂O₇²⁻', e: { analito: 'fe', titulante: 'cr2o7', cAnalito: 0.05, vAnalito: 50, cTitulante: 1 / 60, ph: 0, meio: 'H2SO4' } },
    { rot: 'U⁴⁺ + Ce⁴⁺', e: { analito: 'u', titulante: 'ce', cAnalito: 0.025, vAnalito: 50, cTitulante: 0.1, ph: 0, meio: 'H2SO4' } },
  ];
  const E0 = 0.2, E1 = 1.4;
  const pos = (e: number) => ((Math.min(E1, Math.max(E0, e)) - E0) / (E1 - E0)) * 100;
  const SIMB: Record<VereditoIndicador, string> = { dentro: '● dentro', parcial: '◐ parcial', fora: '○ fora' };

  let it = $state(0);
  let sel = $state('ferroina');
  let aberto = $state('');

  const tit = $derived(TITULACOES[it]);
  const salto = $derived(saltoDePotencial(tit.e));
  const linhas = $derived(
    INDICADORES.map((i) => ({ ...i, faixa: faixaDoIndicador(i.e_transicao), ver: indicadorServe(i.e_transicao, salto) }))
  );
  const escolhido = $derived(INDICADORES.find((i) => i.id === sel)!);
  const erro = $derived(erroDeViragem(tit.e, escolhido.e_transicao));
  const verSel = $derived(indicadorServe(escolhido.e_transicao, salto));
  const leitura = $derived(
    `${tit.rot} (H₂SO₄ 1 M): o E do sistema salta de ${fmt(salto.antes, 2)} V (99,9 % do PE) a ${fmt(salto.depois, 2)} V (100,1 %). ` +
      `${escolhido.nome}, transição ${fmt(escolhido.e_transicao, 2)} V (${escolhido.condicao}), muda de ${escolhido.oxidado} (oxidado) para ${escolhido.reduzido} (reduzido): ` +
      `faixa ${verSel === 'dentro' ? 'inteira dentro do salto' : verSel === 'parcial' ? 'só em parte dentro do salto' : 'fora do salto'}; a viragem ocorre com erro de volume de ${fmt(erro, 2)} %.`
  );
  const esp = $derived(INDICADORES_ESPECIFICOS.find((x) => x.id === aberto) ?? null);
</script>

<section class="fig" data-area="redox" aria-label="Indicadores redox contra o salto da titulação">
  <Passo rotulo="Titulação" valor={tit.rot} indice={it} total={TITULACOES.length} aoMudar={(k) => (it = k)} />
  <div class="quadro" role="group" aria-label={descricao}>
    <div class="eixo-topo" aria-hidden="true">
      <span></span>
      <div class="escala">{#each [0.4, 0.8, 1.2] as t (t)}<span style={`left:${pos(t)}%`}>{fmt(t, 1)} V</span>{/each}</div>
      <span></span>
    </div>
    {#each linhas as l (l.id)}
      <button type="button" class="linha" aria-pressed={sel === l.id} aria-label={`${l.nome}: transição ${fmt(l.e_transicao, 2)} V, ${SIMB[l.ver].slice(2)} do salto`} onclick={() => (sel = l.id)}>
        <span class="nome">{CURTO[l.id]}</span>
        <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true">
          <rect x={pos(salto.antes)} y="0" width={pos(salto.depois) - pos(salto.antes)} height="26" class="salto" />
          <rect x={pos(l.faixa[0])} y="8" width={Math.max(1.2, pos(l.faixa[1]) - pos(l.faixa[0]))} height="10" class={`janela ${l.ver}`} />
        </svg>
        <span class={`ver ${l.ver}`}>{SIMB[l.ver]}</span>
      </button>
    {/each}
    <p class="legenda"><span class="amostra salto-a"></span> salto (E de 99,9 % a 100,1 % do PE) <span class="amostra janela-a"></span> janela do indicador (±0,0296 V)</p>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <div class="grupo" role="group" aria-label="Indicadores específicos">
    <span class="rotulo">Específicos</span>
    {#each INDICADORES_ESPECIFICOS as x (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={aberto === x.id} aria-expanded={aberto === x.id} onclick={() => (aberto = aberto === x.id ? '' : x.id)}>{x.nome}</button>
    {/each}
  </div>
  <p class="cartao" aria-live="polite">{esp ? `${esp.papel} (${esp.fonte}).` : 'Toque num indicador específico: ele responde a uma espécie, não ao E do sistema.'}</p>
</section>

<style>
  .fig { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .quadro { display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; max-width: 46rem; }
  .eixo-topo { display: grid; grid-template-columns: minmax(7.5rem, 11rem) minmax(0, 1fr) 5.5rem; gap: var(--espaco-2); font-size: 12px; font-family: var(--fonte-mono); color: var(--texto-secundario); }
  .escala { position: relative; height: 1.4rem; }
  .escala span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
  .linha { all: unset; display: grid; grid-template-columns: minmax(7.5rem, 11rem) minmax(0, 1fr) 5.5rem; align-items: center; gap: var(--espaco-2); min-height: var(--altura-toque); border-bottom: 1px solid var(--borda); cursor: pointer; font-size: var(--tamanho-rotulo); color: var(--texto); box-sizing: border-box; }
  .linha[aria-pressed='true'] { background: var(--area-suave); outline: 2px solid var(--area); outline-offset: -2px; }
  .linha:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 1px; }
  .nome { padding-left: var(--espaco-2); line-height: 1.15; }
  svg { width: 100%; height: 26px; display: block; }
  .salto { fill: var(--area-suave); stroke: var(--area); stroke-width: 1; vector-effect: non-scaling-stroke; }
  .janela { fill: var(--texto); stroke: var(--superficie); stroke-width: 1; vector-effect: non-scaling-stroke; }
  .janela.parcial { fill: var(--texto-secundario); }
  .janela.fora { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .ver { font-family: var(--fonte-mono); font-size: 12px; white-space: nowrap; }
  .legenda { margin: var(--espaco-2) 0 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .amostra { display: inline-block; width: 1.4rem; height: 0.7rem; }
  .salto-a { background: var(--area-suave); border: 1px solid var(--area); }
  .janela-a { background: var(--texto); }
  .leitura, .cartao { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 7.5em; }
  .cartao { min-height: 4em; color: var(--texto-corpo); }
  .grupo { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-2); }
  .rotulo { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); min-width: 5.5rem; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
</style>
