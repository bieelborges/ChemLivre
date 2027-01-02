<script lang="ts">
  import { onMount } from 'svelte';
  import { lerProgresso, sequenciaDeDias } from '../../lib/progresso';
  import type { ItemQuestao } from '../../lib/respostas';
  import DesempenhoQuestoes from './DesempenhoQuestoes.svelte';
  import TrilhasSalvas from './TrilhasSalvas.svelte';
  import { converterTrilhaAntiga } from '../../lib/trilhas-salvas';
  import { sincronizar, type EstadoSinc } from '../../lib/sincronizacao';
  import { contaDisponivel, temSessaoGuardada } from '../../lib/supabase';

  interface Mod { chave: string; rota: string; id: string; numero: number; titulo: string }
  interface Trilha { rota: string; nome: string; area: string; href: string; modulos: Mod[] }
  let { trilhas, questoes, base }: { trilhas: Trilha[]; questoes: ItemQuestao[]; base: string } = $props();

  let feitos = $state<Set<string>>(new Set());
  let dias = $state(0);
  let versao = $state(0);
  let sinc = $state<EstadoSinc | 'enviando'>('sem-sessao');
  function mostrar() {
    feitos = new Set(lerProgresso().filter((p) => p.concluido).map((p) => p.modulo));
    dias = sequenciaDeDias();
    versao++;
  }
  onMount(async () => {
    converterTrilhaAntiga();
    mostrar();
    if (!temSessaoGuardada()) return;
    sinc = 'enviando';
    sinc = await sincronizar();
    mostrar();
  });

  const resumo = $derived(
    trilhas.map((t) => {
      const n = t.modulos.filter((m) => feitos.has(m.chave)).length;
      return { ...t, feitos: n, proximo: t.modulos.find((m) => !feitos.has(m.chave)) };
    }),
  );
  const total = $derived(resumo.reduce((s, t) => s + t.feitos, 0));
  const todos = $derived(resumo.reduce((s, t) => s + t.modulos.length, 0));
  const trilhasIniciadas = $derived(resumo.filter((t) => t.feitos > 0).length);
  const continuar = $derived(resumo.filter((t) => t.feitos > 0 && t.proximo).sort((a, b) => b.feitos - a.feitos)[0]);
</script>

<ul class="numeros" aria-label="Resumo">
  <li><strong>{todos ? Math.round((100 * total) / todos) : 0}%</strong><span>de todos os módulos</span></li>
  <li><strong>{dias}</strong><span>{dias === 1 ? 'dia seguido' : 'dias seguidos'}</span></li>
  <li><strong>{trilhasIniciadas}</strong><span>{trilhasIniciadas === 1 ? 'trilha iniciada' : 'trilhas iniciadas'}</span></li>
</ul>

