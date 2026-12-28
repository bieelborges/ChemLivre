<script lang="ts">
  // ============================================================
  // GradeCubetas.svelte — as cubetas da estante, desenhadas: tocar numa cubeta junta a enzima e mede.
  // Na primeira, o aluno escolhe antes a forma do traço.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { corAmarela } from '../../../lab/modelos/cinetica-enzimatica';
  import type { BancadaCinetica, Serie } from '../../../lab/motor/cinetica-enzimatica.svelte';

  let { b, medir, ocupado }: { b: BancadaCinetica; medir: (s: Serie, k: number) => void; ocupado: boolean } = $props();
  const serie = $derived(b.serieAtual);
  const lista = $derived(b.daSerie(serie));
  const vazias = $derived(Math.max(0, b.volumesDe(serie).length - lista.length));
  const falta = $derived(serie === 'a' && !b.primeira && b.completa('a') && b.previsao === null);
  const texto = $derived(
    !b.completa(serie) ? `Faltam ${vazias} cubetas. Use a micropipeta.`
      : falta ? 'Antes: em 15 minutos, o traço vai ser…'
      : b.primeira && b.primeira.v0 === null ? 'Marque o trecho reto no gráfico.'
      : b.medida(serie) ? 'Série medida.' : 'Toque numa cubeta: a enzima entra e a leitura começa.',
  );
</script>

<div class="grade-cubetas">
  <p class="eq" role="status">{texto}</p>
  {#if falta}
    <div class="formas" role="group" aria-label="Previsão da forma do traço">
      <button type="button" onclick={() => b.prever('reta')}><svg viewBox="0 0 80 44" aria-hidden="true"><path class="eixo" d="M8,4 V38 H76" /><path class="fio" d="M8,38 L72,8" /></svg>reto até o fim</button>
      <button type="button" onclick={() => b.prever('curva')}><svg viewBox="0 0 80 44" aria-hidden="true"><path class="eixo" d="M8,4 V38 H76" /><path class="fio" d="M8,38 C24,18 44,11 72,9" /></svg>deitando aos poucos</button>
    </div>
  {:else}
    <div class="fila" role="group" aria-label={serie === 'a' ? 'Cubetas sem fosfato' : 'Cubetas com fosfato'}>
      {#each lista as c, k}
        <button type="button" disabled={ocupado || c.enzima || !b.completa(serie) || (b.primeira !== null && b.primeira.v0 === null)} onclick={() => medir(serie, k)}
          aria-label={`Cubeta com ${fmt(c.s, 2)} milimol por litro${c.v0 !== null ? `, medida: ${fmt(c.v0, 1)}` : ''}`}>
          <svg viewBox="0 0 26 60" aria-hidden="true"><rect x="5" y="18" width="16" height="36" fill={corAmarela(b.absorbanciaDe(serie, k))} /><path class="vidro" d="M4,4 V55 H22 V4" /></svg>
          <span class="mono">{fmt(c.s, c.s < 10 ? 1 : 0)}</span><span class="mono v">{c.v0 !== null ? fmt(c.v0, 0) : '–'}</span>
        </button>
      {/each}
      {#each { length: vazias } as _}<span class="vaga"><svg viewBox="0 0 26 60" aria-hidden="true"><path class="vidro" d="M4,4 V55 H22 V4" /></svg></span>{/each}
    </div>
    <p class="legenda">[S] em mmol/L; v₀ em µmol/L por min.{serie === 'b' ? ' Todas têm fosfato.' : ''}</p>
  {/if}
</div>

<style>
  .grade-cubetas { display: grid; gap: var(--espaco-1); min-height: 11.5rem; align-content: start; }
  .grade-cubetas p { margin: 0; }
  .eq { min-height: 3em; }
  .fila { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 2px; }
  button { font: inherit; color: var(--texto); background: none; border: var(--borda-fina) solid transparent; border-radius: var(--raio-sm); padding: 2px 0; cursor: pointer; display: grid; justify-items: center; min-width: 0; }
  .fila button:not(:disabled) { border: var(--borda-fina) dashed var(--destaque); }
  button:disabled { cursor: default; }
  .fila svg { height: 3.4rem; }
  .mono { font-size: 0.8rem; }
  .v { color: var(--destaque-texto); }
  .vaga { display: grid; justify-items: center; opacity: 0.45; }
  .vidro, .eixo { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; }
  .fio { fill: none; stroke: var(--destaque); stroke-width: 3; }
  .formas { display: grid; grid-template-columns: 1fr 1fr; gap: var(--espaco-2); }
  .formas button { border: var(--borda-fina) solid var(--borda); padding: var(--espaco-1); }
  .formas svg { width: 100%; max-width: 8rem; }
</style>
