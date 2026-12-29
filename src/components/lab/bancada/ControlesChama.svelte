<script lang="ts">
  // ControlesChama.svelte — o painel da etapa: bico, fio, tubos, chamas lado a lado e o espectro com os padrões.
  import Regua from '../../visuais/Regua.svelte';
  import EspectroChama from './EspectroChama.svelte';
  import { elemento } from '../../../lab/modelos/espectro-chama';
  import { INCOGNITAS, PADROES, type BancadaChama, type Incognita } from '../../../lab/motor/teste-de-chama.svelte';
  let { b }: { b: BancadaChama } = $props();
  const demo = $derived(b.modo === 'demonstracao'), livre = $derived(b.modo === 'livre'), id = $derived(b.concluido ? 'fim' : b.atual.id);
  /** o desafio que está na chama; sem amostra, o primeiro ainda aberto */
  const alvo = $derived.by((): Incognita | null => {
    const c = b.carga; if (c === 'A' || c === 'B' || c === 'M') return c;
    return null;
  });
  const tubos = $derived(livre ? [...PADROES, ...INCOGNITAS] : id === 'padroes' ? PADROES : id === 'vermelhas' || id === 'linhas' ? (['A', 'B'] as const) : id === 'mistura' ? (['M'] as const) : []);
  const lavar = $derived(b.suja || (!!b.carga && b.lugar === 'chama'));
  const pronto = $derived((!!b.carga || b.acido) && b.lugar !== 'chama');
  const mostra = $derived(alvo && (id === 'linhas' || id === 'mistura' || livre) && (b.vistos[alvo]?.espectro || b.vistos[alvo]?.vidro) ? alvo : null);
  const nome = (t: string) => (t.length === 1 && 'ABM'.includes(t) ? t : elemento(t as never).simbolo);
  const classe = (vez: boolean) => `botao ${vez ? 'botao-principal' : 'botao-secundario'}`;
  const faltaEspectro = $derived((id === 'padroes' || id === 'linhas') && !b.espectro);
  const chamas = $derived((id === 'vermelhas' ? ['A', 'B'] : id === 'mistura' && !b.espectro ? ['M'] : []) as Incognita[]);
</script>

