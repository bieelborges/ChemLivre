<script lang="ts">
  // RendimentoReal.svelte — cena 6: pureza do reagente e perdas; N₂ + 3 H₂ → 2 NH₃ com H₂ em excesso.
  import { REACOES, formulaParaTexto, massaMolarDe, resolverEstequiometriaLimitante } from '../../lib/quimica-geral-02-mol-e-estequiometria';

  let { descricao }: { descricao: string } = $props();
  const reacao = REACOES.find((r) => r.id === 'amonia')!;
  const [N2, H2] = reacao.reagentes;
  const NH3 = reacao.produtos[0];
  let pureza = $state(100);
  let real = $state(80);
  const MASSA_AMOSTRA = 28.0;
  const res = $derived(resolverEstequiometriaLimitante(
    [{ id: N2.id, coef: N2.coef, massa_g: MASSA_AMOSTRA * pureza / 100, massaMolar: massaMolarDe(N2.formula) },
     { id: H2.id, coef: H2.coef, massa_g: 100, massaMolar: massaMolarDe(H2.formula) }],
    [{ id: NH3.id, coef: NH3.coef, massaMolar: massaMolarDe(NH3.formula) }],
  ));
  const obtido = $derived(res.rendimentoTeorico_g * real / 100);
  const ideal = $derived(res.rendimentoTeorico_g * 100 / pureza);
  const fmt = (x: number) => x.toFixed(1).replace('.', ',');
</script>

<section role="group" class="rend" data-area="solidos" aria-label="Rendimento percentual e pureza">
  <p class="dado">Amostra de {fmt(MASSA_AMOSTRA)} g de N₂ com excesso de H₂.</p>
  <div class="grupo" role="group" aria-label="Pureza do N₂">
    <span class="tit">Pureza do reagente</span>
    {#each [100, 95, 90] as v (v)}
      <button type="button" class="botao botao-secundario" aria-pressed={pureza === v} onclick={() => (pureza = v)}>{v} %</button>
    {/each}
  </div>
  <div class="grupo" role="group" aria-label="Rendimento da reação">
    <span class="tit">Rendimento da reação</span>
    {#each [100, 90, 80, 60] as v (v)}
      <button type="button" class="botao botao-secundario" aria-pressed={real === v} onclick={() => (real = v)}>{v} %</button>
    {/each}
  </div>
  <div class="barras" aria-label={`NH₃ ideal ${fmt(ideal)} g, teórico ${fmt(res.rendimentoTeorico_g)} g, obtido ${fmt(obtido)} g`}>
    <div class="b"><span>Se tudo fosse N₂ puro: {fmt(ideal)} g de NH₃</span><i style="width:100%"></i></div>
    <div class="b"><span>Teórico com a pureza dada: {fmt(res.rendimentoTeorico_g)} g</span><i class="m" style={`width:${pureza}%`}></i></div>
    <div class="b"><span>Obtido: {fmt(obtido)} g</span><i class="r" style={`width:${pureza * real / 100}%`}></i></div>
  </div>
  <p class="resultado" role="status" aria-live="polite">Rendimento percentual = obtido ÷ teórico × 100 = {fmt(obtido / res.rendimentoTeorico_g * 100)} %. Só {fmt(obtido / ideal * 100)} % do que o rótulo prometia chega ao frasco.</p>
</section>

<style>
  .rend { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .tit { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); min-width: 9rem; }
  .dado { margin: 0; font-size: var(--tamanho-rotulo); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .barras { display: grid; gap: var(--espaco-2); }
  .b { display: grid; gap: 2px; font-size: var(--tamanho-rotulo); }
  .b i { display: block; height: 14px; background: var(--texto-secundario); opacity: 0.5; border-radius: 3px; transition: width 0.3s; }
  .b i.m { opacity: 0.8; }
  .b i.r { background: var(--area); opacity: 1; }
  .resultado { margin: 0; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  @media (prefers-reduced-motion: reduce) { .b i { transition: none; } }
</style>
