<script lang="ts">
  // ControlesCorrosao.svelte — o painel da etapa: pregos, gel, previsão pintada, tempo e o cruzamento das correntes.
  import { fmt } from '../../../lab/formato';
  import { CHAVES, SIM, type BancadaCorrosao } from '../../../lab/motor/corrosao-galvanica.svelte';
  import { PLACAS, type Placa } from '../../../lab/modelos/corrosao-galvanica';
  import PlacasCorrosao from './PlacasCorrosao.svelte';
  import GraficoCorrosao from './GraficoCorrosao.svelte';
  export interface Acoes { lixar(): void; dobrar(): void; cobre(): void; zinco(): void; ligar(): void; sal(): void; agar(): void; pingar(): void; verter(): void; tempo(): void; abrir(p: Placa): void }
  let { b, ac, aberta }: { b: BancadaCorrosao; ac: Acoes; aberta: Placa | null } = $props();
  const demo = $derived(b.modo === 'demonstracao');
  const id = $derived(!b.montados ? 'pregos' : !b.indicadores ? 'gel' : !b.previsto && !b.vertido ? 'prever' : !b.vertido ? 'verter' : b.min < SIM.min_total ? 'esperar' : 'ver');
  const classe = (feito: boolean, vez: boolean) => `botao ${!feito && vez ? 'botao-principal' : 'botao-secundario'}`;
</script>

<div class="ct">
  {#if id === 'pregos'}
    <p><strong>Três pregos, três destinos</strong></p>
    {#if !demo}
      <button type="button" class={classe(b.lixados, true)} disabled={b.lixados} onclick={ac.lixar}>{b.lixados ? '✓ Lixados' : 'Lixar tudo'}</button>
      <div class="tres">
        <button type="button" class={classe(b.pecas.includes('dobra'), b.lixados)} disabled={b.pecas.includes('dobra')} onclick={ac.dobrar}>{b.pecas.includes('dobra') ? '✓ ' : ''}Dobrar</button>
        <button type="button" class={classe(b.pecas.includes('cobre'), b.lixados)} disabled={b.pecas.includes('cobre')} onclick={ac.cobre}>{b.pecas.includes('cobre') ? '✓ ' : ''}Cobre</button>
        <button type="button" class={classe(b.pecas.includes('zinco'), b.lixados)} disabled={b.pecas.includes('zinco')} onclick={ac.zinco}>{b.pecas.includes('zinco') ? '✓ ' : ''}Zinco</button>
      </div>
    {/if}
  {:else if id === 'gel'}
    <p class="linha"><strong>Béquer do gel</strong><b class="mono">{fmt(b.T, 0)} °C</b></p>
    {#if !demo}
      <button type="button" class={classe(b.sal, true)} disabled={b.sal} onclick={ac.sal}>{b.sal ? '✓ ' : ''}7,5 g de sal</button>
      <button type="button" class={classe(false, b.agar ? b.chapa : b.sal && !b.chapa)} onclick={ac.ligar}>{b.chapa ? 'Desligar a chapa' : 'Ligar a chapa'}</button>
      <button type="button" class={classe(b.agar, b.sal && b.T >= 90)} disabled={b.agar} onclick={ac.agar}>{b.agar ? '✓ ' : ''}5,0 g de ágar</button>
      <button type="button" class={classe(false, b.agar && !b.chapa && b.T <= SIM.T_pinga_C)} onclick={ac.pingar}>Pingar os indicadores</button>
    {/if}
  {:else if id === 'prever'}
    <p><strong>Onde nasce cada cor?</strong> Toque nas bolinhas.</p>
    <PlacasCorrosao {b} mostra="previsao" />
    <p class="legenda chave"><span class="azul"></span>ferro sai <span class="rosa"></span>oxigênio reage <span class="nada"></span>sem cor</p>
    {#if !demo}<button type="button" class="botao botao-principal" onclick={() => b.confirmar()}>É a minha previsão</button>{/if}
  {:else if id === 'verter'}
    <p class="linha"><strong>Gel no béquer</strong><b class="mono">{fmt(b.T, 0)} °C</b></p>
    {#if !demo}<button type="button" class={classe(false, b.T <= SIM.T_verte_C)} onclick={ac.verter}>Verter nas três placas</button>{#if b.duro}<button type="button" class="botao botao-principal" onclick={ac.ligar}>Derreter de novo</button>{/if}{/if}
  {:else if id === 'esperar'}
    <p class="linha"><strong>Tempo</strong><b class="mono">{fmt(b.min, 0)} min</b></p>
    <progress max={SIM.min_total} value={b.min} aria-label="Minutos passados"></progress>
    {#if !demo && !b.corre}<button type="button" class="botao botao-principal" onclick={ac.tempo}>Deixar uma hora</button>{/if}
  {:else}
    <div class="tres" role="group" aria-label="Abrir uma placa">
      {#each PLACAS as p}<button type="button" class={`botao ${aberta === p.id || !b.vistas.includes(p.id) ? 'botao-principal' : 'botao-secundario'}`} aria-pressed={aberta === p.id} onclick={() => ac.abrir(p.id)}>{b.vistas.includes(p.id) ? '✓ ' : ''}{p.nome.replace('Prego ', '').replace('com ', '')}</button>{/each}
    </div>
    {#if aberta}<GraficoCorrosao placa={aberta} />{:else}<PlacasCorrosao {b} mostra="previsao" /><p class="legenda">A sua previsão: {b.acertos} de {CHAVES.length}. Compare com a bancada.</p>{/if}
  {/if}
</div>

<style>
  .ct { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); }
  .ct p { margin: 0; }
  .linha { display: flex; justify-content: space-between; gap: 8px; } .linha b { white-space: nowrap; }
  .tres { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; } .tres .botao { padding-inline: 2px; }
  progress { width: 100%; accent-color: var(--destaque); }
  .chave { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; } .chave span { width: 12px; height: 12px; border-radius: 50%; border: 1px solid #1d2430; margin-left: 4px; } .azul { background: #123f9e; } .rosa { background: #e0348c; } .nada { background: #ffffff; }
</style>
