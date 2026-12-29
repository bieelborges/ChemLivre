<script lang="ts">
  // ControlesMed.svelte — o painel da etapa: palpite, medidas da água, leitura do menisco e a régua de densidades.
  import { fmt } from '../../../lab/formato';
  import { CILINDROS, SIM, type BancadaMedidas, type Cil } from '../../../lab/motor/medidas-e-densidade.svelte';
  import { METAIS, VIDRARIAS, type Vidraria } from '../../../lab/modelos/medidas-densidade';
  import Regua from '../../visuais/Regua.svelte';
  import GraficoMed from './GraficoMed.svelte';
  import LenteMenisco from './LenteMenisco.svelte';
  export interface Acoes { tarar(): void; medir(v: Vidraria): void; pegar(c: Cil): void; anotar(): void; mergulhar(): void; bater(): void }
  let { b, ac }: { b: BancadaMedidas; ac: Acoes } = $props();
  const demo = $derived(b.modo === 'demonstracao');
  const id = $derived(b.palpite === null && !b.tarada && b.modo !== 'livre' ? 'prever' : !b.aguaPronta && !b.cil ? 'agua' : b.feitos < 3 ? 'metais' : 'encaixar');
  const lendo = $derived(b.fase === 'ler1' || b.fase === 'ler2');
</script>

<div class="ct">
  {#if id === 'prever'}
    <p><strong>10 mL: em qual você confia mais?</strong></p>
    {#each VIDRARIAS as v}<button type="button" class="botao botao-secundario" onclick={() => b.prever(v.id)}>{v.nome}</button>{/each}
  {:else if id === 'agua'}
    {#if !b.tarada}
      <p>O béquer está no prato, vazio.</p>
      <button type="button" class="botao botao-principal" onclick={ac.tarar}>Tarar</button>
    {/if}
    {#if b.tarada || b.modo === 'livre'}
      <GraficoMed {b} tipo="agua" />
      {#if !demo}{#each VIDRARIAS as v}
        {@const n = b.massas[v.id].length}
        <button type="button" class="botao {n < 3 ? 'botao-principal' : 'botao-secundario'}" disabled={n >= 3} onclick={() => ac.medir(v.id)}>{v.nome}: {n === 0 ? 'medir 10 mL' : n < 3 ? `repetir mais ${3 - n}×` : '✓'}</button>
      {/each}{/if}
      {#if b.modo === 'livre' && !b.cil}<div class="lado">{#each CILINDROS as c}<button type="button" class="botao botao-secundario" aria-label={`Medir o cilindro ${c.id}`} onclick={() => ac.pegar(c.id)}>Metal {c.id}</button>{/each}</div>{/if}
    {/if}
  {:else if id === 'metais'}
    {#if b.fase === 'escolher'}
      <p><strong>Qual cilindro agora?</strong></p>
      <div class="lado">{#each CILINDROS as c}<button type="button" class="botao botao-principal" disabled={b.volume(c.id) !== null} onclick={() => ac.pegar(c.id)}>{b.volume(c.id) !== null ? '✓ ' : ''}{c.id}</button>{/each}</div>
      {#if b.feitos}<GraficoMed {b} tipo="metais" />{/if}
    {:else if lendo}
      <p class="linha"><strong>Cilindro {b.cil}: {b.fase === 'ler1' ? 'sem ele' : 'com ele'}</strong><b class="mono">{fmt(b.atualCil!.m, 4)} g</b></p>
      <LenteMenisco {b} />
      {#if !demo}
        <Regua valor={b.olho} min={-SIM.olho_max_cm} max={SIM.olho_max_cm} passo={0.2} rotulo="Altura dos olhos" falado={(v) => (Math.abs(v) < 0.3 ? 'no nível do menisco' : `${fmt(Math.abs(v), 1)} cm ${v > 0 ? 'acima' : 'abaixo'}`)} onmudou={(v) => b.olhar(v)} />
        {#if b.casas !== 1}
          <p>Com quantas casas anotar?</p>
          <div class="lado">{#each [0, 1, 2] as n}<button type="button" class="botao botao-secundario" onclick={() => b.escolherCasas(n)}>{fmt(b.lido, n)}</button>{/each}</div>
        {:else}<button type="button" class="botao botao-principal" onclick={ac.anotar}>Anotar {fmt(b.lido, 1)} mL</button>{/if}
        {#if b.bolha}<button type="button" class="botao botao-secundario" onclick={ac.bater}>Bater de leve</button>{/if}
      {/if}
    {:else}
      <p class="linha"><strong>Incline a proveta</strong><b class="mono">{b.inclina}°</b></p>
      <Regua valor={b.inclina} min={0} max={45} passo={1} rotulo="Inclinação da proveta" falado={(v) => `${v} graus`} onmudou={(v) => b.inclinar(v)} />
      <button type="button" class="botao botao-principal" onclick={ac.mergulhar}>Soltar o cilindro {b.cil}</button>
    {/if}
  {:else}
    <GraficoMed {b} tipo="metais" />
    {#each CILINDROS as c}
      <div class="linha nomear"><span><strong>{c.id}</strong> <span class="mono">{b.densidadeTexto(c.id)} g/mL</span></span>
        {#if b.nomes[c.id]}<b>{METAIS.find((m) => m.id === b.nomes[c.id])!.nome}</b>
        {:else if !demo}<span class="chips">{#each METAIS as m}<button type="button" class="mini" aria-label={`Cilindro ${c.id} é ${m.nome}`} onclick={() => b.nomear(c.id, m.id)}>{m.id}</button>{/each}</span>{/if}
      </div>
    {/each}
  {/if}
</div>

<style>
  .ct { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); }
  .ct p { margin: 0; }
  .linha { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .linha b, .linha .mono { white-space: nowrap; }
  .lado { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--espaco-1); }
  .lado .botao { padding-inline: 4px; }
  .chips { display: flex; gap: 4px; }
</style>
