<script lang="ts">
  // Orbital3DVisor.svelte — a moldura 3D (Canvas do Threlte) do Orbital3D.
  // Só é baixado quando o aluno escolhe "3D". Lê as cores dos tokens da
  // marca e acompanha o tema (igual ao Montagem3D do VSEPR).
  import { onMount } from 'svelte';
  import { Canvas } from '@threlte/core';
  import Orbital3DCena from './Orbital3DCena.svelte';

  let { tipo, descricao }: { tipo: string; descricao: string } = $props();

  let cores = $state<Record<string, string> | null>(null);
  function lerCores() {
    const t = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    cores = { mais: t('--destaque'), menos: t('--texto-secundario'), texto: t('--texto'), eixo: t('--borda') };
  }
  onMount(() => {
    lerCores();
    const obs = new MutationObserver(lerCores);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', lerCores);
    return () => {
      obs.disconnect();
      mq.removeEventListener('change', lerCores);
    };
  });
</script>

<div class="cena" role="img" aria-label={descricao}>
  {#if cores}
    <Canvas>
      <Orbital3DCena {tipo} {cores} />
    </Canvas>
  {/if}
</div>

<style>
  .cena {
    width: 100%;
    height: 100%;
    border-radius: var(--raio-sm);
    touch-action: none;
    /* os rótulos dos eixos (HTML) não podem vazar e criar rolagem lateral no celular */
    overflow: hidden;
    position: relative;
  }
</style>
