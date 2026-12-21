<script lang="ts">
  import { onMount } from 'svelte';
  import { lerProgresso, sequenciaDeDias } from '../../lib/progresso';

  interface Mod { chave: string; rota: string; id: string; numero: number; titulo: string }
  interface Trilha { rota: string; nome: string; href: string; modulos: Mod[] }
  let { trilhas }: { trilhas: Trilha[] } = $props();

  let feitos = $state<Set<string>>(new Set());
  let dias = $state(0);
  onMount(() => {
    feitos = new Set(lerProgresso().filter((p) => p.concluido).map((p) => p.modulo));
    dias = sequenciaDeDias();
  });

  const resumo = $derived(
    trilhas.map((t) => {
      const n = t.modulos.filter((m) => feitos.has(m.chave)).length;
      return { ...t, feitos: n, proximo: t.modulos.find((m) => !feitos.has(m.chave)) };
    }),
  );
  const total = $derived(resumo.reduce((s, t) => s + t.feitos, 0));
  const continuar = $derived(resumo.filter((t) => t.feitos > 0 && t.proximo).sort((a, b) => b.feitos - a.feitos)[0]);
</script>

<div class="topo">
  <p class="numero"><strong>{total}</strong> módulos estudados</p>
  <p class="numero"><strong>{dias}</strong> {dias === 1 ? 'dia seguido' : 'dias seguidos'}</p>
</div>

{#if continuar?.proximo}
  <p class="continuar">
    Continue em {continuar.nome}:
    <a class="botao" href={`${continuar.href}/${continuar.proximo.id}`}>{continuar.proximo.numero}. {continuar.proximo.titulo}</a>
  </p>
{:else if total === 0}
  <p>Nada marcado ainda. Em cada módulo há o botão “Marcar como estudado”.</p>
{/if}

<ul class="trilhas">
  {#each resumo as t}
    <li>
      <a href={t.href}>{t.nome}</a>
      <progress max={t.modulos.length} value={t.feitos} aria-label={`${t.nome}: ${t.feitos} de ${t.modulos.length}`}></progress>
      <span class="legenda">{t.feitos}/{t.modulos.length}</span>
    </li>
  {/each}
</ul>
<p class="legenda">O progresso fica guardado só neste aparelho. Com conta, ele poderá ser sincronizado.</p>

<style>
  .topo { display: flex; gap: var(--espaco-5); flex-wrap: wrap; }
  .numero { margin: 0; font-size: var(--tamanho-h3); }
  .numero strong { font-size: var(--tamanho-h2); }
  .continuar { display: flex; gap: var(--espaco-2); align-items: center; flex-wrap: wrap; }
  .trilhas { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-2); }
  .trilhas li { display: grid; grid-template-columns: 12rem 1fr 3rem; gap: var(--espaco-2); align-items: center; }
  progress { width: 100%; accent-color: var(--destaque); }
</style>
