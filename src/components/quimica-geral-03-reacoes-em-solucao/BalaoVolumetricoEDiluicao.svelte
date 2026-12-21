<script lang="ts">
  // Cena 3: preparo por diluição — os mols de soluto na pipeta e no balão são os mesmos.
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { resolverDiluicao } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao }: { descricao: string } = $props();
  let cFinal = $state(0.15);
  let vFinal = $state(250);
  const fmt = (x: number, c = 1) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const r = $derived(resolverDiluicao({ c1: dados.diluicao.estoque_mol_L, c2: cFinal, v2_mL: vFinal }));
  const mols = $derived((r.c1 * r.v1_mL) / 1000);
  const ESC: Record<number, number> = { 100: 0.7, 250: 0.85, 500: 1 };
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const nivelPipeta = $derived(70 * (r.v1_mL / vFinal) ** 0.5 + 6);
</script>

<section role="group" class="bal" data-area="solidos" aria-label="Diluição em balão volumétrico">
  <svg viewBox="0 0 340 250" width="100%" role="group" aria-label={descricao} class="fig">
    <text x="6" y="14" class="rot">rótulo do balão: concentração final</text>
    {#each dados.diluicao.concentracoes_finais_mol_L as c, k (c)}
      <FichaSvg x={6 + k * 76} y={20} w={72} h={28} rotulo={`${fmt(c, 2)} mol L⁻¹`} fonte={9.5} ativa={cFinal === c} onescolher={() => (cFinal = c)} />
    {/each}
    <rect x="30" y="70" width="22" height="120" rx="5" class="vidro-a" />
    <rect x="32" y={190 - nivelPipeta} width="18" height={nivelPipeta} class="cheio" />
    <text x="41" y="204" text-anchor="middle" class="rot">pipeta</text>
    <text x="41" y="216" text-anchor="middle" class="rot forte">{fmt(r.v1_mL, 2)} mL</text>
    <path d="M62 130 h26" class="seta" marker-end="url(#seta-bal)" />
    <defs><marker id="seta-bal" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="ponta" /></marker></defs>
    {#each dados.diluicao.volumes_finais_mL as vol, k (vol)}
      {@const cx = 130 + k * 72}
      {@const s = ESC[vol] ?? 1}
      <g transform={`translate(${cx} 196) scale(${s}) translate(-30 -118)`} class:marcado={vFinal === vol}>
        <path d="M20 0 h20 v40 l26 66 a8 8 0 0 1 -7 12 h-58 a8 8 0 0 1 -7 -12 l26 -66 z" class="balao" />
        <line x1="16" y1="20" x2="44" y2="20" class="traco" />
      </g>
      <text x={cx} y="210" text-anchor="middle" class="rot forte">{vol} mL</text>
      <rect x={cx - 34} y={196 - 120 * s} width="68" height={120 * s + 20} class="toque" role="button" tabindex="0" aria-label={`Balão de ${vol} mL`} aria-pressed={vFinal === vol} onclick={() => (vFinal = vol)} onkeydown={(ev) => ativar(ev, () => (vFinal = vol))} />
    {/each}
    <text x="6" y="240" class="rot">estoque: {fmt(dados.diluicao.estoque_mol_L, 2)} mol L⁻¹ · toque no balão que vai usar; traço = aferição</text>
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    <strong>Pipetar {fmt(r.v1_mL, 2)} mL do estoque e completar até {vFinal} mL.</strong>
    <span>Solvente acrescentado: cerca de {fmt(r.volumeSolventeAdicionado_mL, 1)} mL (fator de diluição {fmt(r.fatorDiluicao, 1)}). Soluto na pipeta e no balão: {fmt(mols * 1000, 2)} mmol, o mesmo nos dois: C₁V₁ = C₂V₂.</span>
  </div>
</section>

<style>
  .bal { display: grid; gap: var(--espaco-3); min-width: 0; }
  .dado { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .fig { max-width: 36rem; height: auto; }
  .vidro-a { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .cheio { fill: var(--area); }
  .seta { stroke: var(--texto-secundario); stroke-width: 2.5; }
  .ponta { fill: var(--texto-secundario); }
  .balao { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-width: 2; }
  .marcado .balao { stroke: var(--area); stroke-width: 3.5; }
  .traco { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 3 2; }
  .rot { font-size: 9px; fill: var(--texto-secundario); }
  .forte { font-weight: 600; fill: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
