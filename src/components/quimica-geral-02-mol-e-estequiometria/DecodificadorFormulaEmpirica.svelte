<script lang="ts">
  // DecodificadorFormulaEmpirica.svelte — cena 4: % em massa → mols → razão → inteiros → fórmula molecular, um passo por vez.
  import dados from '../../data/quimica-geral-02-mol-e-estequiometria.json';
  import { MASSAS_ATOMICAS, calcularMassaMolar, determinarFormulaEmpiricaEMolecular, formulaParaTexto } from '../../lib/quimica-geral-02-mol-e-estequiometria';

  let { descricao }: { descricao: string } = $props();
  let id = $state('acido-butirico');
  let passo = $state(1);
  const c = $derived(dados.compostos_analise_elementar.find((x) => x.id === id)!);
  const pct = $derived(calcularMassaMolar(c.molecular).composicaoPercentual);
  const Mmol = $derived(calcularMassaMolar(c.molecular).massaMolar_g_mol);
  const r = $derived(determinarFormulaEmpiricaEMolecular(pct, MASSAS_ATOMICAS, Mmol));
  const els = $derived(Object.keys(pct));
  const fmt = (x: number, n = 2) => x.toFixed(n).replace('.', ',');
  const NOMES = ['', 'Porcentagem em massa', 'Mols em 100 g', 'Dividir pelo menor', 'Fórmula empírica', 'Fórmula molecular'];
</script>

<section role="group" class="dec" data-area="solidos" aria-label="Da análise elementar à fórmula molecular">
  <div class="grupo" role="group" aria-label="Composto">
    {#each dados.compostos_analise_elementar as x (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === x.id} onclick={() => { id = x.id; passo = 1; }}>{x.nome}</button>
    {/each}
  </div>
  <ol class="trilho" aria-label="Passos">
    {#each [1, 2, 3, 4, 5] as n (n)}
      <li><button type="button" class="botao botao-secundario" aria-current={passo === n ? 'step' : undefined} aria-pressed={passo === n} onclick={() => (passo = n)}>{n}. {NOMES[n]}</button></li>
    {/each}
  </ol>
  <div class="rola"><table>
    <caption>{NOMES[passo]}</caption>
    <thead><tr><th scope="col">Elemento</th><th scope="col">Valor</th></tr></thead>
    <tbody>
      {#each els as s (s)}
        <tr>
          <th scope="row">{s}</th>
          <td>
            {#if passo === 1}{fmt(pct[s])} %
            {:else if passo === 2}{fmt(r.mols[s], 3)} mol
            {:else if passo === 3}{fmt(r.razoesBrutas[s])} {r.multiplicadorInteiro > 1 ? `→ × ${r.multiplicadorInteiro} = ${r.formulaEmpirica[s]}` : ''}
            {:else if passo === 4}{r.formulaEmpirica[s]}
            {:else}{r.formulaMolecular![s]}{/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table></div>
  <p class="resultado" role="status" aria-live="polite">
    {#if passo <= 3}Os mols relativos dão a proporção entre os átomos, não a quantidade deles.
    {:else if passo === 4}Fórmula empírica: <strong>{formulaParaTexto(r.formulaEmpirica)}</strong> (M = {fmt(r.massaMolarEmpirica)} g mol⁻¹).
    {:else}Massa molar medida {fmt(Mmol)} ÷ {fmt(r.massaMolarEmpirica)} = {r.fatorMolecular}: fórmula molecular <strong>{formulaParaTexto(r.formulaMolecular!)}</strong>.{/if}
  </p>
</section>

<style>
  .dec { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo, .trilho { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; margin: 0; padding: 0; list-style: none; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .rola { max-width: 100%; overflow-x: auto; }
  table { border-collapse: collapse; font-size: var(--tamanho-rotulo); }
  caption { text-align: left; color: var(--texto-secundario); padding-bottom: 4px; }
  th, td { padding: 4px 12px; border-bottom: 1px solid var(--texto-secundario); text-align: left; }
  .resultado { margin: 0; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
