<script lang="ts">
  // Cena 3: preparo por diluição — os mols de soluto na pipeta e no balão são os mesmos.
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import { resolverDiluicao } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao }: { descricao: string } = $props();
  let cFinal = $state(0.15);
  let vFinal = $state(250);
  const fmt = (x: number, c = 1) => x.toFixed(c).replace('.', ',');
  const r = $derived(resolverDiluicao({ c1: dados.diluicao.estoque_mol_L, c2: cFinal, v2_mL: vFinal }));
  const mols = $derived((r.c1 * r.v1_mL) / 1000);
  const nivelPipeta = $derived(70 * (r.v1_mL / vFinal) ** 0.5 + 6);
</script>

<section class="bal" data-area="solidos" aria-label="Diluição em balão volumétrico">
  <p class="dado">Estoque: {fmt(dados.diluicao.estoque_mol_L, 2)} mol L⁻¹.</p>
  <div class="grupo" role="group" aria-label="Concentração final">
    <span class="tit">Concentração final</span>
    {#each dados.diluicao.concentracoes_finais_mol_L as c (c)}
      <button type="button" class="botao botao-secundario" aria-pressed={cFinal === c} onclick={() => (cFinal = c)}>{fmt(c, 3)} mol L⁻¹</button>
    {/each}
  </div>
  <div class="grupo" role="group" aria-label="Volume do balão">
    <span class="tit">Balão</span>
    {#each dados.diluicao.volumes_finais_mL as v (v)}
      <button type="button" class="botao botao-secundario" aria-pressed={vFinal === v} onclick={() => (vFinal = v)}>{v} mL</button>
    {/each}
  </div>
  <svg viewBox="0 0 300 150" role="img" aria-label={`Pipeta com ${fmt(r.v1_mL, 2)} mililitros de estoque e balão de ${vFinal} mililitros completado com solvente`}>
    <rect x="30" y="12" width="22" height="120" rx="5" fill="none" stroke="var(--area)" stroke-width="2.5" />
    <rect x="32" y={132 - nivelPipeta} width="18" height={nivelPipeta} fill="var(--area)" />
    <text x="41" y="146" text-anchor="middle" font-size="10" fill="currentColor">pipeta</text>
    <path d="M80 70 h40" stroke="var(--texto-secundario)" stroke-width="2.5" marker-end="url(#seta)" />
    <defs><marker id="seta" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="var(--texto-secundario)" /></marker></defs>
    <path d="M190 14 h20 v38 l36 70 a8 8 0 0 1 -7 12 h-78 a8 8 0 0 1 -7 -12 l36 -70 z" fill="var(--area-suave)" stroke="var(--area)" stroke-width="2.5" />
    <line x1="186" y1="34" x2="214" y2="34" stroke="var(--texto-secundario)" stroke-width="2" stroke-dasharray="3 2" />
    <text x="222" y="38" font-size="10" fill="currentColor">menisco</text>
    <text x="200" y="146" text-anchor="middle" font-size="10" fill="currentColor">balão</text>
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    <strong>Pipetar {fmt(r.v1_mL, 2)} mL do estoque e completar até {vFinal} mL.</strong>
    <span>Solvente acrescentado: cerca de {fmt(r.volumeSolventeAdicionado_mL, 1)} mL (fator de diluição {fmt(r.fatorDiluicao, 1)}). Soluto na pipeta e no balão: {fmt(mols * 1000, 2)} mmol, o mesmo nos dois: C₁V₁ = C₂V₂.</span>
  </div>
</section>

<style>
  .bal { display: grid; gap: var(--espaco-3); min-width: 0; }
  .dado { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .tit { font-size: var(--tamanho-rotulo); font-weight: 600; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 100%; max-width: 24rem; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
