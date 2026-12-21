<script lang="ts">
  // CadeiaDeConversao.svelte — cena 5: massa de A → mol de A → mol de B (razão dos coeficientes) → massa de B.
  import { REACOES, equacaoTexto, formulaParaTexto, massaMolarDe } from '../../lib/quimica-geral-02-mol-e-estequiometria';

  let { descricao }: { descricao: string } = $props();
  let id = $state('amonia');
  let massa = $state(28);
  let alvo = $state(0);
  const reacao = $derived(REACOES.find((r) => r.id === id)!);
  const A = $derived(reacao.reagentes[0]);
  const B = $derived(reacao.produtos[Math.min(alvo, reacao.produtos.length - 1)]);
  const MA = $derived(massaMolarDe(A.formula));
  const MB = $derived(massaMolarDe(B.formula));
  const nA = $derived(massa / MA);
  const nB = $derived(nA * B.coef / A.coef);
  const mB = $derived(nB * MB);
  const fmt = (x: number, n = 2) => x.toFixed(n).replace('.', ',');
</script>

<section role="group" class="cad" data-area="solidos" aria-label="Cadeia massa, mol, mol, massa">
  <div class="grupo" role="group" aria-label="Reação">
    {#each REACOES as r (r.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === r.id} onclick={() => { id = r.id; alvo = 0; }}>{r.nome}</button>
    {/each}
  </div>
  <p class="eq">{equacaoTexto(reacao)}</p>
  <div class="grupo" role="group" aria-label={`Massa de ${formulaParaTexto(A.formula)}`}>
    <span class="tit">Massa de {formulaParaTexto(A.formula)}</span>
    {#each [10, 28, 50, 100] as v (v)}
      <button type="button" class="botao botao-secundario" aria-pressed={massa === v} onclick={() => (massa = v)}>{v} g</button>
    {/each}
  </div>
  {#if reacao.produtos.length > 1}
    <div class="grupo" role="group" aria-label="Produto de interesse">
      <span class="tit">Produto</span>
      {#each reacao.produtos as p, i (p.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={alvo === i} onclick={() => (alvo = i)}>{formulaParaTexto(p.formula)}</button>
      {/each}
    </div>
  {/if}
  <ol class="cadeia" aria-label="Etapas do cálculo">
    <li><strong>{fmt(massa, 1)} g</strong><span>{formulaParaTexto(A.formula)}</span></li>
    <li class="seta"><span>÷ {fmt(MA)} g mol⁻¹</span></li>
    <li><strong>{fmt(nA, 3)} mol</strong><span>{formulaParaTexto(A.formula)}</span></li>
    <li class="seta"><span>× {B.coef}/{A.coef}</span></li>
    <li><strong>{fmt(nB, 3)} mol</strong><span>{formulaParaTexto(B.formula)}</span></li>
    <li class="seta"><span>× {fmt(MB)} g mol⁻¹</span></li>
    <li class="fim"><strong>{fmt(mB, 1)} g</strong><span>{formulaParaTexto(B.formula)}</span></li>
  </ol>
  <p class="nota">A razão entre mols vem dos coeficientes da equação; nunca das massas.</p>
</section>

<style>
  .cad { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .tit { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .eq { margin: 0; font-weight: 600; font-size: var(--tamanho-rotulo); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .cadeia { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; margin: 0; padding: 0; list-style: none; }
  .cadeia li { display: grid; justify-items: center; padding: 6px 10px; border: 1px solid var(--texto-secundario); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); }
  .cadeia li.seta { border: 0; color: var(--texto-secundario); }
  .cadeia li.seta::before { content: '→'; }
  .cadeia li.fim { border: 2px solid var(--area); background: var(--area-suave); }
  .nota { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
