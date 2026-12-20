<script lang="ts">
  // Cenas 4 e 5: molecular → iônica completa → iônica líquida, para reações filtradas por tipo.
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import { ion } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao, tipos }: { descricao: string; tipos: string[] } = $props();
  const lista = $derived(dados.reacoes.filter((r) => tipos.includes(r.tipo)));
  let escolhida = $state<string | null>(null);
  let passo = $state(1);
  const reacao = $derived(lista.find((r) => r.id === escolhida) ?? lista[0]);
  const passos = ['Molecular', 'Iônica completa', 'Iônica líquida'];
  const liquida = $derived(
    reacao.liquida.reagentes.map((r) => (r.coef > 1 ? r.coef + ' ' : '') + (ion(r.id).texto) + '(aq)').join(' + ') + ' → ' +
    reacao.liquida.produtos.map((p) => (p.coef > 1 ? p.coef + ' ' : '') + (dados.especies_neutras.find((e) => e.id === p.id)?.texto ?? p.id) + '(' + p.estado + ')').join(' + '),
  );
  const texto = $derived(passo === 1 ? reacao.molecular : passo === 2 ? reacao.ionica_completa : liquida);
</script>

<section class="eq" data-area="solidos" aria-label="Equação molecular, iônica completa e iônica líquida">
  <div class="grupo" role="group" aria-label="Reação">
    {#each lista as r (r.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={reacao.id === r.id} onclick={() => (escolhida = r.id)}>{r.nome}</button>
    {/each}
  </div>
  <div class="grupo" role="group" aria-label="Passo">
    {#each passos as p, i (p)}
      <button type="button" class="botao botao-secundario" aria-pressed={passo === i + 1} onclick={() => (passo = i + 1)}>{i + 1}. {p}</button>
    {/each}
  </div>
  <p class="equacao" role="status" aria-live="polite">{texto}</p>
  <p class="nota">
    {#if passo === 1}Os compostos iônicos solúveis aparecem inteiros, como se fossem moléculas.
    {:else if passo === 2}Eletrólitos fortes dissolvidos viram íons; sólido, gás e água ficam como fórmula.
    {:else}Cortando o que aparece igual nos dois lados, sobram só os íons que mudam. Espectadores cortados: {reacao.espectadores.map((e) => ion(e).texto).join(', ')}.{/if}
    {#if reacao.nota}<br />{reacao.nota}{/if}
  </p>
</section>

<style>
  .eq { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .equacao { margin: 0; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-weight: 600; overflow-wrap: anywhere; }
  .nota { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
