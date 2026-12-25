<script lang="ts">
  // JanelaDoObjeto.svelte — a janela de ações colada ao objeto tocado (lugar e foco: lab/tela/janelaAcoes.svelte.ts). O conteúdo de `children` são as ações do objeto.
  import type { Snippet } from 'svelte';
  import type { JanelaAcoes } from '../../../lab/tela/janelaAcoes.svelte';

  let { jan, objeto, titulo = objeto.nome, children }: { jan: JanelaAcoes; objeto: { nome: string; sobre: string }; titulo?: string; children: Snippet } = $props();
</script>

<div class="acoes" class:medindo={!jan.janela} bind:this={jan.el} style={jan.estilo} role="region" aria-label={`Ações: ${objeto.nome}`}>
  <div class="acoes-topo">
    <strong>{titulo}</strong>
    <button type="button" class="fechar" aria-label="Fechar ações" onclick={jan.fechar}>×</button>
  </div>
  <p class="legenda">{objeto.sobre}</p>
  {@render children()}
</div>

<style>
  .acoes {
    position: absolute;
    z-index: 3;
    left: var(--espaco-2);
    top: var(--espaco-2);
    width: max-content;
    max-width: min(460px, calc(100% - 16px));
    max-height: 62%;
    overflow: auto;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-1);
  }
  .acoes.medindo {
    visibility: hidden; /* mede o tamanho natural antes de achar o lugar ao lado do objeto */
  }
  .acoes :global(p) {
    margin: 0;
  }
  .acoes-topo {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .fechar {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    border: 0;
    background: none;
    color: var(--texto-secundario);
    font-size: var(--tamanho-h3);
    cursor: pointer;
  }
</style>
