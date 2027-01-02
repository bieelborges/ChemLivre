<!-- TrilhasSalvas.svelte — trilhas montadas por ementa que o aluno guardou: quanto já estudou e por onde continuar. -->
<script lang="ts">
  import { lerProgresso } from '../../lib/progresso';
  import { sincronizarLogo } from '../../lib/sincronizacao';
  import { apagarTrilha, lerTrilhas, type TrilhaSalva } from '../../lib/trilhas-salvas';

  /** `versao` muda quando há algo novo para ler (trilha salva agora, conta sincronizada). */
  let { modulos, base, versao = 0 }: { modulos: { chave: string; titulo: string }[]; base: string; versao?: number } = $props();
  let trilhas = $state<TrilhaSalva[]>([]);
  let feitos = $state<Set<string>>(new Set());
  let confirmar = $state<string | null>(null);
  const titulos = $derived(new Map(modulos.map((m) => [m.chave, m.titulo])));

  $effect(() => {
    void versao;
    trilhas = lerTrilhas();
    feitos = new Set(lerProgresso().filter((p) => p.concluido).map((p) => p.modulo));
  });

  function apagar(id: string) {
    apagarTrilha(id);
    trilhas = lerTrilhas();
    confirmar = null;
    sincronizarLogo();
  }
</script>

{#if trilhas.length}
  <section aria-labelledby="minhas-trilhas">
    <h2 id="minhas-trilhas">Minhas trilhas</h2>
    <ul>
      {#each trilhas as t (t.id)}
        {@const validos = t.modulos.filter((m) => titulos.has(m))}
        {@const n = validos.filter((m) => feitos.has(m)).length}
        {@const proximo = validos.find((m) => !feitos.has(m))}
        <li>
          <div class="cab"><strong>{t.nome}</strong><span>{n} de {validos.length}</span></div>
          <div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax={validos.length} aria-valuenow={n} aria-label={`${t.nome}: módulos estudados`}>
            <span style={`width:${validos.length ? (100 * n) / validos.length : 0}%`}></span>
          </div>
          {#if proximo}<a class="proximo" href={`${base}${proximo}/`}>Continuar: {titulos.get(proximo)} →</a>{:else if validos.length}<p>Todos os módulos estudados.</p>{:else}<p>Os módulos desta trilha mudaram de endereço. Monte-a de novo pela ementa.</p>{/if}
          <details>
            <summary>Ver módulos</summary>
            <ol>{#each validos as m}<li><a href={`${base}${m}/`}>{titulos.get(m)}</a>{feitos.has(m) ? ' ✓' : ''}</li>{/each}</ol>
          </details>
          {#if confirmar === t.id}
            <div class="linha">
              <button type="button" class="botao botao-secundario" onclick={() => apagar(t.id)}>Apagar mesmo</button>
              <button type="button" class="botao botao-secundario" onclick={() => (confirmar = null)}>Cancelar</button>
            </div>
          {:else}
            <button type="button" class="botao botao-secundario" aria-label={`Apagar a trilha ${t.nome}`} onclick={() => (confirmar = t.id)}>Apagar</button>
          {/if}
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  section { display: grid; gap: var(--espaco-3); }
  h2, p { margin: 0; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); }
  ul > li { display: grid; gap: var(--espaco-2); align-content: start; justify-items: start; padding: var(--espaco-4); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .cab { display: flex; justify-content: space-between; gap: var(--espaco-2); width: 100%; }
  .cab span { color: var(--texto-secundario); white-space: nowrap; }
  .barra { width: 100%; height: 0.5rem; background: var(--borda); border-radius: var(--raio-pilula); overflow: hidden; }
  .barra span { display: block; height: 100%; background: var(--destaque); border-radius: inherit; }
  .proximo { font-weight: 600; }
  summary { cursor: pointer; min-height: var(--altura-toque); display: list-item; line-height: var(--altura-toque); }
  ol { margin: 0; padding-left: var(--espaco-5); }
  .linha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
</style>
