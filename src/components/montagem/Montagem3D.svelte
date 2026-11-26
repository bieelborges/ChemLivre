<script lang="ts">
  // Montagem3D.svelte — montagem visual em 3D (Threlte), etapas 2 e 3 do Montador.
  // Mesma lógica da Montagem2D (versão leve). Recebe a montagem pronta do Montador.
  // As cores vêm dos tokens da marca (lidos do CSS) e acompanham o tema.
  import { onMount } from 'svelte';
  import { Canvas } from '@threlte/core';
  import type { Montagem, Ref } from '../../lib/montagem.svelte';
  import desenho from '../../data/elementos-desenho.json';
  import CenaMontagem3D from './CenaMontagem3D.svelte';
  import Quadro from './Quadro.svelte';

  let { m }: { m: Montagem } = $props();
  // svelte-ignore state_referenced_locally
  const ex = m.ex;
  const el = (s: string) => desenho.elementos[s as keyof typeof desenho.elementos];

  let cores = $state<Record<string, string> | null>(null);
  function lerCores() {
    const t = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    cores = {
      central: t(el(ex.central).cor),
      ligante: t(el(ex.ligante).cor),
      texto: t('--texto'),
      secundario: t('--texto-secundario'),
      destaque: t('--destaque'),
      selecao: t('--aviso'),
      lobulo: t('--destaque'),
    };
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
  const nomeEstado = (i: number) => ({ livre: 'livre', ligado: 'em ligação', isolado: 'em par isolado' })[m.estadoEletron(i)];
  const marcar = (r: Ref) => m.clicar(r);
</script>

<div class="prototipo">
  <div class="cena-e-teclado">
    <div class="cena" role="img" aria-label={`Montagem 3D do ${m.formula}: ${m.eletrons} elétrons do ${ex.central}, ${m.ligantes} ligantes, ${m.ligacoes.length} ligações e ${m.isolados.length} pares isolados. Arraste para girar.`}>
      {#if cores}
        <Canvas>
          <CenaMontagem3D {m} {cores} />
        </Canvas>
      {/if}
    </div>
    <p class="legenda">Arraste para girar · clique nos elétrons para ligar ou formar pares.</p>
    <details>
      <summary class="rotulo">Montar pelo teclado</summary>
      <div class="lista">
        {#each Array(m.eletrons) as _, i}
          <button type="button" class="botao botao-secundario" aria-pressed={m.estaSelecionado({ tipo: 'central', i })} onclick={() => marcar({ tipo: 'central', i })}>
            e⁻ {i + 1} do {ex.central} ({nomeEstado(i)})
          </button>
        {/each}
        {#each Array(m.ligantes) as _, j}
          <button type="button" class="botao botao-secundario" aria-pressed={m.estaSelecionado({ tipo: 'ligante', j })} onclick={() => marcar({ tipo: 'ligante', j })}>
            e⁻ do {ex.ligante} {j + 1}{m.liganteLigado(j) ? ' (ligado)' : ''}
          </button>
        {/each}
      </div>
    </details>
  </div>
  <Quadro {m} />
</div>

<style>
  .prototipo {
    display: grid;
    gap: var(--espaco-4);
  }
  @media (min-width: 768px) {
    .prototipo {
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .cena-e-teclado {
    display: grid;
    gap: var(--espaco-2);
  }
  .cena {
    width: 100%;
    aspect-ratio: 1;
    border-radius: var(--raio-sm);
    touch-action: none;
  }
  .lista {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    padding-top: var(--espaco-2);
  }
  .lista [aria-pressed='true'] {
    outline: var(--contorno-foco) solid var(--aviso);
  }
</style>