{#snippet chamaPlana(cor: string | undefined, rot: string)}
  <figure><svg viewBox="0 0 60 84" role="img" aria-label={cor ? `Chama ${rot}` : `${rot}: ainda não vista`}><rect width="60" height="84" rx="6" fill="#0b0e13" />{#if cor}<path d="M30 6C38 26 46 40 44 58C43 70 37 78 30 78C23 78 17 70 16 58C14 40 22 26 30 6Z" fill={cor} opacity="0.85" /><path d="M30 44C34 54 36 60 35 67C34 74 32 77 30 77C28 77 26 74 25 67C24 60 26 54 30 44Z" fill="#a9d4ff" opacity="0.75" />{:else}<text x="30" y="50" text-anchor="middle">?</text>{/if}</svg><figcaption>{rot}</figcaption></figure>
{/snippet}

<div class="ct">
  {#if id === 'chama' || livre}
    <p class="linha"><strong>Bico</strong><b class="mono">ar {Math.round(b.ar * 100)}%</b></p>
    {#if !demo && (!b.gas || livre)}<button type="button" class={classe(!b.gas)} onclick={() => b.acender()}>{b.gas ? 'Fechar o gás' : 'Acender'}</button>{/if}
    {#if !demo}<Regua valor={b.ar} min={0} max={1} passo={0.05} rotulo="Anel de ar" falado={(v) => `${Math.round(v * 100)}% aberto`} onmudou={(v) => b.girarAr(v)} />{/if}
  {/if}
  {#if chamas.length && !mostra}
    <div class="chamas">
      {#each chamas as c}{@render chamaPlana(b.vistos[c]?.cor, id === 'mistura' ? 'M, a olho nu' : c)}{/each}
      {#if id === 'mistura' && b.vistos.M?.vidro}{@render chamaPlana(b.vistos.M.vidro, 'M, pelo vidro')}{/if}
    </div>
    {#if id === 'vermelhas' && b.vistos.A && b.vistos.B}
      <p><strong>É o mesmo metal?</strong></p>
      {#if !demo}<div class="dois"><button type="button" class="botao botao-principal" onclick={() => b.prever('mesmo')}>O mesmo</button><button type="button" class="botao botao-principal" onclick={() => b.prever('outro')}>Dois metais</button></div>{/if}
    {/if}
  {/if}
  {#if tubos.length || id === 'limpar'}
    {#if !demo}
      {@const olhar = id !== 'limpar' && (id !== 'vermelhas' || livre)}
      <div class="dois" class:quatro={!!mostra}>
        <button type="button" class={classe(!faltaEspectro && lavar && !b.acido)} aria-label="Fio no HCl" onclick={() => b.molhar('hcl')}>{mostra ? 'HCl' : 'Fio no HCl'}</button>
        <button type="button" class={classe(!faltaEspectro && pronto)} aria-label="Fio na chama" onclick={() => b.levar()}>{mostra ? 'Chama' : 'Fio na chama'}</button>
        {#if olhar}
          <button type="button" class={classe(faltaEspectro)} aria-label="Espectroscópio" aria-pressed={b.espectro} onclick={() => b.apontar()}>Espectro</button>
          <button type="button" class={classe(id === 'mistura' && b.carga === 'M' && b.lugar === 'chama' && !b.vidro && !b.espectro)} aria-label="Vidro azul" aria-pressed={b.vidro} onclick={() => b.porVidro()}>{mostra ? 'Vidro' : 'Vidro azul'}</button>
        {/if}
      </div>
      {#if tubos.length}<div class="tubos" role="group" aria-label="Molhar o fio em">{#each tubos as t}<button type="button" class:visto={b.vistos[t]} aria-label={`Molhar em ${nome(t)}`} aria-pressed={b.carga === t} onclick={() => b.molhar(t)}>{nome(t)}</button>{/each}</div>{/if}
    {/if}
  {/if}
  {#if id === 'padroes' || id === 'linhas' || id === 'mistura' || (livre && b.espectro)}
    {#if mostra}<p><strong>Quem casa com {mostra}?{mostra === 'M' ? ' São dois.' : ''}</strong></p>{/if}
    <EspectroChama {b} alvo={demo ? null : mostra} padroes={!!mostra} />
  {/if}
  {#if id === 'residuos'}
    <p><strong>Tudo identificado</strong></p>
    {#if !demo && b.gas}<button type="button" class="botao botao-principal" onclick={() => b.acender()}>Fechar o gás</button>{/if}
    <p class="legenda">As sobras vão arrastadas, no fim da bancada.</p>
  {/if}
  {#if id === 'fim'}
    <p><strong>A: lítio. B: estrôncio. M: sódio e potássio.</strong></p>
    <p class="legenda">{b.palpite === 'mesmo' ? 'Você achou que A e B fossem iguais: a cor engana.' : 'Você acertou: A e B são metais diferentes.'}</p>
  {/if}
</div>

<style>
  .ct { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); } .ct p { margin: 0; }
  .linha { display: flex; justify-content: space-between; gap: 8px; }
  .dois { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; } .dois .botao { padding: 2px 4px; min-height: 36px; font-size: 0.9rem; }
    .quatro { grid-template-columns: repeat(4, 1fr); } .quatro .botao { font-size: 0.8rem; padding-inline: 0; } .dois [aria-pressed='true'] { outline: 2px solid var(--destaque); }
  .tubos { display: grid; grid-template-columns: repeat(auto-fit, minmax(34px, 1fr)); gap: 3px; }
  .tubos button { min-height: 34px; padding: 0; border: var(--borda-fina) solid var(--borda); border-radius: 6px 6px 16px 16px; background: linear-gradient(var(--superficie) 45%, var(--destaque-suave) 45%); color: var(--texto); font: inherit; font-weight: 700; cursor: pointer; } .tubos .visto { border-color: var(--destaque); } .tubos [aria-pressed='true'] { outline: 2px solid var(--destaque); }
  .chamas { display: flex; justify-content: center; gap: var(--espaco-2); } figure { margin: 0; text-align: center; font-size: 0.85rem; } .chamas svg { width: 5rem; height: auto; display: block; margin: auto; } text { fill: #ffffff; font-size: 26px; font-weight: 700; }
</style>
