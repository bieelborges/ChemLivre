<script lang="ts">
  // GradeBradford.svelte — as cubetas da estante, desenhadas com a cor de agora: tocar numa delas leva ao aparelho.
  import { fmt } from '../../../lab/formato';
  import { corBradford } from '../../../lab/modelos/bradford';
  import type { BancadaBradford, Cubeta } from '../../../lab/motor/dosagem-de-proteinas.svelte';
  let { b, ler, ocupado }: { b: BancadaBradford; ler: (k: number) => void; ocupado: boolean } = $props();
  const falta = $derived(b.montada && b.semCorante.length > 0 && b.previsao === null);
  const texto = $derived(
    !b.montada ? 'Ainda faltam cubetas. Use a micropipeta.'
      : falta ? 'Do menor ao maior padrão, com o corante, vai ficar…'
      : b.semCorante.length ? 'Falta o reagente.'
      : b.faltaLer.length ? (b.aparelhoPronto ? 'Toque numa cubeta para ler.' : 'Espere a cor e zere o aparelho.') : 'Todas lidas.',
  );
  const cor = (c: Cubeta) => (c.minutos === null ? '#eef3f8' : corBradford(c.c, c.minutos));
  const nome = (c: Cubeta) => (c.tipo === 'padrao' ? fmt(c.nominal, 0) : c.tipo === 'amostra' ? 'am.' : `÷${fmt(c.fator, c.fator % 1 ? 1 : 0)}`);
  const OPCOES = [{ id: 'azul', nome: 'mais azul', cores: [3, 10, 25] }, { id: 'castanho', nome: 'mais castanho', cores: [25, 10, 0] }] as const;
</script>

<div class="grade-b">
  <p role="status">{texto}</p>
  {#if falta}
    <div class="formas" role="group" aria-label="Previsão da cor">
      {#each OPCOES as o}
        <button type="button" onclick={() => b.prever(o.id)}>
          <svg viewBox="0 0 84 44" aria-hidden="true">{#each o.cores as c, i}<rect x={6 + i * 26} y="12" width="18" height="28" fill={corBradford(c)} /><path class="vidro" d={`M${5 + i * 26},4 v37 h20 v-37`} />{/each}</svg>{o.nome}
        </button>
      {/each}
    </div>
  {:else}
    <div class="fila" role="group" aria-label="Cubetas">
      {#each b.cubetas as c, k}
        <button type="button" disabled={ocupado || !!b.motivoSemLeitura(c)} onclick={() => ler(k)}
          aria-label={`${c.tipo === 'padrao' ? `Padrão de ${fmt(c.nominal, 0)} microgramas por mililitro` : c.tipo === 'amostra' ? 'Amostra' : 'Amostra diluída'}${c.a !== null ? `, lida: ${fmt(c.a, 2)}` : ''}`}>
          <svg viewBox="0 0 26 60" aria-hidden="true"><rect x="5" y="16" width="16" height="38" fill={cor(c)} /><path class="vidro" d="M4,4 V55 H22 V4" /></svg>
          <span class="mono">{nome(c)}</span><span class="mono v">{c.a !== null ? fmt(c.a, 2) : '–'}</span>
        </button>
      {/each}
    </div>
    <p class="legenda">Padrões em µg/mL; am. = amostra. Embaixo, a absorbância.</p>
  {/if}
</div>

<style>
  .grade-b { display: grid; gap: var(--espaco-1); min-height: 10.5rem; align-content: start; }
  .grade-b p { margin: 0; }
  .fila { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; }
  button { font: inherit; color: var(--texto); background: none; border: var(--borda-fina) solid transparent; border-radius: var(--raio-sm); padding: 2px 0; cursor: pointer; display: grid; justify-items: center; min-width: 0; }
  .fila button:not(:disabled) { border: var(--borda-fina) dashed var(--destaque); }
  button:disabled { cursor: default; }
  .fila svg { height: 3.2rem; }
  .mono { font-size: 0.75rem; text-align: center; }
  .v { color: var(--destaque-texto); }
  .vidro { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; }
  .formas { display: grid; grid-template-columns: 1fr 1fr; gap: var(--espaco-2); }
  .formas button { border: var(--borda-fina) solid var(--borda); padding: var(--espaco-1); }
  .formas svg { width: 100%; max-width: 8rem; }
</style>
