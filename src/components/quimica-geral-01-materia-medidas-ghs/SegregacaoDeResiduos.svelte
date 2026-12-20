<script lang="ts">
  // SegregacaoDeResiduos.svelte — cena 6: escolha o resíduo e o frasco; o modelo diz se é compatível e por quê.
  // Regras de segregação: [PENDENTE_FONTE] (regra institucional; ABNT NBR 14725). Esquemático.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import { avaliarSegregacaoResiduo } from '../../lib/quimica-geral-01-materia-medidas-ghs';

  let { descricao }: { descricao: string } = $props();
  let a = $state('diclorometano');
  let b = $state('cu-aquoso');
  let frasco = $state('organico-halogenado');
  const r = $derived(avaliarSegregacaoResiduo(a, b, frasco));
  const nomeF = $derived(dados.frascos_residuo.find((f) => f.id === frasco)!.nome);
</script>

<section class="seg" data-area="solidos" aria-label="Segregação de resíduos">
  <div class="grupo" role="group" aria-label="Resíduo 1">
    <span class="tit">Resíduo 1</span>
    {#each dados.reagentes_residuo as x (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={a === x.id} onclick={() => (a = x.id)}>{x.nome}</button>
    {/each}
  </div>
  <div class="grupo" role="group" aria-label="Resíduo 2">
    <span class="tit">Resíduo 2</span>
    {#each dados.reagentes_residuo as x (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={b === x.id} onclick={() => (b = x.id)}>{x.nome}</button>
    {/each}
  </div>
  <div class="grupo" role="group" aria-label="Frasco de destino">
    <span class="tit">Frasco</span>
    {#each dados.frascos_residuo as f (f.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={frasco === f.id} onclick={() => (frasco = f.id)}>{f.nome}</button>
    {/each}
  </div>
  <div class="resultado" class:ok={r.compativel} role="status" aria-live="polite">
    <strong>{r.compativel ? 'Pode ir junto' : 'Não pode'}: frasco "{nomeF}"</strong>
    <span>{r.risco}</span>
    <span class="orient">{r.orientacao}</span>
  </div>
</section>

<style>
  .seg { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .tit { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); min-width: 5rem; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px dashed var(--texto-secundario); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .resultado.ok { border: 2px solid var(--area); background: var(--area-suave); }
  .orient { color: var(--texto-secundario); }
</style>
