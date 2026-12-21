<script lang="ts">
  import { onMount } from 'svelte';
  import { estaConcluido, marcarConcluido } from '../../lib/progresso';

  let { modulo }: { modulo: string } = $props();
  let feito = $state(false);

  onMount(() => {
    feito = estaConcluido(modulo);
  });

  function alternar() {
    feito = !feito;
    marcarConcluido(modulo, feito);
  }
</script>

<button class="botao botao-secundario" type="button" aria-pressed={feito} onclick={alternar}>
  {feito ? '✓ Módulo estudado' : 'Marcar como estudado'}
</button>
