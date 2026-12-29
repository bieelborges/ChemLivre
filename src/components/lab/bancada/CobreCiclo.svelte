<script lang="ts">
  // CobreCiclo.svelte — onde está o cobre que começou no béquer, e o controle de inclinação na hora de verter.
  import { fmt } from '../../../lab/formato';
  import { mmolCu } from '../../../lab/modelos/ciclo-cobre';
  import { SIM, type BancadaCiclo } from '../../../lab/motor/ciclo-do-cobre.svelte';
  import Regua from '../../visuais/Regua.svelte';
  let { b }: { b: BancadaCiclo } = $props();
  const total = $derived(mmolCu(b.massa0 ?? 0));
  const foi = $derived(b.perdido - b.fio);
  const max = $derived(Math.max(1, b.pesagem && b.massa0 ? b.pesagem.g / b.massa0 : 1) * 1.02);
</script>

<div class="cobre-c">
  <p><strong>{b.massa0 === null ? 'Cobre' : `${fmt(b.mmol, 2)} de ${fmt(total, 2)} mmol no béquer`}</strong></p>
  {#if b.massa0 !== null}
    <div class="barra" role="img" aria-label={`${fmt(b.resta * 100, 0)}% do cobre no béquer`}>
      <span class="tem" style:width={`${(b.resta / max) * 100}%`}></span>{#if b.fio > 0.002}<span class="fio" style:width={`${(b.fio / max) * 100}%`}></span>{/if}<span class="foi" style:width={`${(foi / max) * 100}%`}></span>
    </div>
    <ul><li><i class="tem"></i>no béquer</li>{#if b.fio > 0.002}<li><i class="fio"></i>fio que não reagiu: {fmt(b.fio * 100, 0)}%</li>{/if}<li><i class="foi"></i>perdido: {fmt(foi * 100, 1)}%</li></ul>
    {#if b.pesagem}<div class="barra" role="img" aria-label={`Na balança: ${fmt(b.pesagem.g, 4)} gramas`}><span class="peso" style:width={`${(b.pesagem.g / b.massa0 / max) * 100}%`}></span></div><p class="legenda">Na balança: {fmt(b.pesagem.g, 4)} g de {fmt(b.massa0, 4)} g{b.pesagem.umido ? ', com água' : b.pesagem.zn ? ', com zinco' : ''}.</p>{/if}
  {:else}<p class="legenda">A barra aparece quando o fio for pesado.</p>{/if}
  {#if (b.decantavel || b.tilt > 0) && b.modo !== 'demonstracao'}
    <div class="verter">
      <p><strong>Inclinar</strong> · {b.susp > SIM.susp_ok && !b.tilt ? 'espere assentar' : b.quase ? 'chegou ao fundo, endireite' : `${fmt(b.V, 0)} mL`}</p>
      <Regua valor={b.tilt} min={0} max={1} passo={0.05} rotulo="Inclinação do béquer" falado={(v) => `${Math.round(v * 100)} por cento`} onmudou={(v) => b.inclinar(v)} />
      <button type="button" class="botao {b.quase ? 'botao-principal' : 'botao-secundario'}" disabled={!b.tilt} onclick={() => b.inclinar(0)}>Endireitar</button>
    </div>
  {/if}
</div>

<style>
  .cobre-c { display: grid; gap: var(--espaco-1); }
  .cobre-c p { margin: 0; }
  .barra { display: flex; height: 1.3rem; max-width: 26rem; background: var(--fundo); border-radius: 3px; overflow: hidden; }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 2px var(--espaco-2); }
  li { display: flex; align-items: center; gap: var(--espaco-1); }
  i { width: 0.8rem; height: 0.8rem; border-radius: 2px; flex: none; }
  .tem { background: var(--destaque); }
  .foi { background: var(--erro); }
  .fio { background: var(--aviso); }
  .peso { background: var(--texto-secundario); }
  .verter { display: grid; gap: 4px; padding-top: var(--espaco-1); border-top: 1px solid var(--borda); }
</style>
