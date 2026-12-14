<script lang="ts">
  import { onMount } from 'svelte';
  import { criarCenaDemo } from '../../../lab/cena/demoPecas';
  let palco: HTMLDivElement;
  let f: ReturnType<typeof criarCenaDemo> | null = null;
  onMount(() => { f = criarCenaDemo(palco); return () => f?.destruir(); });
  const ir = (n: string) => f?.focar(n);
</script>
<div class="botoes">
  {#each ['geral', 'esquerda', 'centro', 'direita', 'residuos', 'bureta', 'erlen'] as n}<button type="button" class="botao botao-secundario" onclick={() => ir(n)}>{n}</button>{/each}
  <span class="legenda">Tocou: <b id="demo-alvo">—</b></span>
</div>
<div class="palco" bind:this={palco}></div>
<style>
  .palco { position: relative; width: 100%; height: min(70vh, 640px); border-radius: var(--raio-md); overflow: hidden; }
  .botoes { display: flex; gap: var(--espaco-2); flex-wrap: wrap; align-items: center; }
</style>
