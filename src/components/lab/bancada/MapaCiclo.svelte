<script lang="ts">
  // MapaCiclo.svelte — o ciclo em roda: cada parada só ganha cor depois de vista. Antes de juntar o reagente, o aluno marca a cor.
  import { CORES } from '../../../lab/modelos/ciclo-cobre';
  import { CICLO, OPCOES, type BancadaCiclo, type Cor } from '../../../lab/motor/ciclo-do-cobre.svelte';
  let { b }: { b: BancadaCiclo } = $props();
  const TINTA: Record<Cor, string> = { azul: CORES.azul, pastel: CORES.pastel, preto: CORES.preto, cobre: CORES.cobre };
  const feito = $derived(b.especie === 'metal' ? -1 : CICLO.findIndex((c) => c.id === b.especie));
  const nos = CICLO.map((c, i) => { const a = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / 5; return { ...c, x: 152 + 104 * Math.cos(a), y: 92 + 66 * Math.sin(a), m: a - Math.PI / 5 }; });
  const prox = $derived(b.massa0 !== null && !b.reagindo ? b.proxima : null);
  const pode = $derived(!!prox && b.modo !== 'demonstracao' && !(prox.id === 'sulfato' && b.modo !== 'livre' && !b.cumprida('verter')));
</script>

<div class="mapa">
  <p><strong>{pode && !b.previsao ? `Que cor vem com ${prox!.por}?` : feito < 0 ? 'O caminho do cobre' : `Agora: ${CICLO[feito].nome}`}</strong></p>
  <svg viewBox="0 0 304 186" role="img" aria-label={`Ciclo do cobre. ${nos.map((n, i) => `${n.formula}, com ${n.por}: ${i <= feito ? 'visto' : 'ainda não visto'}`).join('; ')}.`}>
    <ellipse class="trilho" cx="152" cy="92" rx="104" ry="66" />
    {#each nos as n, i}
      <text class="por" class:vez={prox?.id === n.id} x={152 + 70 * Math.cos(n.m)} y={95 + 42 * Math.sin(n.m)} text-anchor="middle">{n.por}</text>
      <rect class="no" class:vez={prox?.id === n.id} x={n.x - 34} y={n.y - 13} width="68" height="26" rx="13" style:fill={i <= feito && !(i === feito && b.reagindo) ? TINTA[n.cor] : i === 4 && b.massa0 !== null && feito < 0 ? TINTA.cobre : null} class:cheio={(i <= feito && !(i === feito && b.reagindo)) || (i === 4 && b.massa0 !== null && feito < 0)} class:claro={n.cor === 'pastel' && i <= feito} />
      <text class="f" class:branco={((i <= feito && !(i === feito && b.reagindo)) || (i === 4 && b.massa0 !== null && feito < 0)) && n.cor !== 'pastel'} class:escuro={i <= feito && !(i === feito && b.reagindo) && n.cor === 'pastel'} x={n.x} y={n.y + 4} text-anchor="middle">{n.formula}</text>
    {/each}
  </svg>
  {#if pode}
    <div class="ops" role="group" aria-label="Previsão da cor">
      {#each OPCOES as o}<button type="button" class="op" aria-pressed={b.previsao === o.id} onclick={() => b.prever(o.id)}><i style:background={TINTA[o.id]} class:liq={o.id === 'azul'} aria-hidden="true"></i>{o.nome}</button>{/each}
    </div>
  {/if}
  {#if b.palpites.length}<p class="legenda">Palpites certos: {b.palpites.filter((p) => p.certo).length} de {b.palpites.length}.</p>{/if}
</div>

<style>
  .mapa { display: grid; gap: var(--espaco-1); }
  .mapa p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .trilho { fill: none; stroke: var(--borda); stroke-width: 3; }
  .no { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; }
  .no.vez { stroke: var(--destaque); stroke-width: 3; }
  .cheio { stroke: var(--texto); }
  text { font-family: var(--fonte-texto); font-size: 12px; fill: var(--texto); }
  .f { font-weight: 700; }
  .branco { fill: #fff; }
  .escuro { fill: #15171b; }
  .por { font-size: 11px; fill: var(--texto-secundario); }
  .por.vez { fill: var(--destaque); font-weight: 700; }
  .ops { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
  .op { display: flex; align-items: center; gap: 6px; min-height: 2.4rem; padding: 4px 8px; border: 1px solid var(--borda); border-radius: var(--raio-pequeno, 8px); background: var(--superficie); color: var(--texto); font: inherit; font-size: 0.8rem; text-align: left; cursor: pointer; }
  .op[aria-pressed='true'] { outline: 2px solid var(--destaque); border-color: var(--destaque); }
  i { width: 1rem; height: 1rem; border-radius: 3px; flex: none; border: 1px solid var(--texto-secundario); }
  i.liq { border-radius: 2px 2px 6px 6px; }
</style>
