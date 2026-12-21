<script lang="ts">
  // Cena 5: cátions × ânions; cada célula aplica as regras de solubilidade (Brady, vol. 1, p. 194–195).
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import { equacaoPrecipitacao, formulaSal, ion, solubilidade } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao }: { descricao: string } = $props();
  const cations = ['Na+', 'NH4+', 'Ag+', 'Pb2+', 'Ba2+', 'Ca2+', 'Cu2+', 'Fe3+'];
  const anions = ['NO3-', 'Cl-', 'I-', 'SO42-', 'OH-', 'CO32-', 'PO43-'];
  let sel = $state<[string, string]>(['Ag+', 'Cl-']);
  const sinal = { soluvel: 'S', pouco: 'P', insoluvel: 'I' } as const;
  const nome = { soluvel: 'solúvel', pouco: 'pouco solúvel', insoluvel: 'insolúvel' } as const;
  const r = $derived(solubilidade(sel[0], sel[1]));
  const regra = $derived(dados.regras_solubilidade.find((x) => x.n === r.regra)!);
</script>

<section role="group" class="mat" data-area="solidos" aria-label="Matriz de solubilidade em água">
  <div class="rolagem">
    <table>
      <caption>S = solúvel · P = pouco solúvel · I = insolúvel (forma precipitado)</caption>
      <thead>
        <tr><th scope="col"><span class="vh">Cátion e ânion</span></th>{#each anions as a (a)}<th scope="col">{ion(a).texto}</th>{/each}</tr>
      </thead>
      <tbody>
        {#each cations as c (c)}
          <tr>
            <th scope="row">{ion(c).texto}</th>
            {#each anions as a (a)}
              {@const s = solubilidade(c, a).classe}
              <td>
                <button type="button" class={`cel ${s}`} aria-pressed={sel[0] === c && sel[1] === a} aria-label={`${formulaSal(c, a).texto}: ${nome[s]}`} onclick={() => (sel = [c, a])}>{sinal[s]}</button>
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <div class="resultado" role="status" aria-live="polite">
    <strong>{formulaSal(sel[0], sel[1]).texto}: {nome[r.classe]} em água.</strong>
    <span>Regra {r.regra} — {regra.texto} ({regra.fonte}).</span>
    {#if r.classe === 'insoluvel'}<span>Equação iônica líquida: {equacaoPrecipitacao(sel[0], sel[1])}</span>{/if}
  </div>
</section>

<style>
  .mat { display: grid; gap: var(--espaco-3); min-width: 0; }
  .rolagem { overflow-x: auto; }
  table { border-collapse: collapse; font-size: var(--tamanho-rotulo); }
  caption { text-align: left; color: var(--texto-secundario); padding-bottom: 4px; }
  th, td { padding: 2px; text-align: center; }
  .vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .cel { min-width: 44px; min-height: 44px; border: 2px solid var(--texto-secundario); border-radius: var(--raio-md); background: transparent; font: inherit; font-weight: 700; color: inherit; cursor: pointer; }
  .cel.insoluvel { background: var(--area); color: var(--fundo, #fff); border-color: var(--area); }
  .cel.pouco { background: var(--area-suave); border-color: var(--area); border-style: dashed; }
  .cel[aria-pressed='true'] { outline: 3px solid var(--destaque); outline-offset: 1px; }
  .cel:focus-visible { outline: var(--contorno-foco, 3px) solid var(--destaque); outline-offset: 2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
