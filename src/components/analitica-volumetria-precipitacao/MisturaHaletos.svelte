<script lang="ts">
  // ============================================================
  // MisturaHaletos.svelte — cena 2 do módulo 6 da Analítica.
  // Duas misturas titulados com AgNO₃ 0,1000 M (50,00 mL; Cl⁻ 0,0800 M com I⁻ ou Br⁻ 0,0500 M): curvas A (I⁻ + Cl⁻) e B (Br⁻ + Cl⁻) da Fig. 13.6
  // (Skoog et al., 8ª ed., p. 361–362) e barras com a fração de cada haleto já precipitada no volume escolhido.
  // Química: curvaMisturaDoisHaletos e fracoesPrecipitadas (balanço de massa exato). O modelo ignora a coprecipitação (Cap. 12, p. 324–326).
  // Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { MISTURA, sal, curvaMisturaDoisHaletos, volumesDeLeitura, pAgEmVolume, fracoesPrecipitadas, alturaDoSalto, fmt, cientifico } from '../../lib/analitica-volumetria-precipitacao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPAg from './CurvaPAg.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const PARES = [
    { id: 'I', rotulo: 'I⁻ + Cl⁻ (curva A)', x: 'AgI', cx: MISTURA.cI, nome: 'I⁻' },
    { id: 'Br', rotulo: 'Br⁻ + Cl⁻ (curva B)', x: 'AgBr', cx: MISTURA.cBr, nome: 'Br⁻' },
  ];
  let par = $state(0);
  let iV = $state(0);

  const kCl = sal('AgCl').ksp;
  const modeloA = [{ c: MISTURA.cI, ksp: sal('AgI').ksp }, { c: MISTURA.cCl, ksp: kCl }];
  const modeloB = [{ c: MISTURA.cBr, ksp: sal('AgBr').ksp }, { c: MISTURA.cCl, ksp: kCl }];
  const A = curvaMisturaDoisHaletos(MISTURA.cI, sal('AgI').ksp, MISTURA.cCl, kCl, MISTURA.vInicial, MISTURA.cAg);
  const B = curvaMisturaDoisHaletos(MISTURA.cBr, sal('AgBr').ksp, MISTURA.cCl, kCl, MISTURA.vInicial, MISTURA.cAg);
  const volumes = volumesDeLeitura([A.vEq1, A.vEq2], 1.25 * A.vEq2);
  const vIdx = $derived(Math.min(iV, volumes.length - 1));
  const v = $derived(volumes[vIdx]);
  const atual = $derived(par === 0 ? modeloA : modeloB);
  const pA = $derived(pAgEmVolume(modeloA, MISTURA.vInicial, MISTURA.cAg, v));
  const pB = $derived(pAgEmVolume(modeloB, MISTURA.vInicial, MISTURA.cAg, v));
  const fr = $derived(fracoesPrecipitadas(atual, MISTURA.vInicial, MISTURA.cAg, v));
  const saltoA = alturaDoSalto(modeloA, MISTURA.vInicial, MISTURA.cAg, A.vEq1, 0.02);
  const saltoB = alturaDoSalto(modeloB, MISTURA.vInicial, MISTURA.cAg, B.vEq1, 0.02);
  const razao = $derived(sal(PARES[par].x).ksp / kCl);

  const series = $derived([
    { id: 'A', rotulo: 'A: I⁻ + Cl⁻ (traço cheio)', pontos: A.pontos.map((p) => ({ x: p.v, y: p.pAg })), marca: { x: v, y: pA }, traco: 'cheio' as const },
    { id: 'B', rotulo: 'B: Br⁻ + Cl⁻ (tracejado)', pontos: B.pontos.map((p) => ({ x: p.v, y: p.pAg })), marca: { x: v, y: pB }, traco: 'tracejado' as const },
  ]);
  const pct = (f: number) => (f >= 0.99995 ? '100 %' : f < 0.00005 ? '0 %' : `${fmt(f * 100, f > 0.999 || f < 0.01 ? 3 : 1)} %`);
  const leitura = $derived(
    `Com ${fmt(v, 2)} mL de AgNO₃: pAg = ${fmt(pA, 2)} na mistura com I⁻ e ${fmt(pB, 2)} na mistura com Br⁻. ` +
      `Na mistura escolhida, ${PARES[par].nome} precipitado: ${pct(fr[0])}; Cl⁻ precipitado: ${pct(fr[1])}. ` +
      `Kps(${PARES[par].x}) ÷ Kps(AgCl) = ${cientifico(razao, 2)}. Altura do 1º salto (±2 % de V): I⁻ ${fmt(saltoA, 1)} e Br⁻ ${fmt(saltoB, 1)} unidades de pAg.`
  );
</script>

<section class="mis" data-area="solidos" aria-label="Misturas de haletos">
  <div class="botoes" role="group" aria-label="Mistura mostrada nas barras">
    {#each PARES as p, i (p.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={par === i} onclick={() => (par = i)}>{p.rotulo}</button>
    {/each}
  </div>
  <div class="controles"><Passo rotulo="Volume de AgNO₃" valor={`${fmt(v, 2)} mL`} indice={vIdx} total={volumes.length} aoMudar={(i) => (iV = i)} /></div>

  <CurvaPAg {series} xMax={1.25 * A.vEq2} veqs={[A.vEq1, A.vEq2]} yRotuloEixo="pAg" descricao={`${descricao} Agora: ${leitura}`} />

  <div class="barras" role="img" aria-label={`Fração precipitada: ${PARES[par].nome} ${pct(fr[0])}; Cl⁻ ${pct(fr[1])}`}>
    {#each [PARES[par].nome, 'Cl⁻'] as nome, k (nome)}
      <div class="linha">
        <span class="nome">{nome}</span>
        <span class="trilho"><span class={`cheio c${k}`} style={`width: ${Math.max(0, Math.min(1, fr[k])) * 100}%`}></span></span>
        <span class="valor">{pct(fr[k])}</span>
      </div>
    {/each}
  </div>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Curvas de balanço de massa exato (Kps do Apêndice 2 do Skoog, p. A-7 e A-8; dados da Fig. 13.6, p. 361). O modelo não inclui coprecipitação: o quanto ela arredonda o 1º degrau não está nos textos locais [PENDENTE_FONTE].</p>
</section>

<style>
  .mis { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .controles { max-width: 34rem; }
  .barras { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .linha { display: grid; grid-template-columns: 3.5rem minmax(0, 1fr) 6rem; align-items: center; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); }
  .trilho { display: block; height: 14px; border: 1px solid var(--texto-secundario); background: var(--superficie); }
  .cheio { display: block; height: 100%; }
  .cheio.c0 { background: var(--area); }
  .cheio.c1 { background: var(--texto-secundario); }
  .valor { font-family: var(--fonte-mono); text-align: right; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 5em; }
  .rodape { color: var(--texto-secundario); }
</style>
