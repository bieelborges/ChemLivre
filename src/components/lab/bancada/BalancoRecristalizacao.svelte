<script lang="ts">
  // BalancoRecristalizacao.svelte — para onde foi cada grama de acetanilida: uma barra só, repartida.
  import { fmt } from '../../../lab/formato';
  import { AC, type BancadaRecristalizacao } from '../../../lab/motor/recristalizacao.svelte';
  let { b }: { b: BancadaRecristalizacao } = $props();
  const partes = $derived(b.balanco);
  const maior = $derived([...partes].filter((x) => x.id !== 'produto').sort((p, q) => q.g - p.g)[0]);
</script>

<div class="bal-r">
  <p><strong>Para onde foi cada grama</strong> · {fmt(AC, 2)} g no começo</p>
  {#if partes.length}
    <div class="barra" aria-hidden="true">{#each partes as x}<span class={x.id} style:flex-grow={x.g}></span>{/each}</div>
    <ul>{#each partes as x}<li><i class={x.id} aria-hidden="true"></i>{x.nome}: <span class="mono">{fmt(x.g, 2)} g</span></li>{/each}</ul>
    {#if maior}<p class="legenda">A maior perda: {maior.nome}.</p>{/if}
  {:else}<p class="legenda">Aparece depois da filtração a frio.</p>{/if}
</div>

<style>
  .bal-r { display: grid; gap: var(--espaco-1); }
  .bal-r p { margin: 0; }
  .barra { display: flex; gap: 2px; height: 1.6rem; max-width: 26rem; }
  .barra span { flex-basis: 3px; border-radius: 2px; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
  li { display: flex; align-items: center; gap: var(--espaco-1); }
  i { width: 0.8rem; height: 0.8rem; border-radius: 2px; flex: none; }
  .produto { background: var(--destaque); }
  .mae { background: var(--erro); }
  .papel { background: var(--texto); }
  .fora { background: var(--aviso); }
  .mao { background: var(--texto-secundario); }
</style>
