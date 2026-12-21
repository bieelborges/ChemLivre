<script lang="ts">
  // BalanceamentoAtomos.svelte — cena 2: ajuste os coeficientes e confira a contagem de átomos dos dois lados.
  import { REACOES, equacaoTexto, formulaParaTexto, verificarBalanceamento } from '../../lib/quimica-geral-02-mol-e-estequiometria';

  let { descricao }: { descricao: string } = $props();
  let id = $state('propano');
  let coefs = $state<number[]>([1, 1, 1, 1]);
  const reacao = $derived(REACOES.find((r) => r.id === id)!);
  const especies = $derived([...reacao.reagentes, ...reacao.produtos]);
  const nR = $derived(reacao.reagentes.length);
  const v = $derived(verificarBalanceamento(
    reacao.reagentes.map((e, i) => ({ formula: e.formula, coef: coefs[i] })),
    reacao.produtos.map((e, i) => ({ formula: e.formula, coef: coefs[nR + i] })),
  ));
  const mudar = (novo: string) => { id = novo; coefs = [1, 1, 1, 1]; };
  const ajustar = (i: number, d: number) => { coefs[i] = Math.min(9, Math.max(1, coefs[i] + d)); };
</script>

<section role="group" class="bal" data-area="solidos" aria-label="Balanceamento por contagem de átomos">
  <div class="grupo" role="group" aria-label="Reação">
    {#each REACOES as r (r.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === r.id} onclick={() => mudar(r.id)}>{r.nome}</button>
    {/each}
  </div>
  <p class="eq">{equacaoTexto(reacao, coefs)}</p>
  <div class="grupo">
    {#each especies as e, i (e.id + i)}
      <div class="coef">
        <span>{formulaParaTexto(e.formula)}</span>
        <button type="button" class="botao botao-secundario" aria-label={`Diminuir o coeficiente de ${formulaParaTexto(e.formula)}`} onclick={() => ajustar(i, -1)}>−</button>
        <strong>{coefs[i]}</strong>
        <button type="button" class="botao botao-secundario" aria-label={`Aumentar o coeficiente de ${formulaParaTexto(e.formula)}`} onclick={() => ajustar(i, 1)}>+</button>
      </div>
    {/each}
  </div>
  <div class="rola"><table>
    <caption>Átomos de cada elemento</caption>
    <thead><tr><th scope="col">Elemento</th><th scope="col">Esquerda</th><th scope="col">Direita</th><th scope="col">Situação</th></tr></thead>
    <tbody>
      {#each Object.entries(v.balancoPorElemento) as [s, b] (s)}
        <tr class:ok={b.esquerda === b.direita}><th scope="row">{s}</th><td>{b.esquerda}</td><td>{b.direita}</td><td>{b.esquerda === b.direita ? '✓ igual' : '✗ diferente'}</td></tr>
      {/each}
    </tbody>
  </table></div>
  <p class="estado" class:ok={v.balanceada} role="status" aria-live="polite">{v.balanceada ? 'Balanceada: nenhum átomo some nem aparece.' : 'Ainda não: a conservação das massas exige o mesmo número de átomos dos dois lados.'}</p>
</section>

<style>
  .bal { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .eq { margin: 0; font-weight: 600; font-size: var(--tamanho-rotulo); }
  .coef { display: flex; align-items: center; gap: 6px; font-size: var(--tamanho-rotulo); padding: 4px 8px; border: 1px solid var(--texto-secundario); border-radius: var(--raio-md); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .rola { max-width: 100%; overflow-x: auto; }
  table { border-collapse: collapse; font-size: var(--tamanho-rotulo); }
  caption { text-align: left; color: var(--texto-secundario); padding-bottom: 4px; }
  th, td { padding: 4px 10px; border-bottom: 1px solid var(--texto-secundario); text-align: left; }
  tr.ok td:last-child { color: var(--area); font-weight: 600; }
  .estado { margin: 0; padding: var(--espaco-2) var(--espaco-3); border: 2px dashed var(--texto-secundario); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); }
  .estado.ok { border: 2px solid var(--area); background: var(--area-suave); }
</style>
