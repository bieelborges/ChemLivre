<script lang="ts">
  // Cena 6: quiralidade fora do carbono (N, P, S) e eixo quiral. Só qualitativo: barreiras [PENDENTE_FONTE].
  import dados from '../../data/organica-03-estereoquimica.json';
  let { descricao }: { descricao: string } = $props();
  const ITENS = dados.outros_centros;
  let i = $state(0);
  let previu = $state<boolean | null>(null);
  const x = $derived(ITENS[i]);
  function escolher(k: number) { i = k; previu = null; }
</script>

<section class="oc" data-area="estrutura" aria-label="Quiralidade em N, P, S e em eixos">
  <div class="grupo" role="group" aria-label="Escolher o tipo de centro">
    {#each ITENS as y, k}<button type="button" class="botao botao-secundario" aria-pressed={i === k} onclick={() => escolher(k)}>{y.nome.split(' (')[0]}</button>{/each}
  </div>
  <p class="msg"><strong>{x.nome}</strong></p>
  {#if previu === null}
    <div class="grupo" role="group" aria-label="Prever">
      <span>Antes de ver: dá para isolar um enantiômero deste tipo de molécula?</span>
      <button type="button" class="botao botao-secundario" onclick={() => (previu = true)}>Sim</button>
      <button type="button" class="botao botao-secundario" onclick={() => (previu = false)}>Não</button>
    </div>
  {:else}
    <svg viewBox="0 0 320 90" role="img" aria-label={descricao}>
      <rect x="10" y="20" width="140" height="50" class="caixa" /><text x="80" y="50" text-anchor="middle" class="rot">enantiômero 1</text>
      <rect x="170" y="20" width="140" height="50" class="caixa" /><text x="240" y="50" text-anchor="middle" class="rot">enantiômero 2</text>
      {#if !x.estavel}
        <path d="M150 38 L170 38 M150 54 L170 54" class="seta rapido" />
        <text x="160" y="14" text-anchor="middle" class="rot">interconversão rápida</text>
      {:else}
        <text x="160" y="14" text-anchor="middle" class="rot">sem interconversão</text>
        <path d="M153 36 L167 56 M167 36 L153 56" class="seta" />
      {/if}
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{(previu === x.estavel) ? 'Acertou. ' : 'Não era isso. '}{x.estavel ? 'Dá para isolar.' : 'Em geral não dá para isolar.'}</strong>
      <span>{x.texto}</span>
      <span class="peq">Fonte: {x.fonte}.</span>
    </div>
  {/if}
</section>

<style>
  .oc { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 160px; }
  .caixa { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .seta { stroke: var(--texto-secundario); stroke-width: 3; fill: none; }
  .seta.rapido { stroke: var(--area); }
  .rot { font-size: 12px; fill: var(--texto); }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .peq { font-size: 0.85em; color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
