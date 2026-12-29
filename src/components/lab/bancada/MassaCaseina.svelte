<script lang="ts">
  // MassaCaseina.svelte — a massa da balança ao lado da caseína que havia no leite, repartida pelo que é.
  import { fmt } from '../../../lab/formato';
  import { CASEINA_G } from '../../../lab/modelos/caseina';
  import type { BancadaCaseina } from '../../../lab/motor/caseina-do-leite.svelte';
  let { b }: { b: BancadaCaseina } = $props();
  const partes = $derived.by(() => {
    const p = b.partes;
    if (!p || !b.pesagem) return [];
    const seco = p.caseina + p.gordura + p.soro;
    return [
      { id: 'cas', nome: 'caseína', g: p.caseina }, { id: 'gor', nome: 'gordura', g: p.gordura }, { id: 'sor', nome: 'do soro', g: p.soro },
      { id: 'agu', nome: 'água', g: b.pesagem.umido ? b.pesagem.g - seco : 0 },
    ].filter((x) => x.g > 0.01);
  });
  const max = $derived(Math.max(CASEINA_G, b.pesagem?.g ?? 0) * 1.02);
</script>

<div class="massa-c">
  <p><strong>Massa na balança</strong></p>
  <div class="linha"><span class="legenda">esperado: {fmt(CASEINA_G, 2)} g</span><div class="barra"><span class="esp" style:width={`${(CASEINA_G / max) * 100}%`}></span></div></div>
  <div class="linha"><span class="legenda">seu: {b.pesagem ? `${fmt(b.pesagem.g, 2)} g` : 'falta pesar'}</span><div class="barra">{#each partes as x}<span class={x.id} style:width={`${(x.g / max) * 100}%`}></span>{/each}</div></div>
  {#if partes.length}<ul>{#each partes as x}<li><i class={x.id} aria-hidden="true"></i>{x.nome}: <span class="mono">{fmt(x.g, 2)} g</span></li>{/each}</ul>{/if}
  <p class="legenda">{!b.pesagem ? 'Esperado: 3,4% de proteína no desnatado, e 80% dela é caseína.' : b.pesagem.umido ? 'Boa parte é água.' : b.pesagem.g > CASEINA_G ? 'Mais do que o leite tinha de caseína: veio outra coisa junto.' : 'O que falta ficou no papel, no béquer e no soro.'}</p>
</div>

<style>
  .massa-c { display: grid; gap: var(--espaco-1); }
  .massa-c p { margin: 0; }
  .linha { display: grid; gap: 2px; max-width: 26rem; }
  .barra { display: flex; gap: 1px; height: 1.3rem; background: var(--fundo); border-radius: 3px; overflow: hidden; }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 2px var(--espaco-2); }
  li { display: flex; align-items: center; gap: var(--espaco-1); }
  i { width: 0.8rem; height: 0.8rem; border-radius: 2px; flex: none; }
  .esp { background: var(--texto-secundario); }
  .cas { background: var(--destaque); }
  .gor { background: var(--aviso); }
  .sor { background: var(--erro); }
  .agu { background: var(--texto); }
</style>
