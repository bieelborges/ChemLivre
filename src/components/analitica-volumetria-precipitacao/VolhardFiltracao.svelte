<script lang="ts">
  // ============================================================
  // VolhardFiltracao.svelte — cena 5 do módulo 6 da Analítica (método de Volhard).
  // Esquerda: Kps de AgCl, AgSCN, AgBr e AgI em escala logarítmica (Skoog et al., 8ª ed., Apêndice 2, p. A-7 e A-8): só o AgCl é MAIS solúvel que o AgSCN
  // e perde Ag⁺ para o SCN⁻ (p. 366). Direita: dosagem de 3,000 mmol de Cl⁻ com 5,000 mmol de Ag⁺ em 100 mL no fim, filtrando ou não o AgCl, para o Fe³⁺ escolhido.
  // Química: volhardCloreto (balanço de massa e equilíbrio na viragem; cálculo nosso, o livro só descreve o efeito, p. 366) e scnNaViragem (Recuadro 13.3, p. 365).
  // Valores 3,000 / 5,000 mmol e 100 mL: exemplo nosso. Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { SAIS, sal, volhardCloreto, constanteDeTroca, scnNaViragem, VOLHARD, fmt, cientifico } from '../../lib/analitica-volumetria-precipitacao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const FERROS = [0.002, 0.01, 0.036, 0.2];
  let iFe = $state(1);
  let filtrar = $state(false);
  const fe = $derived(FERROS[iFe]);
  const N_CL = 3;
  const N_AG = 5;
  const V_FIM = 100;
  const r = $derived(volhardCloreto(N_CL, N_AG, V_FIM, fe, filtrar));
  const ideal = N_AG - N_CL;
  const K = constanteDeTroca();

  const ORDEM = ['AgCl', 'AgSCN', 'AgBr', 'AgI'];
  const barras = ORDEM.map((id) => ({ ...sal(id), pk: -Math.log10(sal(id).ksp) }));
  const X = escala(8, 18, 0, 1);
  const lim = sal('AgSCN').ksp;
  const scn = $derived(scnNaViragem(fe, VOLHARD.fescn_detectavel_M, VOLHARD.kf_fescn));
  const leitura = $derived(
    `${filtrar ? 'AgCl filtrado' : 'AgCl no frasco'}, Fe³⁺ ${fmt(fe, fe < 0.01 ? 3 : 2)} M: o SCN⁻ da viragem é ${cientifico(scn, 2)} M. ` +
      `Gasto de KSCN: ${fmt(r.scnGastoMmol, 3)} mmol (o ideal seria ${fmt(ideal, 3)}). Cl⁻ calculado: ${fmt(r.nClCalculadoMmol, 3)} mmol em vez de ${fmt(N_CL, 3)}, erro de ${fmt(r.erroPct, 2)} %. ` +
      (filtrar ? 'Sem AgCl no frasco, o SCN⁻ só encontra Ag⁺ dissolvido.' : `No equilíbrio, [Cl⁻] sobe a ${cientifico(r.clDissolvido, 2)} M e o SCN⁻ extra deixa o cloreto calculado baixo.`)
  );
</script>

<section class="vol" data-area="solidos" aria-label="Volhard: filtrar ou não o AgCl">
  <div class="topo">
    <div class="botoes" role="group" aria-label="AgCl filtrado ou não">
      <button type="button" class="botao botao-secundario" aria-pressed={!filtrar} onclick={() => (filtrar = false)}>Sem filtrar</button>
      <button type="button" class="botao botao-secundario" aria-pressed={filtrar} onclick={() => (filtrar = true)}>Filtrar o AgCl</button>
    </div>
    <div class="controles"><Passo rotulo="Fe³⁺ no frasco" valor={`${fmt(fe, fe < 0.01 ? 3 : 2)} M`} indice={iFe} total={FERROS.length} aoMudar={(i) => (iFe = i)} /></div>
  </div>

  <div class="duas" role="group" aria-label={`${descricao} Agora: ${leitura}`}>
    <div class="kps">
      <p class="titulo">Kps (comprimento = pKps; maior = menos solúvel)</p>
      {#each barras as b (b.id)}
        <div class="linha">
          <span class="nome">{b.rotulo}</span>
          <span class="trilho"><span class={`cheio ${b.ksp > lim ? 'mais' : ''}`} style={`width: ${X(b.pk) * 100}%`}></span><span class="marca-scn" style={`left: ${X(-Math.log10(lim)) * 100}%`}></span></span>
          <span class="valor">{cientifico(b.ksp, 2)}</span>
        </div>
      {/each}
      <p class="nota">Linha vertical: pKps do AgSCN. Barras que passam dela (AgBr, AgI) são menos solúveis e não cedem Ag⁺ ao SCN⁻. O AgCl é {fmt(K, 0)} vezes mais "solúvel" em Kps e cede.</p>
    </div>
    <div class="res">
      <p class="titulo">Resultado no equilíbrio da viragem</p>
      <div class="linha"><span class="nome">KSCN gasto</span><span class="trilho"><span class="cheio" style={`width: ${(r.scnGastoMmol / 2.1) * 100}%`}></span><span class="marca-scn" style={`left: ${(ideal / 2.1) * 100}%`}></span></span><span class="valor">{fmt(r.scnGastoMmol, 3)}</span></div>
      <div class="linha"><span class="nome">Cl⁻ achado</span><span class="trilho"><span class="cheio c2" style={`width: ${(r.nClCalculadoMmol / 3.1) * 100}%`}></span><span class="marca-scn" style={`left: ${(N_CL / 3.1) * 100}%`}></span></span><span class="valor">{fmt(r.nClCalculadoMmol, 3)}</span></div>
      <p class="nota">Linhas verticais: o valor correto (2,000 mmol de SCN⁻ e 3,000 mmol de Cl⁻). Erro: <strong>{fmt(r.erroPct, 2)} %</strong>.</p>
    </div>
  </div>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Cálculo nosso com Kps do Skoog e a conta do Recuadro 13.3 (p. 365); o livro só afirma que, sem filtrar, o resultado sai baixo (p. 366). Em tempo real a conversão continua e a cor desbota. 3,000 mmol de Cl⁻, 5,000 mmol de Ag⁺ e 100 mL são exemplo nosso.</p>
</section>

<style>
  .vol { display: grid; gap: var(--espaco-3); min-width: 0; }
  .topo { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .duas { display: grid; gap: var(--espaco-4); grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 760px) { .duas { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .titulo { margin: 0 0 var(--espaco-2); font-weight: 700; font-size: var(--tamanho-rotulo); }
  .linha { display: grid; grid-template-columns: 5rem minmax(0, 1fr) 5.5rem; align-items: center; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); margin-bottom: var(--espaco-2); }
  .trilho { position: relative; display: block; height: 16px; border: 1px solid var(--texto-secundario); background: var(--superficie); }
  .cheio { display: block; height: 100%; background: var(--texto-secundario); }
  .cheio.mais { background: var(--area); }
  .cheio.c2 { background: var(--area); }
  .marca-scn { position: absolute; top: -4px; bottom: -4px; width: 0; border-left: 2px dashed var(--texto); }
  .valor { font-family: var(--fonte-mono); text-align: right; }
  .nota, .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 6em; }
  .rodape { color: var(--texto-secundario); }
</style>
