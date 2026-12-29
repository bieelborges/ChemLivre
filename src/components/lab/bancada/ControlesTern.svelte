<script lang="ts">
  // ControlesTern.svelte — o triângulo com os controles da etapa: frascos e torneira, funil, pontas da linha.
  import { fmt } from '../../../lab/formato';
  import { FRASCOS, type BancadaTernario, type Efeito } from '../../../lab/motor/diagrama-ternario.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import TrianguloTern from './TrianguloTern.svelte';
  let { b, aoFrasco, aoAliviar, aoAgitar, aoTitular, aoPesar }: { b: BancadaTernario; aoFrasco: (i: number) => void; aoAliviar: () => void; aoAgitar: () => void; aoTitular: () => void; aoPesar: () => void } = $props();
  const id = $derived(b.concluido ? 'fim' : b.modo === 'livre' ? (b.titulado ? (b.amarrada ? 'pesar' : 'amarrar') : b.carregado ? (b.separado ? 'titular' : 'funil') : 'agua') : b.atual.id);
  const titulando = $derived(id === 'agua' || id === 'ester');
  const OPS: { id: Efeito; t: string }[] = [{ id: 'mais', t: 'Faz caber mais acetato na água' }, { id: 'menos', t: 'Faz caber menos' }, { id: 'igual', t: 'Não muda nada' }];
  const f = $derived(b.frasco);
</script>

<div class="ct">
  {#if id === 'prever'}
    <p><strong>25 mL de água turvam com só 2,5 mL de acetato de etila.</strong> E se houver ácido acético junto?</p>
    <div class="ops" role="group" aria-label="Previsão">{#each OPS as o}<button type="button" class="botao botao-secundario" onclick={() => b.prever(o.id)}>{o.t}</button>{/each}</div>
  {:else}
    {#if titulando}
      <div class="frs" role="group" aria-label="Frascos">{#each FRASCOS as _, i}<button type="button" class="fr" class:feito={b.pontos[i] !== null} aria-pressed={b.ativo === i} aria-label={`Frasco ${i + 1}${b.pontos[i] !== null ? ', com ponto marcado' : ''}`} onclick={() => aoFrasco(i)}>{i + 1}{b.pontos[i] !== null ? ' ✓' : ''}</button>{/each}</div>
      <p class="legenda">25 mL de {f.ramo === 'aq' ? 'água' : 'acetato'} e {fmt(f.acido, 0)} mL de ácido. Na bureta, {f.ramo === 'aq' ? 'acetato' : 'água'}.</p>
    {/if}
    <TrianguloTern {b} />
    {#if titulando && b.modo !== 'demonstracao'}
      {#if !b.agitando}<button type="button" class="botao botao-principal" onclick={() => b.agitar()}>Ligar a agitação</button>
      {:else}<p class="linha"><span>Torneira</span><b class="mono">{fmt(b.V, 1)} mL</b></p>
        <Regua valor={b.abertura} min={0} max={1} passo={0.05} rotulo="Abrir a torneira da bureta" falado={(v) => `${Math.round(v * 100)} por cento`} onmudou={(v) => b.girar(v)} />{/if}
      <button type="button" class="botao {b.persiste ? 'botao-principal' : 'botao-secundario'}" disabled={b.pontos[b.ativo] !== null} onclick={() => b.marcar()}>Turvou e ficou</button>
    {:else if id === 'funil' && b.modo !== 'demonstracao'}
      {#if !b.carregado}<button type="button" class="botao botao-principal" onclick={() => b.carregar()}>Pôr a mistura no funil</button>
      {:else if !b.agitado}<div class="ops lado"><button type="button" class="botao {b.aliviado ? 'botao-secundario' : 'botao-principal'}" onclick={aoAliviar}>Aliviar</button><button type="button" class="botao {b.aliviado ? 'botao-principal' : 'botao-secundario'}" onclick={aoAgitar}>Agitar</button></div>
      {:else if b.rolha}<button type="button" class="botao botao-principal" onclick={() => b.alternarRolha()}>Tirar a rolha</button>
      {:else if !b.separado}<p class="linha"><span>Torneira do funil</span><b class="mono">falta {fmt(b.Vaq, 0)} mL</b></p>
        <Regua valor={b.tornFunil} min={0} max={1} passo={0.05} rotulo="Abrir a torneira do funil" falado={(v) => `${Math.round(v * 100)} por cento`} onmudou={(v) => b.girarFunil(v)} />{/if}
    {:else if id === 'titular'}
      <button type="button" class="botao botao-principal" onclick={aoTitular}>Titular com NaOH</button>
    {:else if id === 'amarrar'}
      <p class="legenda">Tracejado: o teor medido. Arraste cada ponta até ele.</p>
      {#each ['aq', 'org'] as const as r}
        <p class="linha"><span>{r === 'aq' ? 'Aquosa' : 'Orgânica'}</span><b class="mono">{fmt(b.linha[r][0] * 100, 1)}% <small>/ {fmt(b.acido[r] * 100, 1)}%</small></b></p>
        <Regua valor={b.pontas[r]} min={0} max={1} passo={0.01} rotulo={`Ponta da fase ${r === 'aq' ? 'aquosa' : 'orgânica'}`} falado={() => `${fmt(b.linha[r][0] * 100, 1)} por cento de ácido`} onmudou={(v) => b.mover(r, v)} />
      {/each}
      <button type="button" class="botao {b.noTeor('aq') && b.noTeor('org') ? 'botao-principal' : 'botao-secundario'}" onclick={() => b.tracar()}>Traçar a linha</button>
    {:else if id === 'pesar' && !b.pesado}
      <button type="button" class="botao botao-principal" onclick={aoPesar}>Pesar as duas camadas</button>
    {:else if b.pesado}
      <p class="legenda">Aquosa: <b class="mono">{fmt(b.pelaAlavanca * 100, 0)}%</b> pelo braço oposto, <b class="mono">{fmt(b.pelaBalanca * 100, 0)}%</b> pela balança.</p>
    {/if}
  {/if}
</div>

<style>
  .ct { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); }
  .ct p { margin: 0; }
  .ops { display: grid; gap: var(--espaco-1); } .lado { grid-template-columns: 1fr 1fr; }
  .frs { display: flex; gap: 4px; }
  .fr { flex: 1; min-width: 0; min-height: 2.2rem; padding: 0; border: 1px solid var(--borda); border-radius: 8px; background: var(--superficie); color: var(--texto); font: inherit; font-size: 0.8rem; cursor: pointer; white-space: nowrap; }
  .fr[aria-pressed='true'] { border-color: var(--destaque); box-shadow: 0 0 0 1px var(--destaque); }
  .linha { display: flex; justify-content: space-between; gap: 8px; }
  small { font-weight: 400; color: var(--texto-secundario); }
</style>
