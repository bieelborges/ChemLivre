<script lang="ts">
  // ============================================================
  // TemposArrhenius.svelte — cada corrida é uma barra do tamanho do tempo até o azul. Dobrar um reagente corta a barra
  // ao meio, e daí sai a ordem.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { ehPadrao, type BancadaArrhenius, type Corrida, type Reagente } from '../../../lab/motor/cinetica-arrhenius.svelte';
  let { b }: { b: BancadaArrhenius } = $props();
  const maior = $derived(Math.max(60, ...b.corridas.map((c) => c.dt)));
  const nome = (c: Corrida) => (ehPadrao(c.mist) ? 'padrão' : c.mist.vI === 10 && c.mist.vS === 5 ? '2× KI' : c.mist.vS === 10 && c.mist.vI === 5 ? '2× K₂S₂O₈' : `KI ${fmt(c.mist.vI, 1)} · S₂O₈ ${fmt(c.mist.vS, 1)}`);
  /** qual ordem perguntar agora */
  const vez = $derived((['I', 'S'] as Reagente[]).find((r) => b.ordens[r] === null && b.par(r)) ?? null);
  const NOME = { I: 'iodeto', S: 'persulfato' };
</script>

<div class="tempos">
  <p><strong>Tempo até o azul</strong></p>
  {#if !b.corridas.length}
    <p class="legenda">Cada corrida vira uma barra aqui.</p>
  {:else}
    <ul>
      {#each b.corridas as c}
        <li class:ruim={c.defeito}>
          <span class="q">{nome(c)} · {c.T} °C</span>
          <span class="trilho"><span class="barra" style={`width:${(c.dt / maior) * 100}%`}></span></span>
          <span class="mono">{fmt(c.dt, 1)} s</span>
        </li>
      {/each}
    </ul>
    {#if b.corridas.some((c) => c.defeito)}<p class="legenda">Barra listrada: corrida que precisa ser repetida.</p>{/if}
  {/if}
  {#if vez}
    {@const r = b.razao(vez)!}
    <div class="ordem" role="group" aria-label={`Ordem do ${NOME[vez]}`}>
      <p>O dobro de {NOME[vez]} deixou a reação <strong>{fmt(r, 2)}×</strong> mais rápida. Qual é a ordem?</p>
      {#each [0, 1, 2] as n}
        <button type="button" class="ficha" onclick={() => b.dizerOrdem(vez, n)} aria-label={`Ordem ${n}: a velocidade seria ${2 ** n} vezes`}><strong>{n}</strong><span>2{['⁰', '¹', '²'][n]} = {2 ** n}×</span></button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .tempos { display: grid; gap: var(--espaco-1); }
  .tempos p { margin: 0; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-1); }
  li { display: grid; grid-template-columns: 7.6rem 1fr 4rem; align-items: center; gap: var(--espaco-1); font-size: var(--tamanho-rotulo); }
  li .mono { text-align: right; white-space: nowrap; }
  .trilho { height: 0.8rem; border-radius: var(--raio-sm); background: var(--fundo); overflow: hidden; }
  .barra { display: block; height: 100%; background: var(--destaque); border-radius: var(--raio-sm); }
  .ruim .barra { background: repeating-linear-gradient(45deg, var(--aviso) 0 4px, transparent 4px 8px); }
  .ordem { display: flex; flex-wrap: wrap; gap: var(--espaco-1); padding-top: var(--espaco-1); border-top: var(--borda-fina) solid var(--borda); }
  .ordem p { flex-basis: 100%; }
  .ficha { display: grid; justify-items: center; min-height: var(--altura-toque); min-width: 5rem; padding: var(--espaco-1) var(--espaco-2); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; }
  .ficha:hover { border-color: var(--destaque); }
</style>
