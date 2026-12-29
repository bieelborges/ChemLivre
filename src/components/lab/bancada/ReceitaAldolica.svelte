<script lang="ts">
  // ReceitaAldolica.svelte — os volumes das seringas viram fichas de moléculas: cada acetona tem dois lados para preencher.
  import { fmt } from '../../../lab/formato';
  import { molAcet, molBenz } from '../../../lab/modelos/aldolica-cruzada';
  import { SIM, type BancadaAldolica } from '../../../lab/motor/aldolica-cruzada.svelte';
  import Regua from '../../visuais/Regua.svelte';
  let { b, aoMisturar }: { b: BancadaAldolica; aoMisturar: () => void } = $props();
  /** cada ficha vale 2,5 mmol */
  const FICHA = 0.0025;
  const nA = $derived(Math.round(molAcet(b.acet) / FICHA)), nB = $derived(Math.round(molBenz(b.benz) / FICHA));
  const acetonas = $derived(Array.from({ length: nA }, (_, i) => ({ x: 6 + (i % 4) * 74, y: 6 + Math.floor(i / 4) * 24, esq: i * 2 < nB, dir: i * 2 + 1 < nB })));
  const sobra = $derived(Math.max(0, nB - 2 * nA));
  const altura = $derived(Math.max(1, Math.ceil(nA / 4)) * 24 + (sobra ? 24 : 0) + 8);
  const hex = (cx: number, cy: number, r = 7) => Array.from({ length: 6 }, (_, k) => `${(cx + r * Math.cos((k * Math.PI) / 3)).toFixed(1)},${(cy + r * Math.sin((k * Math.PI) / 3)).toFixed(1)}`).join(' ');
  const prever = $derived(b.prev === null && b.modo !== 'livre');
</script>

<div class="receita">
  {#if prever}
    <p><strong>Quantos benzaldeídos cada acetona prende?</strong></p>
    <svg viewBox="0 0 304 60" role="img" aria-label="Acetona: uma carbonila com um grupo CH₃ de cada lado.">
      <text class="g" x="152" y="22" text-anchor="middle">O</text>
      <path class="lig" d="M149 26 V40 M155 26 V40 M146 46 L112 46 M158 46 L192 46" />
      <text class="g" x="152" y="51" text-anchor="middle">C</text><text class="g" x="96" y="51" text-anchor="middle">H₃C</text><text class="g" x="208" y="51" text-anchor="middle">CH₃</text>
    </svg>
    <div class="ops" role="group" aria-label="Previsão">{#each [1, 2, 3] as n}<button type="button" class="mini" disabled={!b.fichasLidas} onclick={() => b.prever(n)}>{n === 1 ? 'Um' : n === 2 ? 'Dois' : 'Três'}</button>{/each}</div>
  {:else}
    <p><strong>{b.acet && b.benz ? `${fmt(b.razao, 1)} benzaldeídos por acetona` : 'Encha as duas seringas'}</strong></p>
    <svg viewBox={`0 0 304 ${altura}`} role="img" aria-label={`${nA} fichas de acetona e ${nB} de benzaldeído; ${Math.max(0, nA * 2 - nB)} lados vazios e ${sobra} benzaldeídos sobrando.`}>
      {#each acetonas as a}
        <rect class="acet" x={a.x + 16} y={a.y + 3} width="36" height="12" rx="6" />
        {#each [[a.x + 8, a.esq], [a.x + 60, a.dir]] as [x, cheio]}<polygon class={cheio ? 'benz' : 'vago'} points={hex(x as number, a.y + 9)} />{/each}
      {/each}
      {#each { length: Math.min(sobra, 18) } as _, i}<polygon class="benz solto" points={hex(14 + i * 16.5, altura - 13)} />{/each}
    </svg>
    <div class="linha"><span><i class="benz"></i>benzaldeído <b class="mono">{fmt(b.benz, 2)} mL</b></span><Regua valor={b.benz} min={0} max={SIM.V_max_mL} passo={SIM.passo_mL} rotulo="Volume de benzaldeído" falado={(v) => `${fmt(v, 2)} mililitros`} onmudou={(v) => b.medir('benz', v)} desativado={b.misturada} /></div>
    <div class="linha"><span><i class="acet"></i>acetona <b class="mono">{fmt(b.acet, 2)} mL</b></span><Regua valor={b.acet} min={0} max={SIM.V_max_mL} passo={SIM.passo_mL} rotulo="Volume de acetona" falado={(v) => `${fmt(v, 2)} mililitros`} onmudou={(v) => b.medir('acet', v)} desativado={b.misturada} /></div>
    {#if !b.misturada}<button type="button" class="botao botao-principal" disabled={!b.benz || !b.acet} onclick={aoMisturar}>Misturar os dois</button>{/if}
    <p class="legenda">Cada ficha vale 2,5 mmol. Tracejado: lado da acetona sem par.</p>
  {/if}
</div>

<style>
  .receita { display: grid; gap: var(--espaco-1); }
  .receita p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .ops { display: flex; gap: var(--espaco-1); }
  .g { fill: var(--texto); font-family: var(--fonte-texto); font-size: 15px; font-weight: 600; }
  .lig { stroke: var(--texto); stroke-width: 1.8; fill: none; }
  .acet { fill: var(--destaque); background: var(--destaque); }
  .benz { fill: var(--aviso); background: var(--aviso); }
  .vago { fill: none; stroke: var(--texto-secundario); stroke-dasharray: 3 2; }
  .solto { stroke: var(--erro); stroke-width: 1.6; }
  .linha { display: grid; gap: 2px; }
  .linha span { display: flex; align-items: center; gap: var(--espaco-1); }
  i { width: 0.8rem; height: 0.8rem; border-radius: 3px; flex: none; }
</style>
