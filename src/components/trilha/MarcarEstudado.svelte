<script lang="ts">
  import { onMount } from 'svelte';
  import { estaConcluido, marcarConcluido } from '../../lib/progresso';
  import { sincronizar } from '../../lib/sincronizacao';
  import { temSessaoGuardada } from '../../lib/supabase';

  let { modulo }: { modulo: string } = $props();
  let feito = $state(false);

  // Grava no aparelho primeiro; com sessão, a conta recebe depois (sem sessão, sincronizar() não faz nada).
  async function levarParaConta() {
    await sincronizar();
    feito = estaConcluido(modulo);
  }

  onMount(() => {
    feito = estaConcluido(modulo);
    if (temSessaoGuardada()) void levarParaConta();
  });

  function alternar() {
    feito = !feito;
    marcarConcluido(modulo, feito);
    if (temSessaoGuardada()) void levarParaConta();
  }
</script>

<button class="botao botao-secundario" type="button" aria-pressed={feito} onclick={alternar}>
  {feito ? '✓ Módulo estudado' : 'Marcar como estudado'}
</button>
