<script lang="ts">
  // OrbitaisF3DVisor.svelte — a moldura 3D (Canvas do Threlte) do OrbitaisF.
  // Só é baixado quando o aluno toca em "Ver em 3D" (import dinâmico). Lê as cores dos tokens
  // da marca e acompanha o tema (mesmo padrão do Orbital3DVisor do módulo 4).
  import { onMount } from 'svelte';
  import { Canvas } from '@threlte/core';
  import OrbitaisF3DCena from './OrbitaisF3DCena.svelte';

  let { m, descricao }: { m: number; descricao: string } = $props();

  let cores = $state<Record<string, string> | null>(null);
  function lerCores() {
    const t = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    cores = { mais: t('--elementos'), menos: t('--texto-secundario'), texto: t('--texto'), eixo: t('--borda') };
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
      <OrbitaisF3DCena {m} {cores} />
    </Canvas>
  {/if}
</div>

<style>
  .cena {
    width: 100%;
    height: 100%;
    border-radius: var(--raio-sm);
    touch-action: none;
    overflow: hidden; /* rótulos HTML não podem criar rolagem lateral no celular */
    position: relative;
  }
</style>
