<script lang="ts">
  // ComparadorUmMol.svelte — cena 3: 1 mol de cada substância; mesmo número de entidades, massa e volume diferentes.
  import dados from '../../data/quimica-geral-02-mol-e-estequiometria.json';
  import { AVOGADRO, formulaParaTexto, umMol } from '../../lib/quimica-geral-02-mol-e-estequiometria';

  let { descricao }: { descricao: string } = $props();
  let sel = $state('agua');
  const itens = dados.escalas_de_mol.map((e) => ({ ...e, ...umMol(e.id) }));
  const atual = $derived(itens.find((i) => i.id === sel)!);
  const lado = (v: number) => 14 * Math.cbrt(v); // aresta do cubo em px, proporcional ao volume real
  const fmt = (x: number, c = 1) => x.toFixed(c).replace('.', ',');
  const na = (AVOGADRO / 1e23).toFixed(5).replace('.', ',');
</script>

<section role="group" class="um" data-area="solidos" aria-label="Um mol de cinco substâncias">
  <p class="na">Em cada cubo: 1,00 mol = {na} × 10²³ entidades (N<sub>A</sub>).</p>
  <div class="cubos">
    {#each itens as i (i.id)}
      <button type="button" class="cubo" aria-pressed={sel === i.id} onclick={() => (sel = i.id)} aria-label={`${i.nome}: 1 mol, ${fmt(i.massa_g)} gramas, ${fmt(i.volume_cm3)} centímetros cúbicos`}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <rect x={10} y={90 - lado(i.volume_cm3)} width={lado(i.volume_cm3)} height={lado(i.volume_cm3)} fill="var(--area-suave)" stroke="var(--area)" stroke-width="2.5" />
        </svg>
        <span class="nome">{i.nome}</span>
        <span>{formulaParaTexto(i.formula)}</span>
      </button>
    {/each}
  </div>
  <div class="resultado" role="status" aria-live="polite">
    <strong>{atual.nome}: {fmt(atual.massa_g, 2)} g · {fmt(atual.volume_cm3)} cm³</strong>
    <span>Densidade usada: {fmt(atual.densidade_g_cm3, 2)} g cm⁻³. Os cubos têm aresta proporcional ao volume ocupado por 1 mol.</span>
  </div>
</section>

<style>
  .um { display: grid; gap: var(--espaco-3); min-width: 0; }
  .na { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .cubos { display: grid; grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr)); gap: var(--espaco-2); }
  .cubo { display: grid; justify-items: center; gap: 2px; padding: var(--espaco-2); background: transparent; border: 1px solid var(--texto-secundario); border-radius: var(--raio-md); font: inherit; font-size: var(--tamanho-rotulo); color: inherit; cursor: pointer; min-height: 44px; }
  .cubo[aria-pressed='true'] { outline: 2px solid var(--area); outline-offset: 1px; background: var(--area-suave); }
  .cubo:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .nome { font-weight: 600; }
  svg { width: 100%; max-width: 6rem; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
