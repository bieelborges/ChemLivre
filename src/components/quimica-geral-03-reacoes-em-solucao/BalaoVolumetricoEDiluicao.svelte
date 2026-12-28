<script lang="ts">
  // Cena 3: preparo por diluição — os mols de soluto que saem da bureta e os do balão são os mesmos.
  // Bureta de 50 mL, e não pipeta volumétrica: V₁ é um volume qualquer (até 31,25 mL), não uma alíquota fixa.
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import VidrariaSvg from '../visuais/VidrariaSvg.svelte';
  import { PECAS, yDoVolume } from '../../lib/vidraria-svg';
  import { resolverDiluicao } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao }: { descricao: string } = $props();
  let cFinal = $state(0.15);
  let vFinal = $state(250);
  const fmt = (x: number, c = 1) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const r = $derived(resolverDiluicao({ c1: dados.diluicao.estoque_mol_L, c2: cFinal, v2_mL: vFinal }));
  const mols = $derived((r.c1 * r.v1_mL) / 1000);
  const escDe = (mL: number) => 0.5 * Math.cbrt(mL / 500); // tamanho proporcional à raiz cúbica do volume
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const ESC = 0.5, PE = 188; // bureta: parte do zero e para em V₁
  const yBur = (mL: number) => PE + (yDoVolume('bureta', mL) - PECAS.bureta.base) * ESC;
</script>

<section role="group" class="bal" data-area="solidos" aria-label="Diluição em balão volumétrico">
  <svg viewBox="0 0 340 250" width="100%" role="group" aria-label={descricao} class="fig">
    <text x="6" y="14" class="rot">rótulo do balão: concentração final</text>
    {#each dados.diluicao.concentracoes_finais_mol_L as c, k (c)}
      <FichaSvg x={6 + k * 76} y={20} w={72} h={28} rotulo={`${fmt(c, 2)} mol L⁻¹`} fonte={9.5} ativa={cFinal === c} onescolher={() => (cFinal = c)} />
    {/each}
    <VidrariaSvg tipo="bureta" x={41} y={PE} escala={ESC} volume={r.v1_mL} numeros numerosEsquerda fonte={8} />
    <path d={`M52 ${yBur(0)} H57 V${yBur(r.v1_mL)} H52`} class="escoado" />
    <text x="61" y={(yBur(0) + yBur(r.v1_mL)) / 2 + 3} class="rot">V₁</text>
    <text x="41" y="204" text-anchor="middle" class="rot">bureta: V₁</text>
    <text x="41" y="216" text-anchor="middle" class="rot forte">{fmt(r.v1_mL, 2)} mL</text>
    <path d="M64 150 h24" class="seta" marker-end="url(#seta-bal)" />
    <defs><marker id="seta-bal" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="ponta" /></marker></defs>
    {#each dados.diluicao.volumes_finais_mL as vol, k (vol)}
      {@const cx = 130 + k * 72}
      {@const s = escDe(vol)}
      <VidrariaSvg tipo="balao" x={cx} y={196} escala={s} volume={vFinal === vol ? vol : undefined} opacidade={0.2 + 3 * cFinal} destaque={vFinal === vol} rolha />
      <text x={cx} y="210" text-anchor="middle" class="rot forte">{vol} mL</text>
      <rect x={cx - 34} y={196 - 256 * s} width="68" height={256 * s + 20} class="toque" role="button" tabindex="0" aria-label={`Balão de ${vol} mL`} aria-pressed={vFinal === vol} onclick={() => (vFinal = vol)} onkeydown={(ev) => ativar(ev, () => (vFinal = vol))} />
    {/each}
    <text x="6" y="240" class="rot">estoque: {fmt(dados.diluicao.estoque_mol_L, 2)} mol L⁻¹ · toque no balão que vai usar; traço = aferição</text>
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    <strong>Escoar {fmt(r.v1_mL, 2)} mL do estoque pela bureta e completar até {vFinal} mL.</strong>
    <span>Solvente acrescentado: cerca de {fmt(r.volumeSolventeAdicionado_mL, 1)} mL (fator de diluição {fmt(r.fatorDiluicao, 1)}). Soluto no volume escoado e no balão: {fmt(mols * 1000, 2)} mmol, o mesmo nos dois: C₁V₁ = C₂V₂.</span>
  </div>
</section>

<style>
  .bal { display: grid; gap: var(--espaco-3); min-width: 0; }
  .dado { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .fig { max-width: 36rem; height: auto; }
  .escoado { fill: none; stroke: var(--area); stroke-width: 1.5; }
  .seta { stroke: var(--texto-secundario); stroke-width: 2.5; }
  .ponta { fill: var(--texto-secundario); }
  .rot { font-size: 9px; fill: var(--texto-secundario); }
  .forte { font-weight: 600; fill: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