<section class="continuar" data-area={continuar?.area} aria-label="Continuar estudando">
  {#if continuar?.proximo}
    <p class="rotulo">Continue em {continuar.nome}</p>
    <a class="titulo" href={`${continuar.href}/${continuar.proximo.id}`}>
      <span class="num">Módulo {String(continuar.proximo.numero).padStart(2, '0')}</span>
      {continuar.proximo.titulo} →
    </a>
  {:else}
    <p class="rotulo">Comece por aqui</p>
    <p class="vazio">Nada marcado ainda. No fim de cada módulo há o botão “Marcar como estudado”: ele alimenta este painel.</p>
    <a class="botao" href={`${base}trilhas`}>Escolher uma trilha</a>
  {/if}
</section>

<DesempenhoQuestoes {questoes} {trilhas} {base} {versao} />

<TrilhasSalvas modulos={trilhas.flatMap((t) => t.modulos)} {base} {versao} />

<h2 class="secao">Módulos por trilha</h2>
<ul class="trilhas">
  {#each resumo as t}
    {@const pct = t.modulos.length ? Math.round((100 * t.feitos) / t.modulos.length) : 0}
    <li class="cartao" data-area={t.area}>
      <div class="cab">
        <h3><a href={t.href}>{t.nome}</a></h3>
        <span class="pct">{pct}%</span>
      </div>
      <div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax={t.modulos.length} aria-valuenow={t.feitos} aria-label={`${t.nome}: ${t.feitos} de ${t.modulos.length} módulos`}>
        <span style={`width:${pct}%`}></span>
      </div>
      <ul class="quadros" aria-label="Módulos">
        {#each t.modulos as m}
          <li>
            <a class:feito={feitos.has(m.chave)} href={`${t.href}/${m.id}`} title={`${m.numero}. ${m.titulo}`}>
              <span class="so-leitor">{m.numero}. {m.titulo}{feitos.has(m.chave) ? ' (estudado)' : ''}</span>
              <span aria-hidden="true">{m.numero}</span>
            </a>
          </li>
        {/each}
      </ul>
    </li>
  {/each}
</ul>
<p class="legenda" role="status">
  {#if sinc === 'enviando'}Atualizando com a sua conta…
  {:else if sinc === 'ok'}Tudo sincronizado com a sua <a href={`${base}conta/`}>conta</a>.
  {:else if sinc === 'parcial' || sinc === 'falhou'}Parte do progresso ainda não chegou à sua <a href={`${base}conta/`}>conta</a>. Ele está guardado neste aparelho e vai na próxima visita.
  {:else}O progresso fica guardado só neste aparelho.{#if contaDisponivel()}{' '}Para levá-lo a outros, entre na sua <a href={`${base}conta/`}>conta</a>.{/if}{/if}
</p>

<style>
  .numeros { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr)); }
  .numeros li { display: grid; align-content: start; padding: var(--espaco-3); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .numeros strong { font-size: var(--tamanho-h1); line-height: 1.1; }
  .numeros span { color: var(--texto-secundario); font-size: var(--tamanho-rotulo); }

  .continuar { display: grid; gap: var(--espaco-2); justify-items: start; padding: var(--espaco-4); background: var(--area-suave, var(--destaque-suave)); border: var(--borda-fina) solid var(--area, var(--destaque)); border-radius: var(--raio-md); }
  .rotulo { margin: 0; font-size: var(--tamanho-rotulo); font-weight: 600; color: var(--area, var(--destaque-texto)); }
  .vazio { margin: 0; max-width: var(--largura-leitura); }
  .titulo { display: grid; gap: var(--espaco-1); color: var(--texto); font-size: var(--tamanho-h3); line-height: var(--linha-h3); font-weight: 600; text-decoration: none; }
  .titulo:hover { text-decoration: underline; }
  .num { font-size: var(--tamanho-rotulo); font-weight: 500; color: var(--texto-secundario); }

  .trilhas { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); }
  .cartao { display: grid; gap: var(--espaco-2); align-content: start; padding: var(--espaco-4); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .cab { display: flex; justify-content: space-between; align-items: baseline; gap: var(--espaco-2); }
  .secao { margin: 0; }
  h3 { margin: 0; font-size: var(--tamanho-h3); }
  h3 a { color: var(--texto); text-decoration: none; }
  h3 a:hover { text-decoration: underline; }
  .pct { font-weight: 600; color: var(--area, var(--texto-secundario)); }
  .barra { height: 0.5rem; background: var(--area-suave, var(--borda)); border-radius: var(--raio-pilula); overflow: hidden; }
  .barra span { display: block; height: 100%; background: var(--area, var(--destaque)); border-radius: inherit; }
  .quadros { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .quadros a { display: grid; place-items: center; min-width: 2rem; height: 2rem; padding: 0 var(--espaco-1); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-sm, 6px); font-size: var(--tamanho-legenda); font-weight: 600; color: var(--texto-secundario); text-decoration: none; }
  .quadros a:hover { border-color: var(--area, var(--destaque)); }
  .quadros a.feito { background: var(--area, var(--destaque)); border-color: var(--area, var(--destaque)); color: var(--superficie); }
  @media (prefers-reduced-motion: no-preference) { .barra span { transition: width 300ms ease; } }
</style>
